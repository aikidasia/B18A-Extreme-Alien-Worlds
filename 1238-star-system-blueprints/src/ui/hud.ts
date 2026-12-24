import {
  BUILDER_CONTRACTS,
  CONCEPTS,
  PLANET_PALETTE,
  SYSTEM_CLASS_OPTIONS,
  TUTORIAL_STEPS,
} from '../data/concepts';
import { REAL_SYSTEMS } from '../data/systems';
import type {
  ArchitectureClass,
  BuilderPlanet,
  ConceptEntry,
  GameMode,
  GameScreen,
  PlanetData,
  PlanetType,
  ScaleMode,
  StabilityReport,
  StarSystemData,
} from '../types';

export interface HudCallbacks {
  onStartMission: () => void;
  onJumpBuilder: () => void;
  onSetMode: (mode: GameMode) => void;
  onToggleScale: () => void;
  onToggleMute: () => void;
  onOpenGlossary: () => void;
  onCloseModal: () => void;
  onTutorialNext: () => void;
  onTutorialSkip: () => void;
  onCompareSelect: (slot: 'A' | 'B', systemId: string) => void;
  onPinToCompare: (systemId: string) => void;
  onClassifySystem: (systemId: string, guess: ArchitectureClass) => void;
  onBuilderDiskMass: (mass: number) => void;
  onBuilderSelectPalette: (type: PlanetType) => void;
  onBuilderRunTest: () => void;
  onBuilderClear: () => void;
  onBuilderLoadPreset: (preset: 'pod' | 'solar') => void;
  onBuilderRemoveSelected: () => void;
}

export interface HudRenderState {
  screen: GameScreen;
  mode: GameMode;
  scaleMode: ScaleMode;
  muted: boolean;
  score: number;
  rank: string;
  classifiedCount: number;
  totalRealExoSystems: number;
  selectedSystem: StarSystemData;
  selectedPlanet: PlanetData | null;
  compareA: StarSystemData;
  compareB: StarSystemData;
  classifiedSystems: Record<string, boolean>;
  classifyFeedback: { correct: boolean; message: string } | null;
  tutorialStep: number;
  tutorialCompleted: boolean;
  // Builder
  builderDiskMass: number;
  builderPaletteType: PlanetType;
  builderPlanets: BuilderPlanet[];
  builderReport: StabilityReport;
  builderSelectedPlanetId: string | null;
  builderSimRunning: boolean;
  completedContracts: string[];
  // Modals
  activeConcept: ConceptEntry | null;
  glossaryOpen: boolean;
  unlockedConcepts: string[];
  toastMessage: string | null;
}

export class HudController {
  private root: HTMLElement;
  private cb: HudCallbacks;
  private lastSignature = '';

  constructor(root: HTMLElement, callbacks: HudCallbacks) {
    this.root = root;
    this.cb = callbacks;
  }

