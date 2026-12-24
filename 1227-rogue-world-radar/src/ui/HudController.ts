import {
  BINARY_PAIRS,
  INSTRUMENTS,
  POPUP_CONCEPTS,
  SECTORS,
  TUTORIAL_STEPS,
  VOCABULARY,
} from '../data/astronomyData';
import type { RadarScene } from '../scenes/RadarScene';
import type { AudioSystem } from '../systems/audio';
import { gameEvents } from '../systems/events';
import { persistSurveySave, resetSurveySave } from '../systems/storage';
import type {
  BinaryPairData,
  CalibrationSnapshot,
  InstrumentId,
  OriginHypothesis,
  PopupConceptId,
  SaveState,
  SectorId,
} from '../types';

export class HudController {
  private save: SaveState;
  private hasExistingProgress: boolean;
  private scene: RadarScene;
  private audio: AudioSystem;

  private activeModal: string | null = null;
  private activeSpectralPair: BinaryPairData | null = null;
  private spectralSolved = false;
  private toastTimer: number | null = null;
  private isCoarsePointer = false;
  private wavePhase = 0;

  // Cached DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnNewSurvey = document.getElementById('btn-new-survey') as HTMLButtonElement;
  private btnTitleMute = document.getElementById('btn-title-mute') as HTMLButtonElement;

  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudSector = document.getElementById('hud-sector')!;
  private hudProgress = document.getElementById('hud-progress')!;
  private hudData = document.getElementById('hud-data')!;
  private hudPapers = document.getElementById('hud-papers')!;

  private btnInstFilter = document.getElementById('btn-inst-filter') as HTMLButtonElement;
  private btnInstHeatmap = document.getElementById('btn-inst-heatmap') as HTMLButtonElement;
  private btnInstTracer = document.getElementById('btn-inst-tracer') as HTMLButtonElement;
  private btnLab = document.getElementById('btn-lab') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutorialStepLabel = document.getElementById('tutorial-step-label')!;
  private tutorialText = document.getElementById('tutorial-text')!;
  private btnSkipTutorial = document.getElementById('btn-skip-tutorial') as HTMLButtonElement;

  private distortionAlert = document.getElementById('distortion-alert')!;
  private calPanel = document.getElementById('calibration-panel')!;
  private calPairName = document.getElementById('cal-pair-name')!;
  private calWavelength = document.getElementById('cal-wavelength')!;
  private waveCanvas = document.getElementById('wave-canvas') as HTMLCanvasElement;
  private freqSlider = document.getElementById('freq-slider') as HTMLInputElement;
  private btnFreqDown = document.getElementById('btn-freq-down') as HTMLButtonElement;
  private btnFreqUp = document.getElementById('btn-freq-up') as HTMLButtonElement;
  private lockBarFill = document.getElementById('lock-bar-fill')!;
  private lockBarPct = document.getElementById('lock-bar-pct')!;
  private radarHintBar = document.getElementById('radar-hint-bar')!;

  private spectralModal = document.getElementById('spectral-modal')!;
  private specTitle = document.getElementById('spec-title')!;
  private specMassA = document.getElementById('spec-mass-a')!;
  private specMassB = document.getElementById('spec-mass-b')!;
  private specMassBarA = document.getElementById('spec-mass-bar-a')!;
  private specMassBarB = document.getElementById('spec-mass-bar-b')!;
  private specMassRatio = document.getElementById('spec-mass-ratio')!;
  private specSeparation = document.getElementById('spec-separation')!;
  private specEccentricity = document.getElementById('spec-eccentricity')!;
  private specGasChart = document.getElementById('spec-gas-chart')!;
  private specAnomalyBox = document.getElementById('spec-anomaly-box')!;
  private btnHypFrag = document.getElementById('btn-hyp-frag') as HTMLButtonElement;
  private btnHypScat = document.getElementById('btn-hyp-scat') as HTMLButtonElement;
  private specFeedback = document.getElementById('spec-feedback')!;
  private specContinueRow = document.getElementById('spec-continue-row')!;
  private btnSpecContinue = document.getElementById('btn-spec-continue') as HTMLButtonElement;
  private btnCloseSpectral = document.getElementById('btn-close-spectral') as HTMLButtonElement;

