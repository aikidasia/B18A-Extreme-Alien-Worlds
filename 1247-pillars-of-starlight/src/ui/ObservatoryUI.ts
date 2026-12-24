import {
  FILTER_INFO,
  GLOSSARY_ENTRIES,
  PROTOSTAR_HOTSPOTS,
  TUTORIAL_STEPS,
} from '../data/astronomyData';
import { gameEvents } from '../events';
import { ConceptPopup, ProbeReading, WavelengthFilter } from '../types';

export class ObservatoryUI {
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private uiLayer: HTMLElement;
  private hudProtostars: HTMLElement;
  private hudFilterName: HTMLElement;
  private hudFilterDot: HTMLElement;
  private glossaryBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;
  private tutorialBanner: HTMLElement;
  private tutorialTitle: HTMLElement;
  private tutorialText: HTMLElement;
  private tutorialSkipBtn: HTMLButtonElement;
  private toastBanner: HTMLElement;

  // Telemetry card
  private telemetryCard: HTMLElement;
  private telSiteName: HTMLElement;
  private telStatus: HTMLElement;
  private telDensity: HTMLElement;
  private telTemp: HTMLElement;
  private telMolecules: HTMLElement;
  private telNote: HTMLElement;
  private telCloseBtn: HTMLButtonElement;
  private oscCanvas: HTMLCanvasElement;
  private oscCtx: CanvasRenderingContext2D | null;
  private oscRafId = 0;
  private oscReading: ProbeReading | null = null;
  private oscPhase = 0;

  // Bottom console
  private filterButtons: NodeListOf<HTMLButtonElement>;
  private timelapsePlayBtn: HTMLButtonElement;
  private timelapseSlider: HTMLInputElement;
  private timelapseYearsLabel: HTMLElement;

  // Modals
  private conceptModal: HTMLElement;
  private conceptBadge: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptBody: HTMLElement;
  private conceptVocabTerm: HTMLElement;
  private conceptVocabDef: HTMLElement;
  private conceptOkBtn: HTMLButtonElement;

  private glossaryModal: HTMLElement;
  private glossaryList: HTMLElement;
  private glossaryCloseBtn: HTMLButtonElement;

  private completeModal: HTMLElement;
  private completeScoreText: HTMLElement;
  private completeContinueBtn: HTMLButtonElement;
  private completeRestartBtn: HTMLButtonElement;

  private tutorialDismissed = false;
  private toastTimer = 0;
  private isCoarsePointer = false;
  private onMuteToggle: () => boolean;