  public render(state: HudRenderState, force = false): void {
    const sig = JSON.stringify({
      s: state.screen,
      m: state.mode,
      sc: state.scaleMode,
      mu: state.muted,
      pt: state.score,
      cc: state.classifiedCount,
      ss: state.selectedSystem.id,
      sp: state.selectedPlanet?.id ?? null,
      ca: state.compareA.id,
      cb: state.compareB.id,
      cf: state.classifyFeedback?.message ?? null,
      ts: state.tutorialStep,
      tc: state.tutorialCompleted,
      dm: state.builderDiskMass,
      bp: state.builderPaletteType,
      bpc: state.builderPlanets.length,
      br: state.builderReport.headline + state.builderReport.score + Math.round(state.builderReport.diskMassUsed),
      bs: state.builderSelectedPlanetId,
      bsr: state.builderSimRunning,
      bc: state.completedContracts.join(','),
      ac: state.activeConcept?.id ?? null,
      go: state.glossaryOpen,
      uc: state.unlockedConcepts.length,
      tm: state.toastMessage,
    });
    if (!force && sig === this.lastSignature) return;
    this.lastSignature = sig;

    if (state.screen === 'title') {
      this.renderTitleScreen();
      return;
    }

    const html = `
      <div class="hud-topbar">
        <div class="hud-brand">
          <span class="brand-dot"></span>
          <span class="brand-title">STAR SYSTEM BLUEPRINTS</span>
          <span class="hud-pill score-pill">${state.score} PTS • ${state.classifiedCount}/${state.totalRealExoSystems} MAPPED</span>
        </div>
        <div class="hud-nav" role="tablist">
          <button class="nav-btn ${state.mode === 'chart' ? 'active' : ''}" data-action="mode" data-mode="chart">Chart</button>
          <button class="nav-btn ${state.mode === 'compare' ? 'active' : ''}" data-action="mode" data-mode="compare">Compare</button>
          <button class="nav-btn ${state.mode === 'builder' ? 'active' : ''}" data-action="mode" data-mode="builder">Builder</button>
        </div>
        <div class="hud-tools">
          ${
            state.mode !== 'builder'
              ? `<button class="tool-btn scale-btn" data-action="scale" title="Toggle Logarithmic or Linear AU Scale">
                  Scale: <strong>${state.scaleMode === 'log' ? 'LOG' : 'LINEAR'}</strong>
                </button>`
              : ''
          }
          <button class="tool-btn" data-action="glossary">Glossary (${state.unlockedConcepts.length})</button>
          <button class="tool-btn" data-action="tutorial">Guide</button>
          <button class="tool-btn icon-btn" data-action="mute" aria-label="Toggle Audio">${state.muted ? '🔇' : '🔊'}</button>
        </div>
      </div>

      ${state.toastMessage ? `<div class="hud-toast">${state.toastMessage}</div>` : ''}

      ${state.mode === 'tutorial' ? this.renderTutorialPanel(state) : ''}
      ${state.mode === 'chart' ? this.renderChartInspector(state) : ''}
      ${state.mode === 'compare' ? this.renderCompareBar(state) : ''}
      ${state.mode === 'builder' ? this.renderBuilderPanel(state) : ''}

      ${state.activeConcept ? this.renderConceptModal(state.activeConcept) : ''}
      ${state.glossaryOpen ? this.renderGlossaryModal(state.unlockedConcepts) : ''}
    `;

    this.root.innerHTML = html;
    this.bindEvents();
  }

  private renderTitleScreen(): void {
    this.root.innerHTML = `
      <div class="title-overlay">
        <div class="title-card">
          <div class="title-eyebrow">COMPARATIVE EXOPLANET OBSERVATORY</div>
          <h1 class="title-heading">STAR SYSTEM BLUEPRINTS</h1>
          <p class="title-subtitle">
            Most star systems look like compact <strong>"peas in a pod"</strong> packed inside Mercury's orbit.
            Map 10 real exoplanet systems, compare them side-by-side against our Solar System, and build your own stable planetary blueprint!
          </p>
          <div class="title-badges">
            <span>10 Real Exoplanet Systems</span>
            <span>Interactive Orbit Comparison</span>
            <span>Stable System Builder</span>
          </div>
          <div class="title-actions">
            <button class="primary-btn" id="start-mission-btn" data-action="start">START GUIDED MISSION</button>
            <button class="secondary-btn" data-action="jump-builder">OPEN SYSTEM BUILDER</button>
          </div>
        </div>
      </div>
    `;
    this.bindEvents();
  }

  private renderTutorialPanel(state: HudRenderState): string {
    const step = TUTORIAL_STEPS[Math.min(state.tutorialStep, TUTORIAL_STEPS.length - 1)];
    const planetNote = state.selectedPlanet
      ? `<div class="inline-planet-chip">Inspecting <strong>${state.selectedPlanet.name}</strong>: ${state.selectedPlanet.distanceAU} AU • ${state.selectedPlanet.massEarth} M⊕ — ${state.selectedPlanet.fact}</div>`
      : '';

    return `
      <div class="bottom-dock tutorial-dock">
        <div class="dock-header">
          <span class="step-badge">GUIDED DRY RUN • STEP ${step.stepIndex + 1} / ${TUTORIAL_STEPS.length}</span>
          <button class="ghost-btn" data-action="tutorial-skip">Skip Tutorial</button>
        </div>
        <h2 class="dock-title">${step.title}</h2>
        <p class="dock-body">${step.body}</p>
        ${planetNote}
        <div class="dock-footer">
          <span class="action-hint">👉 ${step.actionPrompt}</span>
          <button class="primary-btn sm-btn" data-action="tutorial-next">
            ${step.stepIndex === TUTORIAL_STEPS.length - 1 ? 'Launch Full Observatory' : step.stepIndex === 2 ? 'Open Side-by-Side Compare' : 'Next Step →'}
          </button>
        </div>
      </div>
    `;
  }

