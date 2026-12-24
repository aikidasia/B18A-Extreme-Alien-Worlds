import { ARCHIVE_NODES, BAND_ORDER, BANDS, GLOSSARY_TERMS, MISSIONS } from './data/science';
import type { ObservatoryAudio } from './audio';
import type { ObservatorySimulation } from './simulation';
import type { BandId, WizardStep } from './types';

export class ObservatoryUI {
  private sim: ObservatorySimulation;
  private audio: ObservatoryAudio;
  private onSaveNeeded: () => void;

  // Cached DOM nodes
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private hudMissionNum = document.getElementById('hud-mission-num')!;
  private hudMissionTitle = document.getElementById('hud-mission-title')!;
  private hudObjective = document.getElementById('hud-objective')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudArchiveCount = document.getElementById('hud-archive-count')!;

  private btnArchive = document.getElementById('btn-archive') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private btnPrism = document.getElementById('btn-prism') as HTMLButtonElement;
  private bandStrip = document.getElementById('band-strip')!;
  private filterBox = document.getElementById('filter-box')!;
  private filterSlider = document.getElementById('filter-slider') as HTMLInputElement;
  private filterStabilityVal = document.getElementById('filter-stability-val')!;
  private btnFilterDown = document.getElementById('btn-filter-down') as HTMLButtonElement;
  private btnFilterUp = document.getElementById('btn-filter-up') as HTMLButtonElement;
  private btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
  private btnCapture = document.getElementById('btn-capture') as HTMLButtonElement;
  private btnDiagnose = document.getElementById('btn-diagnose') as HTMLButtonElement;

  private toastContainer = document.getElementById('toast-container')!;

  // Wizard modal
  private wizardModal = document.getElementById('wizard-modal')!;
  private wizardTitle = document.getElementById('wizard-title')!;
  private wizardStepPill = document.getElementById('wizard-step-pill')!;
  private wizardBody = document.getElementById('wizard-body')!;
  private btnWizardPrev = document.getElementById('btn-wizard-prev') as HTMLButtonElement;
  private btnWizardNext = document.getElementById('btn-wizard-next') as HTMLButtonElement;
  private wizardSteps: WizardStep[] = [];
  private wizardIdx = 0;

  // Diagnosis modal
  private diagModal = document.getElementById('diagnosis-modal')!;
  private diagTitle = document.getElementById('diag-title')!;
  private diagBody = document.getElementById('diag-body')!;
  private diagDataGrid = document.getElementById('diag-data-grid')!;
  private diagChoices = document.getElementById('diag-choices')!;
  private btnDiagClose = document.getElementById('btn-diag-close') as HTMLButtonElement;

  // Archive & Glossary modals
  private archiveModal = document.getElementById('archive-modal')!;
  private archiveGrid = document.getElementById('archive-grid')!;
  private btnArchiveClose = document.getElementById('btn-archive-close') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryGrid = document.getElementById('glossary-grid')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private bandButtons = new Map<BandId, HTMLButtonElement>();

  constructor(sim: ObservatorySimulation, audio: ObservatoryAudio, onSaveNeeded: () => void) {
    this.sim = sim;
    this.audio = audio;
    this.onSaveNeeded = onSaveNeeded;

    this.buildBandButtons();
    this.buildGlossary();
    this.bindEvents();
    this.syncStaticHUD();
  }

