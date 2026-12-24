import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { labAudio } from './audio';
import {
  CONCEPT_CARDS,
  DATABASE_ENTRIES,
  GLOSSARY_ITEMS,
  STAGES,
  TUTORIAL_STEPS,
  computeFitPercent,
} from './data/scienceData';
import { SpectrumVisualizer } from './render/visualizer';
import type {
  AtmosphereParams,
  GameStateSnapshot,
  InteriorModelId,
  SaveData,
  ScreenState,
} from './types';

const SAVE_KEY = 'hycean_k218b_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highestStage: 0,
  unlockedDbIds: [],
  seenConceptIds: [],
  tutorialCompleted: false,
  bestScore: 0,
};

const INITIAL_PARAMS_BY_STAGE: AtmosphereParams[] = [
  { ch4: 22, co2: 65, haze: 54, temp: 310 },
  { ch4: 30, co2: 24, haze: 45, temp: 760 },
  { ch4: 34, co2: 28, haze: 42, temp: 580 },
];

class HyceanGameApp {
  private visualizer: SpectrumVisualizer;
  private screen: ScreenState = 'title';
  private paused = false;
  private time = 0;
  private lastFrameMs = 0;
  private rafId = 0;

  private stageIndex = 0;
  private selectedModel: InteriorModelId = 'hycean';
  private params: AtmosphereParams = { ...INITIAL_PARAMS_BY_STAGE[0] };
  private sensorDriftPpm = 0;
  private driftTimerSec = 18;
  private calibrationFlash = 0;
  private lockFlash = 0;
  private fitPercent = 0;
  private score = 0;
  private recalibrationsCount = 0;

  private tutorialActive = false;
  private tutorialStep = 0;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: (() => void) | null = null;
  private activeModal: 'none' | 'concept' | 'database' | 'glossary' | 'stage_clear' | 'victory' = 'none';
  private hasTriggeredDriftConcept = false;

  // Cached DOM references
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private hudRoot = document.getElementById('game-shell') as HTMLElement;
  private stageBadge = document.getElementById('hud-stage-badge') as HTMLElement;
  private stageTitleEl = document.getElementById('hud-stage-title') as HTMLElement;
  private fitValueEl = document.getElementById('hud-fit-value') as HTMLElement;
  private fitBarFill = document.getElementById('hud-fit-fill') as HTMLElement;
  private dbCountEl = document.getElementById('hud-db-count') as HTMLElement;
  private objectiveEl = document.getElementById('objective-text') as HTMLElement;
  private feedbackEl = document.getElementById('verify-feedback') as HTMLElement;

  // Sliders & readouts
  private sliderCh4 = document.getElementById('slider-ch4') as HTMLInputElement;
  private sliderCo2 = document.getElementById('slider-co2') as HTMLInputElement;
  private sliderHaze = document.getElementById('slider-haze') as HTMLInputElement;
  private sliderTemp = document.getElementById('slider-temp') as HTMLInputElement;
  private valCh4 = document.getElementById('val-ch4') as HTMLElement;
  private valCo2 = document.getElementById('val-co2') as HTMLElement;
  private valHaze = document.getElementById('val-haze') as HTMLElement;
  private valTemp = document.getElementById('val-temp') as HTMLElement;

  private rowCh4 = document.getElementById('ctrl-ch4') as HTMLElement;
  private rowCo2 = document.getElementById('ctrl-co2') as HTMLElement;
  private rowHaze = document.getElementById('ctrl-haze') as HTMLElement;
  private rowTemp = document.getElementById('ctrl-temp') as HTMLElement;

  // Model buttons
  private modelButtons: Record<InteriorModelId, HTMLButtonElement> = {
    hycean: document.getElementById('model-hycean') as HTMLButtonElement,
    magma: document.getElementById('model-magma') as HTMLButtonElement,
    minineptune: document.getElementById('model-minineptune') as HTMLButtonElement,
  };

  // Drift & verify controls
  private driftStatusEl = document.getElementById('drift-status-text') as HTMLElement;
  private btnRecalibrate = document.getElementById('btn-recalibrate') as HTMLButtonElement;
  private btnVerify = document.getElementById('btn-verify') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  // Tutorial banner
  private tutorialCard = document.getElementById('tutorial-card') as HTMLElement;
  private tutorialTitle = document.getElementById('tut-title') as HTMLElement;
  private tutorialBody = document.getElementById('tut-body') as HTMLElement;
  private tutorialHint = document.getElementById('tut-hint') as HTMLElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

