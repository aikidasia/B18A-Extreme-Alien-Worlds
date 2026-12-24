import { GLOSSARY_TERMS, SECTORS, SETI_FUN_FACTS, TUTORIAL_STEPS } from './data';
import type { ObservatoryAudio } from './audio';
import type { SetiSimulation } from './simulation';
import type { ConceptPopup, SignalCategory } from './types';
import type { WaterfallRenderer } from './waterfall';

export class ObservatoryUI {
  private sim: SetiSimulation;
  private audio: ObservatoryAudio;
  private waterfall: WaterfallRenderer;
  private onSaveRequest: () => void;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game')!;
  private btnStartSkip = document.getElementById('btn-start-skip')!;
  private btnGlossary = document.getElementById('btn-glossary')!;
  private btnMute = document.getElementById('btn-mute')!;

  private hudSectorLabel = document.getElementById('hud-sector-label')!;
  private hudTargetVal = document.getElementById('hud-target-val')!;
  private hudRankLabel = document.getElementById('hud-rank-label')!;
  private hudRepVal = document.getElementById('hud-rep-val')!;
  private hudLivesPips = document.getElementById('hud-lives-pips')!;
  private hudSnrVal = document.getElementById('hud-snr-val')!;
  private hudSnrBar = document.getElementById('hud-snr-bar')!;

  private inspFreq = document.getElementById('insp-freq')!;
  private inspStatus = document.getElementById('insp-status')!;
  private inspBw = document.getElementById('insp-bw')!;
  private inspDrift = document.getElementById('insp-drift')!;
  private btnMultibeam = document.getElementById('btn-multibeam') as HTMLButtonElement;

  private freqSlider = document.getElementById('freq-slider') as HTMLInputElement;
  private zoomBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.zoom-btn'));

  private btnEarthFilter = document.getElementById('btn-earth-filter')!;
  private btnMaserFilter = document.getElementById('btn-maser-filter')!;
  private btnAveraging = document.getElementById('btn-averaging')!;
  private badgeEarth = document.getElementById('badge-earth')!;
  private badgeMaser = document.getElementById('badge-maser')!;
  private badgeAvg = document.getElementById('badge-avg')!;

  private btnClassEarth = document.getElementById('btn-class-earth')!;
  private btnClassNatural = document.getElementById('btn-class-natural')!;
  private btnClassTechno = document.getElementById('btn-class-techno')!;

  private feedbackToast = document.getElementById('feedback-toast')!;
  private toastTimer = 0;

  private tutorialDock = document.getElementById('tutorial-dock')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutHint = document.getElementById('tut-hint')!;
  private btnTutSkip = document.getElementById('btn-tut-skip')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptBadge = document.getElementById('concept-badge')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptSummary = document.getElementById('concept-summary')!;
  private conceptTip = document.getElementById('concept-tip')!;
  private btnConceptOk = document.getElementById('btn-concept-ok')!;
  private btnConceptGlossary = document.getElementById('btn-concept-glossary')!;
  private activeConceptGlossaryId: string | undefined;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close')!;

  private summaryModal = document.getElementById('summary-modal')!;
  private summaryBadge = document.getElementById('summary-badge')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private summaryStats = document.getElementById('summary-stats')!;
  private summaryFact = document.getElementById('summary-fact')!;
  private btnSummaryNext = document.getElementById('btn-summary-next')!;

  constructor(
    sim: SetiSimulation,
    audio: ObservatoryAudio,
    waterfall: WaterfallRenderer,
    onSaveRequest: () => void,
  ) {
    this.sim = sim;
    this.audio = audio;
    this.waterfall = waterfall;
    this.onSaveRequest = onSaveRequest;

    this.buildGlossaryList();
    this.bindEvents();
    this.refreshAll();
  }