  private renderChartInspector(state: HudRenderState): string {
    const sys = state.selectedSystem;
    const isClassified = Boolean(state.classifiedSystems[sys.id]);
    const canClassify = !sys.isSolarReference && !sys.isPractice && !isClassified;

    const planetLine = state.selectedPlanet
      ? `<div class="inspector-planet">
          <strong>${state.selectedPlanet.name}</strong> (${state.selectedPlanet.distanceAU} AU • ${state.selectedPlanet.massEarth} M⊕ • ${state.selectedPlanet.radiusEarth} R⊕): ${state.selectedPlanet.fact}
         </div>`
      : `<div class="inspector-planet muted-note">Tip: Drag any row onto another row to compare side-by-side, or tap any glowing planet dot to inspect it.</div>`;

    const classifyBlock = canClassify
      ? `
        <div class="classify-row">
          <span class="classify-label">Classify Blueprint (+100 pts):</span>
          <div class="classify-btns">
            ${SYSTEM_CLASS_OPTIONS.map(
              (opt) =>
                `<button class="chip-btn" data-action="classify" data-sys="${sys.id}" data-guess="${opt.value}" title="${opt.shortDesc}">${opt.label}</button>`
            ).join('')}
          </div>
        </div>
      `
      : '';

    const feedbackBlock = state.classifyFeedback
      ? `<div class="classify-feedback ${state.classifyFeedback.correct ? 'ok' : 'warn'}">${state.classifyFeedback.message}</div>`
      : '';

    return `
      <div class="bottom-dock chart-dock">
        <div class="inspector-top">
          <div class="inspector-info">
            <div class="inspector-title-row">
              <strong>${sys.name}</strong>
              <span class="tag-pill">${sys.starType}</span>
              <span class="tag-pill accent">${isClassified || sys.isSolarReference ? sys.archetypeLabel : 'Unclassified'}</span>
              <span class="tag-pill">${sys.metrics.insideMercuryCount}/${sys.planets.length} inside Mercury</span>
            </div>
            <p class="inspector-summary">${sys.summary}</p>
          </div>
          <div class="inspector-metrics">
            <div class="metric-chip"><span>Mass Uniformity</span><strong>${sys.metrics.massUniformity}%</strong></div>
            <div class="metric-chip"><span>Spacing Regularity</span><strong>${sys.metrics.spacingRegularity}%</strong></div>
            <div class="metric-chip"><span>Outer Giant</span><strong>${sys.metrics.hasOuterGiant ? 'YES' : 'NO'}</strong></div>
            <button class="primary-btn sm-btn" data-action="pin-compare" data-sys="${sys.id}">Compare vs Solar</button>
          </div>
        </div>
        ${planetLine}
        ${classifyBlock}
        ${feedbackBlock}
      </div>
    `;
  }

