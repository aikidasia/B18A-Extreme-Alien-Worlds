import {
  BINARY_PRESETS,
  CONCEPT_GLOSSARY,
  GLOSSARY_ORDER,
  PLANET_TEMPLATES,
  TOOL_UNLOCKS,
  TUTORIAL_STEPS,
} from './education';
import { renderTelemetrySparkline } from './renderer';
import { OrbitalSimulation } from './sim';
import { ConceptId, PlanetKind, PresetId, ToolId } from './types';

export interface UiHandlers {
  onStartMission: () => void;
  onSelectPlanetKind: (kind: PlanetKind) => void;
  onTogglePause: () => void;
  onSetSpeed: (speed: number) => void;
  onSelectPreset: (id: PresetId) => void;
  onUnlockPreset: (id: PresetId) => void;
  onUnlockTool: (id: ToolId) => void;
  onToggleZones: () => void;
  onToggleHabitable: () => void;
  onSeparationChange: (val: number) => void;
  onRemoveSelectedPlanet: () => void;
  onToggleMute: () => void;
  onClearSystem: () => void;
  onTutorialStepChange: (step: number, completed: boolean) => void;
  onUiClick: () => void;
}

export class GameUI {
  private sim: OrbitalSimulation;
  private handlers: UiHandlers;

  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private rpValueEl: HTMLElement;
  private stableCountEl: HTMLElement;
  private presetSelectBtn: HTMLButtonElement;
  private pauseBtn: HTMLButtonElement;
  private speedBtns: NodeListOf<HTMLButtonElement>;
  private muteBtn: HTMLButtonElement;
  private labBadgeEl: HTMLElement;

  private chaosBanner: HTMLElement;
  private eclipseBadge: HTMLElement;

  // Telemetry panel
  private telemetryPanel: HTMLElement;
  private telemetryToggleBtn: HTMLButtonElement;
  private telemetryCanvas: HTMLCanvasElement;
  private teleNameEl: HTMLElement;
  private teleZoneEl: HTMLElement;
  private teleTempEl: HTMLElement;
  private telePeriodEl: HTMLElement;
  private teleStabilityEl: HTMLElement;
  private teleRemoveBtn: HTMLButtonElement;
  private teleSpectroRow: HTMLElement;
  private teleDipEl: HTMLElement;

  // Dock
  private planetCards: NodeListOf<HTMLButtonElement>;
  private btnToggleZones: HTMLButtonElement;
  private btnToggleHz: HTMLButtonElement;
  private sepSliderWrap: HTMLElement;
  private sepSliderInput: HTMLInputElement;
  private sepSliderVal: HTMLElement;
  private dockHintEl: HTMLElement;

  // Tutorial
  private tutorialCard: HTMLElement;
  private tutStepLabel: HTMLElement;
  private tutTitle: HTMLElement;
  private tutBody: HTMLElement;
  private tutHint: HTMLElement;
  private tutNextBtn: HTMLButtonElement;
  private tutSkipBtn: HTMLButtonElement;

  // Discovery popup
  private conceptPopup: HTMLElement;
  private conceptTag: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptBody: HTMLElement;
  private conceptReal: HTMLElement;

  // Modals
  private guideModal: HTMLElement;
  private guideList: HTMLElement;
  private labModal: HTMLElement;
  private labPresetsList: HTMLElement;
  private labToolsList: HTMLElement;
  private labRpDisplay: HTMLElement;

  selectedKind: PlanetKind = 'gas';
  tutorialStep = 0;
  tutorialCompleted = false;
  tutorialActive = false;
  private conceptQueue: ConceptId[] = [];
  private activeConcept: ConceptId | null = null;
  private telemetryCollapsed = false;
  private isCoarsePointer = false;

