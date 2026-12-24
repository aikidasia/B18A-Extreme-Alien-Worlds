import { GLOSSARY_ENTRIES, STAGES, TUTORIAL_STEPS } from './data';
import type { MeteorologySim } from './simulation';
import type { InstrumentTab, PopupLesson } from './types';

export interface UICallbacks {
  onStartClicked: () => void;
  onRestartClicked: () => void;
  onToggleMute: () => boolean;
  onPlaySfx: (name: 'click' | 'scan' | 'lock' | 'error' | 'clear') => void;
  onTabSwitched: (tab: InstrumentTab) => void;
}

export class ConsoleUI {
  private sim: MeteorologySim;
  private cb: UICallbacks;
  private tutorialStepIdx = 0;
  private feedbackTimeout: number | null = null;

  // Cached DOM references
  private topHud = document.getElementById('top-hud')!;
  private stageBadge = document.getElementById('hud-stage-badge')!;
  private stageName = document.getElementById('hud-stage-name')!;
  private taskText = document.getElementById('hud-task-text')!;
  private scoreEl = document.getElementById('hud-score')!;
  private integrityFill = document.getElementById('hud-integrity-fill')!;
  private integrityText = document.getElementById('hud-integrity-text')!;
  private muteIcon = document.getElementById('mute-icon')!;

  private surgeBanner = document.getElementById('surge-banner')!;
  private surgeTimer = document.getElementById('surge-timer')!;
  private surgeDesc = document.getElementById('surge-desc')!;

  private planetReadout = document.getElementById('planet-readout')!;
  private planetTelemetry = document.getElementById('planet-telemetry')!;
  private planetHint = document.getElementById('planet-hint')!;
  private phaseDock = document.getElementById('phase-dock')!;
  private phaseStatus = document.getElementById('phase-status')!;
  private instrumentDock = document.getElementById('instrument-dock')!;

  private tabBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.tab-btn'));
  private tabPanels: Record<InstrumentTab, HTMLElement> = {
    phase: document.getElementById('tab-phase')!,
    silicate: document.getElementById('tab-silicate')!,
    spectrometer: document.getElementById('tab-spectrometer')!,
  };

  // Sliders & readouts
  private sliderLon = document.getElementById('slider-longitude') as HTMLInputElement;
  private valLon = document.getElementById('val-longitude')!;
  private sliderWind = document.getElementById('slider-wind') as HTMLInputElement;
  private valWind = document.getElementById('val-wind')!;
  private valPhaseMatch = document.getElementById('val-phase-match')!;
  private barPhaseMatch = document.getElementById('bar-phase-match')!;
  private btnLockPhase = document.getElementById('btn-lock-phase') as HTMLButtonElement;

  private sliderAlt = document.getElementById('slider-altitude') as HTMLInputElement;
  private valAlt = document.getElementById('val-altitude')!;
  private valLayerTemp = document.getElementById('val-layer-temp')!;
  private valScatter = document.getElementById('val-scatter')!;
  private valSilicateMatch = document.getElementById('val-silicate-match')!;
  private barSilicateMatch = document.getElementById('bar-silicate-match')!;
  private btnLockSilicate = document.getElementById('btn-lock-silicate') as HTMLButtonElement;

  private sliderIr1 = document.getElementById('slider-ir1') as HTMLInputElement;
  private sliderIr2 = document.getElementById('slider-ir2') as HTMLInputElement;
  private sliderIr3 = document.getElementById('slider-ir3') as HTMLInputElement;
  private valIr1 = document.getElementById('val-ir1')!;
  private valIr2 = document.getElementById('val-ir2')!;
  private valIr3 = document.getElementById('val-ir3')!;
  private valSpecTemp = document.getElementById('val-spec-temp')!;
  private valSpecMatch = document.getElementById('val-spec-match')!;
  private barSpecMatch = document.getElementById('bar-spec-match')!;
  private btnLockSpec = document.getElementById('btn-lock-spec') as HTMLButtonElement;

  private feedbackEl = document.getElementById('console-feedback')!;

  // Overlays & Non-occluding Edu Dock
  private titleOverlay = document.getElementById('title-overlay')!;
  private titleHighscore = document.getElementById('title-highscore')!;

  private eduDock = document.getElementById('edu-dock')!;
  private eduBadge = document.getElementById('edu-badge')!;
  private eduTitle = document.getElementById('edu-title')!;
  private eduBody = document.getElementById('edu-body')!;
  private btnEduPrev = document.getElementById('btn-edu-prev') as HTMLButtonElement;
  private btnEduNext = document.getElementById('btn-edu-next') as HTMLButtonElement;
  private btnEduDismiss = document.getElementById('btn-edu-dismiss') as HTMLButtonElement;