  private labModal = document.getElementById('lab-modal')!;
  private labDataSummary = document.getElementById('lab-data-summary')!;
  private labSectorsGrid = document.getElementById('lab-sectors-grid')!;
  private labInstrumentsGrid = document.getElementById('lab-instruments-grid')!;
  private btnCloseLab = document.getElementById('btn-close-lab') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnCloseGlossary = document.getElementById('btn-close-glossary') as HTMLButtonElement;

  private popupModal = document.getElementById('popup-modal')!;
  private popupTitle = document.getElementById('popup-title')!;
  private popupBody = document.getElementById('popup-body')!;
  private btnClosePopup = document.getElementById('btn-close-popup') as HTMLButtonElement;

  private vocabTooltip = document.getElementById('vocab-tooltip')!;
  private vocabTipTitle = document.getElementById('vocab-tip-title')!;
  private vocabTipBody = document.getElementById('vocab-tip-body')!;
  private toastBanner = document.getElementById('toast-banner')!;

  private started = false;

  constructor(
    save: SaveState,
    hasExistingProgress: boolean,
    scene: RadarScene,
    audio: AudioSystem,
  ) {
    this.save = save;
    this.hasExistingProgress = hasExistingProgress;
    this.scene = scene;
    this.audio = audio;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.bindDomEvents();
    this.bindGameEvents();
    this.populateGlossary();
    this.syncTitleButtons();
    this.syncMuteLabels();
    this.updateHintBar();
  }

  getSave(): SaveState {
    return this.save;
  }

  getActiveModal(): string | null {
    return this.activeModal;
  }

  isStarted(): boolean {
    return this.started;
  }