  constructor(onMuteToggle: () => boolean) {
    this.onMuteToggle = onMuteToggle;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.uiLayer = document.getElementById('ui-layer')!;
    this.hudProtostars = document.getElementById('hud-protostars')!;
    this.hudFilterName = document.getElementById('hud-filter-name')!;
    this.hudFilterDot = document.getElementById('hud-filter-dot')!;
    this.glossaryBtn = document.getElementById('glossary-btn') as HTMLButtonElement;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
    this.tutorialBanner = document.getElementById('tutorial-banner')!;
    this.tutorialTitle = document.getElementById('tutorial-title')!;
    this.tutorialText = document.getElementById('tutorial-text')!;
    this.tutorialSkipBtn = document.getElementById('tutorial-skip-btn') as HTMLButtonElement;
    this.toastBanner = document.getElementById('toast-banner')!;

    this.telemetryCard = document.getElementById('telemetry-card')!;
    this.telSiteName = document.getElementById('tel-site-name')!;
    this.telStatus = document.getElementById('tel-status')!;
    this.telDensity = document.getElementById('tel-density')!;
    this.telTemp = document.getElementById('tel-temp')!;
    this.telMolecules = document.getElementById('tel-molecules')!;
    this.telNote = document.getElementById('tel-note')!;
    this.telCloseBtn = document.getElementById('tel-close-btn') as HTMLButtonElement;
    this.oscCanvas = document.getElementById('oscilloscope-canvas') as HTMLCanvasElement;
    this.oscCtx = this.oscCanvas.getContext('2d');

    this.filterButtons = document.querySelectorAll('.filter-btn');
    this.timelapsePlayBtn = document.getElementById('timelapse-play-btn') as HTMLButtonElement;
    this.timelapseSlider = document.getElementById('timelapse-slider') as HTMLInputElement;
    this.timelapseYearsLabel = document.getElementById('timelapse-years-label')!;

    this.conceptModal = document.getElementById('concept-modal')!;
    this.conceptBadge = document.getElementById('concept-badge')!;
    this.conceptTitle = document.getElementById('concept-title')!;
    this.conceptBody = document.getElementById('concept-body')!;
    this.conceptVocabTerm = document.getElementById('concept-vocab-term')!;
    this.conceptVocabDef = document.getElementById('concept-vocab-def')!;
    this.conceptOkBtn = document.getElementById('concept-ok-btn') as HTMLButtonElement;

    this.glossaryModal = document.getElementById('glossary-modal')!;
    this.glossaryList = document.getElementById('glossary-list')!;
    this.glossaryCloseBtn = document.getElementById('glossary-close-btn') as HTMLButtonElement;

    this.completeModal = document.getElementById('complete-modal')!;
    this.completeScoreText = document.getElementById('complete-score-text')!;
    this.completeContinueBtn = document.getElementById('complete-continue-btn') as HTMLButtonElement;
    this.completeRestartBtn = document.getElementById('complete-restart-btn') as HTMLButtonElement;

    this.populateGlossary();
    this.bindDOMEvents();
    this.bindGameEvents();
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of GLOSSARY_ENTRIES) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.innerHTML = `
        <div class="glossary-item-top">
          <div>
            <span class="glossary-term">${entry.term}</span>
            ${entry.pronunciation ? `<span class="glossary-pron">(${entry.pronunciation})</span>` : ''}
          </div>
          <span class="glossary-cat">${entry.category}</span>
        </div>
        <p class="glossary-short"><strong>In Plain Words:</strong> ${entry.shortDef}</p>
        <p class="glossary-detail">${entry.detailedDef}</p>
        <p class="glossary-real"><strong>Real-World Connection:</strong> ${entry.realWorldConnection}</p>
      `;
      this.glossaryList.appendChild(card);
    }
  }

  private bindDOMEvents(): void {
    this.startBtn.addEventListener('click', () => {
      this.dismissTitle();
    });

    // Also allow tapping anywhere on the title backdrop once ready
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay && !this.startBtn.disabled) {
        this.dismissTitle();
      }
    });

    this.filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter as WavelengthFilter;
        if (filter) {
          gameEvents.emit('filter:request', filter);
        }
      });
    });

    this.timelapsePlayBtn.addEventListener('click', () => {
      const isPlaying = this.timelapsePlayBtn.classList.contains('playing');
      gameEvents.emit('timelapse:toggle', !isPlaying);
    });

    this.timelapseSlider.addEventListener('input', () => {
      const years = Number(this.timelapseSlider.value);
      gameEvents.emit('timelapse:set', years);
    });

    this.telCloseBtn.addEventListener('click', () => {
      gameEvents.emit('sfx:play', 'ui_click');
      this.telemetryCard.classList.add('hidden');
      this.stopOscilloscope();
    });

    this.tutorialSkipBtn.addEventListener('click', () => {
      gameEvents.emit('sfx:play', 'ui_click');
      this.tutorialDismissed = true;
      this.tutorialBanner.classList.add('hidden');
    });

    this.conceptOkBtn.addEventListener('click', () => {
      gameEvents.emit('sfx:play', 'ui_click');
      this.conceptModal.classList.add('hidden');
      this.syncModalVisibility();
    });

    this.glossaryBtn.addEventListener('click', () => {
      gameEvents.emit('sfx:play', 'ui_click');
      this.glossaryModal.classList.remove('hidden');
      this.syncModalVisibility();
    });

    this.glossaryCloseBtn.addEventListener('click', () => {
      gameEvents.emit('sfx:play', 'ui_click');
      this.glossaryModal.classList.add('hidden');
      this.syncModalVisibility();
    });

    this.glossaryModal.addEventListener('click', (e) => {
      if (e.target === this.glossaryModal) {
        this.glossaryModal.classList.add('hidden');
        this.syncModalVisibility();
      }
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.onMuteToggle();
      this.muteBtn.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    this.completeContinueBtn.addEventListener('click', () => {
      gameEvents.emit('sfx:play', 'ui_click');
      this.completeModal.classList.add('hidden');
      this.syncModalVisibility();
    });

    this.completeRestartBtn.addEventListener('click', () => {
      gameEvents.emit('sfx:play', 'ui_click');
      this.completeModal.classList.add('hidden');
      this.resetHUDForNewRun();
      gameEvents.emit('game:restart');
    });
  }

  private syncModalVisibility(): void {
    const anyOpen =
      !this.conceptModal.classList.contains('hidden') ||
      !this.glossaryModal.classList.contains('hidden') ||
      !this.completeModal.classList.contains('hidden');
    if (this.titleOverlay.classList.contains('hidden')) {
      this.uiLayer.classList.toggle('hidden', anyOpen);
    }
  }

  private bindGameEvents(): void {
    gameEvents.on('scene:ready', () => {
      this.startBtn.disabled = false;
      this.startBtn.textContent = 'Begin Observation';
    });

    gameEvents.on('filter:changed', (filter: WavelengthFilter) => {
      const info = FILTER_INFO[filter];
      this.hudFilterName.textContent = info.shortLabel;
      this.hudFilterDot.style.background = info.accentColor;
      this.hudFilterDot.style.boxShadow = `0 0 10px ${info.accentColor}`;

      this.filterButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
      });
    });

    gameEvents.on('timelapse:updated', (years: number, playing: boolean) => {
      this.timelapseSlider.value = String(Math.round(years));
      this.timelapseYearsLabel.textContent = `${Math.round(years).toLocaleString()} yrs`;
      this.timelapsePlayBtn.textContent = playing ? 'Pause' : 'Play';
      this.timelapsePlayBtn.classList.toggle('playing', playing);
    });

    gameEvents.on('protostar:discovered', (_id: string, count: number, total: number) => {
      this.hudProtostars.textContent = `${count} / ${total}`;
      this.showToast(`Protostar Discovered! (${count}/${total})`);
    });

    gameEvents.on('knot:unveiled', (name: string) => {
      this.showToast(`UV Erosion Unveiled: ${name}`);
    });

    gameEvents.on('probe:reading', (reading: ProbeReading) => {
      this.showTelemetry(reading);
    });

    gameEvents.on('tutorial:update', (step: number, completed: boolean) => {
      if (completed || this.tutorialDismissed) {
        this.tutorialBanner.classList.add('hidden');
        return;
      }
      const cfg = TUTORIAL_STEPS[step];
      if (!cfg) {
        this.tutorialBanner.classList.add('hidden');
        return;
      }
      this.tutorialTitle.textContent = cfg.title;
      const text = this.isCoarsePointer
        ? cfg.instruction.replace('Click "JWST Near-IR" below (or press 2)', 'Tap "JWST Near-IR" below').replace('Click or tap', 'Tap')
        : cfg.instruction;
      this.tutorialText.textContent = text;
      this.tutorialBanner.classList.remove('hidden');
    });

    gameEvents.on('concept:trigger', (popup: ConceptPopup) => {
      this.showConceptPopup(popup);
    });

    gameEvents.on('mission:complete', (score: number) => {
      this.completeScoreText.textContent = `${PROTOSTAR_HOTSPOTS.length} / ${PROTOSTAR_HOTSPOTS.length} Protostars Cataloged · ${score} Observatory Data Points`;
      this.completeModal.classList.remove('hidden');
      this.syncModalVisibility();
    });
  }

  public dismissTitle(): void {
    if (this.titleOverlay.classList.contains('hidden')) return;
    gameEvents.emit('sfx:play', 'ui_click');
    this.titleOverlay.classList.add('fade-out');
    window.setTimeout(() => {
      this.titleOverlay.classList.add('hidden');
    }, 320);
    this.uiLayer.classList.remove('hidden');
    gameEvents.emit('game:start');
  }

  public resetHUDForNewRun(): void {
    this.tutorialDismissed = false;
    this.hudProtostars.textContent = `0 / ${PROTOSTAR_HOTSPOTS.length}`;
    this.telemetryCard.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');
    this.completeModal.classList.add('hidden');
    this.syncModalVisibility();
    this.stopOscilloscope();
  }

  private showConceptPopup(popup: ConceptPopup): void {
    this.conceptBadge.textContent = popup.badge;
    this.conceptTitle.textContent = popup.title;
    this.conceptBody.textContent = popup.body;
    this.conceptVocabTerm.textContent = `Vocabulary · ${popup.vocabTerm}`;
    this.conceptVocabDef.textContent = popup.vocabDef;
    this.conceptModal.classList.remove('hidden');
    this.syncModalVisibility();
  }

  private showToast(message: string): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.add('visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
    }, 3200);
  }

  private showTelemetry(reading: ProbeReading): void {
    this.telSiteName.textContent = reading.siteName;
    this.telStatus.textContent = reading.statusText;
    this.telStatus.className = `telemetry-status ${
      reading.isProtostar ? 'protostar' : reading.isObscured ? 'obscured' : 'ambient'
    }`;
    this.telDensity.textContent = reading.densityLabel;
    this.telTemp.textContent = `${reading.temperatureK.toLocaleString()} K`;
    this.telMolecules.textContent = reading.dominantMolecules;
    this.telNote.textContent = reading.noteText;
    this.telemetryCard.classList.remove('hidden');

    this.oscReading = reading;
    this.startOscilloscope();
  }

  private startOscilloscope(): void {
    if (this.oscRafId) return;
    const draw = () => {
      if (!this.oscCtx || this.telemetryCard.classList.contains('hidden')) {
        this.oscRafId = 0;
        return;
      }
      this.oscPhase += 0.08;
      const ctx = this.oscCtx;
      const w = this.oscCanvas.width;
      const h = this.oscCanvas.height;
      const r = this.oscReading;

      ctx.clearRect(0, 0, w, h);

      // Subtle oscilloscope grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Optical wave + spectral emission spike
      const freq = r ? (r.filterUsed === 'hubble' ? 0.13 : r.filterUsed === 'nircam' ? 0.075 : 0.042) : 0.08;
      const color = r?.isProtostar
        ? '#fbbf24'
        : r?.filterUsed === 'miri'
          ? '#f47290'
          : '#38bdf8';

      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const normX = x / w;
        const baseWave = Math.sin(x * freq + this.oscPhase) * (r?.isProtostar ? 11 : 7);
        const harmonic = Math.sin(x * freq * 2.3 - this.oscPhase * 1.4) * 3.5;
        // Protostar emission spike in center-right
        const spikeDist = Math.abs(normX - 0.62);
        const spike = r?.isProtostar ? Math.exp(-spikeDist * spikeDist * 220) * -18 : 0;
        const y = h * 0.56 + baseWave + harmonic + spike;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Wavelength label
      ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
      ctx.font = 'bold 10px ChakraPetch, sans-serif';
      const label = r ? `λ Peak ${r.wavelengthPeakUm.toFixed(2)} µm` : 'Spectrum';
      ctx.fillText(label, 8, 13);

      this.oscRafId = requestAnimationFrame(draw);
    };
    this.oscRafId = requestAnimationFrame(draw);
  }

  private stopOscilloscope(): void {
    if (this.oscRafId) {
      cancelAnimationFrame(this.oscRafId);
      this.oscRafId = 0;
    }
  }
}
