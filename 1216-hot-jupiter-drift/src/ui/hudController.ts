import { CONCEPT_POPUPS, GLOSSARY_ITEMS, TUTORIAL_STEPS } from '../sim/concepts';
import type { ConceptId, PresetId, SimSnapshot } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onPreset: (preset: PresetId) => void;
  onViscosity: (val: number) => void;
  onBinaryToggle: (enabled: boolean) => void;
  onBinaryTilt: (deg: number) => void;
  onPlayPause: () => void;
  onSpeed: (speed: 1 | 2 | 4) => void;
  onReset: () => void;
  onMuteToggle: () => boolean;
  onTutorialDone: () => void;
  onConceptClosed: () => void;
  onClickSfx: () => void;
}

export class HudController {
  private cb: HudCallbacks;

  private titleOverlay = document.getElementById('title-overlay')!;
  private hudRoot = document.getElementById('hud-root')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private classBadge = document.getElementById('classification-badge')!;
  private classLabel = document.getElementById('classification-label')!;
  private simTimeVal = document.getElementById('sim-time-val')!;
  private discoveryCount = document.getElementById('discovery-count')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;

  private chkAutoExplain = document.getElementById('chk-auto-explain') as HTMLInputElement;
  private sliderViscosity = document.getElementById('slider-viscosity') as HTMLInputElement;
  private valViscosity = document.getElementById('val-viscosity')!;
  private btnBinaryToggle = document.getElementById('btn-binary-toggle') as HTMLButtonElement;
  private binaryTiltWrap = document.getElementById('binary-tilt-wrap')!;
  private sliderTilt = document.getElementById('slider-tilt') as HTMLInputElement;
  private valTilt = document.getElementById('val-tilt')!;

  private btnPlayPause = document.getElementById('btn-play-pause') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private presetButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-preset'));
  private speedButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-speed'));

  private giantZoneTag = document.getElementById('giant-zone-tag')!;
  private teleA = document.getElementById('tele-a')!;
  private teleE = document.getElementById('tele-e')!;
  private telePeriod = document.getElementById('tele-period')!;
  private telePeri = document.getElementById('tele-peri')!;
  private rockyList = document.getElementById('rocky-list')!;
  private telescopeLog = document.getElementById('telescope-log')!;

  // Mobile portrait tabs
  private tabControls = document.getElementById('tab-controls') as HTMLButtonElement;
  private tabTelemetry = document.getElementById('tab-telemetry') as HTMLButtonElement;
  private panelControls = document.getElementById('panel-controls')!;
  private panelTelemetry = document.getElementById('panel-telemetry')!;

  // Tutorial wizard
  private tutorialModal = document.getElementById('tutorial-modal')!;
  private tutStepBadge = document.getElementById('tut-step-badge')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutTip = document.getElementById('tut-tip')!;
  private btnTutPrev = document.getElementById('btn-tut-prev') as HTMLButtonElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  // Concept popup
  private conceptModal = document.getElementById('concept-modal')!;
  private conceptBadge = document.getElementById('concept-badge')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptSummary = document.getElementById('concept-summary')!;
  private conceptTerm = document.getElementById('concept-term')!;
  private conceptDef = document.getElementById('concept-def')!;
  private conceptFact = document.getElementById('concept-fact')!;
  private btnConceptClose = document.getElementById('btn-concept-close') as HTMLButtonElement;

  // Glossary modal
  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;
  private btnGlossaryDone = document.getElementById('btn-glossary-done') as HTMLButtonElement;
  private btnReplayTutorial = document.getElementById('btn-replay-tutorial') as HTMLButtonElement;

  public tutorialActive = false;
  public activeConceptId: ConceptId | null = null;
  private tutorialStep = 0;
  private lastLogHeadId = -1;

