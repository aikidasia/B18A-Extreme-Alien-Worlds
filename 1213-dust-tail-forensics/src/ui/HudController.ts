import {
  CONCEPT_POPUPS,
  EXOPLANET_CASES,
  GLOSSARY,
  MINERALS,
  computeMassLossTonsPerSec,
  getAstronomerRank,
} from '../data/cases';
import { SoundController } from '../audio';
import { OrbitalScene, OrbitalSnapshot } from '../scenes/OrbitalScene';
import {
  ExoplanetCase,
  MeasurementState,
  MineralId,
  PeriodBucket,
  PlayerProgress,
  TabId,
} from '../types';
import { LightCurveWidget } from './LightCurveWidget';
import { SpectrumWidget } from './SpectrumWidget';

interface TutorialStep {
  title: string;
  body: string;
  hint: string;
  tab: TabId;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Watch the Boiling Comet-Planet',
    body: 'Pyro-1b orbits its star in just 8.4 hours! Intense starlight boils its rocky crust into a sweeping dust tail. Tap "Jump to Transit" or speed controls to watch it cross the front of the star.',
    hint: 'Tip: Watch the orange planet cross the bottom arc.',
    tab: 'lightcurve',
  },
  {
    title: '2. Measure the Asymmetric Dip',
    body: 'Unlike a normal planet, the trailing dust tail creates a slow, stretched recovery on the right side of the graph. Drag on the Light Curve or slide the Depth & Asymmetry calipers to match the dip!',
    hint: 'Tip: Line up the cyan Depth line with the bottom of the dip.',
    tab: 'lightcurve',
  },
  {
    title: '3. Identify the Boiling Mineral',
    body: 'Open the Spectrum tab and tap minerals in the Reference Guide until the dashed white lines match every dark barcode dip. Then head to the Report tab to submit your forensic findings!',
    hint: 'Tip: Try tapping Iron (Fe) in the Spectrum tab!',
    tab: 'spectrum',
  },
];

export class HudController {
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private caseIndex = 0;
  private activeTab: TabId = 'lightcurve';
  private tutorialStepIndex = -1;
  private lastSnapshot: OrbitalSnapshot = {
    phase: 0.14,
    hoursElapsed: 1.18,
    fluxPct: 100,
    inTransit: false,
    planetX: 0,
    planetY: 0,
  };

  private measurement: MeasurementState = {
    depthPct: 0.8,
    asymmetry: 2.0,
    estimatedMassLoss: 16000,
    selectedMineral: '',
    secondaryMineral: '',
    selectedPeriodBucket: '',
    previewMineral: null,
  };

  private lightCurveWidget: LightCurveWidget;
  private spectrumWidget: SpectrumWidget;

  // Cached DOM references
  private titleScreen = document.getElementById('title-screen')!;
  private hudShell = document.getElementById('hud-shell')!;
  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalCard = document.getElementById('modal-card')!;
  private tutorialBanner = document.getElementById('tutorial-banner')!;

  private hudCaseTag = document.getElementById('hud-case-tag')!;
  private hudCaseName = document.getElementById('hud-case-name')!;
  private hudCaseMeta = document.getElementById('hud-case-meta')!;
  private hudRank = document.getElementById('hud-rank')!;
  private transitBadge = document.getElementById('transit-badge')!;
  private orbitClock = document.getElementById('orbit-clock')!;

  private sliderDepth = document.getElementById('slider-depth') as HTMLInputElement;
  private sliderAsym = document.getElementById('slider-asymmetry') as HTMLInputElement;
  private valDepth = document.getElementById('val-depth')!;
  private valAsym = document.getElementById('val-asymmetry')!;
  private valMassLoss = document.getElementById('val-massloss')!;
  private valTransitFit = document.getElementById('val-transit-fit')!;