  private guideOverlay = document.getElementById('guide-overlay')!;
  private guideList = document.getElementById('guide-list')!;

  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private summaryBadge = document.getElementById('summary-badge')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private summaryBody = document.getElementById('summary-body')!;
  private summaryScore = document.getElementById('summary-score')!;
  private summaryBest = document.getElementById('summary-best')!;
  private summarySurges = document.getElementById('summary-surges')!;
  private summaryFacts = document.getElementById('summary-facts')!;

  constructor(sim: MeteorologySim, cb: UICallbacks) {
    this.sim = sim;
    this.cb = cb;
    this.populateGlossary();
    this.bindEvents();
  }

  private populateGlossary(): void {
    this.guideList.innerHTML = '';
    for (const entry of GLOSSARY_ENTRIES) {
      const card = document.createElement('div');
      card.className = 'guide-item';
      const term = document.createElement('div');
      term.className = 'guide-term';
      term.textContent = entry.term;
      const def = document.createElement('div');
      def.className = 'guide-def';
      def.textContent = entry.definition;
      card.append(term, def);
      this.guideList.append(card);
    }
  }

  private bindEvents(): void {
    // Title & Summary actions
    document.getElementById('btn-start')!.addEventListener('click', () => {
      this.cb.onPlaySfx('click');
      this.cb.onStartClicked();
    });
    document.getElementById('btn-restart')!.addEventListener('click', () => {
      this.cb.onPlaySfx('click');
      this.cb.onRestartClicked();
    });

    // Guide open/close
    const openGuide = () => {
      this.cb.onPlaySfx('click');
      this.sim.guideOpen = true;
      this.guideOverlay.classList.remove('hidden');
    };
    const closeGuide = () => {
      this.cb.onPlaySfx('click');
      this.sim.guideOpen = false;
      this.guideOverlay.classList.add('hidden');
    };
    document.getElementById('btn-guide')!.addEventListener('click', openGuide);
    document.getElementById('btn-title-guide')!.addEventListener('click', openGuide);
    document.getElementById('btn-summary-guide')!.addEventListener('click', openGuide);
    document.getElementById('btn-guide-close')!.addEventListener('click', closeGuide);

    // Mute button
    document.getElementById('btn-mute')!.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMuteIcon(muted);
    });

    // Non-occluding Edu Dock (Tutorial & Concept Lesson)
    this.btnEduDismiss.addEventListener('click', () => {
      this.cb.onPlaySfx('click');
      this.hideEduDock();
    });
    this.btnEduPrev.addEventListener('click', () => {
      this.cb.onPlaySfx('click');
      if (this.sim.tutorialOpen && this.tutorialStepIdx > 0) {
        this.tutorialStepIdx--;
        this.renderTutorialStep();
      }
    });
    this.btnEduNext.addEventListener('click', () => {
      this.cb.onPlaySfx('click');
      if (this.sim.tutorialOpen) {
        if (this.tutorialStepIdx + 1 < TUTORIAL_STEPS.length) {
          this.tutorialStepIdx++;
          this.renderTutorialStep();
        } else {
          this.sim.tutorialOpen = false;
          this.showLesson(this.sim.getCurrentStage().lesson);
        }
      } else {
        this.hideEduDock();
      }
    });

    // Instrument tabs
    for (const btn of this.tabBtns) {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as InstrumentTab;
        if (!this.sim.getCurrentStage().unlockedTabs.includes(tab)) {
          this.cb.onPlaySfx('error');
          this.showFeedback('Complete the current shift to unlock this instrument.', 'err');
          return;
        }
        this.cb.onPlaySfx('click');
        this.sim.activeTab = tab;
        this.cb.onTabSwitched(tab);
        this.syncAll();
      });
    }

    // Instrument sliders
    this.sliderLon.addEventListener('input', () => {
      this.sim.playerLongitude = Number(this.sliderLon.value);
      this.cb.onPlaySfx('scan');
      this.syncAll();
    });
    this.sliderWind.addEventListener('input', () => {
      this.sim.playerWindKmh = Number(this.sliderWind.value);
      this.cb.onPlaySfx('scan');
      this.syncAll();
    });
    this.sliderAlt.addEventListener('input', () => {
      this.sim.playerAltitudeKm = Number(this.sliderAlt.value);
      this.cb.onPlaySfx('scan');
      this.syncAll();
    });

    const onSpecInput = () => {
      this.sim.playerSpec = [
        Number(this.sliderIr1.value),
        Number(this.sliderIr2.value),
        Number(this.sliderIr3.value),
      ];
      this.cb.onPlaySfx('scan');
      this.syncAll();
    };
    this.sliderIr1.addEventListener('input', onSpecInput);
    this.sliderIr2.addEventListener('input', onSpecInput);
    this.sliderIr3.addEventListener('input', onSpecInput);

    // Lock / Calibrate buttons
    const handleLock = (tab: InstrumentTab) => {
      const res = this.sim.attemptLock(tab);
      this.showFeedback(res.message, res.ok ? 'ok' : 'err');
      this.cb.onPlaySfx(res.ok ? 'lock' : 'error');
      this.syncAll();
    };
    this.btnLockPhase.addEventListener('click', () => handleLock('phase'));
    this.btnLockSilicate.addEventListener('click', () => handleLock('silicate'));
    this.btnLockSpec.addEventListener('click', () => handleLock('spectrometer'));
  }

  public setMuteIcon(muted: boolean): void {
    this.muteIcon.textContent = muted ? '✕' : '♪';
  }

  public openTutorial(): void {
    this.tutorialStepIdx = 0;
    this.sim.tutorialOpen = true;
    this.sim.lessonOpen = false;
    this.renderTutorialStep();
    this.eduDock.classList.remove('hidden');
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialStepIdx];
    this.eduBadge.textContent = `TUTORIAL ${this.tutorialStepIdx + 1}/${TUTORIAL_STEPS.length}`;
    this.eduTitle.textContent = step.title;
    this.eduBody.textContent = step.callout;
    this.btnEduPrev.classList.toggle('hidden', this.tutorialStepIdx === 0);
    this.btnEduNext.textContent =
      this.tutorialStepIdx + 1 < TUTORIAL_STEPS.length ? 'Next' : 'Got It';
    this.btnEduDismiss.classList.remove('hidden');
  }

  public showLesson(lesson: PopupLesson): void {
    this.sim.tutorialOpen = false;
    this.sim.lessonOpen = true;
    this.eduBadge.textContent = lesson.badge;
    this.eduTitle.textContent = lesson.title;
    this.eduBody.textContent = lesson.analogy;
    this.btnEduPrev.classList.add('hidden');
    this.btnEduNext.textContent = 'Got It';
    this.btnEduDismiss.classList.add('hidden');
    this.eduDock.classList.remove('hidden');
  }

  private hideEduDock(): void {
    this.sim.tutorialOpen = false;
    this.sim.lessonOpen = false;
    this.eduDock.classList.add('hidden');
    window.dispatchEvent(new Event('resize'));
  }

  public showGameOver(won: boolean): void {
    this.summaryBadge.textContent = won ? 'EXPEDITION COMPLETE' : 'SENSORS OVERLOADED';
    this.summaryTitle.textContent = won
      ? 'HD 189733b Weather Report Logged!'
      : 'Thermal Surge Overwhelmed Sensors';
    this.summaryBody.textContent = won
      ? 'Outstanding meteorology work! You decoded the shifted infrared phase curve, pinpointed the cobalt silicate-glass rain deck, and calibrated the Thermal Spectrometer through supersonic surges.'
      : 'The scorching 1,250°C thermal surges drained your Sensor Integrity. Review the Field Guide and launch a fresh orbital scan!';
    this.summaryScore.textContent = String(this.sim.score);
    this.summaryBest.textContent = String(this.sim.highScore);
    this.summarySurges.textContent = String(this.sim.surgesStabilized);
    this.summaryFacts.textContent =
      'Key Discovery: HD 189733b’s deep cobalt-blue hue is scattered by tiny molten silicate glass droplets racing sideways at ~8,700 km/h (Mach 7), pushing its hottest infrared spot far east of the substellar point.';
    this.gameoverOverlay.classList.remove('hidden');
  }

  public showFeedback(msg: string, tone: 'ok' | 'err' | 'info' = 'info'): void {
    this.feedbackEl.textContent = msg;
    this.feedbackEl.className = `console-feedback ${tone === 'info' ? '' : tone}`;
    if (this.feedbackTimeout !== null) {
      window.clearTimeout(this.feedbackTimeout);
    }
    this.feedbackTimeout = window.setTimeout(() => {
      this.feedbackEl.textContent = '';
    }, 3400);
  }

  public syncAll(): void {
    const isPlaying = this.sim.screen === 'playing';
    const isTitle = this.sim.screen === 'title';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.titleHighscore.textContent = `Best Score: ${this.sim.highScore}`;

    this.topHud.classList.toggle('hidden', isTitle);
    this.planetReadout.classList.toggle('hidden', !isPlaying);
    this.planetHint.classList.toggle('hidden', !isPlaying || this.sim.activeTab !== 'phase');
    this.phaseDock.classList.toggle('hidden', isTitle);
    this.instrumentDock.classList.toggle('hidden', isTitle);

    if (this.sim.screen !== 'gameover') {
      this.gameoverOverlay.classList.add('hidden');
    }

    if (!isPlaying) {
      this.surgeBanner.classList.add('hidden');
      this.eduDock.classList.add('hidden');
      return;
    }

    const stage = this.sim.getCurrentStage();
    const task = this.sim.getCurrentTask();

    // Top HUD
    this.stageBadge.textContent = `SHIFT ${stage.index + 1}/${STAGES.length}`;
    this.stageName.textContent = stage.name;
    this.taskText.textContent = task.prompt;
    this.scoreEl.textContent = String(this.sim.score);

    const integ = Math.round(this.sim.integrity);
    this.integrityFill.style.width = `${integ}%`;
    this.integrityFill.classList.toggle('warn', integ < 35);
    this.integrityText.textContent = `${integ}%`;

    // Surge banner
    this.surgeBanner.classList.toggle('hidden', !this.sim.surge.active);
    if (this.sim.surge.active) {
      this.surgeTimer.textContent = `${Math.max(0, this.sim.surge.timeRemaining).toFixed(1)}s`;
      this.surgeDesc.textContent =
        task.tab === 'phase'
          ? 'Hotspot pushed further east! Re-aim reticle & Lock Telemetry!'
          : 'Infrared spike detected! Recalibrate the Thermal Spectrometer!';
    }

    // Planet live telemetry chip
    const effWind = this.sim.getEffectiveTargetWindKmh();
    const mach = (effWind / 1235).toFixed(1);
    const effTemp = this.sim.getEffectiveTempC();
    this.planetTelemetry.textContent = `JET: ${effWind.toLocaleString()} km/h (Mach ${mach}) · ${effTemp.toLocaleString()}°C`;

    // Phase curve header
    this.phaseStatus.textContent = `YOUR MODEL: +${this.sim.playerLongitude}°E`;

    // Tabs state
    for (const btn of this.tabBtns) {
      const tab = btn.dataset.tab as InstrumentTab;
      const unlocked = stage.unlockedTabs.includes(tab);
      btn.classList.toggle('locked', !unlocked);
      btn.classList.toggle('active', this.sim.activeTab === tab);
      btn.classList.toggle('attention', unlocked && task.tab === tab && this.sim.activeTab !== tab);
      btn.setAttribute('aria-selected', String(this.sim.activeTab === tab));
    }
    for (const key of Object.keys(this.tabPanels) as InstrumentTab[]) {
      this.tabPanels[key].classList.toggle('active', this.sim.activeTab === key);
    }

    // Tab 1: Phase & Jet
    this.sliderLon.value = String(this.sim.playerLongitude);
    this.valLon.textContent = `+${this.sim.playerLongitude}°E`;
    this.sliderWind.value = String(this.sim.playerWindKmh);
    const plMach = (this.sim.playerWindKmh / 1235).toFixed(1);
    this.valWind.textContent = `${this.sim.playerWindKmh.toLocaleString()} km/h · Mach ${plMach}`;
    const phaseMatch = this.sim.getPhaseMatchPct();
    this.valPhaseMatch.textContent = `${phaseMatch}%`;
    this.barPhaseMatch.style.width = `${phaseMatch}%`;
    this.btnLockPhase.classList.toggle('ready', phaseMatch >= 86 && task.tab === 'phase');

    // Tab 2: Silicate
    this.sliderAlt.value = String(this.sim.playerAltitudeKm);
    this.valAlt.textContent = `${this.sim.playerAltitudeKm} km`;
    this.valLayerTemp.textContent = `${this.sim.getSilicateLayerTempC().toLocaleString()}°C`;
    this.valScatter.textContent = `${this.sim.getCobaltScatterPct()}%`;
    const silMatch = this.sim.getSilicateMatchPct();
    this.valSilicateMatch.textContent = `${silMatch}%`;
    this.barSilicateMatch.style.width = `${silMatch}%`;
    this.btnLockSilicate.classList.toggle('ready', silMatch >= 88 && task.tab === 'silicate');

    // Tab 3: Spectrometer
    this.sliderIr1.value = String(this.sim.playerSpec[0]);
    this.sliderIr2.value = String(this.sim.playerSpec[1]);
    this.sliderIr3.value = String(this.sim.playerSpec[2]);
    this.valIr1.textContent = `${this.sim.playerSpec[0]}%`;
    this.valIr2.textContent = `${this.sim.playerSpec[1]}%`;
    this.valIr3.textContent = `${this.sim.playerSpec[2]}%`;
    this.valSpecTemp.textContent = `${effTemp.toLocaleString()}°C`;
    const specMatch = this.sim.getSpectrometerMatchPct();
    this.valSpecMatch.textContent = `${specMatch}%`;
    this.barSpecMatch.style.width = `${specMatch}%`;
    this.btnLockSpec.classList.toggle('ready', specMatch >= 87 && task.tab === 'spectrometer');
  }
}
