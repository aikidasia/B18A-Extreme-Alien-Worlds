import {
  GLOSSARY,
  LENS_CLASSES,
  NEIGHBORHOOD_ORDER,
  NEIGHBORHOODS,
  TOOLS,
} from '../data/curriculum';
import {
  GamePhase,
  LensClass,
  LensingEvent,
  NeighborhoodId,
  ToolId,
} from '../types';
import { OpticsOscilloscope } from './oscilloscope';

export interface HudCallbacks {
  onStartGame: () => void;
  onSelectNeighborhood: (id: NeighborhoodId) => void;
  onToggleMute: () => boolean;
  onReplayTutorial: () => void;
  onSkipTutorial: () => void;
  onAlignSliderChange: (normValue: number) => void;
  onCaptureClick: () => void;
  onSubmitGuess: (lensClass: LensClass) => void;
  onNextScan: () => void;
}

export class HudController {
  private callbacks: HudCallbacks;
  private oscilloscope: OpticsOscilloscope;

  private titleOverlay = document.getElementById('title-overlay')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnTitleGlossary = document.getElementById('btn-title-glossary') as HTMLButtonElement;

  private hudDiscoveries = document.getElementById('hud-discoveries')!;
  private hudScore = document.getElementById('hud-score')!;
  private sectorBar = document.getElementById('sector-bar')!;
  private btnTutorialReplay = document.getElementById('btn-tutorial-replay') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private coachBanner = document.getElementById('coach-banner')!;
  private coachStep = document.getElementById('coach-step')!;
  private coachText = document.getElementById('coach-text')!;
  private btnCoachSkip = document.getElementById('btn-coach-skip') as HTMLButtonElement;

  private metricPeak = document.getElementById('metric-peak')!;
  private metricDuration = document.getElementById('metric-duration')!;
  private metricMass = document.getElementById('metric-mass')!;
  private alignControls = document.getElementById('align-controls')!;
  private alignSlider = document.getElementById('align-slider') as HTMLInputElement;
  private btnCapture = document.getElementById('btn-capture') as HTMLButtonElement;
  private toolsStrip = document.getElementById('tools-strip')!;

  private actionPanel = document.getElementById('action-panel')!;
  private analysisContent = document.getElementById('analysis-content')!;
  private analysisSummary = document.getElementById('analysis-summary')!;
  private choiceGrid = document.getElementById('choice-grid')!;
  private hintBox = document.getElementById('hint-box')!;
  private discoveryContent = document.getElementById('discovery-content')!;
  private discoveryTitle = document.getElementById('discovery-title')!;
  private discoveryBody = document.getElementById('discovery-body')!;
  private btnNextScan = document.getElementById('btn-next-scan') as HTMLButtonElement;

  private wizardModal = document.getElementById('wizard-modal')!;
  private wizardTag = document.getElementById('wizard-tag')!;
  private wizardTitle = document.getElementById('wizard-title')!;
  private wizardBody = document.getElementById('wizard-body')!;
  private btnWizardOk = document.getElementById('btn-wizard-ok') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private wizardQueue: Array<{ tag: string; title: string; body: string }> = [];
  private isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  private inGameplay = false;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    const scopeCanvas = document.getElementById('oscilloscope-canvas') as HTMLCanvasElement;
    this.oscilloscope = new OpticsOscilloscope(scopeCanvas);