  private mineralListEl = document.getElementById('mineral-list')!;
  private repPlanetName = document.getElementById('rep-planet-name')!;
  private repDepth = document.getElementById('rep-depth')!;
  private repMassLoss = document.getElementById('rep-massloss')!;
  private repMineralSelect = document.getElementById('rep-mineral-select') as HTMLSelectElement;
  private repSecondaryRow = document.getElementById('rep-secondary-row')!;
  private repSecondarySelect = document.getElementById('rep-secondary-select') as HTMLSelectElement;
  private repPeriodRow = document.getElementById('rep-period-row')!;
  private repPeriodSelect = document.getElementById('rep-period-select') as HTMLSelectElement;

  constructor(
    private scene: OrbitalScene,
    private sound: SoundController,
    private progress: PlayerProgress,
    private onSaveProgress: () => void,
  ) {
    const lcCanvas = document.getElementById('light-curve-canvas') as HTMLCanvasElement;
    const specCanvas = document.getElementById('spectrum-canvas') as HTMLCanvasElement;

    this.lightCurveWidget = new LightCurveWidget(lcCanvas, (depthPct, asym) => {
      this.setCalipers(depthPct, asym);
    });
    this.spectrumWidget = new SpectrumWidget(specCanvas);

    this.populateMineralSelects();
    this.bindEvents();
    this.updateRankUI();
    this.loadCase(0, false);
  }

  getActiveCase(): ExoplanetCase {
    return EXOPLANET_CASES[this.caseIndex];
  }

  getScreen(): 'title' | 'playing' | 'gameover' {
    return this.screen;
  }

  getCaseIndex(): number {
    return this.caseIndex;
  }

  getActiveTab(): TabId {
    return this.activeTab;
  }

  getLastSnapshot(): OrbitalSnapshot {
    return this.lastSnapshot;
  }

  getProgress(): PlayerProgress {
    return this.progress;
  }