  private buildGlossaryList(): void {
    this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
      (g) => `
      <div class="glossary-item" data-gid="${g.id}">
        <div class="g-head">
          <span class="g-term">${g.term}</span>
          <span class="g-tag" style="color:${g.color};border:1px solid ${g.color}55;">${g.shortTag}</span>
        </div>
        <div class="g-def">${g.plainDefinition}</div>
        <div class="g-meta"><strong>How to spot:</strong> ${g.howToSpot}</div>
        <div class="g-real"><strong>Real SETI:</strong> ${g.realWorldNote}</div>
      </div>
    `,
    ).join('');
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.startShift(false);
    });

    this.btnStartSkip.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.startShift(true);
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Audio: OFF' : 'Audio: ON';
      this.btnMute.classList.toggle('muted', muted);
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.openGlossary();
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.playClick();
      this.closeGlossary();
    });

    this.glossaryModal.addEventListener('click', (e) => {
      if (e.target === this.glossaryModal) this.closeGlossary();
    });

    // Inline vocabulary chips
    document.querySelectorAll<HTMLButtonElement>('.vocab-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.audio.playClick();
        this.openGlossary(chip.dataset.glossary);
      });
    });

    // Tuning slider
    this.freqSlider.addEventListener('input', () => {
      const norm = Number(this.freqSlider.value) / 100;
      this.sim.setReticleFreq(norm);
      if (this.sim.zoom > 1) {
        this.sim.setViewCenter(norm);
      }
      this.audio.playTune();
      this.refreshTelemetry();
    });

    // Zoom buttons
    this.zoomBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const z = Number(btn.dataset.zoom) as 1 | 2 | 4;
        this.sim.setZoom(z);
        this.audio.playTune();
        this.zoomBtns.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    // Filters & Averaging
    this.btnEarthFilter.addEventListener('click', () => {
      this.sim.toggleEarthFilter();
      this.audio.playTune();
      this.refreshAll();
    });

    this.btnMaserFilter.addEventListener('click', () => {
      this.sim.toggleMaserFilter();
      this.audio.playTune();
      this.refreshAll();
    });

    this.btnAveraging.addEventListener('click', () => {
      this.sim.toggleAveraging();
      this.audio.playAveraging();
      this.refreshAll();
    });

    // Multi-Beam Verification
    this.btnMultibeam.addEventListener('click', () => {
      const res = this.sim.runMultiBeamCheck();
      if (res.ok) {
        this.audio.playBeamVerify();
      } else {
        this.audio.playClick();
        this.showToast(res.message, 'warn');
      }
      this.refreshAll();
    });

    // Classify buttons
    const handleClassify = (cat: SignalCategory) => {
      this.audio.unlockAndStartBgm();
      const res = this.sim.classifySelected(cat);
      if (!res) {
        this.audio.playClick();
        return;
      }
      if (res.correct) {
        this.audio.playPublishOk();
        this.waterfall.triggerPublishFlash(cat === 'technosignature' ? '#10B981' : '#38BDF8');
        if (res.rankUpTitle) {
          this.audio.playRankUp();
          this.showToast(`RANK UP! You are now a ${res.rankUpTitle}!`, 'ok');
        }
      } else {
        this.audio.playPublishErr();
        this.waterfall.triggerPublishFlash('#F43F5E');
      }
      this.onSaveRequest();
      this.refreshAll();
    };

    this.btnClassEarth.addEventListener('click', () => handleClassify('earth'));
    this.btnClassNatural.addEventListener('click', () => handleClassify('natural'));
    this.btnClassTechno.addEventListener('click', () => handleClassify('technosignature'));

    // Tutorial skip
    this.btnTutSkip.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.tutorialActive = false;
      this.sim.tutorialCompleted = true;
      this.sim.startSector(this.sim.sectorIndex);
      this.waterfall.prewarm(this.sim, 60);
      this.refreshAll();
    });

    // Concept modal buttons
    this.btnConceptOk.addEventListener('click', () => {
      this.audio.playClick();
      this.conceptModal.classList.remove('open');
      this.sim.dismissPopup();
      this.refreshAll();
    });

    this.btnConceptGlossary.addEventListener('click', () => {
      this.audio.playClick();
      this.conceptModal.classList.remove('open');
      this.sim.dismissPopup();
      this.openGlossary(this.activeConceptGlossaryId);
    });

    // Summary modal next CTA
    this.btnSummaryNext.addEventListener('click', () => {
      this.audio.playClick();
      this.summaryModal.classList.remove('open');
      if (this.sim.screen === 'sector_complete') {
        const nextIdx = (this.sim.sectorIndex + 1) % SECTORS.length;
        this.sim.startSector(nextIdx);
      } else {
        this.sim.startSector(this.sim.sectorIndex);
      }
      this.waterfall.clearBuffer();
      this.waterfall.prewarm(this.sim, 260);
      this.refreshAll();
    });
  }

  startShift(skipTutorial: boolean): void {
    this.titleOverlay.classList.add('hidden');
    this.summaryModal.classList.remove('open');
    this.sim.startGame(skipTutorial);
    this.waterfall.clearBuffer();
    this.waterfall.prewarm(this.sim, 260);
    this.refreshAll();
  }

  showConceptPopup(popup: ConceptPopup): void {
    this.activeConceptGlossaryId = popup.glossaryId;
    this.conceptBadge.textContent = popup.badge;
    this.conceptBadge.style.background = popup.badgeColor;
    this.conceptTitle.textContent = popup.title;
    this.conceptSummary.textContent = popup.summary;
    this.conceptTip.textContent = popup.tip;
    this.conceptModal.classList.add('open');
  }

  openGlossary(highlightId?: string): void {
    this.sim.paused = true;
    this.glossaryModal.classList.add('open');
    this.glossaryList.querySelectorAll('.glossary-item').forEach((el) => {
      const match = highlightId && el.getAttribute('data-gid') === highlightId;
      el.classList.toggle('highlighted', Boolean(match));
      if (match) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  closeGlossary(): void {
    this.glossaryModal.classList.remove('open');
    this.sim.paused = false;
  }

  showToast(message: string, tone: 'ok' | 'warn' | 'err' | 'info' = 'info'): void {
    this.feedbackToast.textContent = message;
    this.feedbackToast.className = `visible ${tone}`;
    this.toastTimer = 4.2;
  }

  tickToast(dt: number): void {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.feedbackToast.classList.remove('visible');
      }
    }
  }

  refreshTelemetry(): void {
    const tel = this.sim.getTelemetry();
    this.hudSnrVal.textContent = `${tel.snrDb.toFixed(1)} dB`;
    const pct = Math.min(100, Math.max(4, (tel.snrDb / 22) * 100));
    this.hudSnrBar.style.width = `${pct}%`;

    this.inspFreq.textContent = `${tel.reticleFreqMhz.toFixed(3)} MHz`;
    this.freqSlider.value = String(Math.round(this.sim.reticleFreq * 1000) / 10);

    if (tel.lockedSignal) {
      const sig = tel.lockedSignal;
      this.inspStatus.textContent = sig.beamVerified
        ? sig.vanishesOffSource
          ? 'DEEP SPACE'
          : 'EARTH LEAK!'
        : 'LOCKED';
      this.inspStatus.className = `v ${sig.beamVerified ? (sig.vanishesOffSource ? 'emerald' : 'amber') : 'emerald'}`;
      this.inspBw.textContent = `${tel.bandwidthHz} Hz`;
      this.inspDrift.textContent = `${tel.driftHzPerSec >= 0 ? '+' : ''}${tel.driftHzPerSec.toFixed(2)} Hz/s`;
      this.inspDrift.className = `v ${Math.abs(tel.driftHzPerSec) >= 0.4 ? 'amber' : 'cyan'}`;
    } else {
      this.inspStatus.textContent = 'SCANNING';
      this.inspStatus.className = 'v cyan';
      this.inspBw.textContent = '—';
      this.inspDrift.textContent = '—';
      this.inspDrift.className = 'v';
    }
  }

  refreshAll(): void {
    const sec = this.sim.currentSector;
    const isTitle = this.sim.screen === 'title';
    const appEl = document.getElementById('app');
    if (appEl) {
      const wasTitle = appEl.classList.contains('is-title');
      appEl.classList.toggle('is-title', isTitle);
      if (wasTitle && !isTitle) {
        this.waterfall.resize();
      }
    }
    this.titleOverlay.classList.toggle('hidden', !isTitle);

    this.hudSectorLabel.textContent = `${sec.starSystem} (${sec.distanceLy})`;
    this.hudTargetVal.textContent = `${this.sim.discoveries} / ${sec.targetDiscoveries} Beacons`;
    this.hudRankLabel.textContent = this.sim.rankTitle;
    this.hudRepVal.textContent = `${this.sim.reputation} REP`;

    // Integrity pips
    let pipsHtml = '';
    for (let i = 0; i < this.sim.maxLives; i++) {
      pipsHtml += `<span class="pip${i >= this.sim.lives ? ' lost' : ''}"></span>`;
    }
    this.hudLivesPips.innerHTML = pipsHtml;

    // Filter states
    this.btnEarthFilter.classList.toggle('on', this.sim.earthFilterOn);
    this.badgeEarth.textContent = this.sim.earthFilterOn ? 'ON' : 'OFF';

    this.btnMaserFilter.classList.toggle('on', this.sim.maserFilterOn);
    this.badgeMaser.textContent = this.sim.maserFilterOn ? 'ON' : 'OFF';

    this.btnAveraging.classList.toggle('on', this.sim.averagingOn);
    this.btnAveraging.classList.toggle('urgent', this.sim.stormActive && !this.sim.averagingOn);
    this.badgeAvg.textContent = this.sim.averagingOn ? 'ON' : 'OFF';

    // Multi-beam button
    if (sec.allowMultiBeam) {
      this.btnMultibeam.disabled = false;
      this.btnMultibeam.textContent =
        this.sim.beamCheckTimer > 0 ? 'Checking OFF-SOURCE Beam...' : 'Multi-Beam Check (ON/OFF Source)';
    } else {
      this.btnMultibeam.disabled = true;
      this.btnMultibeam.textContent = 'Multi-Beam Check (Unlocks Sector 3)';
    }

    // Tutorial dock
    if (this.sim.screen === 'playing' && this.sim.tutorialActive) {
      const step = TUTORIAL_STEPS[Math.min(this.sim.tutorialStep, TUTORIAL_STEPS.length - 1)];
      this.tutorialDock.classList.add('active');
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = step.instruction;
      this.tutHint.textContent = step.hint;
    } else {
      this.tutorialDock.classList.remove('active');
    }

    // Sector complete / Game over summary modal
    if (this.sim.screen === 'sector_complete' || this.sim.screen === 'gameover') {
      const cleared = this.sim.screen === 'sector_complete';
      const acc =
        this.sim.totalClassified > 0
          ? Math.round((this.sim.correctClassified / this.sim.totalClassified) * 100)
          : 100;
      const fact = SETI_FUN_FACTS[this.sim.sectorIndex % SETI_FUN_FACTS.length];

      this.summaryBadge.textContent = cleared ? 'SECTOR COMPLETE' : 'SHIFT INTERRUPTED';
      this.summaryBadge.style.background = cleared ? '#10B981' : '#F43F5E';
      this.summaryTitle.textContent = cleared
        ? `${sec.starSystem} Survey Published!`
        : 'Observatory Integrity Depleted';
      this.summaryStats.textContent = cleared
        ? `You published ${this.sim.discoveries} verified Technosignatures with ${acc}% classification accuracy! Observatory Reputation: ${this.sim.reputation} REP (${this.sim.rankTitle}).`
        : `Too many false positives caused the review board to pause this shift. Accuracy: ${acc}%. Tip: Look for razor-thin (< 5 Hz) slanted lines and use Signal Averaging during storms!`;
      this.summaryFact.textContent = `Real-World SETI Fact: ${fact}`;
      this.btnSummaryNext.textContent = cleared
        ? this.sim.sectorIndex + 1 < SECTORS.length
          ? `NEXT: ${SECTORS[this.sim.sectorIndex + 1].starSystem.toUpperCase()}`
          : 'NEW DEEP-SPACE SURVEY'
        : 'RETRY SECTOR';
      this.summaryModal.classList.add('open');
    }

    this.refreshTelemetry();
  }
}