  private renderCompareBar(state: HudRenderState): string {
    const optionsA = REAL_SYSTEMS.map(
      (s) => `<option value="${s.id}" ${s.id === state.compareA.id ? 'selected' : ''}>${s.name}</option>`
    ).join('');
    const optionsB = REAL_SYSTEMS.map(
      (s) => `<option value="${s.id}" ${s.id === state.compareB.id ? 'selected' : ''}>${s.name}</option>`
    ).join('');

    const a = state.compareA;
    const b = state.compareB;
    const insight =
      a.metrics.hasOuterGiant !== b.metrics.hasOuterGiant
        ? `${a.metrics.hasOuterGiant ? a.name : b.name} has an outer gas giant shaping wider orbits, while ${
            a.metrics.hasOuterGiant ? b.name : a.name
          } packs uniform worlds tightly inside Mercury's orbit.`
        : `Notice how both systems compare on the 0.39 AU Mercury benchmark! Toggle LOG ↔ LINEAR to feel the true distance contrast.`;

    return `
      <div class="bottom-dock compare-dock">
        <div class="compare-selectors">
          <label class="select-group">
            <span>System A</span>
            <select data-action="compare-a">${optionsA}</select>
          </label>
          <span class="vs-badge">VS</span>
          <label class="select-group">
            <span>System B</span>
            <select data-action="compare-b">${optionsB}</select>
          </label>
          <button class="secondary-btn sm-btn" data-action="mode" data-mode="chart">Back to Chart</button>
        </div>
        <div class="compare-insight">
          <span>${insight}</span>
          ${
            state.selectedPlanet
              ? `<span class="inline-tag">Selected: ${state.selectedPlanet.name} (${state.selectedPlanet.distanceAU} AU, ${state.selectedPlanet.massEarth} M⊕)</span>`
              : ''
          }
        </div>
      </div>
    `;
  }