  constructor(sim: OrbitalSimulation, handlers: UiHandlers) {
    this.sim = sim;
    this.handlers = handlers;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    this.telemetryCollapsed = window.innerWidth < 860;

    this.titleOverlay = this.req('title-overlay');
    this.hudRoot = this.req('hud-root');
    this.rpValueEl = this.req('hud-rp');
    this.stableCountEl = this.req('hud-stable');
    this.presetSelectBtn = this.req('btn-preset') as HTMLButtonElement;
    this.pauseBtn = this.req('btn-pause') as HTMLButtonElement;
    this.speedBtns = document.querySelectorAll<HTMLButtonElement>('[data-speed]');
    this.muteBtn = this.req('btn-mute') as HTMLButtonElement;
    this.labBadgeEl = this.req('lab-badge');

    this.chaosBanner = this.req('chaos-banner');
    this.eclipseBadge = this.req('eclipse-badge');

    this.telemetryPanel = this.req('telemetry-panel');
    this.telemetryToggleBtn = this.req('btn-tele-toggle') as HTMLButtonElement;
    this.telemetryCanvas = this.req('telemetry-canvas') as HTMLCanvasElement;
    this.teleNameEl = this.req('tele-planet-name');
    this.teleZoneEl = this.req('tele-zone');
    this.teleTempEl = this.req('tele-temp');
    this.telePeriodEl = this.req('tele-period');
    this.teleStabilityEl = this.req('tele-stability');
    this.teleRemoveBtn = this.req('btn-remove-planet') as HTMLButtonElement;
    this.teleSpectroRow = this.req('tele-spectro-row');
    this.teleDipEl = this.req('tele-dip');

    this.planetCards = document.querySelectorAll<HTMLButtonElement>('[data-planet-kind]');
    this.btnToggleZones = this.req('btn-toggle-zones') as HTMLButtonElement;
    this.btnToggleHz = this.req('btn-toggle-hz') as HTMLButtonElement;
    this.sepSliderWrap = this.req('sep-slider-wrap');
    this.sepSliderInput = this.req('sep-slider') as HTMLInputElement;
    this.sepSliderVal = this.req('sep-slider-val');
    this.dockHintEl = this.req('dock-hint');

    this.tutorialCard = this.req('tutorial-card');
    this.tutStepLabel = this.req('tut-step-label');
    this.tutTitle = this.req('tut-title');
    this.tutBody = this.req('tut-body');
    this.tutHint = this.req('tut-hint');
    this.tutNextBtn = this.req('btn-tut-next') as HTMLButtonElement;
    this.tutSkipBtn = this.req('btn-tut-skip') as HTMLButtonElement;

    this.conceptPopup = this.req('concept-popup');
    this.conceptTag = this.req('concept-tag');
    this.conceptTitle = this.req('concept-title');
    this.conceptBody = this.req('concept-body');
    this.conceptReal = this.req('concept-real');

    this.guideModal = this.req('guide-modal');
    this.guideList = this.req('guide-list');
    this.labModal = this.req('lab-modal');
    this.labPresetsList = this.req('lab-presets-list');
    this.labToolsList = this.req('lab-tools-list');
    this.labRpDisplay = this.req('lab-rp-display');

    this.bindEvents();
    this.applyTelemetryCollapse();
    this.updateDockHint();
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required UI element #${id}`);
    return el;
  }