  constructor(cb: HudCallbacks) {
    this.cb = cb;
    this.populateGlossary();
    this.bindEvents();
    this.setMobileTab('controls');
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = GLOSSARY_ITEMS.map(
      (item) => `<div class="glossary-entry"><strong>${item.term}</strong><span>${item.def}</span></div>`
    ).join('');
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.cb.onStart();
    });

    this.presetButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onClickSfx();
        const preset = btn.dataset.preset as PresetId;
        this.cb.onPreset(preset);
      });
    });

    this.sliderViscosity.addEventListener('input', () => {
      const val = Number(this.sliderViscosity.value);
      this.valViscosity.textContent = `${val}%`;
      this.cb.onViscosity(val);
    });

    this.btnBinaryToggle.addEventListener('click', () => {
      this.cb.onClickSfx();
      const next = this.btnBinaryToggle.getAttribute('aria-pressed') !== 'true';
      this.cb.onBinaryToggle(next);
    });

    this.sliderTilt.addEventListener('input', () => {
      const deg = Number(this.sliderTilt.value);
      this.valTilt.textContent = `${deg}°`;
      this.cb.onBinaryTilt(deg);
    });

    this.btnPlayPause.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.cb.onPlayPause();
    });

    this.speedButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onClickSfx();
        const spd = Number(btn.dataset.speed) as 1 | 2 | 4;
        this.cb.onSpeed(spd);
      });
    });

    this.btnReset.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.cb.onReset();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onMuteToggle();
      this.updateMuteButton(muted);
    });

    this.btnGlossary.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.glossaryModal.classList.remove('hidden');
    });

    const closeGlossary = () => {
      this.cb.onClickSfx();
      this.glossaryModal.classList.add('hidden');
    };
    this.btnGlossaryClose.addEventListener('click', closeGlossary);
    this.btnGlossaryDone.addEventListener('click', closeGlossary);
    this.btnReplayTutorial.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.glossaryModal.classList.add('hidden');
      this.openTutorial();
    });

    // Tutorial navigation
    this.btnTutPrev.addEventListener('click', () => {
      this.cb.onClickSfx();
      if (this.tutorialStep > 0) {
        this.tutorialStep--;
        this.renderTutorialStep();
      }
    });

    this.btnTutNext.addEventListener('click', () => {
      this.cb.onClickSfx();
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep++;
        this.renderTutorialStep();
      } else {
        this.closeTutorial();
      }
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.closeTutorial();
    });

    // Concept popup close
    this.btnConceptClose.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.closeConceptPopup();
    });

    // Mobile portrait tabs
    this.tabControls.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.setMobileTab('controls');
    });
    this.tabTelemetry.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.setMobileTab('telemetry');
    });
  }

  private setMobileTab(tab: 'controls' | 'telemetry'): void {
    const isControls = tab === 'controls';
    this.tabControls.classList.toggle('active', isControls);
    this.tabTelemetry.classList.toggle('active', !isControls);
    this.panelControls.classList.toggle('mobile-hidden', !isControls);
    this.panelTelemetry.classList.toggle('mobile-hidden', isControls);
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');
  }

  public isAutoExplainEnabled(): boolean {
    return this.chkAutoExplain.checked;
  }

  public updateMuteButton(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
    this.btnMute.title = muted ? 'Unmute Audio' : 'Mute Audio';
  }

  public openTutorial(): void {
    this.tutorialActive = true;
    this.tutorialStep = 0;
    this.tutorialModal.classList.remove('hidden');
    this.renderTutorialStep();
  }

  public closeTutorial(): void {
    this.tutorialActive = false;
    this.clearHighlights();
    this.tutorialModal.classList.add('hidden');
    this.cb.onTutorialDone();
  }

  private clearHighlights(): void {
    document.querySelectorAll('.highlight-pulse').forEach((el) => el.classList.remove('highlight-pulse'));
  }

  private renderTutorialStep(): void {
    this.clearHighlights();
    const step = TUTORIAL_STEPS[this.tutorialStep];
    this.tutStepBadge.textContent = `STEP ${this.tutorialStep + 1} OF ${TUTORIAL_STEPS.length} · QUICK TOUR`;
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutTip.textContent = `Tip: ${step.tip}`;
    this.btnTutPrev.style.visibility = this.tutorialStep === 0 ? 'hidden' : 'visible';
    this.btnTutNext.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Modeling!' : 'Next';

    if (step.highlightTarget && step.highlightTarget !== 'canvas') {
      const target = document.getElementById(step.highlightTarget);
      target?.classList.add('highlight-pulse');
    }
  }

  public showConceptPopup(id: ConceptId): void {
    const data = CONCEPT_POPUPS[id];
    if (!data) return;
    this.activeConceptId = id;
    this.conceptBadge.textContent = data.badge;
    this.conceptTitle.textContent = data.title;
    this.conceptSummary.textContent = data.summary;
    this.conceptTerm.textContent = data.plainTerm;
    this.conceptDef.textContent = data.plainDefinition;
    this.conceptFact.textContent = data.realWorldFact;
    this.conceptModal.classList.remove('hidden');
  }

  public closeConceptPopup(): void {
    this.activeConceptId = null;
    this.conceptModal.classList.add('hidden');
    this.cb.onConceptClosed();
  }

  public syncFromSnapshot(snap: SimSnapshot): void {
    // Classification badge
    this.classLabel.textContent = snap.classification.label;
    this.classBadge.className = `classification-badge tone-${snap.classification.tone}`;
    this.simTimeVal.textContent = `${snap.timeMyr.toFixed(2)} Myr`;
    this.discoveryCount.textContent = `${snap.discoveredCount} / ${snap.totalConcepts}`;

    // Controls sync
    this.presetButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === snap.params.preset);
    });
    if (document.activeElement !== this.sliderViscosity) {
      this.sliderViscosity.value = String(snap.params.viscosity);
    }
    this.valViscosity.textContent = `${snap.params.viscosity}%`;

    this.btnBinaryToggle.setAttribute('aria-pressed', String(snap.params.binaryEnabled));
    this.btnBinaryToggle.textContent = snap.params.binaryEnabled ? 'ON' : 'OFF';
    this.binaryTiltWrap.classList.toggle('disabled', !snap.params.binaryEnabled);
    if (document.activeElement !== this.sliderTilt) {
      this.sliderTilt.value = String(snap.params.binaryTiltDeg);
    }
    this.valTilt.textContent = `${snap.params.binaryTiltDeg}°`;

    this.btnPlayPause.textContent = snap.params.paused ? 'PLAY' : 'PAUSE';
    this.speedButtons.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.speed) === snap.params.speed);
    });

    // Giant telemetry
    this.giantZoneTag.textContent = snap.giant.zone;
    this.teleA.textContent = `${snap.giant.a.toFixed(2)} AU`;
    this.teleE.textContent = snap.giant.e.toFixed(2);
    if (snap.giant.periodYr < 0.25) {
      this.telePeriod.textContent = `${Math.max(1, Math.round(snap.giant.periodYr * 365))} d`;
    } else {
      this.telePeriod.textContent = `${snap.giant.periodYr.toFixed(1)} yr`;
    }
    this.telePeri.textContent = `${snap.giant.perihelionAu.toFixed(2)} AU`;

    // Rocky planet status pills
    this.rockyList.innerHTML = snap.rocky
      .map(
        (p) => `
      <div class="rocky-row">
        <span class="rocky-name-wrap">
          <span class="rocky-dot" style="background:${p.color}"></span>
          <span>${p.name}</span>
        </span>
        <span class="status-pill status-${p.status}">${p.status}</span>
      </div>`
      )
      .join('');

    // Telescope Log (only re-render when new entry arrives)
    const headId = snap.log.length > 0 ? snap.log[0].id : -1;
    if (headId !== this.lastLogHeadId) {
      this.lastLogHeadId = headId;
      this.telescopeLog.innerHTML = snap.log
        .map(
          (entry) => `
        <div class="log-item kind-${entry.kind}">
          <div class="log-head">
            <span>${entry.title}</span>
            <span class="log-time">${entry.timeMyr.toFixed(2)} Myr</span>
          </div>
          <div class="log-detail">${entry.detail}</div>
        </div>`
        )
        .join('');
    }
  }
}
