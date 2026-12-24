import { CONCEPTS, GLOSSARY_ITEMS, LEVELS, UPGRADES } from './levels';
import { getBadgeLabel } from './simulation';
import {
  BadgeTier,
  ConceptBriefing,
  DustStormState,
  LevelConfig,
  PlayerModelState,
  SaveData,
  SimulationMetrics,
  UpgradeId
} from './types';
import { ChartHighlight } from './lightCurveChart';

export interface UIActions {
  onStartMission: () => void;
  onBandChange: (bandIndex: number, value: number) => void;
  onGapChange: (gapIndex: number, value: number) => void;
  onHighlightChange: (highlight: ChartHighlight | null) => void;
  onSubmitModel: () => void;
  onStabilizeStorm: () => void;
  onAutoPlotter: () => void;
  onToggleAudio: () => void;
  onSelectLevel: (levelIndex: number) => void;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
  onAdvanceTutorial: () => void;
  onRetryLevel: () => void;
  onNextLevel: () => void;
  onConceptDismissed: () => void;
}

const TUTORIAL_STEPS = [
  'Watch the glowing star and golden ring planet above. Slide Primary Golden Ring Optical Density until the gold curve matches the deep cyan eclipse dips!',
  'Notice the two bright cyan spikes inside the eclipse! Slide Exomoon Gap Alpha wider to carve a clear lane and match those spikes.',
  'Great! Watch the rotating Trophy Zoom Badge and Match Accuracy at top-left climb as your ring model locks in.',
  'When your Match Accuracy reaches 82% or higher, press LOCK IN MODEL to earn your Astronomy Badge and Data Credits!'
];

export class ObservatoryUI {
  private actions: UIActions;
  private titleOverlay: HTMLElement;
  private uiRoot: HTMLElement;
  private hudLevelName: HTMLElement;
  private hudAccuracy: HTMLElement;
  private hudCredits: HTMLElement;
  private hudDayReadout: HTMLElement;
  private hudTargetBadge: HTMLElement;
  private controlsList: HTMLElement;
  private btnAutoPlotter: HTMLButtonElement;
  private btnSubmit: HTMLButtonElement;
  private btnAudio: HTMLButtonElement;
  private stormBanner: HTMLElement;
  private btnStabilizeStorm: HTMLButtonElement;
  private tutorialStrip: HTMLElement;
  private tutorialStepTag: HTMLElement;
  private tutorialText: HTMLElement;

  // Modals
  private conceptModal: HTMLElement;
  private conceptEyebrow: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptBody: HTMLElement;
  private conceptRealWorld: HTMLElement;

  private resultModal: HTMLElement;
  private resultTitle: HTMLElement;
  private resultPct: HTMLElement;
  private resultTier: HTMLElement;
  private resultSummary: HTMLElement;
  private resultCredits: HTMLElement;
  private resultScience: HTMLElement;
  private btnResultNext: HTMLButtonElement;

  private drawerModal: HTMLElement;
  private drawerEyebrow: HTMLElement;
  private drawerTitle: HTMLElement;
  private drawerContent: HTMLElement;

  private conceptQueue: ConceptBriefing[] = [];
  private sliderInputs: Map<string, HTMLInputElement> = new Map();
  private sliderValues: Map<string, HTMLElement> = new Map();
  private sliderErrBadges: Map<string, HTMLElement> = new Map();