  private bindEvents(): void {
    const startBtn = this.req('btn-start-mission');
    startBtn.addEventListener('click', () => {
      this.handlers.onStartMission();
    });

    // Also allow tapping anywhere on the title card CTA area
    this.presetSelectBtn.addEventListener('click', () => {
      this.handlers.onUiClick();
      this.openLabModal(true);
    });

    this.pauseBtn.addEventListener('click', () => {
      this.handlers.onUiClick();
      this.handlers.onTogglePause();
    });

    this.speedBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.handlers.onUiClick();
        const spd = Number(btn.dataset.speed) || 1;
        this.handlers.onSetSpeed(spd);
      });
    });

    this.muteBtn.addEventListener('click', () => {
      this.handlers.onToggleMute();
    });

    this.req('btn-guide').addEventListener('click', () => {
      this.handlers.onUiClick();
      this.openFieldGuide(true);
    });
    this.req('btn-close-guide').addEventListener('click', () => {
      this.handlers.onUiClick();
      this.openFieldGuide(false);
    });
    this.guideModal.addEventListener('click', (e) => {
      if (e.target === this.guideModal) this.openFieldGuide(false);
    });

    this.req('btn-lab').addEventListener('click', () => {
      this.handlers.onUiClick();
      this.openLabModal(true);
    });
    this.req('btn-close-lab').addEventListener('click', () => {
      this.handlers.onUiClick();
      this.openLabModal(false);
    });
    this.labModal.addEventListener('click', (e) => {
      if (e.target === this.labModal) this.openLabModal(false);
    });

    this.req('btn-clear-system').addEventListener('click', () => {
      this.handlers.onUiClick();
      this.handlers.onClearSystem();
    });

    this.telemetryToggleBtn.addEventListener('click', () => {
      this.handlers.onUiClick();
      this.telemetryCollapsed = !this.telemetryCollapsed;
      this.applyTelemetryCollapse();
    });

    this.teleRemoveBtn.addEventListener('click', () => {
      this.handlers.onUiClick();
      this.handlers.onRemoveSelectedPlanet();
    });

    this.planetCards.forEach((card) => {
      card.addEventListener('click', () => {
        const kind = card.dataset.planetKind as PlanetKind;
        this.setSelectedPlanetKind(kind);
        this.handlers.onUiClick();
        this.handlers.onSelectPlanetKind(kind);
      });
    });

    this.btnToggleZones.addEventListener('click', () => {
      this.handlers.onUiClick();
      this.handlers.onToggleZones();
    });

    this.btnToggleHz.addEventListener('click', () => {
      this.handlers.onUiClick();
      if (!this.sim.unlockedTools.has('habitable_zone')) {
        this.openLabModal(true);
        return;
      }
      this.handlers.onToggleHabitable();
    });

    this.sepSliderInput.addEventListener('input', () => {
      const val = parseFloat(this.sepSliderInput.value);
      this.handlers.onSeparationChange(val);
    });

    this.tutNextBtn.addEventListener('click', () => {
      this.handlers.onUiClick();
      this.advanceTutorial();
    });

    this.tutSkipBtn.addEventListener('click', () => {
      this.handlers.onUiClick();
      this.completeTutorial();
    });

    this.req('btn-concept-ok').addEventListener('click', () => {
      this.handlers.onUiClick();
      this.dismissConceptPopup();
    });
  }

  private applyTelemetryCollapse(): void {
    this.telemetryPanel.classList.toggle('collapsed', this.telemetryCollapsed);
    this.telemetryToggleBtn.textContent = this.telemetryCollapsed ? 'Telemetry ◀' : 'Hide ▶';
  }

  private updateDockHint(): void {
    this.dockHintEl.textContent = this.isCoarsePointer
      ? 'Tap or drag a world into a glowing Safe Zone'
      : 'Drag a world card or click the orbital chart to launch a planet';
  }

  showTitle(visible: boolean): void {
    this.titleOverlay.classList.toggle('hidden', !visible);
    this.hudRoot.classList.toggle('hidden', visible);
  }

  setSelectedPlanetKind(kind: PlanetKind): void {
    this.selectedKind = kind;
    this.planetCards.forEach((card) => {
      card.classList.toggle('active', card.dataset.planetKind === kind);
    });
  }

  startTutorialIfNeeded(completed: boolean): void {
    this.tutorialCompleted = completed;
    if (!completed) {
      this.tutorialStep = 0;
      this.tutorialActive = true;
      this.renderTutorial();
    } else {
      this.tutorialActive = false;
      this.tutorialCard.classList.add('hidden');
    }
  }

  notifyPlanetPlacedForTutorial(): void {
    if (this.tutorialActive && TUTORIAL_STEPS[this.tutorialStep]?.requirePlanetPlaced) {
      this.advanceTutorial();
    }
  }

  private advanceTutorial(): void {
    if (this.tutorialStep + 1 < TUTORIAL_STEPS.length) {
      this.tutorialStep++;
      this.renderTutorial();
      this.handlers.onTutorialStepChange(this.tutorialStep, false);
    } else {
      this.completeTutorial();
    }
  }

  completeTutorial(): void {
    this.tutorialCompleted = true;
    this.tutorialActive = false;
    this.tutorialCard.classList.add('hidden');
    this.handlers.onTutorialStepChange(TUTORIAL_STEPS.length, true);
    this.flushConceptQueue();
  }

  private renderTutorial(): void {
    if (!this.tutorialActive) {
      this.tutorialCard.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[this.tutorialStep];
    if (!step) {
      this.completeTutorial();
      return;
    }
    this.tutorialCard.classList.remove('hidden');
    this.tutStepLabel.textContent = `STEP ${this.tutorialStep + 1} OF ${TUTORIAL_STEPS.length}`;
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutHint.textContent = step.actionHint;

    if (step.requirePlanetPlaced) {
      this.tutNextBtn.textContent = 'Waiting for Planet...';
      this.tutNextBtn.disabled = true;
    } else {
      this.tutNextBtn.disabled = false;
      this.tutNextBtn.textContent =
        this.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Building' : 'Next →';
    }
  }

  queueConceptPopup(concept: ConceptId): void {
    if (this.activeConcept === concept || this.conceptQueue.includes(concept)) return;
    this.conceptQueue.push(concept);
    if (!this.tutorialActive && !this.activeConcept) {
      this.flushConceptQueue();
    }
  }

  private flushConceptQueue(): void {
    if (this.tutorialActive || this.activeConcept || this.conceptQueue.length === 0) return;
    const next = this.conceptQueue.shift()!;
    const entry = CONCEPT_GLOSSARY[next];
    if (!entry) return;
    this.activeConcept = next;
    this.conceptTag.textContent = `NEW DISCOVERY • ${entry.tag.toUpperCase()}`;
    this.conceptTitle.textContent = entry.title;
    this.conceptBody.textContent = entry.plainExplanation;
    this.conceptReal.textContent = `Real Astronomy: ${entry.realWorldLink}`;
    this.conceptPopup.classList.remove('hidden');
  }

  dismissConceptPopup(): void {
    this.activeConcept = null;
    this.conceptPopup.classList.add('hidden');
    this.flushConceptQueue();
  }

  openFieldGuide(open: boolean): void {
    this.guideModal.classList.toggle('hidden', !open);
    if (open) {
      this.renderFieldGuide();
    }
  }

  private renderFieldGuide(): void {
    this.guideList.innerHTML = '';
    for (const id of GLOSSARY_ORDER) {
      const entry = CONCEPT_GLOSSARY[id];
      const discovered = this.sim.discoveredConcepts.has(id);
      const item = document.createElement('div');
      item.className = `guide-item ${discovered ? 'discovered' : ''}`;
      item.innerHTML = `
        <div class="guide-item-head">
          <span class="guide-tag">${entry.tag}</span>
          <span class="guide-status">${discovered ? '★ Discovered' : 'Field Note'}</span>
        </div>
        <h4>${entry.title}</h4>
        <p class="guide-plain">${entry.plainExplanation}</p>
        <p class="guide-real"><strong>Real World:</strong> ${entry.realWorldLink}</p>
      `;
      this.guideList.appendChild(item);
    }
  }

  openLabModal(open: boolean): void {
    this.labModal.classList.toggle('hidden', !open);
    if (open) {
      this.renderLabModal();
    }
  }

  renderLabModal(): void {
    this.labRpDisplay.textContent = `${Math.floor(this.sim.researchPoints)} RP`;

    // Binary Presets
    this.labPresetsList.innerHTML = '';
    for (const preset of BINARY_PRESETS) {
      const unlocked = this.sim.unlockedPresets.has(preset.id);
      const active = this.sim.preset.id === preset.id;
      const canAfford = this.sim.researchPoints >= preset.unlockCost;
      const card = document.createElement('div');
      card.className = `lab-card ${active ? 'active' : ''}`;
      card.innerHTML = `
        <div class="lab-card-info">
          <div class="lab-card-title">${preset.name}</div>
          <div class="lab-card-sub">${preset.subtitle}</div>
          <div class="lab-card-fact">${preset.fact}</div>
        </div>
        <button class="lab-action-btn ${active ? 'is-active' : unlocked ? 'is-select' : canAfford ? 'is-buy' : 'is-locked'}" ${
          !unlocked && !canAfford ? 'disabled' : ''
        }>
          ${active ? 'Active' : unlocked ? 'Load System' : `Unlock ${preset.unlockCost} RP`}
        </button>
      `;
      const btn = card.querySelector('button')!;
      btn.addEventListener('click', () => {
        this.handlers.onUiClick();
        if (unlocked) {
          this.handlers.onSelectPreset(preset.id);
          this.openLabModal(false);
        } else if (canAfford) {
          this.handlers.onUnlockPreset(preset.id);
          this.renderLabModal();
        }
      });
      this.labPresetsList.appendChild(card);
    }

    // Astronomy Tools
    this.labToolsList.innerHTML = '';
    for (const tool of TOOL_UNLOCKS) {
      const unlocked = this.sim.unlockedTools.has(tool.id);
      const canAfford = this.sim.researchPoints >= tool.cost;
      const card = document.createElement('div');
      card.className = `lab-card ${unlocked ? 'active' : ''}`;
      card.innerHTML = `
        <div class="lab-card-info">
          <div class="lab-card-title">${tool.name}</div>
          <div class="lab-card-sub">${tool.description}</div>
          <div class="lab-card-fact">${tool.realWorldNote}</div>
        </div>
        <button class="lab-action-btn ${unlocked ? 'is-active' : canAfford ? 'is-buy' : 'is-locked'}" ${
          unlocked || !canAfford ? 'disabled' : ''
        }>
          ${unlocked ? 'Installed' : `Unlock ${tool.cost} RP`}
        </button>
      `;
      const btn = card.querySelector('button')!;
      btn.addEventListener('click', () => {
        this.handlers.onUiClick();
        if (!unlocked && canAfford) {
          this.handlers.onUnlockTool(tool.id);
          this.renderLabModal();
        }
      });
      this.labToolsList.appendChild(card);
    }
  }

  updateHud(muted: boolean): void {
    const rp = Math.floor(this.sim.researchPoints);
    this.rpValueEl.textContent = `${rp}`;

    const stableCount = this.sim.planets.filter((p) => p.zone !== 'chaotic' && !p.ejected).length;
    const chaoticCount = this.sim.planets.filter((p) => p.zone === 'chaotic' && !p.ejected).length;
    this.stableCountEl.textContent = `${stableCount}`;
    this.presetSelectBtn.textContent = this.sim.preset.shortName;

    this.pauseBtn.textContent = this.sim.paused ? '▶ Play' : '❚❚ Pause';
    this.pauseBtn.classList.toggle('active', this.sim.paused);

    this.speedBtns.forEach((btn) => {
      const spd = Number(btn.dataset.speed) || 1;
      btn.classList.toggle('active', !this.sim.paused && this.sim.speed === spd);
    });

    this.muteBtn.textContent = muted ? 'Muted' : 'Audio';
    this.muteBtn.classList.toggle('active', !muted);
    this.muteBtn.title = muted ? 'Unmute Audio' : 'Mute Audio';

    // Show unlockable badge count on Lab button
    const affordableTools = TOOL_UNLOCKS.filter(
      (t) => !this.sim.unlockedTools.has(t.id) && this.sim.researchPoints >= t.cost
    ).length;
    const affordablePresets = BINARY_PRESETS.filter(
      (p) => !this.sim.unlockedPresets.has(p.id) && this.sim.researchPoints >= p.unlockCost
    ).length;
    const totalAvail = affordableTools + affordablePresets;
    this.labBadgeEl.textContent = `${totalAvail}`;
    this.labBadgeEl.classList.toggle('hidden', totalAvail === 0);

    // Warning & Eclipse banners
    this.chaosBanner.classList.toggle('hidden', chaoticCount === 0);
    this.eclipseBadge.classList.toggle('hidden', !this.sim.eclipseActive);

    // Dock toggles
    this.btnToggleZones.classList.toggle('active', this.sim.showStabilityZones);
    const hzUnlocked = this.sim.unlockedTools.has('habitable_zone');
    this.btnToggleHz.classList.toggle('active', hzUnlocked && this.sim.showHabitableZone);
    this.btnToggleHz.textContent = hzUnlocked ? 'Habitable Zone' : '🔒 Habitable';

    // Separation slider visibility
    const sepUnlocked = this.sim.unlockedTools.has('separation_slider');
    this.sepSliderWrap.classList.toggle('hidden', !sepUnlocked);
    if (sepUnlocked) {
      this.sepSliderInput.min = String(this.sim.preset.minSepAU);
      this.sepSliderInput.max = String(this.sim.preset.maxSepAU);
      this.sepSliderInput.value = this.sim.separationAU.toFixed(2);
      this.sepSliderVal.textContent = `${this.sim.separationAU.toFixed(2)} AU`;
    }

    // Telemetry panel updates
    const sel = this.sim.getSelectedPlanet();
    if (sel) {
      const tpl = PLANET_TEMPLATES[sel.kind];
      this.teleNameEl.textContent = `${sel.name} (${tpl.shortName})`;
      this.teleZoneEl.textContent =
        sel.zone === 'p-type'
          ? 'P-Type Circumbinary'
          : sel.zone === 's-type-a'
          ? 'S-Type (Star A)'
          : sel.zone === 's-type-b'
          ? 'S-Type (Star B)'
          : 'CHAOTIC EXPULSION!';
      this.teleZoneEl.className = `tele-val ${sel.zone === 'chaotic' ? 'danger' : 'safe'}`;
      const tempC = Math.round(sel.tempK - 273.15);
      this.teleTempEl.textContent = `${tempC}°C (${Math.round(sel.tempK)} K)`;
      this.telePeriodEl.textContent =
        sel.zone === 'chaotic' ? 'Erratic' : `${sel.orbitalPeriodDays} d`;
      this.teleStabilityEl.textContent = `${Math.round(sel.stability)}%`;
      this.teleStabilityEl.className = `tele-val ${sel.stability < 50 ? 'danger' : 'safe'}`;
      this.teleRemoveBtn.classList.remove('hidden');
    } else {
      this.teleNameEl.textContent = 'No Planet Selected';
      this.teleZoneEl.textContent = 'Place a world to inspect';
      this.teleZoneEl.className = 'tele-val';
      this.teleTempEl.textContent = '—';
      this.telePeriodEl.textContent = '—';
      this.teleStabilityEl.textContent = '—';
      this.teleStabilityEl.className = 'tele-val';
      this.teleRemoveBtn.classList.add('hidden');
    }

    const spectroUnlocked = this.sim.unlockedTools.has('spectrometer');
    this.teleSpectroRow.classList.toggle('hidden', !spectroUnlocked);
    if (spectroUnlocked) {
      this.teleDipEl.textContent = this.sim.eclipseActive
        ? `-${Math.round(this.sim.eclipseDepth * 100)}% Flux`
        : '0% (Clear)';
    }

    if (!this.telemetryCollapsed) {
      renderTelemetrySparkline(this.telemetryCanvas, this.sim, sel);
    }

    // Refresh lab RP if open
    if (!this.labModal.classList.contains('hidden')) {
      this.labRpDisplay.textContent = `${rp} RP`;
    }
  }
}
