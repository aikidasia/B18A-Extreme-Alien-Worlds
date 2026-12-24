import { deleteState, loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { CourtAudio } from './audio';
import { CASES } from './data/cases';
import { GAS_DEFINITIONS, GAS_ORDER } from './data/gases';
import { CONCEPT_POPUPS, GLOSSARY_ENTRIES } from './data/glossary';
import { CourtroomBackground } from './render/background';
import { SpectrographRenderer } from './render/spectrograph';
import type {
  CaseDefinition,
  CrossExamId,
  GasId,
  InstrumentMode,
  SaveData,
  ScreenState,
  VerdictId,
} from './types';
import { getTutorialStep } from './ui/tutorial';

const SAVE_KEY = 'spectrum_on_trial_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentCaseIndex: 0,
  reputation: 100,
  score: 0,
  hwoUnlocked: false,
  unlockedGlossaryIds: ['transmission_spectrum', 'biosignature', 'disequilibrium'],
  seenConceptIds: [],
  completedCases: [],
};

class SpectrumOnTrialGame {
  private readonly audio = new CourtAudio();
  private readonly bg: CourtroomBackground;
  private readonly spectrograph: SpectrographRenderer;
  private readonly planetCanvas: HTMLCanvasElement;
  private readonly planetCtx: CanvasRenderingContext2D;
  private readonly planetSheet = new Image();
  private planetSheetReady = false;

  private screen: ScreenState = 'title';
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private hasExistingSave = false;

  private activeGases = new Set<GasId>();
  private completedExams = new Set<CrossExamId>();
  private instrumentMode: InstrumentMode = 'jwst';
  private zoomed = false;
  private selectedVerdict: VerdictId | null = null;
  private selectedReasonId: string | null = null;
  private modalOpen = false;
  private paused = false;
  private cursorNorm: number | null = null;
  private lastTs = 0;
  private simTime = 0;

  // DOM references
  private readonly elTitleOverlay = document.getElementById('title-overlay')!;
  private readonly elGameShell = document.getElementById('game-shell')!;
  private readonly elBtnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private readonly elBtnContinue = document.getElementById('btn-continue') as HTMLButtonElement;
  private readonly elHdrCaseNum = document.getElementById('hdr-case-num')!;
  private readonly elHdrPlanetName = document.getElementById('hdr-planet-name')!;
  private readonly elHdrStarPill = document.getElementById('hdr-star-pill')!;
  private readonly elHdrRepVal = document.getElementById('hdr-rep-val')!;
  private readonly elHdrRepFill = document.getElementById('hdr-rep-fill')!;
  private readonly elHdrScoreVal = document.getElementById('hdr-score-val')!;
  private readonly elGlossaryCount = document.getElementById('glossary-count')!;
  private readonly elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private readonly elTutorialBanner = document.getElementById('tutorial-banner')!;
  private readonly elTutorialTitle = document.getElementById('tutorial-step-title')!;
  private readonly elTutorialText = document.getElementById('tutorial-step-text')!;
  private readonly elCaseSubtitle = document.getElementById('case-subtitle')!;
  private readonly elBtnJwst = document.getElementById('btn-mode-jwst') as HTMLButtonElement;
  private readonly elBtnHwo = document.getElementById('btn-mode-hwo') as HTMLButtonElement;
  private readonly elBtnZoom = document.getElementById('btn-zoom') as HTMLButtonElement;
  private readonly elGasBar = document.getElementById('gas-bar')!;
  private readonly elGasHint = document.getElementById('gas-hint')!;
  private readonly elDossierStarName = document.getElementById('dossier-star-name')!;
  private readonly elCaseBriefing = document.getElementById('case-briefing')!;
  private readonly elUvLabel = document.getElementById('uv-label')!;
  private readonly elUvFill = document.getElementById('uv-fill')!;
  private readonly elContextGrid = document.getElementById('context-grid')!;
  private readonly elFindingsList = document.getElementById('findings-list')!;
  private readonly elReasonList = document.getElementById('reason-list')!;
  private readonly elGavelReadiness = document.getElementById('gavel-readiness')!;
  private readonly elBtnSlamGavel = document.getElementById('btn-slam-gavel') as HTMLButtonElement;
  private readonly elModalBackdrop = document.getElementById('modal-backdrop')!;
  private readonly elModalCard = document.getElementById('modal-card')!;
  private readonly elGavelFx = document.getElementById('gavel-fx')!;