  private bindEvents(): void {
    // Title screen CTA
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('chime', 0.65);
      this.startInvestigation();
    });

    document.getElementById('btn-title-glossary')?.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('click');
      this.openGlossaryModal();
    });

    // Top bar actions
    document.getElementById('btn-cases')?.addEventListener('click', () => {
      this.sound.play('click');
      this.openCaseSelectorModal();
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.sound.play('click');
      this.openGlossaryModal();
    });

    const muteBtn = document.getElementById('btn-mute')!;
    const syncMuteLabel = () => {
      muteBtn.textContent = this.sound.isMuted() ? 'Sound: OFF' : 'Sound: ON';
    };
    syncMuteLabel();
    muteBtn.addEventListener('click', () => {
      this.sound.toggleMute();
      syncMuteLabel();
    });

    // Time controls
    const playPauseBtn = document.getElementById('btn-play-pause')!;
    playPauseBtn.addEventListener('click', () => {
      this.sound.play('click');
      const nextPaused = !this.scene.isPaused();
      this.scene.setPaused(nextPaused);
      playPauseBtn.textContent = nextPaused ? 'Play' : 'Pause';
    });

    const speedButtons = [
      { id: 'btn-speed-1', mult: 1 },
      { id: 'btn-speed-5', mult: 5 },
      { id: 'btn-speed-20', mult: 20 },
    ];
    speedButtons.forEach(({ id, mult }) => {
      document.getElementById(id)?.addEventListener('click', () => {
        this.sound.play('click');
        this.scene.setSpeed(mult);
        this.scene.setPaused(false);
        playPauseBtn.textContent = 'Pause';
        speedButtons.forEach((b) => {
          document.getElementById(b.id)?.classList.toggle('btn-active', b.mult === mult);
        });
      });
    });

    document.getElementById('btn-jump-transit')?.addEventListener('click', () => {
      this.sound.play('scan', 0.5);
      this.scene.jumpToTransit();
    });

    // Instrument Dock Tabs
    document.querySelectorAll<HTMLButtonElement>('.dock-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab as TabId;
        this.sound.play('click');
        this.switchTab(tab);
      });
    });

    document.getElementById('btn-to-spectrum')?.addEventListener('click', () => {
      this.sound.play('click');
      this.switchTab('spectrum');
    });

    document.getElementById('btn-to-report')?.addEventListener('click', () => {
      this.sound.play('click');
      this.switchTab('report');
    });

    // Caliper Sliders
    this.sliderDepth.addEventListener('input', () => {
      this.setCalipers(parseFloat(this.sliderDepth.value), this.measurement.asymmetry);
    });
    this.sliderAsym.addEventListener('input', () => {
      this.setCalipers(this.measurement.depthPct, parseFloat(this.sliderAsym.value));
    });

    // Inline "Why Asymmetric?" / "How It Works" chips
    document.querySelectorAll<HTMLButtonElement>('.term-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.sound.play('click');
        const termKey = chip.dataset.term || 'asymmetry';
        this.showConceptPopup(termKey, true);
      });
    });

    // Report selects
    this.repMineralSelect.addEventListener('change', () => {
      this.measurement.selectedMineral = this.repMineralSelect.value as MineralId | '';
      this.renderMineralCards();
    });
    this.repSecondarySelect.addEventListener('change', () => {
      this.measurement.secondaryMineral = this.repSecondarySelect.value as MineralId | '';
    });
    this.repPeriodSelect.addEventListener('change', () => {
      this.measurement.selectedPeriodBucket = this.repPeriodSelect.value as PeriodBucket | '';
    });

    document.getElementById('btn-submit-report')?.addEventListener('click', () => {
      this.submitForensicReport();
    });

    // Tutorial Wizard buttons
    document.getElementById('btn-tut-skip')?.addEventListener('click', () => {
      this.sound.play('click');
      this.finishTutorial();
    });
    document.getElementById('btn-tut-next')?.addEventListener('click', () => {
      this.sound.play('click');
      this.advanceTutorial();
    });

    // Modal backdrop click to dismiss
    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) {
        this.closeModal();
      }
    });
  }

  startInvestigation(): void {
    this.screen = 'playing';
    this.titleScreen.classList.add('hidden');
    this.hudShell.classList.remove('hidden');
    this.loadCase(this.caseIndex, true);

    if (!this.progress.tutorialCompleted) {
      this.tutorialStepIndex = 0;
      this.renderTutorialBanner();
    } else {
      this.maybeTriggerConcept('welcome_orbit');
    }
  }

  loadCase(index: number, triggerPopups: boolean): void {
    this.caseIndex = Math.max(0, Math.min(EXOPLANET_CASES.length - 1, index));
    const c = this.getActiveCase();
    this.scene.setCase(c);

    // Reset measurements to neutral starting calipers
    this.measurement = {
      depthPct: 0.65,
      asymmetry: 1.6,
      estimatedMassLoss: computeMassLossTonsPerSec(0.65, 1.6),
      selectedMineral: '',
      secondaryMineral: '',
      selectedPeriodBucket: '',
      previewMineral: null,
    };

    this.sliderDepth.value = String(this.measurement.depthPct);
    this.sliderAsym.value = String(this.measurement.asymmetry);
    this.repMineralSelect.value = '';
    this.repSecondarySelect.value = '';
    this.repPeriodSelect.value = '';

    // Update top telemetry plate
    this.hudCaseTag.textContent = `CASE ${c.caseNumber} / ${EXOPLANET_CASES.length}`;
    this.hudCaseName.textContent = `${c.name} — ${c.subtitle}`;
    this.hudCaseMeta.innerHTML = `<span>Period: ${c.orbitalPeriodHours.toFixed(1)}h</span><span>Temp: ${c.surfaceTempK.toLocaleString()} K</span>`;

    // Progressive Real-World Integration fields on Report tab
    this.repPlanetName.textContent = c.name;
    this.repSecondaryRow.classList.toggle('hidden', !c.requiresSecondaryMineral);
    this.repPeriodRow.classList.toggle('hidden', !c.requiresPeriodBucket);

    this.switchTab('lightcurve');
    this.syncCaliperReadouts();
    this.renderMineralCards();

    if (triggerPopups && this.screen === 'playing') {
      if (c.caseNumber === 2) {
        this.maybeTriggerConcept('mass_loss');
      } else if (c.caseNumber === 3) {
        this.maybeTriggerConcept('multi_mineral');
      }
    }
  }

  onOrbitalSnapshot(snap: OrbitalSnapshot): void {
    this.lastSnapshot = snap;
    if (this.screen !== 'playing') return;

    this.orbitClock.textContent = `Phase: ${snap.hoursElapsed.toFixed(2)}h | Flux: ${snap.fluxPct.toFixed(2)}%`;

    if (snap.inTransit) {
      this.transitBadge.textContent = `TRANSIT IN PROGRESS — DIP ${(100 - snap.fluxPct).toFixed(2)}%`;
      this.transitBadge.classList.remove('idle');
    } else {
      this.transitBadge.textContent = 'ORBITING — AWAITING TRANSIT';
      this.transitBadge.classList.add('idle');
    }

    if (this.activeTab === 'lightcurve') {
      this.lightCurveWidget.render(this.getActiveCase(), snap.phase, this.measurement);
    }
  }

  onTransitStart(): void {
    if (this.screen !== 'playing') return;
    this.sound.play('transit', 0.45);
    if (this.progress.tutorialCompleted) {
      this.maybeTriggerConcept('asymmetry');
    }
  }

  private switchTab(tab: TabId): void {
    this.activeTab = tab;
    document.querySelectorAll<HTMLButtonElement>('.dock-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.getElementById('tab-lightcurve')?.classList.toggle('hidden', tab !== 'lightcurve');
    document.getElementById('tab-spectrum')?.classList.toggle('hidden', tab !== 'spectrum');
    document.getElementById('tab-report')?.classList.toggle('hidden', tab !== 'report');

    if (tab === 'lightcurve') {
      this.lightCurveWidget.render(this.getActiveCase(), this.lastSnapshot.phase, this.measurement);
      if (this.progress.tutorialCompleted) {
        this.maybeTriggerConcept('light_curve');
      }
    } else if (tab === 'spectrum') {
      this.spectrumWidget.render(this.getActiveCase(), this.measurement.previewMineral);
      this.maybeTriggerConcept('spectroscopy');
    } else if (tab === 'report') {
      this.syncCaliperReadouts();
    }
  }

  private setCalipers(depthPct: number, asymmetry: number): void {
    this.measurement.depthPct = depthPct;
    this.measurement.asymmetry = asymmetry;
    this.measurement.estimatedMassLoss = computeMassLossTonsPerSec(depthPct, asymmetry);
    this.sliderDepth.value = String(depthPct);
    this.sliderAsym.value = String(asymmetry);
    this.syncCaliperReadouts();
    if (this.activeTab === 'lightcurve') {
      this.lightCurveWidget.render(this.getActiveCase(), this.lastSnapshot.phase, this.measurement);
    }
  }

  private syncCaliperReadouts(): void {
    const c = this.getActiveCase();
    this.valDepth.textContent = `${this.measurement.depthPct.toFixed(2)}%`;
    this.valAsym.textContent = `${this.measurement.asymmetry.toFixed(1)}x`;
    const mlText = `${this.measurement.estimatedMassLoss.toLocaleString()} t/s`;
    this.valMassLoss.textContent = mlText;

    this.repDepth.textContent = `${this.measurement.depthPct.toFixed(2)}%`;
    this.repMassLoss.textContent = mlText;

    const depthErr = Math.abs(this.measurement.depthPct - c.trueDepthPct);
    const asymErr = Math.abs(this.measurement.asymmetry - c.trueAsymmetry);

    if (depthErr <= 0.15 && asymErr <= 0.45) {
      this.valTransitFit.textContent = 'Locked On!';
      this.valTransitFit.style.color = 'var(--emerald)';
    } else if (depthErr <= 0.3 || asymErr <= 0.8) {
      this.valTransitFit.textContent = 'Getting Close';
      this.valTransitFit.style.color = 'var(--amber)';
    } else {
      this.valTransitFit.textContent = 'Adjust Calipers';
      this.valTransitFit.style.color = 'var(--cyan)';
    }
  }

  private populateMineralSelects(): void {
    const opts = [
      '<option value="">Select mineral...</option>',
      ...MINERALS.map((m) => `<option value="${m.id}">${m.name} (${m.layer})</option>`),
    ].join('');
    this.repMineralSelect.innerHTML = opts;
    this.repSecondarySelect.innerHTML = opts;
  }

  private renderMineralCards(): void {
    this.mineralListEl.innerHTML = '';
    for (const m of MINERALS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mineral-card';
      if (this.measurement.previewMineral === m.id) btn.classList.add('previewing');
      if (this.measurement.selectedMineral === m.id) btn.classList.add('selected');

      btn.innerHTML = `
        <div class="mineral-top">
          <span class="mineral-title">
            <span class="mineral-dot" style="background:${m.color}"></span>
            ${m.name}
          </span>
          <span class="mineral-layer">${m.layer}</span>
        </div>
        <p class="mineral-desc">${m.plainDesc}</p>
      `;

      btn.addEventListener('click', () => {
        this.sound.play('scan', 0.45);
        this.measurement.previewMineral = m.id;
        this.measurement.selectedMineral = m.id;
        this.repMineralSelect.value = m.id;
        this.renderMineralCards();
        this.spectrumWidget.render(this.getActiveCase(), m.id);
      });

      this.mineralListEl.appendChild(btn);
    }
  }

  private submitForensicReport(): void {
    const c = this.getActiveCase();
    const feedback: { pass: boolean; text: string }[] = [];
    let score = 0;

    // 1. Transit Depth & Asymmetry / Mass-Loss evaluation
    const depthErr = Math.abs(this.measurement.depthPct - c.trueDepthPct);
    const asymErr = Math.abs(this.measurement.asymmetry - c.trueAsymmetry);
    const depthTol = c.requiresMassLossAccuracy ? 0.2 : 0.35;
    const asymTol = c.requiresMassLossAccuracy ? 0.65 : 1.0;

    const massLossPass = depthErr <= depthTol && asymErr <= asymTol;
    if (massLossPass) {
      score += 45;
      feedback.push({
        pass: true,
        text: `Transit Calipers Accurate! Measured ${this.measurement.estimatedMassLoss.toLocaleString()} t/s (True: ~${c.trueMassLossTonsPerSec.toLocaleString()} t/s).`,
      });
    } else {
      feedback.push({
        pass: false,
        text: `Calipers need tuning: True dip is ~${c.trueDepthPct.toFixed(2)}% with ${c.trueAsymmetry.toFixed(1)}x tail asymmetry. Re-check the Light Curve tab!`,
      });
    }

    // 2. Dominant Mineral evaluation
    const mineralPass = this.measurement.selectedMineral === c.dominantMineral;
    if (mineralPass) {
      score += 45;
      const spec = MINERALS.find((m) => m.id === c.dominantMineral)!;
      feedback.push({
        pass: true,
        text: `Dominant Mineral Confirmed: ${spec.name} (${spec.layer}).`,
      });
    } else {
      feedback.push({
        pass: false,
        text: `Dominant mineral doesn't match the spectrum barcode. Open the Spectrum tab and compare each mineral's dashed reference lines.`,
      });
    }

    // 3. Case 3 Advanced Checks (Secondary Trace Mineral + Orbital Period Category)
    let secondaryPass = true;
    if (c.requiresSecondaryMineral) {
      secondaryPass = this.measurement.secondaryMineral === c.secondaryMineral;
      if (secondaryPass) {
        score += 15;
        feedback.push({
          pass: true,
          text: `Secondary Volatile Gas Identified: Sodium Vapor (Na) detected in the outer plume!`,
        });
      } else {
        feedback.push({
          pass: false,
          text: `Missing trace mineral: Look at the remaining dark absorption lines in Cinder-9d's spectrum (hint: check Sodium Vapor!).`,
        });
      }
    }

    let periodPass = true;
    if (c.requiresPeriodBucket) {
      periodPass = this.measurement.selectedPeriodBucket === c.periodBucket;
      if (periodPass) {
        score += 15;
        feedback.push({
          pass: true,
          text: `Orbital Period Zone Verified: ${c.orbitalPeriodHours.toFixed(1)} hours falls in the 14–16 hour Outer Evaporation Zone.`,
        });
      } else {
        feedback.push({
          pass: false,
          text: `Check the planet's orbital period (${c.orbitalPeriodHours.toFixed(1)} hours) in the top telemetry bar.`,
        });
      }
    }

    const allPassed = massLossPass && mineralPass && secondaryPass && periodPass;
    if (allPassed) {
      this.sound.play('success', 0.7);
      if (!this.progress.completedCaseIds.includes(c.id)) {
        this.progress.completedCaseIds.push(c.id);
      }
      this.progress.caseScores[c.id] = Math.max(this.progress.caseScores[c.id] || 0, score + 10);
      this.progress.bestScore = Object.values(this.progress.caseScores).reduce((a, b) => a + b, 0);
      this.updateRankUI();
      this.onSaveProgress();
      this.finishTutorial();
    } else {
      this.sound.play('error', 0.55);
    }

    const hasNextCase = this.caseIndex < EXOPLANET_CASES.length - 1;
    const rank = getAstronomerRank(this.progress.completedCaseIds.length);

    this.modalCard.innerHTML = `
      <div class="modal-kicker">${allPassed ? 'Forensic Case Solved!' : 'Needs More Evidence'}</div>
      <h2 class="modal-title">${c.name}: ${allPassed ? c.subtitle : 'Review Your Measurements'}</h2>
      <div class="feedback-list">
        ${feedback
          .map((f) => `<div class="feedback-item ${f.pass ? 'pass' : 'warn'}">${f.pass ? '✓' : '!'} ${f.text}</div>`)
          .join('')}
      </div>
      ${
        allPassed
          ? `<div class="modal-callout"><strong>Astronomer Discovery:</strong> ${c.discoveryFact}<br><br><strong>Current Rank:</strong> ${rank}</div>`
          : ''
      }
      <div style="display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap;">
        <button id="btn-modal-close" class="btn btn-ghost" type="button">${allPassed ? 'Stay on Case' : 'Back to Lab'}</button>
        ${
          allPassed && hasNextCase
            ? `<button id="btn-next-case" class="btn btn-primary" type="button">Investigate Next Planet →</button>`
            : ''
        }
      </div>
    `;

    this.openModal();

    document.getElementById('btn-modal-close')?.addEventListener('click', () => {
      this.sound.play('click');
      this.closeModal();
    });
    document.getElementById('btn-next-case')?.addEventListener('click', () => {
      this.sound.play('chime', 0.6);
      this.closeModal();
      this.loadCase(this.caseIndex + 1, true);
    });
  }

  private renderTutorialBanner(): void {
    if (this.tutorialStepIndex < 0 || this.tutorialStepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[this.tutorialStepIndex];
    this.tutorialBanner.classList.remove('hidden');
    document.getElementById('tut-step-label')!.textContent = `TUTORIAL ${this.tutorialStepIndex + 1} / ${TUTORIAL_STEPS.length}`;
    document.getElementById('tut-title')!.textContent = step.title;
    document.getElementById('tut-body')!.textContent = step.body;
    document.getElementById('tut-hint')!.textContent = step.hint;
    document.getElementById('btn-tut-next')!.textContent =
      this.tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? 'Start Investigating!' : 'Next Step →';

    this.switchTab(step.tab);
  }

  private advanceTutorial(): void {
    if (this.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
      this.tutorialStepIndex += 1;
      this.renderTutorialBanner();
    } else {
      this.finishTutorial();
    }
  }

  private finishTutorial(): void {
    this.tutorialStepIndex = -1;
    this.tutorialBanner.classList.add('hidden');
    if (!this.progress.tutorialCompleted) {
      this.progress.tutorialCompleted = true;
      this.onSaveProgress();
    }
  }

  private maybeTriggerConcept(id: string): void {
    if (this.progress.seenPopups.includes(id)) return;
    if (!this.modalBackdrop.classList.contains('hidden')) return;
    this.progress.seenPopups.push(id);
    this.onSaveProgress();
    this.showConceptPopup(id, false);
  }

  private showConceptPopup(id: string, force: boolean): void {
    const popup = CONCEPT_POPUPS[id];
    if (!popup) return;
    if (!force && !this.modalBackdrop.classList.contains('hidden')) return;

    this.modalCard.innerHTML = `
      <div class="modal-kicker">${popup.kicker}</div>
      <h2 class="modal-title">${popup.title}</h2>
      <p class="modal-text">${popup.body}</p>
      <div class="modal-callout">${popup.callout}</div>
      <div style="display:flex; justify-content:flex-end;">
        <button id="btn-concept-ok" class="btn btn-primary" type="button">Got It!</button>
      </div>
    `;
    this.openModal();
    document.getElementById('btn-concept-ok')?.addEventListener('click', () => {
      this.sound.play('click');
      this.closeModal();
    });
  }

  private openGlossaryModal(): void {
    this.modalCard.innerHTML = `
      <div class="modal-kicker">K–12 Plain-English Field Guide</div>
      <h2 class="modal-title">Astronomy Glossary</h2>
      <div>
        ${GLOSSARY.map(
          (g) => `
          <div class="glossary-item">
            <div class="glossary-term">${g.term}</div>
            <p class="glossary-plain">${g.plain}</p>
            <p class="glossary-example">${g.example}</p>
          </div>
        `,
        ).join('')}
      </div>
      <div style="display:flex; justify-content:flex-end; margin-top:14px;">
        <button id="btn-glossary-close" class="btn btn-cyan" type="button">Close Guide</button>
      </div>
    `;
    this.openModal();
    document.getElementById('btn-glossary-close')?.addEventListener('click', () => {
      this.sound.play('click');
      this.closeModal();
    });
  }

  private openCaseSelectorModal(): void {
    const completed = this.progress.completedCaseIds;
    this.modalCard.innerHTML = `
      <div class="modal-kicker">Observatory Target Queue</div>
      <h2 class="modal-title">Select Disintegrating Exoplanet</h2>
      <div>
        ${EXOPLANET_CASES.map((c, idx) => {
          const isSolved = completed.includes(c.id);
          const isUnlocked = idx === 0 || completed.includes(EXOPLANET_CASES[idx - 1].id);
          const isCurrent = idx === this.caseIndex;
          return `
            <button
              class="case-option ${isCurrent ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}"
              data-case-idx="${idx}"
              ${!isUnlocked ? 'disabled' : ''}
              type="button"
            >
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <strong>Case ${c.caseNumber}: ${c.name} — ${c.subtitle}</strong>
                <span style="font-family:var(--font-mono); font-size:12px; color:${isSolved ? 'var(--emerald)' : isUnlocked ? 'var(--amber)' : 'var(--text-dim)'}">
                  ${isSolved ? '✓ SOLVED' : isUnlocked ? 'OPEN' : 'LOCKED'}
                </span>
              </div>
              <div style="font-size:12px; color:#cbd5e1; line-height:1.4;">${c.briefing}</div>
            </button>
          `;
        }).join('')}
      </div>
      <div style="display:flex; justify-content:flex-end;">
        <button id="btn-cases-close" class="btn btn-ghost" type="button">Close</button>
      </div>
    `;

    this.openModal();
    this.modalCard.querySelectorAll<HTMLButtonElement>('.case-option:not([disabled])').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.caseIdx);
        this.sound.play('chime', 0.55);
        this.closeModal();
        this.loadCase(idx, true);
      });
    });
    document.getElementById('btn-cases-close')?.addEventListener('click', () => {
      this.sound.play('click');
      this.closeModal();
    });
  }

  private updateRankUI(): void {
    const rank = getAstronomerRank(this.progress.completedCaseIds.length);
    this.hudRank.textContent = `Rank: ${rank}`;
  }

  private openModal(): void {
    this.modalBackdrop.classList.remove('hidden');
  }

  private closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
  }
}