    this.populateGlossary();
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.callbacks.onStartGame());
    this.btnTitleGlossary.addEventListener('click', () => this.openGlossary());
    this.btnGlossary.addEventListener('click', () => this.openGlossary());
    this.btnGlossaryClose.addEventListener('click', () => this.closeGlossary());
    this.glossaryModal.addEventListener('click', (e) => {
      if (e.target === this.glossaryModal) this.closeGlossary();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMuteLabel(muted);
    });

    this.btnTutorialReplay.addEventListener('click', () => this.callbacks.onReplayTutorial());
    this.btnCoachSkip.addEventListener('click', () => this.callbacks.onSkipTutorial());

    this.alignSlider.addEventListener('input', () => {
      const val = parseFloat(this.alignSlider.value) / 100;
      this.callbacks.onAlignSliderChange(val);
    });

    this.btnCapture.addEventListener('click', () => this.callbacks.onCaptureClick());
    this.btnNextScan.addEventListener('click', () => this.callbacks.onNextScan());

    this.btnWizardOk.addEventListener('click', () => this.dismissWizard());
    this.wizardModal.addEventListener('click', (e) => {
      if (e.target === this.wizardModal) this.dismissWizard();
    });
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const item of GLOSSARY) {
      const el = document.createElement('div');
      el.className = 'glossary-item';
      el.innerHTML = `<div class="glossary-term">${item.term}</div><div class="glossary-def">${item.definition}</div>`;
      this.glossaryList.appendChild(el);
    }
  }

  private syncModalHudVisibility(): void {
    const modalOpen =
      !this.wizardModal.classList.contains('hidden') ||
      !this.glossaryModal.classList.contains('hidden');
    if (this.inGameplay) {
      this.uiRoot.classList.toggle('hidden', modalOpen);
    }
  }

  openGlossary(): void {
    this.glossaryModal.classList.remove('hidden');
    this.syncModalHudVisibility();
  }

  closeGlossary(): void {
    this.glossaryModal.classList.add('hidden');
    this.syncModalHudVisibility();
  }

  queueWizard(tag: string, title: string, body: string): void {
    this.wizardQueue.push({ tag, title, body });
    if (this.wizardModal.classList.contains('hidden')) {
      this.showNextWizard();
    }
  }

  private showNextWizard(): void {
    const next = this.wizardQueue.shift();
    if (!next) {
      this.wizardModal.classList.add('hidden');
      this.syncModalHudVisibility();
      return;
    }
    this.wizardTag.textContent = next.tag;
    this.wizardTitle.textContent = next.title;
    this.wizardBody.textContent = next.body;
    this.wizardModal.classList.remove('hidden');
    this.syncModalHudVisibility();
  }

  private dismissWizard(): void {
    this.showNextWizard();
  }

  setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    this.btnMute.classList.toggle('active', !muted);
  }

  showTitle(): void {
    this.inGameplay = false;
    this.titleOverlay.classList.remove('hidden');
    this.uiRoot.classList.add('hidden');
  }

  showGameplay(): void {
    this.inGameplay = true;
    this.titleOverlay.classList.add('hidden');
    this.syncModalHudVisibility();
  }

  updateStats(
    score: number,
    discoveries: number,
    currentNeighborhood: NeighborhoodId,
    unlockedNeighborhoods: NeighborhoodId[],
    unlockedTools: ToolId[]
  ): void {
    this.hudScore.textContent = score.toLocaleString();
    this.hudDiscoveries.textContent = `${discoveries} / 8`;

    // Rebuild sector buttons
    this.sectorBar.innerHTML = '';
    for (const id of NEIGHBORHOOD_ORDER) {
      const def = NEIGHBORHOODS[id];
      const unlocked = unlockedNeighborhoods.includes(id);
      const btn = document.createElement('button');
      btn.className = `sector-btn${id === currentNeighborhood ? ' active' : ''}${unlocked ? '' : ' locked'}`;
      btn.textContent = unlocked ? def.shortName : `${def.shortName} (${def.unlockDiscoveries})`;
      btn.disabled = !unlocked;
      btn.title = unlocked ? def.description : `Discover ${def.unlockDiscoveries} worlds to unlock ${def.name}`;
      if (unlocked) {
        btn.addEventListener('click', () => this.callbacks.onSelectNeighborhood(id));
      }
      this.sectorBar.appendChild(btn);
    }

    // Rebuild tools strip
    this.toolsStrip.innerHTML = '';
    for (const tool of TOOLS) {
      const unlocked = unlockedTools.includes(tool.id);
      const chip = document.createElement('span');
      chip.className = `tool-chip${unlocked ? '' : ' locked'}`;
      chip.textContent = unlocked ? `✓ ${tool.shortName}` : `🔒 ${tool.shortName}`;
      chip.title = unlocked ? tool.name : `Unlocks at ${tool.unlockDiscoveries} discoveries`;
      this.toolsStrip.appendChild(chip);
    }

    this.metricMass.classList.toggle('hidden', !unlockedTools.includes('mass_estimator'));
  }

  updateTutorialCoach(tutorialStep: number, phase: GamePhase): void {
    if (tutorialStep <= 0) {
      this.coachBanner.classList.add('hidden');
      return;
    }
    this.coachBanner.classList.remove('hidden');
    const pointerVerb = this.isCoarsePointer ? 'Tap' : 'Click';
    if (tutorialStep === 1 || phase === 'scanning') {
      this.coachStep.textContent = 'Guided Tutorial • Step 1 of 3';
      this.coachText.textContent =
        `${pointerVerb} the pulsing golden star in the starfield (or steer with Arrow keys + Space) to lock your telescope onto an invisible rogue planet!`;
    } else if (tutorialStep === 2 || phase === 'tracking') {
      this.coachStep.textContent = 'Guided Tutorial • Step 2 of 3';
      this.coachText.textContent =
        'Keep the Alignment slider near the golden center as the wave rises! When the Einstein Ring glows bright, tap "Capture Ring" (or hold steady).';
    } else {
      this.coachStep.textContent = 'Guided Tutorial • Step 3 of 3';
      this.coachText.textContent =
        'Flash captured! Read the Duration (days) and shape on the oscilloscope, then pick the matching invisible world on the right.';
    }
  }

  setAlignSliderValue(normVal: number): void {
    this.alignSlider.value = String(Math.round(normVal * 100));
  }

  syncPhaseUI(
    phase: GamePhase,
    event: LensingEvent | null,
    alignmentQuality: number,
    neighborhood: NeighborhoodId,
    unlockedTools: ToolId[]
  ): void {
    const isTracking = phase === 'tracking' && event !== null;
    this.alignControls.style.opacity = isTracking ? '1' : '0.45';
    this.alignSlider.disabled = !isTracking;

    const canManualCapture =
      isTracking && event !== null && alignmentQuality >= 0.62 && event.progress >= -0.35;
    this.btnCapture.classList.toggle('hidden', !canManualCapture);

    if (event && (event.locked || event.captured)) {
      this.metricPeak.textContent = `Peak: ${event.peakMagnification.toFixed(1)}×`;
      this.metricDuration.textContent = `Duration: ${event.durationDays.toFixed(1)}d`;
      if (unlockedTools.includes('mass_estimator')) {
        this.metricMass.textContent = `Est: ${event.worldMassText}`;
      }
    } else {
      this.metricPeak.textContent = 'Peak: 1.0×';
      this.metricDuration.textContent = 'Duration: --';
      this.metricMass.textContent = 'Est: --';
    }

    if (phase === 'analyzing' && event) {
      this.actionPanel.classList.remove('hidden');
      this.analysisContent.classList.remove('hidden');
      this.discoveryContent.classList.add('hidden');
      this.populateChoices(neighborhood);
    } else if (phase === 'celebrating' && event) {
      this.actionPanel.classList.remove('hidden');
      this.analysisContent.classList.add('hidden');
      this.discoveryContent.classList.remove('hidden');
    } else {
      this.actionPanel.classList.add('hidden');
      this.hintBox.classList.add('hidden');
    }
  }

  private lastChoiceNeighborhood: NeighborhoodId | null = null;

  private populateChoices(neighborhood: NeighborhoodId): void {
    if (this.lastChoiceNeighborhood === neighborhood && this.choiceGrid.children.length > 0) {
      return;
    }
    this.lastChoiceNeighborhood = neighborhood;
    this.choiceGrid.innerHTML = '';
    const classes: LensClass[] =
      neighborhood === 'galactic_bulge'
        ? ['earth_rogue', 'jupiter_rogue']
        : ['earth_rogue', 'jupiter_rogue', 'brown_dwarf', 'binary_blip'];

    for (const cls of classes) {
      const def = LENS_CLASSES[cls];
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.dataset.lensClass = cls;
      btn.innerHTML = `<span class="choice-title">${def.shortLabel}</span><span class="choice-meta">${def.durationHint}</span>`;
      btn.addEventListener('click', () => this.callbacks.onSubmitGuess(cls));
      this.choiceGrid.appendChild(btn);
    }
  }

  showHint(message: string): void {
    this.hintBox.textContent = message;
    this.hintBox.classList.remove('hidden');
  }

  clearHint(): void {
    this.hintBox.classList.add('hidden');
  }

  showDiscoverySuccess(event: LensingEvent, pointsEarned: number): void {
    const def = LENS_CLASSES[event.lensClass];
    this.discoveryTitle.textContent = `${def.name} Confirmed! (+${pointsEarned} pts)`;
    this.discoveryBody.textContent = `${def.plainDescription} Measured duration: ${event.durationDays.toFixed(1)} days (${event.worldMassText}).`;
  }

  renderOscilloscope(
    event: LensingEvent | null,
    alignmentQuality: number,
    unlockedTools: ToolId[],
    idleTime: number
  ): void {
    this.oscilloscope.render({
      event,
      alignmentQuality,
      unlockedTools,
      idleTime,
    });
  }
}