  private bindDomEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.startSurvey();
    });

    this.btnNewSurvey.addEventListener('click', async () => {
      this.save = await resetSurveySave();
      this.hasExistingProgress = false;
      this.scene.loadSector(this.save.currentSector);
      this.startSurvey();
    });

    const onMuteClick = () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.syncMuteLabels();
    };
    this.btnTitleMute.addEventListener('click', onMuteClick);
    this.btnMute.addEventListener('click', onMuteClick);

    // Wavelength tuner controls
    this.freqSlider.addEventListener('input', () => {
      this.scene.setReceiverWavelength(parseFloat(this.freqSlider.value));
    });
    this.btnFreqDown.addEventListener('click', () => {
      this.audio.playSfx('click', { volume: 0.4 });
      const next = this.scene.getReceiverWavelength() - 0.15;
      this.scene.setReceiverWavelength(next);
      this.freqSlider.value = this.scene.getReceiverWavelength().toFixed(2);
    });
    this.btnFreqUp.addEventListener('click', () => {
      this.audio.playSfx('click', { volume: 0.4 });
      const next = this.scene.getReceiverWavelength() + 0.15;
      this.scene.setReceiverWavelength(next);
      this.freqSlider.value = this.scene.getReceiverWavelength().toFixed(2);
    });

    // Instrument toggles
    this.btnInstFilter.addEventListener('click', () => this.toggleInstrument('spectroscopic_filter'));
    this.btnInstHeatmap.addEventListener('click', () => this.toggleInstrument('heat_map'));
    this.btnInstTracer.addEventListener('click', () => this.toggleInstrument('trajectory_tracer'));

    // Modals
    this.btnLab.addEventListener('click', () => {
      this.audio.playSfx('click', { volume: 0.45 });
      this.openLabModal();
    });
    this.btnCloseLab.addEventListener('click', () => this.closeAllModals());

    this.btnGlossary.addEventListener('click', () => {
      this.audio.playSfx('click', { volume: 0.45 });
      this.openGlossaryModal();
    });
    this.btnCloseGlossary.addEventListener('click', () => this.closeAllModals());

    this.btnCloseSpectral.addEventListener('click', () => this.closeAllModals());
    this.btnSpecContinue.addEventListener('click', () => this.closeAllModals());

    this.btnHypFrag.addEventListener('click', () => this.submitClassification('fragmentation'));
    this.btnHypScat.addEventListener('click', () => this.submitClassification('scattering'));

    this.btnClosePopup.addEventListener('click', () => {
      this.audio.playSfx('click', { volume: 0.4 });
      this.closeAllModals();
    });

    this.btnSkipTutorial.addEventListener('click', () => {
      this.audio.playSfx('click', { volume: 0.4 });
      this.save.tutorialComplete = true;
      this.save.tutorialStep = 4;
      this.syncHud();
      void persistSurveySave(this.save);
    });

    // Accessible Vocabulary Tooltip delegation (hover on desktop, tap on mobile/desktop)
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      const vocabEl = target?.closest?.('.vocab-term') as HTMLElement | null;
      if (vocabEl) {
        e.stopPropagation();
        this.showVocabTooltip(vocabEl);
        return;
      }
      if (!target?.closest?.('#vocab-tooltip')) {
        this.hideVocabTooltip();
      }
    });

    document.addEventListener('mouseover', (e) => {
      if (this.isCoarsePointer) return;
      const target = e.target as HTMLElement | null;
      const vocabEl = target?.closest?.('.vocab-term') as HTMLElement | null;
      if (vocabEl) {
        this.showVocabTooltip(vocabEl);
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (this.isCoarsePointer) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('.vocab-term')) {
        this.hideVocabTooltip();
      }
    });
  }

  private bindGameEvents(): void {
    gameEvents.on('calibration:update', (snap) => this.renderCalibration(snap));
    gameEvents.on('pair:locked', (pair) => this.openSpectralModal(pair));
    gameEvents.on('popup:trigger', (conceptId) => this.triggerConceptPopup(conceptId));
    gameEvents.on('tutorial:advance', (minStep) => this.advanceTutorial(minStep));
    gameEvents.on('toast:show', (msg) => this.showToast(msg));
  }

  private syncTitleButtons(): void {
    if (this.hasExistingProgress) {
      this.btnStart.textContent = 'Continue Survey';
      this.btnNewSurvey.classList.remove('hidden');
    } else {
      this.btnStart.textContent = 'Start Infrared Survey';
      this.btnNewSurvey.classList.add('hidden');
    }
  }

  private syncMuteLabels(): void {
    const label = this.audio.isMuted() ? 'Sound: OFF' : 'Sound: ON';
    this.btnTitleMute.textContent = label;
    this.btnMute.textContent = label;
  }

  private updateHintBar(): void {
    if (this.isCoarsePointer) {
      this.radarHintBar.textContent =
        'Drag on the nebula to steer • Tap teal terms for definitions • Dodge dark dust clouds';
    } else {
      this.radarHintBar.textContent =
        'WASD / Arrows or Drag to steer • Q / E or Slider to tune receiver • Click teal terms for definitions';
    }
  }

  startSurvey(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('click', { volume: 0.5 });
    this.started = true;
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
    this.scene.setPlaying(true);
    this.scene.setPaused(false);
    this.syncHud();
  }

  syncHud(): void {
    const sectorCfg = SECTORS.find((s) => s.id === this.save.currentSector) ?? SECTORS[0];
    const sectorPairs = BINARY_PAIRS.filter((p) => p.sectorId === this.save.currentSector);
    const sectorDone = sectorPairs.filter((p) => this.save.analyzedPairIds.includes(p.id)).length;
    const papersPublished = Math.max(0, this.save.unlockedSectors.length - 1);

    this.hudSector.textContent = sectorCfg.name;
    this.hudProgress.textContent = `${sectorDone} / ${sectorPairs.length}`;
    this.hudData.textContent = `${this.save.researchData}`;
    this.hudPapers.textContent = `${papersPublished} / ${SECTORS.length - 1}`;

    // Instrument toggle buttons
    this.syncInstrumentButton(this.btnInstFilter, 'spectroscopic_filter', 'Filter');
    this.syncInstrumentButton(this.btnInstHeatmap, 'heat_map', 'Heat Map');
    this.syncInstrumentButton(this.btnInstTracer, 'trajectory_tracer', 'Trajectories');

    // Tutorial banner
    if (!this.save.tutorialComplete && this.save.tutorialStep < TUTORIAL_STEPS.length) {
      const def = TUTORIAL_STEPS[this.save.tutorialStep];
      this.tutorialStepLabel.textContent = def.label;
      this.tutorialText.innerHTML = this.isCoarsePointer ? def.touchHtml : def.desktopHtml;
      this.tutorialBanner.classList.remove('hidden');
    } else {
      this.tutorialBanner.classList.add('hidden');
    }
  }

  private syncInstrumentButton(btn: HTMLButtonElement, id: InstrumentId, label: string): void {
    if (!this.save.unlockedInstruments.includes(id)) {
      btn.classList.add('hidden');
      return;
    }
    btn.classList.remove('hidden');
    const active = this.save.activeInstruments[id];
    btn.textContent = `${label}: ${active ? 'ON' : 'OFF'}`;
    btn.classList.toggle('btn-active', active);
    btn.classList.toggle('btn-ghost', !active);
  }

  private toggleInstrument(id: InstrumentId): void {
    if (!this.save.unlockedInstruments.includes(id)) return;
    this.audio.playSfx('click', { volume: 0.45 });
    this.save.activeInstruments[id] = !this.save.activeInstruments[id];
    this.syncHud();
    void persistSurveySave(this.save);
  }

  private advanceTutorial(minStep: number): void {
    if (this.save.tutorialComplete) return;
    if (minStep > this.save.tutorialStep) {
      this.save.tutorialStep = minStep;
      this.syncHud();
      void persistSurveySave(this.save);
    }
  }

  private renderCalibration(snap: CalibrationSnapshot): void {
    if (!this.started) return;

    this.distortionAlert.classList.toggle('hidden', !snap.inDust);

    if (!snap.pair || this.activeModal !== null) {
      this.calPanel.classList.add('hidden');
      return;
    }

    this.calPanel.classList.remove('hidden');
    this.calPairName.textContent = `Calibrating: ${snap.pair.designation}`;
    this.calWavelength.textContent = `Receiver: ${snap.receiverWavelength.toFixed(2)} µm | Target: ${snap.pair.targetWavelength.toFixed(2)} µm`;

    if (document.activeElement !== this.freqSlider) {
      this.freqSlider.value = snap.receiverWavelength.toFixed(2);
    }

    const pct = Math.round(snap.lockProgress * 100);
    this.lockBarFill.style.width = `${pct}%`;
    this.lockBarPct.textContent = `${pct}%`;

    this.drawWaveform(snap.pair.targetWavelength, snap.receiverWavelength, snap.inDust, snap.alignmentQuality);
  }

  private drawWaveform(targetWl: number, receiverWl: number, inDust: boolean, quality: number): void {
    const ctx = this.waveCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.waveCanvas.width;
    const h = this.waveCanvas.height;
    this.wavePhase += 0.14;

    ctx.clearRect(0, 0, w, h);

    // Center baseline
    ctx.strokeStyle = 'rgba(246, 201, 112, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const drawSine = (wl: number, color: string, width: number, noiseAmp: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      const freq = 0.015 + wl * 0.014;
      for (let x = 0; x <= w; x += 4) {
        const jitter = noiseAmp > 0 ? Math.sin(x * 0.7 + this.wavePhase * 3.1) * noiseAmp : 0;
        const y = h / 2 + Math.sin(x * freq + this.wavePhase) * (h * 0.32) + jitter;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    const filterOn = this.save.activeInstruments.spectroscopic_filter;
    const noise = inDust ? (filterOn ? 2.2 : 8.5) : 0;

    // Target cyan infrared waveform
    drawSine(targetWl, 'rgba(109, 232, 216, 0.85)', 2.4, noise);
    // Player golden receiver waveform
    drawSine(receiverWl, quality > 0.72 ? '#ffe4a3' : '#f274a8', 2.4, 0);
  }

  openSpectralModal(pair: BinaryPairData): void {
    this.activeSpectralPair = pair;
    this.spectralSolved = this.save.analyzedPairIds.includes(pair.id);
    this.activeModal = 'spectral';
    this.scene.setPaused(true);

    const ratio = pair.massSecondaryMj / pair.massPrimaryMj;
    const totalMass = pair.massPrimaryMj + pair.massSecondaryMj;
    const pctA = Math.round((pair.massPrimaryMj / totalMass) * 100);
    const pctB = 100 - pctA;

    this.specTitle.textContent = `Spectral Breakdown: ${pair.designation}`;
    this.specMassA.textContent = `${pair.massPrimaryMj.toFixed(1)} M_J`;
    this.specMassB.textContent = `${pair.massSecondaryMj.toFixed(1)} M_J`;
    this.specMassBarA.style.width = `${pctA}%`;
    this.specMassBarB.style.width = `${pctB}%`;
    this.specMassRatio.textContent = `${ratio.toFixed(2)} (${ratio >= 0.65 ? 'Similar' : 'Unequal'})`;
    this.specSeparation.textContent = `${pair.separationAU} AU (${pair.separationAU >= 100 ? 'Wide' : 'Tight'})`;
    this.specEccentricity.textContent = `${pair.eccentricity.toFixed(2)} (${pair.eccentricity >= 0.45 ? 'Stretched' : 'Calm'})`;

    // Render chemical gas breakdown
    this.specGasChart.innerHTML = pair.gases
      .map(
        (g) => `
      <div class="gas-row">
        <div class="gas-label-line">
          <span>${g.name} (${g.formula})${g.isRareAnomaly ? ' ★' : ''}</span>
          <strong style="color:${g.color}">${g.percent}%</strong>
        </div>
        <div class="gas-track">
          <div class="gas-fill" style="width:${g.percent}%; background:${g.color};"></div>
        </div>
      </div>`,
      )
      .join('');

    if (pair.anomalyName) {
      this.specAnomalyBox.innerHTML = `<strong>Atmospheric Anomaly Bonus (+${pair.anomalyBonus} Data):</strong> Detected <span class="vocab-term" data-term="volatile_anomaly">${pair.anomalyName}</span>!`;
      this.specAnomalyBox.classList.remove('hidden');
      this.audio.playSfx('anomaly', { volume: 0.55 });
    } else {
      this.specAnomalyBox.classList.add('hidden');
    }

    this.specFeedback.classList.add('hidden');
    this.specContinueRow.classList.add('hidden');
    this.btnHypFrag.disabled = false;
    this.btnHypScat.disabled = false;

    this.spectralModal.classList.remove('hidden');
    this.calPanel.classList.add('hidden');
  }

  private submitClassification(choice: OriginHypothesis): void {
    const pair = this.activeSpectralPair;
    if (!pair || this.spectralSolved) return;

    if (choice === pair.origin) {
      this.spectralSolved = true;
      this.btnHypFrag.disabled = true;
      this.btnHypScat.disabled = true;

      const tracerBonus = this.save.activeInstruments.trajectory_tracer
        ? Math.round(pair.baseReward * 0.25)
        : 0;
      const earned = pair.baseReward + pair.anomalyBonus + tracerBonus;

      if (!this.save.analyzedPairIds.includes(pair.id)) {
        this.save.analyzedPairIds.push(pair.id);
        this.save.researchData += earned;
        this.save.totalScore += earned;
      }

      if (!this.save.tutorialComplete) {
        this.save.tutorialComplete = true;
        this.save.tutorialStep = 4;
      }

      this.audio.playSfx('success', { volume: 0.65 });

      const bonusParts: string[] = [];
      if (pair.anomalyBonus > 0) bonusParts.push(`+${pair.anomalyBonus} Anomaly`);
      if (tracerBonus > 0) bonusParts.push(`+${tracerBonus} Trajectory Tracer`);
      const bonusStr = bonusParts.length > 0 ? ` (${bonusParts.join(', ')})` : '';

      this.specFeedback.className = 'feedback-box success';
      this.specFeedback.innerHTML = `<strong>+${earned} Research Data${bonusStr}!</strong><br/>${pair.explanation}`;
      this.specFeedback.classList.remove('hidden');
      this.specContinueRow.classList.remove('hidden');

      this.syncHud();
      void persistSurveySave(this.save);
    } else {
      this.audio.playSfx('retry', { volume: 0.55 });
      const ratio = (pair.massSecondaryMj / pair.massPrimaryMj).toFixed(2);
      const hint =
        pair.origin === 'fragmentation'
          ? `Look closely at the clues: the Binary Separation is wide (${pair.separationAU} AU) and the Mass Ratio is high (${ratio}), like tiny twin stars forming from one gas cloud.`
          : `Check the clues again: the Binary Separation is tight (${pair.separationAU} AU), the orbit is stretched (${pair.eccentricity.toFixed(2)}), and the Mass Ratio is unequal (${ratio})—typical of an ejected planetary pair.`;

      this.specFeedback.className = 'feedback-box retry';
      this.specFeedback.innerHTML = `<strong>Not quite — check the evidence!</strong><br/>${hint}`;
      this.specFeedback.classList.remove('hidden');
    }
  }

  private openLabModal(): void {
    this.activeModal = 'lab';
    this.scene.setPaused(true);
    this.renderLabModal();
    this.labModal.classList.remove('hidden');
  }

  private renderLabModal(): void {
    this.labDataSummary.textContent = `Research Data Available: ${this.save.researchData} | Total Surveyed: ${this.save.analyzedPairIds.length} / ${BINARY_PAIRS.length}`;

    this.labSectorsGrid.innerHTML = SECTORS.map((sec) => {
      const unlocked = this.save.unlockedSectors.includes(sec.id);
      const isCurrent = this.save.currentSector === sec.id;
      const secPairs = BINARY_PAIRS.filter((p) => p.sectorId === sec.id);
      const secDone = secPairs.filter((p) => this.save.analyzedPairIds.includes(p.id)).length;
      const canAfford = this.save.researchData >= sec.unlockCost;

      let actionHtml = '';
      if (isCurrent) {
        actionHtml = `<button class="btn btn-active btn-sm" disabled>Active Sector</button>`;
      } else if (unlocked) {
        actionHtml = `<button class="btn btn-gold btn-sm" data-travel-sector="${sec.id}">Survey Sector</button>`;
      } else {
        actionHtml = `<button class="btn btn-gold btn-sm" data-unlock-sector="${sec.id}" ${canAfford ? '' : 'disabled'}>Publish Paper (${sec.unlockCost} Data)</button>`;
      }

      return `
        <div class="lab-card ${unlocked ? 'unlocked' : ''}">
          <div>
            <h5>${sec.name}</h5>
            <p style="color:var(--rose-bright);font-weight:700;margin-bottom:4px;">${sec.subtitle} • ${secDone}/${secPairs.length} Pairs</p>
            <p>${sec.description}</p>
            ${sec.paperTitle && !unlocked ? `<p style="color:var(--gold);margin-top:6px;"><em>${sec.paperTitle}</em></p>` : ''}
          </div>
          <div>${actionHtml}</div>
        </div>
      `;
    }).join('');

    this.labInstrumentsGrid.innerHTML = INSTRUMENTS.map((inst) => {
      const unlocked = this.save.unlockedInstruments.includes(inst.id);
      const active = this.save.activeInstruments[inst.id];
      const canAfford = this.save.researchData >= inst.cost;

      let actionHtml = '';
      if (unlocked) {
        actionHtml = `<button class="btn ${active ? 'btn-active' : 'btn-ghost'} btn-sm" data-toggle-inst="${inst.id}">${active ? 'Enabled (ON)' : 'Disabled (OFF)'}</button>`;
      } else {
        actionHtml = `<button class="btn btn-gold btn-sm" data-buy-inst="${inst.id}" ${canAfford ? '' : 'disabled'}>Unlock (${inst.cost} Data)</button>`;
      }

      return `
        <div class="lab-card ${unlocked ? 'unlocked' : ''}">
          <div>
            <h5>${inst.name}</h5>
            <p>${inst.description}</p>
          </div>
          <div>${actionHtml}</div>
        </div>
      `;
    }).join('');

    // Wire dynamic lab buttons
    this.labSectorsGrid.querySelectorAll<HTMLButtonElement>('[data-travel-sector]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const secId = btn.dataset.travelSector as SectorId;
        this.audio.playSfx('click', { volume: 0.5 });
        this.save.currentSector = secId;
        this.scene.loadSector(secId);
        this.syncHud();
        void persistSurveySave(this.save);
        this.closeAllModals();
        this.showToast(`Arrived at ${SECTORS.find((s) => s.id === secId)?.name ?? secId}`);
      });
    });

    this.labSectorsGrid.querySelectorAll<HTMLButtonElement>('[data-unlock-sector]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const secId = btn.dataset.unlockSector as SectorId;
        const sec = SECTORS.find((s) => s.id === secId);
        if (!sec || this.save.researchData < sec.unlockCost) return;
        this.save.researchData -= sec.unlockCost;
        if (!this.save.unlockedSectors.includes(secId)) {
          this.save.unlockedSectors.push(secId);
        }
        this.save.currentSector = secId;
        this.audio.playSfx('publish', { volume: 0.65 });
        this.scene.loadSector(secId);
        this.syncHud();
        void persistSurveySave(this.save);
        this.closeAllModals();
        this.showToast(`Published Paper! Unlocked ${sec.name}`);
      });
    });

    this.labInstrumentsGrid.querySelectorAll<HTMLButtonElement>('[data-buy-inst]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const instId = btn.dataset.buyInst as InstrumentId;
        const inst = INSTRUMENTS.find((i) => i.id === instId);
        if (!inst || this.save.researchData < inst.cost) return;
        this.save.researchData -= inst.cost;
        if (!this.save.unlockedInstruments.includes(instId)) {
          this.save.unlockedInstruments.push(instId);
        }
        this.save.activeInstruments[instId] = true;
        this.audio.playSfx('publish', { volume: 0.6 });
        this.syncHud();
        void persistSurveySave(this.save);
        this.closeAllModals();
        this.triggerConceptPopup(inst.popupId);
      });
    });

    this.labInstrumentsGrid.querySelectorAll<HTMLButtonElement>('[data-toggle-inst]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const instId = btn.dataset.toggleInst as InstrumentId;
        this.toggleInstrument(instId);
        this.renderLabModal();
      });
    });
  }

  private openGlossaryModal(): void {
    this.activeModal = 'glossary';
    this.scene.setPaused(true);
    this.glossaryModal.classList.remove('hidden');
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = Object.values(VOCABULARY)
      .map(
        (entry) => `
      <div class="glossary-item">
        <strong>${entry.term}</strong>
        <span>${entry.definition}</span>
      </div>`,
      )
      .join('');
  }

  private triggerConceptPopup(conceptId: PopupConceptId): void {
    if (this.save.seenPopups.includes(conceptId)) return;
    if (this.activeModal !== null) return;
    const def = POPUP_CONCEPTS[conceptId];
    if (!def) return;

    this.save.seenPopups.push(conceptId);
    void persistSurveySave(this.save);

    this.activeModal = 'popup';
    this.scene.setPaused(true);
    this.popupTitle.textContent = def.title;
    this.popupBody.innerHTML = def.html;
    this.popupModal.classList.remove('hidden');
  }

  closeAllModals(): void {
    const wasSpectralSolved = this.activeModal === 'spectral' && this.spectralSolved;
    const lastPairHadAnomaly = Boolean(this.activeSpectralPair?.anomalyName);

    this.spectralModal.classList.add('hidden');
    this.labModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.popupModal.classList.add('hidden');
    this.hideVocabTooltip();

    this.activeModal = null;
    this.activeSpectralPair = null;
    this.scene.setPaused(false);
    this.syncHud();

    // Automatically trigger educational popups on milestones after closing spectral breakdown
    if (wasSpectralSolved) {
      if (lastPairHadAnomaly && !this.save.seenPopups.includes('anomaly_bonus')) {
        this.triggerConceptPopup('anomaly_bonus');
      } else if (
        this.save.researchData >= 120 &&
        !this.save.seenPopups.includes('publish_ready')
      ) {
        this.triggerConceptPopup('publish_ready');
      }
    }
  }

  private showVocabTooltip(anchor: HTMLElement): void {
    const key = anchor.dataset.term;
    if (!key || !VOCABULARY[key]) return;
    const entry = VOCABULARY[key];

    this.vocabTipTitle.textContent = entry.term;
    this.vocabTipBody.textContent = entry.definition;
    this.vocabTooltip.classList.remove('hidden');

    const rect = anchor.getBoundingClientRect();
    const tipRect = this.vocabTooltip.getBoundingClientRect();
    const left = Math.min(
      Math.max(12, rect.left + rect.width / 2 - tipRect.width / 2),
      window.innerWidth - tipRect.width - 12,
    );
    const top =
      rect.top > tipRect.height + 16
        ? rect.top - tipRect.height - 10
        : Math.min(rect.bottom + 10, window.innerHeight - tipRect.height - 12);

    this.vocabTooltip.style.left = `${left}px`;
    this.vocabTooltip.style.top = `${top}px`;
  }

  private hideVocabTooltip(): void {
    this.vocabTooltip.classList.add('hidden');
  }

  showToast(message: string): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.add('hidden');
      this.toastTimer = null;
    }, 3200);
  }
}