  // Modal dialog
  private modalBackdrop = document.getElementById('modal-backdrop') as HTMLElement;
  private modalContent = document.getElementById('modal-content') as HTMLElement;

  constructor() {
    const canvas = document.getElementById('scope-canvas') as HTMLCanvasElement;
    this.visualizer = new SpectrumVisualizer(canvas);

    this.bindEvents();
    this.registerWindowHandle();
    this.hydrateSave();

    // Wait for fonts so canvas labels render cleanly
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        this.visualizer.resize();
      });
    }

    this.recomputeFit();
    this.syncUI();
    this.startLoop();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          highestStage: Number.isFinite(raw.highestStage)
            ? Math.max(0, Math.min(STAGES.length - 1, Number(raw.highestStage)))
            : 0,
          bestScore: Number.isFinite(raw.bestScore) ? Number(raw.bestScore) : 0,
          unlockedDbIds: Array.isArray(raw.unlockedDbIds) ? raw.unlockedDbIds : [],
          seenConceptIds: Array.isArray(raw.seenConceptIds) ? raw.seenConceptIds : [],
          tutorialCompleted: Boolean(raw.tutorialCompleted),
        };
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [SAVE_KEY]: {
          ...this.saveData,
          bestScore: Math.max(this.saveData.bestScore, this.score),
        },
      }),
      { intervalMs: 12000 },
    );

    this.syncUI();
  }

  private persistSave(): void {
    this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
    void saveState(SAVE_KEY, this.saveData);
  }

  private bindEvents(): void {
    const onResize = () => this.visualizer.resize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    // Start CTA (Title screen)
    const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    btnStart.addEventListener('click', () => {
      void labAudio.unlockAndStart();
      labAudio.playClick();
      this.startGameplay(0, !this.saveData.tutorialCompleted);
    });

    // Also allow pressing Enter/Space on title screen
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        void labAudio.unlockAndStart();
        labAudio.playClick();
        this.startGameplay(0, !this.saveData.tutorialCompleted);
      } else if (this.screen === 'playing') {
        if (e.key === 'r' || e.key === 'R') {
          this.recalibrateSensor();
        } else if (e.key === 'Escape' && this.activeModal !== 'none') {
          this.closeModal();
        }
      }
    });

    // Sliders
    const bindSlider = (
      el: HTMLInputElement,
      key: keyof AtmosphereParams,
      min: number,
      max: number,
    ) => {
      el.addEventListener('input', () => {
        void labAudio.unlockAndStart();
        const val = Math.max(min, Math.min(max, Number(el.value)));
        this.params[key] = val;
        const rate = 0.85 + ((val - min) / (max - min)) * 0.45;
        labAudio.playTick(rate);
        this.recomputeFit();
        this.syncUI();

        // Advance tutorial step 2 automatically when CH4 is tuned close to target
        if (this.tutorialActive && this.tutorialStep === 1 && key === 'ch4' && val >= 55) {
          this.tutorialHint.textContent = 'Nice! Look how the magenta peaks rose. Press Next to continue!';
        }
      });
    };

    bindSlider(this.sliderCh4, 'ch4', 0, 100);
    bindSlider(this.sliderCo2, 'co2', 0, 100);
    bindSlider(this.sliderHaze, 'haze', 0, 100);
    bindSlider(this.sliderTemp, 'temp', 250, 1200);

    // Interior Model selector buttons
    (['hycean', 'magma', 'minineptune'] as InteriorModelId[]).forEach((m) => {
      this.modelButtons[m].addEventListener('click', () => {
        void labAudio.unlockAndStart();
        const stage = STAGES[this.stageIndex];
        if (!stage.enabledControls.models.includes(m)) {
          labAudio.playError();
          this.showFeedback(`Unlocked in Stage ${m === 'magma' ? 2 : 3}!`, 'warn');
          return;
        }
        labAudio.playClick();
        this.selectedModel = m;
        this.recomputeFit();
        this.syncUI();
      });
    });

    // Recalibrate sensor button
    this.btnRecalibrate.addEventListener('click', () => {
      void labAudio.unlockAndStart();
      this.recalibrateSensor();
    });

    // Verify & Lock Model button
    this.btnVerify.addEventListener('click', () => {
      void labAudio.unlockAndStart();
      this.submitVerification();
    });

    // Top HUD actions
    document.getElementById('btn-database')?.addEventListener('click', () => {
      void labAudio.unlockAndStart();
      labAudio.playClick();
      this.openDatabaseModal();
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      void labAudio.unlockAndStart();
      labAudio.playClick();
      this.openGlossaryModal();
    });

    this.btnMute.addEventListener('click', () => {
      void labAudio.unlockAndStart();
      const muted = labAudio.toggleMute();
      this.btnMute.textContent = muted ? '🔇 Muted' : '🔊 Audio';
      this.btnMute.setAttribute('aria-pressed', String(muted));
    });

    document.getElementById('btn-stage-cycle')?.addEventListener('click', () => {
      void labAudio.unlockAndStart();
      labAudio.playClick();
      const next = (this.stageIndex + 1) % STAGES.length;
      this.loadStage(next, false);
    });

    // Tutorial buttons
    this.btnTutNext.addEventListener('click', () => {
      void labAudio.unlockAndStart();
      labAudio.playClick();
      this.advanceTutorial();
    });

    document.getElementById('btn-tut-skip')?.addEventListener('click', () => {
      void labAudio.unlockAndStart();
      labAudio.playClick();
      this.finishTutorial();
    });

    // Modal backdrop click
    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) {
        this.closeModal();
      }
    });
  }

  public startGameplay(stageIdx = 0, runTutorial = true): void {
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('title-mode');
    this.loadStage(stageIdx, !runTutorial);

    if (runTutorial) {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.syncTutorialUI();
    } else {
      this.tutorialActive = false;
      this.tutorialCard.classList.add('hidden');
    }

    // Resize canvas after layout transition
    requestAnimationFrame(() => this.visualizer.resize());
    this.syncUI();
  }

  private loadStage(idx: number, showConceptIfNew = true): void {
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, idx));
    const stage = STAGES[this.stageIndex];
    this.params = { ...INITIAL_PARAMS_BY_STAGE[this.stageIndex] };
    this.selectedModel = stage.enabledControls.models.includes('magma') && this.stageIndex === 1
      ? 'magma'
      : stage.enabledControls.models.includes('minineptune') && this.stageIndex === 2
        ? 'minineptune'
        : 'hycean';
    this.sensorDriftPpm = 0;
    this.driftTimerSec = stage.driftIntervalSec;
    this.showFeedback('', 'neutral');
    this.recomputeFit();
    this.syncUI();

    if (showConceptIfNew && !this.saveData.seenConceptIds.includes(stage.conceptIdOnStart)) {
      this.saveData.seenConceptIds.push(stage.conceptIdOnStart);
      this.persistSave();
      this.openConceptModal(stage.conceptIdOnStart);
    }
  }

  private syncTutorialUI(): void {
    // Clear previous highlights
    document.querySelectorAll('.tut-highlight').forEach((el) => el.classList.remove('tut-highlight'));

    if (!this.tutorialActive) {
      this.tutorialCard.classList.add('hidden');
      return;
    }

    const step = TUTORIAL_STEPS[this.tutorialStep];
    this.tutorialCard.classList.remove('hidden');
    this.tutorialTitle.textContent = step.title;
    this.tutorialBody.textContent = step.body;
    this.tutorialHint.textContent = step.actionHint;
    this.btnTutNext.textContent =
      this.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Lab' : 'Next Step →';

    const target = document.querySelector(step.targetSelector);
    if (target) target.classList.add('tut-highlight');

    // Demo drift on Step 3 so player can practice recalibrating!
    if (this.tutorialStep === 2 && Math.abs(this.sensorDriftPpm) < 5) {
      this.triggerDrift(34, false);
    }
  }

  private advanceTutorial(): void {
    if (!this.tutorialActive) return;
    if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
      this.tutorialStep += 1;
      this.syncTutorialUI();
    } else {
      this.finishTutorial();
    }
  }

  public finishTutorial(): void {
    this.tutorialActive = false;
    this.saveData.tutorialCompleted = true;
    this.persistSave();
    document.querySelectorAll('.tut-highlight').forEach((el) => el.classList.remove('tut-highlight'));
    this.tutorialCard.classList.add('hidden');

    // Show Stage 1 concept card if not yet seen
    const stage = STAGES[this.stageIndex];
    if (!this.saveData.seenConceptIds.includes(stage.conceptIdOnStart)) {
      this.saveData.seenConceptIds.push(stage.conceptIdOnStart);
      this.persistSave();
      this.openConceptModal(stage.conceptIdOnStart);
    }
  }

  public triggerDrift(customPpm?: number, allowPopup = true): void {
    const stage = STAGES[this.stageIndex];
    const dir = Math.sin(this.time * 3.7 + this.stageIndex) >= 0 ? 1 : -1;
    this.sensorDriftPpm = customPpm !== undefined ? customPpm : dir * stage.driftMagnitudePpm;
    labAudio.playDrift();
    this.recomputeFit();
    this.syncUI();

    if (
      allowPopup &&
      !this.tutorialActive &&
      !this.hasTriggeredDriftConcept &&
      !this.saveData.seenConceptIds.includes('sensor_drift') &&
      this.activeModal === 'none'
    ) {
      this.hasTriggeredDriftConcept = true;
      this.saveData.seenConceptIds.push('sensor_drift');
      this.persistSave();
      this.openConceptModal('sensor_drift');
    }
  }

  public recalibrateSensor(): void {
    const hadDrift = Math.abs(this.sensorDriftPpm) > 4;
    this.sensorDriftPpm = 0;
    this.calibrationFlash = 1.0;
    const stage = STAGES[this.stageIndex];
    this.driftTimerSec = stage.driftIntervalSec;

    if (hadDrift) {
      this.recalibrationsCount += 1;
      this.score += 50;
      labAudio.playCalibrate();
      this.showFeedback('Sensor baseline zeroed (+50 pts)!', 'good');
      if (this.tutorialActive && this.tutorialStep === 2) {
        this.tutorialHint.textContent = 'Baseline calibrated! Press Next Step to continue.';
      }
    } else {
      labAudio.playClick();
      this.showFeedback('Sensor baseline already nominal (0 ppm).', 'neutral');
    }

    this.recomputeFit();
    this.syncUI();
  }

  public submitVerification(): boolean {
    const stage = STAGES[this.stageIndex];

    if (Math.abs(this.sensorDriftPpm) > 5) {
      labAudio.playError();
      this.showFeedback('Sensor drift detected! Press "Recalibrate Sensor" before locking in.', 'warn');
      return false;
    }

    if (this.selectedModel !== stage.targetModel) {
      labAudio.playError();
      if (this.selectedModel === 'magma') {
        this.showFeedback(
          'Magma Ocean destroys CH₄! Compare how Hycean Ocean fits both 3.3µm CH₄ and 4.3µm CO₂.',
          'warn',
        );
      } else if (this.selectedModel === 'minineptune') {
        this.showFeedback(
          'Mini-Neptune predicts an NH₃ peak at 3.0µm that JWST did NOT see! Try Hycean Ocean.',
          'warn',
        );
      } else {
        this.showFeedback('Check which interior model best matches the absorption peaks.', 'warn');
      }
      return false;
    }

    if (this.fitPercent < stage.fitThreshold) {
      labAudio.playError();
      this.showFeedback(
        `Current spectral fit is ${this.fitPercent}% — reach at least ${stage.fitThreshold}% to verify!`,
        'warn',
      );
      return false;
    }

    // Success!
    this.lockFlash = 1.0;
    const stageBonus = 250 + this.fitPercent * 3;
    this.score += stageBonus;

    if (!this.saveData.unlockedDbIds.includes(stage.databaseEntryId)) {
      this.saveData.unlockedDbIds.push(stage.databaseEntryId);
    }
    if (this.stageIndex + 1 > this.saveData.highestStage) {
      this.saveData.highestStage = Math.min(STAGES.length - 1, this.stageIndex + 1);
    }
    this.persistSave();

    labAudio.playUnlock();
    this.showFeedback(`Verified! ${this.fitPercent}% match (+${stageBonus} pts).`, 'good');
    this.syncUI();

    if (this.stageIndex < STAGES.length - 1) {
      this.openStageClearModal(stage.databaseEntryId, stageBonus);
    } else {
      this.screen = 'gameover';
      this.openVictoryModal(stage.databaseEntryId, stageBonus);
    }
    return true;
  }

  private showFeedback(msg: string, tone: 'neutral' | 'good' | 'warn'): void {
    this.feedbackEl.textContent = msg;
    this.feedbackEl.className = `feedback-line ${tone}`;
  }

  private recomputeFit(): void {
    const stage = STAGES[this.stageIndex];
    this.fitPercent = computeFitPercent(stage, this.params, this.selectedModel, this.sensorDriftPpm);
  }

  private syncUI(): void {
    const stage = STAGES[this.stageIndex];

    this.stageBadge.textContent = `STAGE ${stage.id}/${STAGES.length}`;
    this.stageTitleEl.textContent = stage.title;
    this.fitValueEl.textContent = `${this.fitPercent}%`;
    this.fitBarFill.style.width = `${this.fitPercent}%`;
    this.fitBarFill.className =
      this.fitPercent >= stage.fitThreshold
        ? 'fit-fill ready'
        : this.fitPercent >= 65
          ? 'fit-fill close'
          : 'fit-fill low';

    this.dbCountEl.textContent = `${this.saveData.unlockedDbIds.length}/${DATABASE_ENTRIES.length}`;
    this.objectiveEl.textContent = stage.objectiveText;

    // Sliders
    this.sliderCh4.value = String(this.params.ch4);
    this.sliderCo2.value = String(this.params.co2);
    this.sliderHaze.value = String(this.params.haze);
    this.sliderTemp.value = String(this.params.temp);

    this.valCh4.textContent = `${Math.round(this.params.ch4)}%`;
    this.valCo2.textContent = `${Math.round(this.params.co2)}%`;
    this.valHaze.textContent = `${Math.round(this.params.haze)}%`;
    this.valTemp.textContent = `${Math.round(this.params.temp)} K`;

    this.rowCh4.classList.toggle('locked', !stage.enabledControls.ch4);
    this.rowCo2.classList.toggle('locked', !stage.enabledControls.co2);
    this.rowHaze.classList.toggle('locked', !stage.enabledControls.haze);
    this.rowTemp.classList.toggle('locked', !stage.enabledControls.temp);

    this.sliderCh4.disabled = !stage.enabledControls.ch4;
    this.sliderCo2.disabled = !stage.enabledControls.co2;
    this.sliderHaze.disabled = !stage.enabledControls.haze;
    this.sliderTemp.disabled = !stage.enabledControls.temp;

    // Model cards
    (['hycean', 'magma', 'minineptune'] as InteriorModelId[]).forEach((m) => {
      const btn = this.modelButtons[m];
      const unlocked = stage.enabledControls.models.includes(m);
      btn.classList.toggle('active', this.selectedModel === m);
      btn.classList.toggle('locked', !unlocked);
    });

    // Drift module
    const hasDrift = Math.abs(this.sensorDriftPpm) > 4;
    this.driftStatusEl.textContent = hasDrift
      ? `DRIFT: ${this.sensorDriftPpm > 0 ? '+' : ''}${Math.round(this.sensorDriftPpm)} ppm`
      : 'NOMINAL (±0 ppm)';
    this.driftStatusEl.className = hasDrift ? 'drift-status alert' : 'drift-status nominal';
    this.btnRecalibrate.classList.toggle('pulse-alert', hasDrift);

    // Verify button readiness
    const canVerify =
      !hasDrift &&
      this.selectedModel === stage.targetModel &&
      this.fitPercent >= stage.fitThreshold;
    this.btnVerify.classList.toggle('ready', canVerify);
  }

  private openConceptModal(conceptId: string): void {
    const card = CONCEPT_CARDS[conceptId];
    if (!card) return;
    this.activeModal = 'concept';
    this.modalContent.innerHTML = `
      <div class="modal-badge">${card.badge}</div>
      <h2 class="modal-title">${card.title}</h2>
      <p class="modal-body">${card.summary}</p>
      <div class="modal-callout analogy">
        <strong>Everyday Analogy:</strong> ${card.analogy}
      </div>
      <div class="modal-callout science">
        <strong>Lab Tip:</strong> ${card.scienceNote}
      </div>
      <div class="modal-actions">
        <button id="modal-close-btn" class="btn-primary">Got It — Back to Scope</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('modal-close-btn')?.addEventListener('click', () => {
      labAudio.playClick();
      this.closeModal();
    });
  }

  private openStageClearModal(dbId: string, bonus: number): void {
    const entry = DATABASE_ENTRIES.find((d) => d.id === dbId);
    this.activeModal = 'stage_clear';
    this.modalContent.innerHTML = `
      <div class="modal-badge emerald">STAGE ${this.stageIndex + 1} VERIFIED // +${bonus} PTS</div>
      <h2 class="modal-title">Database Entry Unlocked!</h2>
      ${
        entry
          ? `
        <div class="db-card unlocked">
          <div class="db-code">${entry.code}</div>
          <h3>${entry.title}</h3>
          <p class="db-headline">${entry.headline}</p>
          <p>${entry.body}</p>
          <ul class="db-facts">${entry.keyFacts.map((f) => `<li>${f}</li>`).join('')}</ul>
        </div>
      `
          : ''
      }
      <div class="modal-actions">
        <button id="btn-next-stage" class="btn-primary">Advance to Stage ${this.stageIndex + 2} →</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-next-stage')?.addEventListener('click', () => {
      labAudio.playClick();
      this.closeModal();
      this.loadStage(this.stageIndex + 1, true);
    });
  }

  private openVictoryModal(dbId: string, bonus: number): void {
    const entry = DATABASE_ENTRIES.find((d) => d.id === dbId);
    this.activeModal = 'victory';
    this.modalContent.innerHTML = `
      <div class="modal-badge emerald">MISSION COMPLETE // ALL 3 STAGES DECODED</div>
      <h2 class="modal-title">K2-18b Spectral Report Complete!</h2>
      <p class="modal-body">
        Final Score: <strong>${this.score} pts</strong> · Sensor Recalibrations: <strong>${this.recalibrationsCount}</strong> · Database: <strong>${this.saveData.unlockedDbIds.length}/${DATABASE_ENTRIES.length} Unlocked</strong>
      </p>
      ${
        entry
          ? `
        <div class="db-card unlocked">
          <div class="db-code">${entry.code}</div>
          <h3>${entry.title}</h3>
          <p class="db-headline">${entry.headline}</p>
          <p>${entry.body}</p>
        </div>
      `
          : ''
      }
      <div class="modal-actions">
        <button id="btn-open-db-end" class="btn-secondary">View Full Database</button>
        <button id="btn-replay-all" class="btn-primary">Play Again (Stage 1)</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('btn-open-db-end')?.addEventListener('click', () => {
      labAudio.playClick();
      this.openDatabaseModal();
    });
    document.getElementById('btn-replay-all')?.addEventListener('click', () => {
      labAudio.playClick();
      this.closeModal();
      this.score = 0;
      this.recalibrationsCount = 0;
      this.startGameplay(0, false);
    });
  }

  private openDatabaseModal(): void {
    this.activeModal = 'database';
    const cardsHtml = DATABASE_ENTRIES.map((entry) => {
      const unlocked = this.saveData.unlockedDbIds.includes(entry.id);
      if (!unlocked) {
        return `
          <div class="db-card locked-entry">
            <div class="db-code">${entry.code} // LOCKED</div>
            <h3>${entry.title}</h3>
            <p>Complete Stage ${entry.stageId} to decrypt this JWST exoplanet record.</p>
          </div>
        `;
      }
      return `
        <div class="db-card unlocked">
          <div class="db-code">${entry.code} // DECRYPTED</div>
          <h3>${entry.title}</h3>
          <p class="db-headline">${entry.headline}</p>
          <p>${entry.body}</p>
          <ul class="db-facts">${entry.keyFacts.map((f) => `<li>${f}</li>`).join('')}</ul>
        </div>
      `;
    }).join('');

    this.modalContent.innerHTML = `
      <div class="modal-badge">EXOPLANET DATABASE // K2-18b</div>
      <h2 class="modal-title">Decrypted Science Records (${this.saveData.unlockedDbIds.length}/${DATABASE_ENTRIES.length})</h2>
      <div class="modal-scroll">${cardsHtml}</div>
      <div class="modal-actions">
        <button id="modal-close-btn" class="btn-primary">Close Database</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('modal-close-btn')?.addEventListener('click', () => {
      labAudio.playClick();
      this.closeModal();
    });
  }

  private openGlossaryModal(): void {
    this.activeModal = 'glossary';
    const itemsHtml = GLOSSARY_ITEMS.map(
      (g) => `
      <div class="glossary-item">
        <div class="glossary-head">
          <strong>${g.term}</strong>
          <span class="glossary-cat">${g.category}</span>
        </div>
        <p>${g.definition}</p>
        <p class="glossary-ex"><em>Example:</em> ${g.example}</p>
      </div>
    `,
    ).join('');

    this.modalContent.innerHTML = `
      <div class="modal-badge">FIELD GUIDE // K-12 GLOSSARY</div>
      <h2 class="modal-title">Spectroscopy &amp; Exoplanet Terms</h2>
      <div class="modal-scroll">${itemsHtml}</div>
      <div class="modal-actions">
        <button id="modal-close-btn" class="btn-primary">Close Field Guide</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('modal-close-btn')?.addEventListener('click', () => {
      labAudio.playClick();
      this.closeModal();
    });
  }

  public closeModal(): void {
    this.activeModal = 'none';
    this.modalBackdrop.classList.add('hidden');
    if (this.screen === 'gameover') {
      this.screen = 'playing';
    }
  }

  private stepSimulation(dt: number): void {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.time += clampedDt;

    if (this.calibrationFlash > 0) {
      this.calibrationFlash = Math.max(0, this.calibrationFlash - clampedDt * 2.4);
    }
    if (this.lockFlash > 0) {
      this.lockFlash = Math.max(0, this.lockFlash - clampedDt * 1.8);
    }

    // Intermittent sensor drift during active gameplay (paused while reading modals or tutorial)
    if (this.screen === 'playing' && !this.tutorialActive && this.activeModal === 'none') {
      if (Math.abs(this.sensorDriftPpm) < 1) {
        this.driftTimerSec -= clampedDt;
        if (this.driftTimerSec <= 0) {
          this.triggerDrift();
        }
      }
    }
  }

  private renderFrame(): void {
    this.visualizer.render({
      screen: this.screen,
      time: this.time,
      stage: STAGES[this.stageIndex],
      params: this.params,
      selectedModel: this.selectedModel,
      sensorDriftPpm: this.sensorDriftPpm,
      fitPercent: this.fitPercent,
      calibrationFlash: this.calibrationFlash,
      lockFlash: this.lockFlash,
    });
  }

  private startLoop(): void {
    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderFrame();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public getSnapshot(): GameStateSnapshot {
    const stage = STAGES[this.stageIndex];
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      stageIndex: this.stageIndex,
      stageTitle: stage.title,
      fitPercent: this.fitPercent,
      sensorDriftPpm: this.sensorDriftPpm,
      selectedModel: this.selectedModel,
      params: { ...this.params },
      unlockedDbCount: this.saveData.unlockedDbIds.length,
      tutorialActive: this.tutorialActive,
      tutorialStep: this.tutorialStep,
      player: {
        stage: stage.id,
        fitPercent: this.fitPercent,
        calibrated: Math.abs(this.sensorDriftPpm) < 4,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
        self.renderFrame();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      setParams(partial: Partial<AtmosphereParams>) {
        self.params = { ...self.params, ...partial };
        self.recomputeFit();
        self.syncUI();
        self.renderFrame();
      },
      selectModel(model: InteriorModelId) {
        self.selectedModel = model;
        self.recomputeFit();
        self.syncUI();
        self.renderFrame();
      },
      recalibrate() {
        self.recalibrateSensor();
      },
      triggerDrift(ppm?: number) {
        self.triggerDrift(ppm, false);
      },
      submitVerification() {
        return self.submitVerification();
      },
      skipTutorial() {
        self.finishTutorial();
      },
      dismissModal() {
        self.closeModal();
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new HyceanGameApp();
});