  private buildBandButtons(): void {
    this.bandStrip.innerHTML = '';
    for (const id of BAND_ORDER) {
      const b = BANDS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'band-btn';
      btn.style.setProperty('--band-color', b.color);
      btn.style.setProperty('--band-glow', b.glow);
      btn.innerHTML = `<span>${b.wavelengthUm}</span><span class="band-sub">${b.shortName}</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playPrism();
        this.sim.setSelectedBand(id);
        this.syncStaticHUD();
      });
      this.bandStrip.appendChild(btn);
      this.bandButtons.set(id, btn);
    }
  }

  private buildGlossary(): void {
    this.glossaryGrid.innerHTML = '';
    for (const item of GLOSSARY_TERMS) {
      const card = document.createElement('div');
      card.className = 'archive-card unlocked';
      card.innerHTML = `<h4>${item.term}</h4><p>${item.plainDef}</p>`;
      this.glossaryGrid.appendChild(card);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.titleOverlay.classList.add('hidden');
      document.getElementById('ui-layer')?.classList.remove('hidden-on-title');
      this.sim.startGame();
      this.syncStaticHUD();
      this.openWizard(this.sim.currentMission.wizardSteps);
    });

    this.btnPrism.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setPrismEnabled(!this.sim.prismEnabled);
      this.audio.playPrism();
      this.syncStaticHUD();
    });

    this.filterSlider.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setFilterTuning(Number(this.filterSlider.value) / 100);
    });

    this.btnFilterDown.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.sim.nudgeFilter(-0.18);
      this.filterSlider.value = String(Math.round(this.sim.filterTuning * 100));
    });

    this.btnFilterUp.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.sim.nudgeFilter(0.18);
      this.filterSlider.value = String(Math.round(this.sim.filterTuning * 100));
    });

    this.btnSpeed.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      const spd = this.sim.toggleOrbitSpeed();
      this.btnSpeed.textContent = `${spd}× Orbit`;
    });

    this.btnCapture.addEventListener('click', () => this.handleCapture());

    this.btnDiagnose.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.openDiagnosis();
    });

    this.btnWizardPrev.addEventListener('click', () => {
      this.audio.playClick();
      if (this.wizardIdx > 0) {
        this.wizardIdx--;
        this.renderWizardStep();
      }
    });

    this.btnWizardNext.addEventListener('click', () => {
      this.audio.playClick();
      if (this.wizardIdx < this.wizardSteps.length - 1) {
        this.wizardIdx++;
        this.renderWizardStep();
      } else {
        this.closeWizard();
      }
    });

    this.btnDiagClose.addEventListener('click', () => {
      this.audio.playClick();
      this.diagModal.classList.add('hidden');
      this.sim.wizardOpen = false;
      this.syncModalLayer();
    });

    this.btnArchive.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.renderArchive();
      this.archiveModal.classList.remove('hidden');
      this.syncModalLayer();
    });

    this.btnArchiveClose.addEventListener('click', () => {
      this.audio.playClick();
      this.archiveModal.classList.add('hidden');
      this.syncModalLayer();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.glossaryModal.classList.remove('hidden');
      this.syncModalLayer();
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.playClick();
      this.glossaryModal.classList.add('hidden');
      this.syncModalLayer();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
    });
  }

  private syncModalLayer(): void {
    const anyOpen =
      !this.wizardModal.classList.contains('hidden') ||
      !this.diagModal.classList.contains('hidden') ||
      !this.archiveModal.classList.contains('hidden') ||
      !this.glossaryModal.classList.contains('hidden');
    document.getElementById('ui-layer')?.classList.toggle('modal-active', anyOpen);
  }

  handleCapture(): void {
    this.audio.unlockAndStartBgm();
    const res = this.sim.attemptCapture();
    if (!res.ok) {
      this.audio.playGentleError();
      this.showToast(res.message, 'warn');
      this.syncStaticHUD();
      return;
    }

    this.audio.playCapture();
    this.showToast(res.message, 'success');

    if (res.newlyUnlockedArchives.length > 0) {
      this.audio.playDiscovery();
      this.onSaveNeeded();
      this.showToast(
        `Archive Unlocked! (${this.sim.unlockedArchiveIds.size}/${ARCHIVE_NODES.length} Planetary Nodes)`,
        'discovery'
      );
    }

    if (res.missionCompleted) {
      const finishedMission = this.sim.currentMission;
      this.showToast(finishedMission.completionToast, 'discovery');
      this.onSaveNeeded();

      if (this.sim.missionIndex < MISSIONS.length - 1) {
        this.sim.loadMission(this.sim.missionIndex + 1);
        this.openWizard(this.sim.currentMission.wizardSteps);
      }
    } else if (res.readyForDiagnosis) {
      this.showToast('All bands captured! Click Diagnose Data to submit your analysis.', 'discovery');
    }

    this.syncStaticHUD();
  }

  openWizard(steps: WizardStep[]): void {
    this.wizardSteps = steps;
    this.wizardIdx = 0;
    this.sim.wizardOpen = true;
    this.wizardModal.classList.remove('hidden');
    this.syncModalLayer();
    this.renderWizardStep();
  }

  closeWizard(): void {
    this.wizardModal.classList.add('hidden');
    this.sim.wizardOpen = false;
    this.syncModalLayer();
  }

  private renderWizardStep(): void {
    const step = this.wizardSteps[this.wizardIdx];
    this.wizardTitle.textContent = step.title;
    this.wizardStepPill.textContent = `Step ${this.wizardIdx + 1} of ${this.wizardSteps.length}`;

    let html = `<p style="margin:0;">${step.bodyHtml}</p>`;
    if (step.termName && step.termDef) {
      html += `<div class="term-callout"><strong>${step.termName}:</strong> ${step.termDef}</div>`;
    }
    this.wizardBody.innerHTML = html;

    this.btnWizardPrev.style.visibility = this.wizardIdx > 0 ? 'visible' : 'hidden';
    this.btnWizardNext.textContent =
      this.wizardIdx < this.wizardSteps.length - 1 ? 'Next' : "Let's Observe!";
  }

  private openDiagnosis(): void {
    const m = this.sim.currentMission;
    if (!m.diagnosis) return;
    this.sim.wizardOpen = true;
    this.diagTitle.textContent = m.diagnosis.title;
    this.diagBody.innerHTML = `<p style="margin:0;">${m.diagnosis.introHtml}</p>`;

    // Populate captured vs bare-rock comparison cards
    this.diagDataGrid.innerHTML = '';
    for (const bandId of m.requiredBands) {
      const b = BANDS[bandId];
      const cap = this.sim.capturedByBand[bandId];
      const dipVal = cap ? cap.measuredDipPpm : b.atmosphereDipPpm;
      const card = document.createElement('div');
      card.className = 'data-card';
      card.innerHTML = `
        <h4 style="color:${b.color}">${b.wavelengthUm} — ${b.shortName}</h4>
        <div class="big-num">−${dipVal} ppm</div>
        <p>Bare Rock Model: −${b.bareRockDipPpm} ppm<br/>${b.summary}</p>
      `;
      this.diagDataGrid.appendChild(card);
    }

    this.diagChoices.innerHTML = '';
    for (const choice of m.diagnosis.choices) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.innerHTML = `<strong>${choice.title}</strong><span>${choice.detail}</span>`;
      btn.addEventListener('click', () => {
        const result = this.sim.submitDiagnosis(choice.id);
        if (!result.correct) {
          this.audio.playGentleError();
          this.showToast(result.feedback, 'warn');
          this.syncStaticHUD();
          return;
        }

        this.audio.playDiscovery();
        this.diagModal.classList.add('hidden');
        this.sim.wizardOpen = false;
        this.syncModalLayer();
        this.showToast(result.feedback, 'discovery');
        this.onSaveNeeded();

        if (result.allMissionsDone) {
          this.openWizard([
            {
              title: 'JWST 55 Cancri e Survey Complete!',
              bodyHtml:
                `Congratulations, Analyst! You earned <strong>${this.sim.score} Science Points</strong> and unlocked all <strong>${ARCHIVE_NODES.length}/${ARCHIVE_NODES.length} Science Archive</strong> nodes.<br/><br/>Your infrared light-curve measurements mirror real 2024 James Webb Space Telescope findings showing strong evidence for a volcanic CO/CO₂ atmosphere over 55 Cancri e’s global magma ocean!`,
              termName: 'Explore Freely',
              termDef:
                'Open the Science Archive anytime to review every discovery, or keep observing the 18-hour orbit across all 4 infrared bands.',
            },
          ]);
        } else {
          this.sim.loadMission(this.sim.missionIndex + 1);
          this.openWizard(this.sim.currentMission.wizardSteps);
        }
        this.syncStaticHUD();
      });
      this.diagChoices.appendChild(btn);
    }

    this.diagModal.classList.remove('hidden');
    this.syncModalLayer();
  }

  private renderArchive(): void {
    this.archiveGrid.innerHTML = '';
    for (const node of ARCHIVE_NODES) {
      const unlocked = this.sim.unlockedArchiveIds.has(node.id);
      const card = document.createElement('div');
      card.className = `archive-card ${unlocked ? 'unlocked' : 'locked'}`;
      if (unlocked) {
        card.innerHTML = `
          <h4>${node.title} <span class="badge-count">${node.tag}</span></h4>
          <p>${node.summary}</p>
          <div class="jwst-link">${node.jwstConnection}</div>
        `;
      } else {
        card.innerHTML = `
          <h4>🔒 ${node.title}</h4>
          <p>Complete upcoming JWST secondary-eclipse missions to unlock this permanent planetary research node.</p>
        `;
      }
      this.archiveGrid.appendChild(card);
    }
  }

  syncStaticHUD(): void {
    const m = this.sim.currentMission;
    this.hudMissionNum.textContent = `Mission ${m.number}/${MISSIONS.length}`;
    this.hudMissionTitle.textContent = m.title;
    this.hudObjective.textContent = m.objective;
    this.hudScore.textContent = String(this.sim.score);
    this.hudArchiveCount.textContent = `${this.sim.unlockedArchiveIds.size}/${ARCHIVE_NODES.length}`;

    // Prism controls
    this.btnPrism.disabled = !m.prismUnlocked;
    this.btnPrism.classList.toggle('active', this.sim.prismEnabled);
    this.btnPrism.textContent = this.sim.prismEnabled ? 'Prism Splitter: ON' : 'Prism Splitter: OFF';

    for (const [id, btn] of this.bandButtons.entries()) {
      const enabled = m.prismUnlocked && this.sim.prismEnabled;
      btn.disabled = !enabled;
      btn.classList.toggle('selected', this.sim.selectedBand === id && (enabled || id === 'ir38'));
      btn.classList.toggle('captured', Boolean(this.sim.capturedByBand[id]));
    }

    // Interference filter controls
    this.filterBox.classList.toggle('locked', !m.filterUnlocked);
    this.filterSlider.disabled = !m.filterUnlocked;
    this.btnFilterDown.disabled = !m.filterUnlocked;
    this.btnFilterUp.disabled = !m.filterUnlocked;
    this.filterSlider.value = String(Math.round(this.sim.filterTuning * 100));

    // Diagnose button visibility
    const diagReady = this.sim.isDiagnosisReady();
    this.btnDiagnose.style.display = diagReady ? 'inline-flex' : 'none';
  }

  syncLiveFrame(): void {
    this.hudScore.textContent = String(this.sim.score);
    this.btnCapture.classList.toggle('eclipse-ready', this.sim.eclipseActive);
    this.btnCapture.textContent = this.sim.eclipseActive ? 'Capture Eclipse NOW!' : 'Capture Eclipse';

    const stab = this.sim.signalStability;
    this.filterStabilityVal.textContent = `${stab}% Stable`;
    this.filterStabilityVal.style.color =
      stab >= 75 ? '#44e5a0' : stab >= 50 ? '#ffd166' : '#ff6b2b';
  }

  showToast(message: string, tone: 'success' | 'warn' | 'discovery' = 'success'): void {
    const el = document.createElement('div');
    el.className = `toast ${tone}`;
    el.textContent = message;
    this.toastContainer.appendChild(el);
    // Keep at most 2 visible toasts so screen stays uncluttered
    while (this.toastContainer.children.length > 2) {
      this.toastContainer.removeChild(this.toastContainer.firstChild!);
    }
    window.setTimeout(() => {
      el.remove();
    }, 3600);
  }
}
