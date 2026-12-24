import { CONCEPTS, SCENARIOS, TOOLS, TUTORIAL_STEPS } from './content';
import { PhaseDiagramRenderer } from './phaseDiagram';
import {
  BalanceState,
  ConceptId,
  DepthSample,
  GameScreen,
  PlanetaryParams,
  ToolId,
} from './types';

export interface UICallbacks {
  onStart: () => void;
  onTutorialNext: () => void;
  onTutorialSkip: () => void;
  onDismissConcept: () => void;
  onUseTool: (id: ToolId) => void;
  onParamsChange: (params: Partial<PlanetaryParams>) => void;
  onSelectScenario: (id: string) => void;
  onDiveHold: (dir: number) => void;
  onToggleMute: () => boolean;
  onContinueSandbox: () => void;
  onNewExpedition: () => void;
}

export class UIController {
  private cb: UICallbacks;
  private phaseDiagram: PhaseDiagramRenderer;

  // Core containers
  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private scienceDeck: HTMLElement;
  private tutorialCard: HTMLElement;
  private conceptModal: HTMLElement;
  private glossaryModal: HTMLElement;
  private victoryModal: HTMLElement;
  private toastEl: HTMLElement;
  private toastTimer = 0;

  // Telemetry readouts
  private depthEl: HTMLElement;
  private pressureEl: HTMLElement;
  private tempEl: HTMLElement;
  private phaseBadgeEl: HTMLElement;
  private xpEl: HTMLElement;
  private muteBtn: HTMLButtonElement;

  // Balance scale elements
  private scaleBeam: SVGGElement;
  private lockupValEl: HTMLElement;
  private supplyValEl: HTMLElement;
  private balanceStatusEl: HTMLElement;
  private iceThickEl: HTMLElement;

  // Sliders & scenario select
  private waterSlider: HTMLInputElement;
  private waterValEl: HTMLElement;
  private heatSlider: HTMLInputElement;
  private heatValEl: HTMLElement;
  private scenarioSelect: HTMLSelectElement;

  // Tool buttons
  private toolBtns: Map<ToolId, HTMLButtonElement> = new Map();

  // Tutorial elements
  private tutStepEl: HTMLElement;
  private tutTitleEl: HTMLElement;
  private tutBodyEl: HTMLElement;
  private tutHintEl: HTMLElement;
  private tutNextBtn: HTMLButtonElement;

  // Concept modal elements
  private conceptBadgeEl: HTMLElement;
  private conceptTitleEl: HTMLElement;
  private conceptPlainEl: HTMLElement;
  private conceptDetailEl: HTMLElement;
  private conceptRealEl: HTMLElement;

  // Glossary list
  private glossaryListEl: HTMLElement;

  private lastTilt = 0;
  private mobileDeckOpen = false;

  constructor(cb: UICallbacks) {
    this.cb = cb;

    this.titleOverlay = this.req('title-overlay');
    this.hudRoot = this.req('hud-root');
    this.scienceDeck = this.req('science-deck');
    this.tutorialCard = this.req('tutorial-card');
    this.conceptModal = this.req('concept-modal');
    this.glossaryModal = this.req('glossary-modal');
    this.victoryModal = this.req('victory-modal');
    this.toastEl = this.req('hud-toast');

    this.depthEl = this.req('val-depth');
    this.pressureEl = this.req('val-pressure');
    this.tempEl = this.req('val-temp');
    this.phaseBadgeEl = this.req('val-phase');
    this.xpEl = this.req('val-xp');
    this.muteBtn = this.req('btn-mute') as HTMLButtonElement;

    this.scaleBeam = document.getElementById('scale-beam') as unknown as SVGGElement;
    this.lockupValEl = this.req('val-lockup');
    this.supplyValEl = this.req('val-supply');
    this.balanceStatusEl = this.req('val-balance-status');
    this.iceThickEl = this.req('val-ice-thick');

    this.waterSlider = this.req('slider-water') as HTMLInputElement;
    this.waterValEl = this.req('val-water-pct');
    this.heatSlider = this.req('slider-heat') as HTMLInputElement;
    this.heatValEl = this.req('val-heat-flux');
    this.scenarioSelect = this.req('select-scenario') as HTMLSelectElement;

    this.tutStepEl = this.req('tut-step');
    this.tutTitleEl = this.req('tut-title');
    this.tutBodyEl = this.req('tut-body');
    this.tutHintEl = this.req('tut-hint');
    this.tutNextBtn = this.req('btn-tut-next') as HTMLButtonElement;

    this.conceptBadgeEl = this.req('concept-badge');
    this.conceptTitleEl = this.req('concept-title');
    this.conceptPlainEl = this.req('concept-plain');
    this.conceptDetailEl = this.req('concept-detail');
    this.conceptRealEl = this.req('concept-real');

    this.glossaryListEl = this.req('glossary-list');

    const diagramCanvas = this.req('pt-diagram-canvas') as HTMLCanvasElement;
    this.phaseDiagram = new PhaseDiagramRenderer(diagramCanvas);

    this.buildScenarios();
    this.buildToolDock();
    this.bindEvents();
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required UI element #${id}`);
    return el;
  }