  constructor(actions: UIActions) {
    this.actions = actions;

    this.titleOverlay = this.byId('title-overlay');
    this.uiRoot = this.byId('ui-root');
    this.hudLevelName = this.byId('hud-level-name');
    this.hudAccuracy = this.byId('hud-accuracy');
    this.hudCredits = this.byId('hud-credits');
    this.hudDayReadout = this.byId('hud-day-readout');
    this.hudTargetBadge = this.byId('hud-target-badge');
    this.controlsList = this.byId('controls-list');
    this.btnAutoPlotter = this.byId('btn-auto-plotter') as HTMLButtonElement;
    this.btnSubmit = this.byId('btn-submit-model') as HTMLButtonElement;
    this.btnAudio = this.byId('btn-audio') as HTMLButtonElement;
    this.stormBanner = this.byId('storm-banner');
    this.btnStabilizeStorm = this.byId('btn-stabilize-storm') as HTMLButtonElement;
    this.tutorialStrip = this.byId('tutorial-strip');
    this.tutorialStepTag = this.byId('tutorial-step-tag');
    this.tutorialText = this.byId('tutorial-text');

    this.conceptModal = this.byId('concept-modal');
    this.conceptEyebrow = this.byId('concept-eyebrow');
    this.conceptTitle = this.byId('concept-title');
    this.conceptBody = this.byId('concept-body');
    this.conceptRealWorld = this.byId('concept-realworld');

    this.resultModal = this.byId('result-modal');
    this.resultTitle = this.byId('result-title');
    this.resultPct = this.byId('result-pct');
    this.resultTier = this.byId('result-tier');
    this.resultSummary = this.byId('result-summary');
    this.resultCredits = this.byId('result-credits');
    this.resultScience = this.byId('result-science');
    this.btnResultNext = this.byId('btn-result-next') as HTMLButtonElement;

    this.drawerModal = this.byId('drawer-modal');
    this.drawerEyebrow = this.byId('drawer-eyebrow');
    this.drawerTitle = this.byId('drawer-title');
    this.drawerContent = this.byId('drawer-content');

    this.bindStaticEvents();
  }

  private byId(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required element #${id}`);
    return el;
  }