  constructor() {
    const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    const specCanvas = document.getElementById('spectrum-canvas') as HTMLCanvasElement;
    this.planetCanvas = document.getElementById('planet-canvas') as HTMLCanvasElement;
    const pCtx = this.planetCanvas.getContext('2d');
    if (!pCtx) throw new Error('2D context unavailable for planet canvas');
    this.planetCtx = pCtx;

    this.bg = new CourtroomBackground(bgCanvas);
    this.spectrograph = new SpectrographRenderer(specCanvas);

    this.planetSheet.onload = () => {
      this.planetSheetReady = true;
      this.renderPlanetPreview();
    };
    this.planetSheet.src = 'assets/sprites/planets_sheet_4x2.png';

    this.buildGasButtons();
    this.bindEvents();
    this.registerWindowHandle();
    void this.hydrateSave();

    window.addEventListener('resize', () => {
      this.bg.resize();
      if (this.screen === 'playing') {
        this.spectrograph.resize();
      }
    });

    // Wait for fonts to be ready before crisp canvas label rendering
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (this.screen === 'playing') {
          this.spectrograph.resize();
        }
      });
    }

    this.lastTs = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  private getCurrentCase(): CaseDefinition {
    const idx = Math.max(0, Math.min(CASES.length - 1, this.save.currentCaseIndex));
    return CASES[idx];
  }

  private async hydrateSave(): Promise<void> {
    const loaded = await loadState<SaveData | null>(SAVE_KEY, null);
    if (loaded && typeof loaded === 'object' && Number.isFinite(loaded.currentCaseIndex)) {
      this.save = {
        ...structuredClone(DEFAULT_SAVE),
        ...loaded,
        currentCaseIndex: Math.max(0, Math.min(CASES.length - 1, Math.floor(loaded.currentCaseIndex))),
        reputation: Number.isFinite(loaded.reputation)
          ? Math.max(0, Math.min(100, loaded.reputation))
          : 100,
        score: Number.isFinite(loaded.score) ? Math.max(0, loaded.score) : 0,
        unlockedGlossaryIds: Array.isArray(loaded.unlockedGlossaryIds)
          ? loaded.unlockedGlossaryIds
          : [...DEFAULT_SAVE.unlockedGlossaryIds],
        seenConceptIds: Array.isArray(loaded.seenConceptIds) ? loaded.seenConceptIds : [],
        completedCases: Array.isArray(loaded.completedCases) ? loaded.completedCases : [],
      };
      if (this.save.currentCaseIndex > 0 || this.save.completedCases.length > 0) {
        this.hasExistingSave = true;
        this.elBtnContinue.classList.remove('hidden');
        this.elBtnContinue.textContent = `CONTINUE CASE ${this.save.currentCaseIndex}`;
      }
    }

    registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12000 });
    this.syncAudioButton();
  }

  private buildGasButtons(): void {
    this.elGasBar.innerHTML = '';
    for (const gasId of GAS_ORDER) {
      const def = GAS_DEFINITIONS[gasId];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gas-btn';
      btn.dataset.gas = gasId;
      btn.style.setProperty('--gas-color', def.color);
      btn.style.setProperty('--gas-glow', def.glow);
      btn.innerHTML = `<span class="gas-dot"></span><span>${def.formula}</span><span class="gas-name">${def.name}</span>`;
      btn.addEventListener('click', () => this.toggleGas(gasId));
      this.elGasBar.appendChild(btn);
    }
  }

  private bindEvents(): void {
    const startWithFresh = async () => {
      await this.audio.unlockAndStartBgm();
      this.audio.play('click');
      if (this.hasExistingSave) {
        this.save = structuredClone(DEFAULT_SAVE);
        await deleteState(SAVE_KEY);
      }
      this.enterCourtroom(0);
    };

    this.elBtnStart.addEventListener('click', () => void startWithFresh());
    this.elBtnContinue.addEventListener('click', async () => {
      await this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.enterCourtroom(this.save.currentCaseIndex);
    });

    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.audio.play('click');
      this.openGlossaryModal();
    });

    this.elBtnMute.addEventListener('click', async () => {
      await this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncAudioButton();
    });

    document.getElementById('btn-reset')!.addEventListener('click', async () => {
      this.audio.play('click');
      this.save = structuredClone(DEFAULT_SAVE);
      await deleteState(SAVE_KEY);
      this.enterCourtroom(0);
    });

    document.getElementById('btn-clear-gases')!.addEventListener('click', () => {
      this.audio.play('gasOff');
      this.activeGases.clear();
      this.syncGasButtons();
      this.syncSpectrograph();
      this.elGasHint.textContent =
        'All gas overlays cleared. Toggle any gas above to compare its barcode against the spectrum.';
      this.updateTutorialUI();
    });

    this.elBtnJwst.addEventListener('click', () => {
      if (this.instrumentMode === 'jwst') return;
      this.audio.play('click');
      this.instrumentMode = 'jwst';
      this.zoomed = false;
      this.syncInstrumentUI();
      this.syncSpectrograph();
    });

    this.elBtnHwo.addEventListener('click', () => {
      if (!this.save.hwoUnlocked) {
        this.audio.play('error');
        this.elGasHint.textContent =
          'The Habitable Worlds Observatory (HWO) High-Res Filter unlocks in Case 4!';
        return;
      }
      if (this.instrumentMode === 'hwo') return;
      this.audio.play('hwoUpgrade');
      this.instrumentMode = 'hwo';
      this.syncInstrumentUI();
      this.syncSpectrograph();
    });

    this.elBtnZoom.addEventListener('click', () => {
      if (!this.save.hwoUnlocked) return;
      this.audio.play('scan');
      if (this.instrumentMode !== 'hwo') {
        this.instrumentMode = 'hwo';
      }
      this.zoomed = !this.zoomed;
      this.syncInstrumentUI();
      this.syncSpectrograph();
    });

    document.querySelectorAll<HTMLButtonElement>('.exam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const examId = btn.dataset.exam as CrossExamId;
        this.runCrossExam(examId);
      });
    });

    document.querySelectorAll<HTMLButtonElement>('.verdict-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.play('click');
        this.selectedVerdict = btn.dataset.verdict as VerdictId;
        this.syncVerdictUI();
      });
    });

    this.elBtnSlamGavel.addEventListener('click', () => this.submitVerdict());

    // Keyboard shortcuts: Enter/Space on title screen, Escape to close modal,
    // Arrow/WASD to scan wavelength cursor across the spectrograph, 1-7 to toggle gas overlays
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        void startWithFresh();
        return;
      }
      if (e.key === 'Escape' && this.modalOpen) {
        this.closeModal();
        return;
      }
      if (this.screen !== 'playing' || this.modalOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.cursorNorm = Math.min(1, (this.cursorNorm ?? 0.25) + 0.06);
        this.spectrograph.setCursorNorm(this.cursorNorm);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.cursorNorm = Math.max(0, (this.cursorNorm ?? 0.5) - 0.06);
        this.spectrograph.setCursorNorm(this.cursorNorm);
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (this.activeGases.size === 0) {
          this.toggleGas('O2');
        } else {
          this.spectrograph.triggerScan(Array.from(this.activeGases));
        }
      } else if (e.key >= '1' && e.key <= '7') {
        const idx = Number(e.key) - 1;
        if (GAS_ORDER[idx]) this.toggleGas(GAS_ORDER[idx]);
      }
    });
  }

  private syncAudioButton(): void {
    this.elBtnMute.textContent = this.audio.isMuted() ? 'Sound: OFF' : 'Sound: ON';
  }

  private enterCourtroom(caseIndex: number): void {
    this.screen = 'playing';
    this.elTitleOverlay.classList.add('hidden');
    this.elGameShell.classList.remove('hidden');
    this.loadCase(caseIndex);
    requestAnimationFrame(() => {
      this.spectrograph.resize();
      this.renderPlanetPreview();
    });
  }

  private loadCase(index: number): void {
    const safeIdx = Math.max(0, Math.min(CASES.length - 1, index));
    this.save.currentCaseIndex = safeIdx;
    const c = CASES[safeIdx];

    if (safeIdx >= 4 && !this.save.hwoUnlocked) {
      this.save.hwoUnlocked = true;
    }

    this.activeGases.clear();
    this.completedExams.clear();
    this.instrumentMode = 'jwst';
    this.zoomed = false;
    this.selectedVerdict = null;
    this.selectedReasonId = null;

    // Header
    this.elHdrCaseNum.textContent = c.isTutorial
      ? 'TUTORIAL • CASE 0 / 5'
      : `CASE ${c.caseNumber} / 5`;
    this.elHdrPlanetName.textContent = c.planetName;
    this.elHdrStarPill.textContent = c.starType;
    this.elHdrStarPill.style.borderColor = c.starBadgeColor;
    this.elHdrStarPill.style.color = c.starBadgeColor;
    this.elCaseSubtitle.textContent = c.subtitle;

    // Dossier
    this.elDossierStarName.textContent = c.starName;
    this.elCaseBriefing.textContent = c.briefing;
    this.elUvLabel.textContent = c.uvLabel;
    this.elUvFill.style.width = `${c.uvFluxPercent}%`;
    this.elUvFill.className = `uv-fill ${c.uvStatus}`;

    this.elContextGrid.innerHTML = '';
    for (const card of c.contextCards) {
      const div = document.createElement('div');
      div.className = `ctx-card tone-${card.tone ?? 'neutral'}`;
      div.innerHTML = `<div class="ctx-label">${card.label}</div><div class="ctx-val">${card.value}</div>`;
      this.elContextGrid.appendChild(div);
    }

    // Findings reset
    document.querySelectorAll<HTMLButtonElement>('.exam-btn').forEach((b) => {
      b.classList.remove('audited');
    });
    this.elFindingsList.innerHTML =
      '<div class="findings-empty">No forensic tests run yet. Click a cross-examination check above to audit the atmosphere.</div>';

    // Reasoning options
    this.elReasonList.innerHTML = '';
    for (const opt of c.reasoningOptions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'reason-opt';
      btn.dataset.reason = opt.id;
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        this.audio.play('click');
        this.selectedReasonId = opt.id;
        this.syncVerdictUI();
      });
      this.elReasonList.appendChild(btn);
    }

    this.elGasHint.textContent =
      'Tap any gas button above to overlay its light-absorption barcode on the graph.';

    this.spectrograph.setCase(c);
    this.syncGasButtons();
    this.syncInstrumentUI();
    this.syncSpectrograph();
    this.syncVerdictUI();
    this.syncMetricsUI();
    this.renderPlanetPreview();
    this.updateTutorialUI();

    void saveState(SAVE_KEY, this.save);

    // Automatically trigger concept popup for newly introduced concepts
    if (c.introConceptId && !this.save.seenConceptIds.includes(c.introConceptId)) {
      this.triggerConceptPopup(c.introConceptId);
    }
  }

  private toggleGas(gasId: GasId): void {
    const def = GAS_DEFINITIONS[gasId];
    if (this.activeGases.has(gasId)) {
      this.activeGases.delete(gasId);
      this.audio.play('gasOff');
    } else {
      this.activeGases.add(gasId);
      this.audio.play('gasOn');
    }
    this.elGasHint.innerHTML = `<strong>${def.formula} (${def.name})</strong>: ${def.plainDefinition}`;
    this.syncGasButtons();
    this.syncSpectrograph();
    this.updateTutorialUI();
  }

  private syncGasButtons(): void {
    document.querySelectorAll<HTMLButtonElement>('.gas-btn').forEach((btn) => {
      const gid = btn.dataset.gas as GasId;
      btn.classList.toggle('active', this.activeGases.has(gid));
    });
  }

  private syncInstrumentUI(): void {
    const unlocked = this.save.hwoUnlocked;
    this.elBtnJwst.classList.toggle('active', this.instrumentMode === 'jwst');
    this.elBtnHwo.classList.toggle('locked', !unlocked);
    this.elBtnHwo.classList.toggle('hwo-active', unlocked && this.instrumentMode === 'hwo');
    this.elBtnHwo.textContent = unlocked ? 'HWO High-Res' : 'HWO (Case 4)';

    if (unlocked) {
      this.elBtnZoom.classList.remove('hidden');
      this.elBtnZoom.classList.toggle('active', this.zoomed);
      this.elBtnZoom.textContent = this.zoomed ? 'Band Zoom: ON' : 'Band Zoom: OFF';
    } else {
      this.elBtnZoom.classList.add('hidden');
    }
  }

  private syncSpectrograph(): void {
    this.spectrograph.setState(this.activeGases, this.instrumentMode, this.zoomed);
  }

  private runCrossExam(examId: CrossExamId): void {
    const c = this.getCurrentCase();
    const finding = c.crossExam[examId];
    this.audio.play('scan');

    const alreadyDone = this.completedExams.has(examId);
    this.completedExams.add(examId);

    const btn = document.querySelector<HTMLButtonElement>(`.exam-btn[data-exam="${examId}"]`);
    btn?.classList.add('audited');

    // Auto-flash the relevant gas bands on the spectrograph
    this.spectrograph.triggerScan(finding.highlightGases);

    if (!alreadyDone) {
      const empty = this.elFindingsList.querySelector('.findings-empty');
      empty?.remove();

      const card = document.createElement('div');
      card.className = `finding-card status-${finding.status}`;
      card.innerHTML = `
        <div class="finding-top">
          <span class="finding-name">${finding.title}</span>
          <span class="finding-badge">${finding.badge}</span>
        </div>
        <div class="finding-summary">${finding.summary}</div>
        <div class="finding-detail">${finding.detail}</div>
      `;
      this.elFindingsList.prepend(card);
    }

    this.updateTutorialUI();
  }

  private syncVerdictUI(): void {
    document.querySelectorAll<HTMLButtonElement>('.verdict-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.verdict === this.selectedVerdict);
    });
    document.querySelectorAll<HTMLButtonElement>('.reason-opt').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.reason === this.selectedReasonId);
    });

    const ready = Boolean(this.selectedVerdict && this.selectedReasonId);
    this.elBtnSlamGavel.disabled = !ready;
    if (!this.selectedVerdict) {
      this.elGavelReadiness.textContent = 'Step 1: Choose your verdict above.';
    } else if (!this.selectedReasonId) {
      this.elGavelReadiness.textContent = 'Step 2: Pick the scientific reason that backs your ruling.';
    } else {
      this.elGavelReadiness.textContent = 'Court is ready. Slam the gavel to enter your ruling!';
    }
  }

  private syncMetricsUI(): void {
    this.elHdrRepVal.textContent = `${this.save.reputation}%`;
    this.elHdrRepFill.style.width = `${this.save.reputation}%`;
    this.elHdrScoreVal.textContent = `${this.save.score}`;
    this.elGlossaryCount.textContent = `${this.save.unlockedGlossaryIds.length}/${GLOSSARY_ENTRIES.length}`;
  }

  private updateTutorialUI(): void {
    const c = this.getCurrentCase();
    document.querySelectorAll('.tutorial-pulse').forEach((el) => el.classList.remove('tutorial-pulse'));

    const info = getTutorialStep(Boolean(c.isTutorial), this.activeGases, this.completedExams);
    if (!info) {
      this.elTutorialBanner.classList.add('hidden');
      return;
    }

    this.elTutorialBanner.classList.remove('hidden');
    this.elTutorialTitle.textContent = info.title;
    this.elTutorialText.textContent = info.instruction;

    const target = document.querySelector(info.highlightSelector);
    target?.classList.add('tutorial-pulse');
  }

  private renderPlanetPreview(): void {
    const ctx = this.planetCtx;
    const w = this.planetCanvas.width;
    const h = this.planetCanvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!this.planetSheetReady || this.planetSheet.naturalWidth === 0) return;
    const c = this.getCurrentCase();
    const cellSize = 512;
    const sx = c.spriteCol * cellSize + 118;
    const sy = c.spriteRow * cellSize + 236;
    const sw = 276;
    ctx.drawImage(this.planetSheet, sx, sy, sw, sw, 2, 2, w - 4, h - 4);
  }

  private submitVerdict(): void {
    if (!this.selectedVerdict || !this.selectedReasonId) return;
    const c = this.getCurrentCase();
    const chosenReason = c.reasoningOptions.find((r) => r.id === this.selectedReasonId);
    const verdictMatch = this.selectedVerdict === c.correctVerdict;
    const reasonMatch = Boolean(chosenReason?.isCorrect && chosenReason.verdict === c.correctVerdict);
    const fullCorrect = verdictMatch && reasonMatch;

    this.audio.play('gavel');
    this.playGavelFx();

    let scoreEarned = 0;
    let repDelta = 0;
    if (fullCorrect) {
      const examBonus = this.completedExams.size * 50;
      const hwoBonus = c.requiresHwo && this.instrumentMode === 'hwo' ? 100 : 0;
      scoreEarned = 250 + examBonus + hwoBonus;
      repDelta = 5;
      this.save.score += scoreEarned;
      this.save.reputation = Math.min(100, this.save.reputation + repDelta);
      this.audio.play('success');
    } else if (verdictMatch && !reasonMatch) {
      scoreEarned = 100;
      repDelta = -5;
      this.save.score += scoreEarned;
      this.save.reputation = Math.max(20, this.save.reputation + repDelta);
      this.audio.play('error');
    } else {
      repDelta = -15;
      this.save.reputation = Math.max(15, this.save.reputation + repDelta);
      this.audio.play('error');
    }

    const existingIdx = this.save.completedCases.findIndex((o) => o.caseId === c.id);
    const outcome = {
      caseId: c.id,
      verdict: this.selectedVerdict,
      correct: fullCorrect,
      scoreEarned,
    };
    if (existingIdx >= 0) this.save.completedCases[existingIdx] = outcome;
    else this.save.completedCases.push(outcome);

    this.syncMetricsUI();
    void saveState(SAVE_KEY, this.save);

    setTimeout(() => {
      this.openDebriefModal(c, fullCorrect, verdictMatch, scoreEarned, repDelta);
    }, 340);
  }

  private playGavelFx(): void {
    this.elGavelFx.classList.remove('hidden');
    setTimeout(() => {
      this.elGavelFx.classList.add('hidden');
    }, 560);
  }

  private triggerConceptPopup(conceptId: string): void {
    const popup = CONCEPT_POPUPS[conceptId];
    if (!popup) return;

    if (!this.save.seenConceptIds.includes(conceptId)) {
      this.save.seenConceptIds.push(conceptId);
    }
    for (const gid of popup.glossaryIds) {
      if (!this.save.unlockedGlossaryIds.includes(gid)) {
        this.save.unlockedGlossaryIds.push(gid);
      }
    }
    this.syncMetricsUI();
    void saveState(SAVE_KEY, this.save);

    this.audio.play(conceptId === 'hwo_upgrade' ? 'hwoUpgrade' : 'popup');

    const bodyHtml = popup.body.map((p) => `<p class="modal-p">${p}</p>`).join('');
    this.openModal(`
      <div class="modal-badge">${popup.badge}</div>
      <h2 class="modal-title">${popup.title}</h2>
      ${bodyHtml}
      <div class="takeaway-box">${popup.takeaway}</div>
      <div class="modal-footer">
        <button id="modal-primary-btn" class="btn btn-primary" type="button">${popup.buttonLabel}</button>
      </div>
    `);
    document.getElementById('modal-primary-btn')!.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });
  }

  private openDebriefModal(
    c: CaseDefinition,
    fullCorrect: boolean,
    verdictMatch: boolean,
    scoreEarned: number,
    repDelta: number,
  ): void {
    const isLastCase = this.save.currentCaseIndex >= CASES.length - 1;
    const headline = fullCorrect
      ? 'RULING UPHELD — SOUND SCIENCE!'
      : verdictMatch
        ? 'RIGHT VERDICT — CHECK YOUR REASONING!'
        : 'RULING OVERRULED BY PEER REVIEW!';
    const deltaText = fullCorrect
      ? `+${scoreEarned} PTS  •  CONFIDENCE ${repDelta >= 0 ? '+' : ''}${repDelta}%`
      : `${scoreEarned > 0 ? `+${scoreEarned} PTS • ` : ''}CONFIDENCE ${repDelta}%`;

    const debriefCopy = fullCorrect
      ? c.debriefCorrect
      : verdictMatch
        ? `You picked the right verdict, but double-check the scientific explanation! ${c.debriefCorrect}`
        : c.debriefWrong;

    const nextLabel = isLastCase ? 'VIEW FINAL COURT RECORD' : `NEXT CASE (${c.caseNumber + 1} / 5)`;

    this.openModal(`
      <div class="debrief-head">
        <img src="assets/sprites/gavel_emblem.png" alt="Court Seal" class="debrief-emblem" />
        <div>
          <div class="modal-badge">${c.planetName.toUpperCase()} • BENCH DEBRIEF</div>
          <h2 class="modal-title" style="margin-bottom:4px;">${headline}</h2>
          <div class="debrief-delta ${fullCorrect ? '' : 'wrong'}">${deltaText}</div>
        </div>
      </div>
      <p class="modal-p">${debriefCopy}</p>
      <div class="realworld-box">
        <strong>Real-World Astrobiology:</strong> ${c.realWorldConnection}
      </div>
      <div class="modal-footer">
        ${
          !fullCorrect
            ? '<button id="btn-retry-case" class="btn btn-secondary" type="button">Retry This Case</button>'
            : ''
        }
        <button id="btn-next-case" class="btn btn-primary" type="button">${nextLabel}</button>
      </div>
    `);

    document.getElementById('btn-retry-case')?.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
      this.loadCase(this.save.currentCaseIndex);
    });

    document.getElementById('btn-next-case')!.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
      if (isLastCase) {
        this.openCampaignSummary();
      } else {
        this.loadCase(this.save.currentCaseIndex + 1);
      }
    });
  }

  private openCampaignSummary(): void {
    this.screen = 'summary';
    const passed = this.save.completedCases.filter((o) => o.correct).length;
    const rank =
      passed >= 6
        ? 'Chief Justice of Astrobiology'
        : passed >= 4
          ? 'Senior Exoplanet Auditor'
          : 'Junior Spectral Magistrate';

    this.openModal(`
      <div class="debrief-head">
        <img src="assets/sprites/gavel_emblem.png" alt="Court Seal" class="debrief-emblem" />
        <div>
          <div class="modal-badge">SESSION COMPLETE • FINAL DOCKET</div>
          <h2 class="modal-title" style="margin-bottom:4px;">${rank}</h2>
          <div class="debrief-delta">${passed} / ${CASES.length} Cases Mastered  •  ${this.save.score} PTS  •  ${this.save.reputation}% Confidence</div>
        </div>
      </div>
      <p class="modal-p">
        You have audited six exoplanet atmospheres—separating true O₂ + CH₄ chemical disequilibrium from Red Dwarf UV photolysis, volcanic SO₂ plumes, dry-world CO₂ splitting, and hazy inconclusive signals!
      </p>
      <div class="takeaway-box">
        <strong>Core Lesson Mastered:</strong> Oxygen alone is never proof of life. Real astrobiologists pair space-telescope spectra (JWST &amp; HWO) with starlight, geology, and disequilibrium checks before making history.
      </div>
      <div class="modal-footer">
        <button id="btn-review-glossary" class="btn btn-secondary" type="button">Open Astro-Glossary</button>
        <button id="btn-play-again" class="btn btn-primary" type="button">Start New Trial</button>
      </div>
    `);

    document.getElementById('btn-review-glossary')!.addEventListener('click', () => {
      this.audio.play('click');
      this.openGlossaryModal();
    });
    document.getElementById('btn-play-again')!.addEventListener('click', async () => {
      this.audio.play('click');
      this.closeModal();
      this.save = structuredClone(DEFAULT_SAVE);
      await deleteState(SAVE_KEY);
      this.screen = 'playing';
      this.loadCase(0);
    });
  }

  private openGlossaryModal(): void {
    const itemsHtml = GLOSSARY_ENTRIES.map((entry) => {
      const unlocked = this.save.unlockedGlossaryIds.includes(entry.id);
      if (!unlocked) {
        return `
          <div class="glossary-item locked">
            <div class="glossary-top">
              <span class="glossary-term">${entry.term}</span>
              <span class="glossary-tag">LOCKED</span>
            </div>
            <div class="glossary-def">Unlocks automatically when you reach this concept in an upcoming case.</div>
          </div>
        `;
      }
      return `
        <div class="glossary-item">
          <div class="glossary-top">
            <span class="glossary-term">${entry.term}</span>
            <span class="glossary-tag">${entry.shortTag}</span>
          </div>
          <div class="glossary-def">${entry.plainDefinition}</div>
          <div class="glossary-real">Real-world link: ${entry.realWorldNote}</div>
        </div>
      `;
    }).join('');

    this.openModal(`
      <div class="modal-badge">ASTRO-GLOSSARY • PLAIN-ENGLISH REFERENCE</div>
      <h2 class="modal-title">Courtroom Science Dictionary (${this.save.unlockedGlossaryIds.length}/${GLOSSARY_ENTRIES.length})</h2>
      <div class="glossary-list">${itemsHtml}</div>
      <div class="modal-footer">
        <button id="btn-close-glossary" class="btn btn-primary" type="button">Back to Bench</button>
      </div>
    `);
    document.getElementById('btn-close-glossary')!.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });
  }

  private openModal(html: string): void {
    this.elModalCard.innerHTML = html;
    this.elModalBackdrop.classList.remove('hidden');
    this.modalOpen = true;
  }

  private closeModal(): void {
    this.elModalBackdrop.classList.add('hidden');
    this.modalOpen = false;
  }

  private step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.simTime += clampedDt;
    this.bg.update(clampedDt);
    this.bg.render(this.screen === 'title');
    if (this.screen === 'playing') {
      this.spectrograph.update(clampedDt);
      this.spectrograph.render();
    }
  }

  private loop(ts: number): void {
    const dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    this.step(dt);
    requestAnimationFrame((next) => this.loop(next));
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const c = self.getCurrentCase();
        const tut = getTutorialStep(Boolean(c.isTutorial), self.activeGases, self.completedExams);
        return {
          screen: self.screen,
          score: self.save.score,
          reputation: self.save.reputation,
          lives: Math.max(1, Math.ceil(self.save.reputation / 25)),
          caseIndex: self.save.currentCaseIndex,
          caseId: c.id,
          instrumentMode: self.instrumentMode,
          hwoUnlocked: self.save.hwoUnlocked,
          tutorialStep: tut ? tut.step : 0,
          activeGases: Array.from(self.activeGases),
          completedExams: Array.from(self.completedExams),
          selectedVerdict: self.selectedVerdict,
          selectedReasonId: self.selectedReasonId,
          player: { x: Math.round((self.cursorNorm ?? 0) * 1000), y: self.activeGases.size },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      jumpToCase(index: number) {
        if (self.screen === 'title') {
          self.enterCourtroom(index);
        } else {
          self.closeModal();
          self.loadCase(index);
        }
      },
    };
  }
}

new SpectrumOnTrialGame();