  private buildScenarios(): void {
    this.scenarioSelect.innerHTML = '';
    for (const sc of SCENARIOS) {
      const opt = document.createElement('option');
      opt.value = sc.id;
      opt.textContent = sc.name;
      this.scenarioSelect.appendChild(opt);
    }
  }

  private buildToolDock(): void {
    const dock = this.req('tool-dock');
    dock.innerHTML = '';
    for (const tool of TOOLS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-btn';
      btn.dataset.toolId = tool.id;
      btn.title = `${tool.name}: ${tool.summary}`;
      btn.innerHTML = `
        <span class="tool-key">${tool.keyHint}</span>
        <span class="tool-icon">${tool.icon}</span>
        <span class="tool-label">${tool.shortName}</span>
        <span class="tool-meta" data-meta>Ready</span>
      `;
      btn.addEventListener('click', () => this.cb.onUseTool(tool.id));
      dock.appendChild(btn);
      this.toolBtns.set(tool.id, btn);
    }
  }

  private bindEvents(): void {
    const startBtn = this.req('btn-start');
    startBtn.addEventListener('click', () => this.cb.onStart());

    this.tutNextBtn.addEventListener('click', () => this.cb.onTutorialNext());
    this.req('btn-tut-skip').addEventListener('click', () => this.cb.onTutorialSkip());
    this.req('btn-concept-ok').addEventListener('click', () => this.cb.onDismissConcept());

    this.req('btn-glossary').addEventListener('click', () => {
      this.glossaryModal.classList.toggle('hidden');
    });
    this.req('btn-glossary-close').addEventListener('click', () => {
      this.glossaryModal.classList.add('hidden');
    });

    this.req('btn-deck-toggle').addEventListener('click', () => {
      this.mobileDeckOpen = !this.mobileDeckOpen;
      this.scienceDeck.classList.toggle('mobile-open', this.mobileDeckOpen);
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.updateMuteButton(muted);
    });

    this.req('btn-victory-continue').addEventListener('click', () => this.cb.onContinueSandbox());
    this.req('btn-victory-restart').addEventListener('click', () => this.cb.onNewExpedition());

    // Sliders
    this.waterSlider.addEventListener('input', () => {
      const val = Number(this.waterSlider.value);
      this.cb.onParamsChange({ waterMassPct: val });
    });
    this.heatSlider.addEventListener('input', () => {
      const val = Number(this.heatSlider.value);
      this.cb.onParamsChange({ heatFlux: val });
    });
    this.scenarioSelect.addEventListener('change', () => {
      this.cb.onSelectScenario(this.scenarioSelect.value);
    });

    // Ascend & Dive buttons (pointer hold + click support)
    const bindHoldBtn = (id: string, dir: number) => {
      const btn = this.req(id);
      const start = (e: Event) => {
        e.preventDefault();
        this.cb.onDiveHold(dir);
      };
      const end = () => this.cb.onDiveHold(0);
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', end);
      btn.addEventListener('pointerleave', end);
      btn.addEventListener('pointercancel', end);
    };
    bindHoldBtn('btn-ascend', -1);
    bindHoldBtn('btn-dive', 1);
  }

  setStartReady(ready: boolean): void {
    const btn = this.req('btn-start') as HTMLButtonElement;
    btn.disabled = !ready;
    btn.textContent = ready ? 'LAUNCH PROBE' : 'INITIALIZING...';
  }

  setScreen(screen: GameScreen): void {
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.hudRoot.classList.toggle('hidden', screen === 'title');
    this.victoryModal.classList.toggle('hidden', screen !== 'victory');
  }

  updateMuteButton(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
  }

  showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    this.toastTimer = 2.8;
  }

  tickToast(dt: number): void {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastEl.classList.add('hidden');
      }
    }
  }

  showTutorialStep(stepIndex: number): void {
    if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialCard.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutStepEl.textContent = `STEP ${stepIndex + 1} OF ${TUTORIAL_STEPS.length}`;
    this.tutTitleEl.textContent = step.title;
    this.tutBodyEl.textContent = step.body;
    this.tutHintEl.textContent = step.hint;
    this.tutNextBtn.textContent = stepIndex === TUTORIAL_STEPS.length - 1 ? 'Start Exploring' : 'Next →';
    this.tutorialCard.classList.remove('hidden');
  }

  showConcept(conceptId: ConceptId | null): void {
    if (!conceptId) {
      this.conceptModal.classList.add('hidden');
      return;
    }
    const def = CONCEPTS[conceptId];
    this.conceptBadgeEl.textContent = def.badge;
    this.conceptTitleEl.textContent = def.title;
    this.conceptPlainEl.textContent = def.plainDefinition;
    this.conceptDetailEl.textContent = def.scienceDetail;
    this.conceptRealEl.textContent = def.realWorldLink;
    this.conceptModal.classList.remove('hidden');
  }

  updateGlossary(seenConcepts: ConceptId[]): void {
    this.glossaryListEl.innerHTML = '';
    const allIds = Object.keys(CONCEPTS) as ConceptId[];
    for (const id of allIds) {
      const def = CONCEPTS[id];
      const discovered = seenConcepts.includes(id);
      const card = document.createElement('div');
      card.className = `glossary-item ${discovered ? 'discovered' : 'locked'}`;
      card.innerHTML = discovered
        ? `
          <div class="glossary-head">
            <span class="glossary-badge">${def.badge}</span>
            <strong>${def.title}</strong>
          </div>
          <p>${def.plainDefinition}</p>
          <p class="glossary-real"><strong>Real World:</strong> ${def.realWorldLink}</p>
        `
        : `
          <div class="glossary-head">
            <span class="glossary-badge">UNDISCOVERED</span>
            <strong>Dive & scan to unlock this concept</strong>
          </div>
        `;
      this.glossaryListEl.appendChild(card);
    }
  }

  syncParams(params: PlanetaryParams, scenarioId?: string): void {
    this.waterSlider.value = String(params.waterMassPct);
    this.waterValEl.textContent = `${params.waterMassPct.toFixed(params.waterMassPct < 1 ? 2 : 1)}%`;
    this.heatSlider.value = String(params.heatFlux);
    this.heatValEl.textContent = `${params.heatFlux.toFixed(1)}×`;
    if (scenarioId) {
      this.scenarioSelect.value = scenarioId;
    }
  }

  updateHUD(
    sample: DepthSample,
    balance: BalanceState,
    params: PlanetaryParams,
    xp: number,
    unlockedTools: ToolId[],
    timeSec: number,
  ): void {
    // Telemetry bar
    this.depthEl.textContent = `${Math.round(sample.depthKm)} km`;
    this.pressureEl.textContent = `${sample.pressureGPa.toFixed(2)} GPa`;
    this.tempEl.textContent = `${sample.tempK} K (${sample.tempC}°C)`;
    this.phaseBadgeEl.textContent = sample.phase;
    this.phaseBadgeEl.className = `phase-badge phase-${sample.phase.toLowerCase().replace(/\s+/g, '-')}`;
    this.xpEl.textContent = `${xp} XP`;

    // Live P-T Phase Diagram
    this.phaseDiagram.render(sample, params, timeSec);

    // Balance Scale Fulcrum
    this.lastTilt += (balance.tiltDeg - this.lastTilt) * 0.14;
    if (this.scaleBeam) {
      this.scaleBeam.setAttribute('transform', `rotate(${this.lastTilt.toFixed(2)} 130 34)`);
    }
    this.lockupValEl.textContent = `${balance.iceLockup}`;
    this.supplyValEl.textContent = `${balance.phosphorusSupply}`;
    this.iceThickEl.textContent =
      balance.iceThicknessKm > 5 ? `${balance.iceThicknessKm} km Ice Barrier` : 'No Ice Barrier (Open Rock)';
    this.balanceStatusEl.textContent = balance.status;
    this.balanceStatusEl.className = `balance-pill status-${balance.status.toLowerCase().replace(/[^a-z]+/g, '-')}`;

    // Tool dock state
    for (const tool of TOOLS) {
      const btn = this.toolBtns.get(tool.id);
      if (!btn) continue;
      const unlocked = unlockedTools.includes(tool.id);
      btn.disabled = !unlocked;
      btn.classList.toggle('locked', !unlocked);
      btn.classList.toggle('active-toggle', tool.id === 'convection_modeler' && params.convectionActive);
      const meta = btn.querySelector('[data-meta]');
      if (meta) {
        if (!unlocked) {
          meta.textContent = `${tool.unlockXp} XP`;
        } else if (tool.id === 'convection_modeler') {
          meta.textContent = params.convectionActive ? 'ACTIVE' : 'OFF';
        } else {
          meta.textContent = 'USE';
        }
      }
    }
  }
}