  private bindStaticEvents(): void {
    const startBtn = this.byId('btn-start-mission');
    startBtn.addEventListener('click', () => this.actions.onStartMission());

    // Also allow tapping anywhere on the title backdrop to start
    this.titleOverlay.addEventListener('click', (ev) => {
      if (ev.target === this.titleOverlay) {
        this.actions.onStartMission();
      }
    });

    this.btnSubmit.addEventListener('click', () => this.actions.onSubmitModel());
    this.btnStabilizeStorm.addEventListener('click', () => this.actions.onStabilizeStorm());
    this.btnAutoPlotter.addEventListener('click', () => this.actions.onAutoPlotter());
    this.btnAudio.addEventListener('click', () => this.actions.onToggleAudio());

    this.byId('btn-tutorial-next').addEventListener('click', () =>
      this.actions.onAdvanceTutorial()
    );
    this.byId('btn-concept-ok').addEventListener('click', () => this.popNextConcept());
    this.byId('btn-result-retry').addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      this.syncModalVisibility();
      this.actions.onRetryLevel();
    });
    this.btnResultNext.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      this.syncModalVisibility();
      this.actions.onNextLevel();
    });
    this.byId('btn-drawer-close').addEventListener('click', () => {
      this.drawerModal.classList.add('hidden');
      this.syncModalVisibility();
    });

    this.byId('btn-levels').addEventListener('click', () => this.openMissionsDrawer());
    this.byId('btn-upgrades').addEventListener('click', () => this.openUpgradesDrawer());
    this.byId('btn-glossary').addEventListener('click', () => this.openGlossaryDrawer());
  }

  private syncModalVisibility(): void {
    const anyOpen =
      !this.conceptModal.classList.contains('hidden') ||
      !this.resultModal.classList.contains('hidden') ||
      !this.drawerModal.classList.contains('hidden');
    this.uiRoot.classList.toggle('modal-active', anyOpen);
  }

  private latestSave: SaveData | null = null;
  private latestLevelIndex = 0;

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.uiRoot.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
  }

  public setAudioMuted(muted: boolean): void {
    this.btnAudio.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
  }

  public buildControlsForLevel(level: LevelConfig, model: PlayerModelState): void {
    this.controlsList.innerHTML = '';
    this.sliderInputs.clear();
    this.sliderValues.clear();
    this.sliderErrBadges.clear();

    this.hudLevelName.textContent = level.shortName;
    this.hudTargetBadge.textContent = `Goal: ${level.passThreshold}%+`;

    level.bands.forEach((band, idx) => {
      const key = `band_${idx}`;
      const row = document.createElement('div');
      row.className = 'slider-row';

      const pct = Math.round((model.densities[idx] ?? band.initialDensity) * 100);
      row.innerHTML = `
        <div class="slider-top">
          <div>
            <span class="slider-name">${band.name}</span>
            <span class="slider-tag density">Density</span>
          </div>
          <div>
            <span class="slider-val" id="val-${key}">${pct}%</span>
            <span class="slider-err hidden" id="err-${key}"></span>
          </div>
        </div>
        <input type="range" min="0" max="100" step="1" value="${pct}" class="ring-slider" id="input-${key}" aria-label="${band.name} optical density" />
      `;
      this.controlsList.appendChild(row);

      const input = row.querySelector(`#input-${key}`) as HTMLInputElement;
      const valEl = row.querySelector(`#val-${key}`) as HTMLElement;
      const errEl = row.querySelector(`#err-${key}`) as HTMLElement;
      this.sliderInputs.set(key, input);
      this.sliderValues.set(key, valEl);
      this.sliderErrBadges.set(key, errEl);

      input.addEventListener('input', () => {
        const v = Number(input.value) / 100;
        valEl.textContent = `${input.value}%`;
        this.actions.onBandChange(idx, v);
      });
      input.addEventListener('pointerdown', () => {
        row.classList.add('highlight');
        this.actions.onHighlightChange({ type: 'band', index: idx });
      });
      input.addEventListener('pointerup', () => {
        row.classList.remove('highlight');
      });
      input.addEventListener('blur', () => {
        row.classList.remove('highlight');
        this.actions.onHighlightChange(null);
      });
    });

    level.gaps.forEach((gap, idx) => {
      const key = `gap_${idx}`;
      const row = document.createElement('div');
      row.className = 'slider-row';

      const pct = Math.round((model.gapWidths[idx] ?? gap.initialWidth) * 100);
      row.innerHTML = `
        <div class="slider-top">
          <div>
            <span class="slider-name">${gap.name}</span>
            <span class="slider-tag gap">Exomoon Gap</span>
          </div>
          <div>
            <span class="slider-val" id="val-${key}" style="color:#5ce1ff;">${pct}%</span>
            <span class="slider-err hidden" id="err-${key}"></span>
          </div>
        </div>
        <input type="range" min="0" max="100" step="1" value="${pct}" class="ring-slider gap-slider" id="input-${key}" aria-label="${gap.name} width" />
      `;
      this.controlsList.appendChild(row);

      const input = row.querySelector(`#input-${key}`) as HTMLInputElement;
      const valEl = row.querySelector(`#val-${key}`) as HTMLElement;
      const errEl = row.querySelector(`#err-${key}`) as HTMLElement;
      this.sliderInputs.set(key, input);
      this.sliderValues.set(key, valEl);
      this.sliderErrBadges.set(key, errEl);

      input.addEventListener('input', () => {
        const v = Number(input.value) / 100;
        valEl.textContent = `${input.value}%`;
        this.actions.onGapChange(idx, v);
      });
      input.addEventListener('pointerdown', () => {
        row.classList.add('highlight');
        this.actions.onHighlightChange({ type: 'gap', index: idx });
      });
      input.addEventListener('pointerup', () => {
        row.classList.remove('highlight');
      });
      input.addEventListener('blur', () => {
        row.classList.remove('highlight');
        this.actions.onHighlightChange(null);
      });
    });
  }

  public syncSliderValues(model: PlayerModelState): void {
    model.densities.forEach((d, idx) => {
      const key = `band_${idx}`;
      const pct = Math.round(d * 100);
      const input = this.sliderInputs.get(key);
      const valEl = this.sliderValues.get(key);
      if (input && Number(input.value) !== pct) input.value = String(pct);
      if (valEl) valEl.textContent = `${pct}%`;
    });
    model.gapWidths.forEach((g, idx) => {
      const key = `gap_${idx}`;
      const pct = Math.round(g * 100);
      const input = this.sliderInputs.get(key);
      const valEl = this.sliderValues.get(key);
      if (input && Number(input.value) !== pct) input.value = String(pct);
      if (valEl) valEl.textContent = `${pct}%`;
    });
  }

  public updateHUD(
    level: LevelConfig,
    levelIndex: number,
    metrics: SimulationMetrics,
    transitDay: number,
    storm: DustStormState,
    save: SaveData,
    tutorialStep: number,
    autoPlotterCooldown: number
  ): void {
    this.latestSave = save;
    this.latestLevelIndex = levelIndex;

    this.hudAccuracy.textContent = `${metrics.accuracy.toFixed(1)}%`;
    this.hudAccuracy.className =
      metrics.accuracy >= level.passThreshold ? 'hud-value good' : 'hud-value cyan';
    this.hudCredits.textContent = String(save.credits);
    this.hudDayReadout.textContent = `Day ${transitDay.toFixed(1)}`;

    // Highlight Lock In button when passing threshold is reached
    if (metrics.accuracy >= level.passThreshold) {
      this.btnSubmit.classList.add('ready-glow');
    } else {
      this.btnSubmit.classList.remove('ready-glow');
    }

    // Auto-Plotter upgrade button visibility
    const hasAutoPlotter = save.upgrades.includes('auto_plotter');
    this.btnAutoPlotter.classList.toggle('hidden', !hasAutoPlotter);
    if (hasAutoPlotter) {
      this.btnAutoPlotter.disabled = autoPlotterCooldown > 0.1;
      this.btnAutoPlotter.textContent =
        autoPlotterCooldown > 0.1
          ? `Plotter (${Math.ceil(autoPlotterCooldown)}s)`
          : 'Auto-Plotter';
    }

    // Precision Error Readout upgrade badges
    const hasPrecision = save.upgrades.includes('precision_lock');
    metrics.bandErrors.forEach((err, idx) => {
      const el = this.sliderErrBadges.get(`band_${idx}`);
      if (!el) return;
      el.classList.toggle('hidden', !hasPrecision);
      if (hasPrecision) {
        const locked = err < 0.055;
        el.textContent = locked ? 'LOCK' : 'ADJUST';
        el.className = `slider-err ${locked ? 'ok' : 'warn'}`;
      }
    });
    metrics.gapErrors.forEach((err, idx) => {
      const el = this.sliderErrBadges.get(`gap_${idx}`);
      if (!el) return;
      el.classList.toggle('hidden', !hasPrecision);
      if (hasPrecision) {
        const locked = err < 0.065;
        el.textContent = locked ? 'LOCK' : 'ADJUST';
        el.className = `slider-err ${locked ? 'ok' : 'warn'}`;
      }
    });

    // Dust Storm Banner
    this.stormBanner.classList.toggle('hidden', !storm.active);
    if (storm.active) {
      this.btnStabilizeStorm.disabled = storm.filterCooldown > 0.1;
      this.btnStabilizeStorm.textContent =
        storm.filterCooldown > 0.1
          ? `Recharging (${Math.ceil(storm.filterCooldown)}s)`
          : 'Filter Storm';
    }

    // Guided Tutorial Strip (Level 1 only, while tutorial active)
    const showTutorial =
      levelIndex === 0 && !save.tutorialCompleted && tutorialStep < TUTORIAL_STEPS.length;
    this.tutorialStrip.classList.toggle('hidden', !showTutorial);
    if (showTutorial) {
      this.tutorialStepTag.textContent = `Step ${tutorialStep + 1}/${TUTORIAL_STEPS.length}`;
      this.tutorialText.textContent = TUTORIAL_STEPS[tutorialStep];
    }
  }

  public queueConcepts(conceptIds: string[]): void {
    for (const id of conceptIds) {
      const c = CONCEPTS[id];
      if (c && !this.conceptQueue.some((q) => q.id === id)) {
        this.conceptQueue.push(c);
      }
    }
    if (this.conceptModal.classList.contains('hidden') && this.conceptQueue.length > 0) {
      this.showCurrentConcept();
    }
  }

  private showCurrentConcept(): void {
    const next = this.conceptQueue[0];
    if (!next) {
      this.conceptModal.classList.add('hidden');
      this.syncModalVisibility();
      this.actions.onConceptDismissed();
      return;
    }
    this.conceptEyebrow.textContent = next.eyebrow;
    this.conceptTitle.textContent = next.title;
    this.conceptBody.innerHTML = next.body;
    this.conceptRealWorld.innerHTML = next.realWorld;
    this.conceptModal.classList.remove('hidden');
    this.syncModalVisibility();
  }

  private popNextConcept(): void {
    this.conceptQueue.shift();
    if (this.conceptQueue.length > 0) {
      this.showCurrentConcept();
    } else {
      this.conceptModal.classList.add('hidden');
      this.syncModalVisibility();
      this.actions.onConceptDismissed();
    }
  }

  public showLevelResult(
    level: LevelConfig,
    accuracy: number,
    tier: BadgeTier,
    passed: boolean,
    creditsEarned: number,
    hasNextLevel: boolean
  ): void {
    this.resultTitle.textContent = passed
      ? `${level.shortName} Decoded!`
      : 'Keep Calibrating!';
    this.resultPct.textContent = `${accuracy.toFixed(1)}%`;
    this.resultTier.textContent = getBadgeLabel(tier).toUpperCase();
    this.resultSummary.textContent = passed
      ? `Your ring & exomoon model matched the 56-day telescope light curve with ${accuracy.toFixed(1)}% accuracy.`
      : `You reached ${accuracy.toFixed(1)}%. Reach at least ${level.passThreshold}% to unlock the next star system!`;
    this.resultCredits.textContent =
      creditsEarned > 0
        ? `+${creditsEarned} Data Credits Earned`
        : passed
          ? 'Mission Completed — Replay anytime to reach Astronomer Ace (97.5%+)!'
          : 'Tip: Match outer ring dips first, then fine-tune exomoon gaps.';
    this.resultScience.innerHTML = `<b>Discovery Log:</b> ${level.scienceTakeaway}`;

    this.btnResultNext.classList.toggle('hidden', !passed || !hasNextLevel);
    this.resultModal.classList.remove('hidden');
    this.syncModalVisibility();
  }

  public openMissionsDrawer(): void {
    if (!this.latestSave) return;
    this.drawerEyebrow.textContent = 'Observatory Star Chart';
    this.drawerTitle.textContent = 'Select Mission';
    this.drawerContent.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const unlocked = idx <= this.latestSave!.unlockedLevel;
      const best = this.latestSave!.bestAccuracyByLevel[lvl.id];
      const badge = this.latestSave!.bestBadgeByLevel[lvl.id];
      const card = document.createElement('div');
      card.className = 'upgrade-item';
      card.innerHTML = `
        <div class="upgrade-info">
          <h4>${lvl.title}</h4>
          <p>${lvl.subtitle}</p>
          <p style="color:#5ce1ff;margin-top:4px;">
            ${best !== undefined ? `Best: ${best.toFixed(1)}% (${getBadgeLabel(badge ?? 'none')})` : unlocked ? 'Ready to decode' : 'Complete previous mission to unlock'}
          </p>
        </div>
        <button class="secondary-btn" ${unlocked ? '' : 'disabled'}>
          ${idx === this.latestLevelIndex ? 'Active' : unlocked ? 'Launch' : 'Locked'}
        </button>
      `;
      const btn = card.querySelector('button') as HTMLButtonElement;
      btn.addEventListener('click', () => {
        this.drawerModal.classList.add('hidden');
        this.syncModalVisibility();
        this.actions.onSelectLevel(idx);
      });
      this.drawerContent.appendChild(card);
    });

    this.drawerModal.classList.remove('hidden');
    this.syncModalVisibility();
  }

  public openUpgradesDrawer(): void {
    if (!this.latestSave) return;
    this.drawerEyebrow.textContent = `Data Credits Available: ${this.latestSave.credits}`;
    this.drawerTitle.textContent = 'Observatory Upgrades';
    this.drawerContent.innerHTML = '';

    UPGRADES.forEach((upg) => {
      const owned = this.latestSave!.upgrades.includes(upg.id);
      const canAfford = this.latestSave!.credits >= upg.cost;
      const card = document.createElement('div');
      card.className = 'upgrade-item';
      card.innerHTML = `
        <div class="upgrade-info">
          <h4>${upg.name}</h4>
          <p>${upg.description}</p>
        </div>
        <button class="secondary-btn" ${owned || !canAfford ? 'disabled' : ''}>
          ${owned ? 'Installed' : `${upg.cost} Cr`}
        </button>
      `;
      const btn = card.querySelector('button') as HTMLButtonElement;
      btn.addEventListener('click', () => {
        this.actions.onBuyUpgrade(upg.id);
        this.openUpgradesDrawer();
      });
      this.drawerContent.appendChild(card);
    });

    this.drawerModal.classList.remove('hidden');
    this.syncModalVisibility();
  }

  public openGlossaryDrawer(): void {
    this.drawerEyebrow.textContent = 'K–12 Astronomy Field Guide';
    this.drawerTitle.textContent = 'Ring-Eclipse Glossary';
    this.drawerContent.innerHTML = '';

    GLOSSARY_ITEMS.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.innerHTML = `
        <h4>${item.term}</h4>
        <p>${item.definition}</p>
      `;
      this.drawerContent.appendChild(card);
    });

    this.drawerModal.classList.remove('hidden');
    this.syncModalVisibility();
  }
}