  private renderBuilderPanel(state: HudRenderState): string {
    const rep = state.builderReport;
    const statusClass =
      rep.overall === 'stable'
        ? 'status-ok'
        : rep.overall === 'caution'
        ? 'status-warn'
        : rep.overall === 'unstable'
        ? 'status-bad'
        : 'status-idle';

    const contractsHtml = BUILDER_CONTRACTS.map((c) => {
      const done = state.completedContracts.includes(c.id);
      return `
        <div class="contract-item ${done ? 'done' : ''}">
          <div class="contract-head">
            <span>${done ? '✓' : '○'} ${c.title}</span>
            <strong>+${c.reward}</strong>
          </div>
          <div class="contract-desc">${c.description}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="builder-sidebar">
        <div class="builder-section">
          <div class="section-label">1. EARLY DISK MASS BUDGET</div>
          <div class="slider-row">
            <input type="range" min="40" max="750" step="10" value="${state.builderDiskMass}" data-action="disk-mass" />
            <span class="mono-val">${Math.round(rep.diskMassUsed)} / ${state.builderDiskMass} M⊕</span>
          </div>
          <div class="tiny-hint">Low disk → rocky pods. High disk (≥350 M⊕) → unlocks Jupiter-class Gas Giants!</div>
        </div>

        <div class="builder-section">
          <div class="section-label">2. TAP RING TO PLACE PLANET (DRAG TO MOVE)</div>
          <div class="palette-grid">
            ${PLANET_PALETTE.map((item) => {
              const active = state.builderPaletteType === item.type;
              return `
                <button class="palette-btn ${active ? 'active' : ''}" data-action="palette" data-type="${item.type}" title="${item.desc}">
                  <span class="palette-dot" style="background:${item.color}"></span>
                  <span class="palette-name">${item.label}</span>
                  <span class="palette-mass">${item.massEarth} M⊕</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="builder-section stability-box ${statusClass}">
          <div class="stability-head">
            <strong>${rep.headline}</strong>
            <span class="mono-val">${rep.score}%</span>
          </div>
          <p class="stability-advice">${rep.advice}</p>
          <div class="mini-metrics-row">
            <span>Uniformity: <strong>${rep.metrics.massUniformity}%</strong></span>
            <span>Spacing: <strong>${rep.metrics.spacingRegularity}%</strong></span>
            <span>Giant: <strong>${rep.metrics.hasOuterGiant ? 'YES' : 'NO'}</strong></span>
          </div>
        </div>

        <div class="builder-actions">
          <button class="primary-btn sm-btn" data-action="run-test" ${state.builderPlanets.length === 0 ? 'disabled' : ''}>
            ${state.builderSimRunning ? 'Testing Orbits...' : 'Run Stability Test'}
          </button>
          ${
            state.builderSelectedPlanetId
              ? `<button class="danger-btn sm-btn" data-action="remove-planet">Remove Selected</button>`
              : ''
          }
          <button class="secondary-btn sm-btn" data-action="preset-pod">Pod Preset</button>
          <button class="secondary-btn sm-btn" data-action="preset-solar">Solar Preset</button>
          <button class="ghost-btn sm-btn" data-action="clear-builder">Clear</button>
        </div>

        <div class="builder-section contracts-list">
          <div class="section-label">ARCHITECT CONTRACTS</div>
          ${contractsHtml}
        </div>
      </div>
    `;
  }

  private renderConceptModal(concept: ConceptEntry): string {
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal-card" onclick="event.stopPropagation()">
          <div class="modal-badge">${concept.badge}</div>
          <h2 class="modal-title">${concept.title}</h2>
          <p class="modal-body">${concept.plainDefinition}</p>
          <div class="modal-callout">
            <strong>Real-World Astronomy Connection:</strong> ${concept.realWorldLink}
          </div>
          <div class="modal-tip">
            <strong>Architect Tip:</strong> ${concept.quickTip}
          </div>
          <div class="modal-footer">
            <button class="primary-btn" data-action="close-modal">Got It!</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderGlossaryModal(unlockedIds: string[]): string {
    const entries = Object.values(CONCEPTS);
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal-card glossary-card" onclick="event.stopPropagation()">
          <div class="modal-header-row">
            <div>
              <div class="modal-badge">K-12 ASTRONOMY HANDBOOK</div>
              <h2 class="modal-title">Blueprint Glossary</h2>
            </div>
            <button class="secondary-btn sm-btn" data-action="close-modal">Close</button>
          </div>
          <div class="glossary-grid">
            ${entries
              .map((c) => {
                const seen = unlockedIds.includes(c.id);
                return `
                  <div class="glossary-item ${seen ? 'seen' : ''}">
                    <div class="glossary-item-head">
                      <strong>${c.title}</strong>
                      <span class="tag-pill">${c.badge}</span>
                    </div>
                    <p>${c.plainDefinition}</p>
                    <div class="glossary-link">${c.realWorldLink}</div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  private bindEvents(): void {
    this.root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      const action = el.dataset.action;
      if (el.tagName === 'SELECT') {
        el.addEventListener('change', (ev) => {
          const val = (ev.target as HTMLSelectElement).value;
          if (action === 'compare-a') this.cb.onCompareSelect('A', val);
          if (action === 'compare-b') this.cb.onCompareSelect('B', val);
        });
        return;
      }
      if (el.tagName === 'INPUT') {
        el.addEventListener('input', (ev) => {
          const val = Number((ev.target as HTMLInputElement).value);
          if (action === 'disk-mass') this.cb.onBuilderDiskMass(val);
        });
        return;
      }

      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        switch (action) {
          case 'start':
            this.cb.onStartMission();
            break;
          case 'jump-builder':
            this.cb.onJumpBuilder();
            break;
          case 'mode':
            this.cb.onSetMode((el.dataset.mode as GameMode) ?? 'chart');
            break;
          case 'scale':
            this.cb.onToggleScale();
            break;
          case 'mute':
            this.cb.onToggleMute();
            break;
          case 'glossary':
            this.cb.onOpenGlossary();
            break;
          case 'tutorial':
            this.cb.onSetMode('tutorial');
            break;
          case 'close-modal':
            this.cb.onCloseModal();
            break;
          case 'tutorial-next':
            this.cb.onTutorialNext();
            break;
          case 'tutorial-skip':
            this.cb.onTutorialSkip();
            break;
          case 'pin-compare':
            if (el.dataset.sys) this.cb.onPinToCompare(el.dataset.sys);
            break;
          case 'classify':
            if (el.dataset.sys && el.dataset.guess) {
              this.cb.onClassifySystem(el.dataset.sys, el.dataset.guess as ArchitectureClass);
            }
            break;
          case 'palette':
            if (el.dataset.type) {
              this.cb.onBuilderSelectPalette(el.dataset.type as PlanetType);
            }
            break;
          case 'run-test':
            this.cb.onBuilderRunTest();
            break;
          case 'clear-builder':
            this.cb.onBuilderClear();
            break;
          case 'preset-pod':
            this.cb.onBuilderLoadPreset('pod');
            break;
          case 'preset-solar':
            this.cb.onBuilderLoadPreset('solar');
            break;
          case 'remove-planet':
            this.cb.onBuilderRemoveSelected();
            break;
        }
      });
    });
  }
}
