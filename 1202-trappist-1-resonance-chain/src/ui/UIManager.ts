import EventEmitter from 'eventemitter3';
import { BADGES, CONCEPTS, PLANETS, TUTORIAL_STEPS } from '../data/trappistData';
import type {
  BadgeId,
  ConceptId,
  GameScreen,
  HabitabilityClass,
  PlanetData,
  PlanetId,
  PlanetRuntimeState,
  PlanetariumView,
  ToolMode,
} from '../types';

export interface UIEvents {
  startMission: (continueSaved: boolean) => void;
  setToolMode: (mode: ToolMode) => void;
  closeInspector: () => void;
  evaluatePlanet: (id: PlanetId, choice: HabitabilityClass) => void;
  toggleMute: () => void;
  openPlanetarium: () => void;
  exitPlanetarium: () => void;
  setPlanetariumView: (view: PlanetariumView) => void;
  setTimeScale: (scale: number) => void;
  setMercuryCompare: (show: boolean) => void;
  tutorialNext: () => void;
  tutorialSkip: () => void;
  tutorialReopen: () => void;
  dismissConcept: () => void;
  uiClick: () => void;
}

export class UIManager {
  public readonly bus = new EventEmitter<UIEvents>();

  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private continueBtn: HTMLButtonElement;
  private hudTop: HTMLElement;
  private scoreEl: HTMLElement;
  private stabilityBarEl: HTMLElement;
  private stabilityValEl: HTMLElement;
  private lockedValEl: HTMLElement;
  private loggedValEl: HTMLElement;

  private toolDragBtn: HTMLButtonElement;
  private toolJwstBtn: HTMLButtonElement;
  private badgesBtn: HTMLButtonElement;
  private planetariumBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;

  private tutorialCard: HTMLElement;
  private tutorialStepLabel: HTMLElement;
  private tutorialTitle: HTMLElement;
  private tutorialBody: HTMLElement;
  private tutorialHint: HTMLElement;
  private tutorialNextBtn: HTMLButtonElement;

  private jwstPanel: HTMLElement;
  private jwstPlanetTitle: HTMLElement;
  private jwstMeta: HTMLElement;
  private jwstFinding: HTMLElement;
  private jwstAtmosphere: HTMLElement;
  private jwstFeedback: HTMLElement;
  private jwstStatusPill: HTMLElement;
  private spectrumCanvas: HTMLCanvasElement;
  private terminatorCanvas: HTMLCanvasElement;
  private evalButtons: NodeListOf<HTMLButtonElement>;

  private conceptModal: HTMLElement;
  private conceptIcon: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptSubtitle: HTMLElement;
  private conceptBody: HTMLElement;
  private conceptLink: HTMLElement;

  private glossaryModal: HTMLElement;
  private glossaryList: HTMLElement;
  private badgesModal: HTMLElement;
  private badgesList: HTMLElement;

  private toastEl: HTMLElement;
  private toastTimer = 0;

  private planetariumBar: HTMLElement;
  private viewOrreryBtn: HTMLButtonElement;
  private viewSkyBtn: HTMLButtonElement;
  private speedSlider: HTMLInputElement;
  private speedLabel: HTMLElement;
  private mercuryToggleBtn: HTMLButtonElement;
  private moonToggleBtn: HTMLButtonElement;
  private surfaceSkyOverlay: HTMLElement;
  private surfaceSkyCanvas: HTMLCanvasElement;

  private horizonImg = new Image();
  private horizonLoaded = false;
  private planetImages = new Map<PlanetId, HTMLImageElement>();
  private starImg = new Image();
  private starImgLoaded = false;

  private currentPlanet: PlanetData | null = null;
  private currentPlanetState: PlanetRuntimeState | null = null;
  private skyAnimPhase = 0;
  private showMoonCompare = true;
  private mercuryCompare = false;
  private planetariumView: PlanetariumView = 'orrery';
  private screen: GameScreen = 'title';

  constructor() {
    this.titleOverlay = this.mustEl('title-overlay');
    this.startBtn = this.mustEl('btn-start') as HTMLButtonElement;
    this.continueBtn = this.mustEl('btn-continue') as HTMLButtonElement;
    this.hudTop = this.mustEl('hud-top');
    this.scoreEl = this.mustEl('hud-score');
    this.stabilityBarEl = this.mustEl('hud-stability-fill');
    this.stabilityValEl = this.mustEl('hud-stability-val');
    this.lockedValEl = this.mustEl('hud-locked');
    this.loggedValEl = this.mustEl('hud-logged');

    this.toolDragBtn = this.mustEl('btn-tool-drag') as HTMLButtonElement;
    this.toolJwstBtn = this.mustEl('btn-tool-jwst') as HTMLButtonElement;
    this.badgesBtn = this.mustEl('btn-badges') as HTMLButtonElement;
    this.planetariumBtn = this.mustEl('btn-planetarium') as HTMLButtonElement;
    this.muteBtn = this.mustEl('btn-mute') as HTMLButtonElement;

    this.tutorialCard = this.mustEl('tutorial-card');
    this.tutorialStepLabel = this.mustEl('tutorial-step-label');
    this.tutorialTitle = this.mustEl('tutorial-title');
    this.tutorialBody = this.mustEl('tutorial-body');
    this.tutorialHint = this.mustEl('tutorial-hint');
    this.tutorialNextBtn = this.mustEl('btn-tutorial-next') as HTMLButtonElement;

    this.jwstPanel = this.mustEl('jwst-panel');
    this.jwstPlanetTitle = this.mustEl('jwst-planet-title');
    this.jwstMeta = this.mustEl('jwst-meta');
    this.jwstFinding = this.mustEl('jwst-finding');
    this.jwstAtmosphere = this.mustEl('jwst-atmosphere');
    this.jwstFeedback = this.mustEl('jwst-feedback');
    this.jwstStatusPill = this.mustEl('jwst-status-pill');
    this.spectrumCanvas = this.mustEl('jwst-spectrum-canvas') as HTMLCanvasElement;
    this.terminatorCanvas = this.mustEl('jwst-terminator-canvas') as HTMLCanvasElement;
    this.evalButtons = document.querySelectorAll('.eval-btn');

    this.conceptModal = this.mustEl('concept-modal');
    this.conceptIcon = this.mustEl('concept-icon');
    this.conceptTitle = this.mustEl('concept-title');
    this.conceptSubtitle = this.mustEl('concept-subtitle');
    this.conceptBody = this.mustEl('concept-body');
    this.conceptLink = this.mustEl('concept-link');

    this.glossaryModal = this.mustEl('glossary-modal');
    this.glossaryList = this.mustEl('glossary-list');
    this.badgesModal = this.mustEl('badges-modal');
    this.badgesList = this.mustEl('badges-list');

    this.toastEl = this.mustEl('toast-banner');

    this.planetariumBar = this.mustEl('planetarium-bar');
    this.viewOrreryBtn = this.mustEl('btn-view-orrery') as HTMLButtonElement;
    this.viewSkyBtn = this.mustEl('btn-view-sky') as HTMLButtonElement;
    this.speedSlider = this.mustEl('planetarium-speed') as HTMLInputElement;
    this.speedLabel = this.mustEl('planetarium-speed-val');
    this.mercuryToggleBtn = this.mustEl('btn-mercury-compare') as HTMLButtonElement;
    this.moonToggleBtn = this.mustEl('btn-moon-compare') as HTMLButtonElement;
    this.surfaceSkyOverlay = this.mustEl('surface-sky-overlay');
    this.surfaceSkyCanvas = this.mustEl('surface-sky-canvas') as HTMLCanvasElement;

    this.preloadSurfaceImages();
    this.populateGlossary();
    this.bindEvents();
  }

  private mustEl(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private preloadSurfaceImages(): void {
    this.horizonImg.onload = () => {
      this.horizonLoaded = true;
    };
    this.horizonImg.src = 'assets/backgrounds/trappist1e_horizon.png';

    this.starImg.onload = () => {
      this.starImgLoaded = true;
    };
    this.starImg.src = 'assets/sprites/trappist1_star.png';

    for (const p of PLANETS) {
      const img = new Image();
      img.src = `assets/sprites/${p.spriteKey}.png`;
      this.planetImages.set(p.id, img);
    }
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => {
      this.bus.emit('startMission', false);
    });
    this.continueBtn.addEventListener('click', () => {
      this.bus.emit('startMission', true);
    });

    this.toolDragBtn.addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('setToolMode', 'drag');
    });
    this.toolJwstBtn.addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('setToolMode', 'jwst');
    });

    this.mustEl('btn-glossary').addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.glossaryModal.classList.remove('hidden');
    });
    this.mustEl('btn-close-glossary').addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.glossaryModal.classList.add('hidden');
    });

    this.badgesBtn.addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.badgesModal.classList.remove('hidden');
    });
    this.mustEl('btn-close-badges').addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.badgesModal.classList.add('hidden');
    });

    this.mustEl('btn-help').addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('tutorialReopen');
    });

    this.planetariumBtn.addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('openPlanetarium');
    });

    this.muteBtn.addEventListener('click', () => {
      this.bus.emit('toggleMute');
    });

    this.tutorialNextBtn.addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('tutorialNext');
    });
    this.mustEl('btn-tutorial-skip').addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('tutorialSkip');
    });

    this.mustEl('btn-close-jwst').addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('closeInspector');
    });

    this.evalButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.currentPlanet) return;
        const choice = btn.dataset.choice as HabitabilityClass;
        this.bus.emit('evaluatePlanet', this.currentPlanet.id, choice);
      });
    });

    this.mustEl('btn-dismiss-concept').addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.conceptModal.classList.add('hidden');
      this.bus.emit('dismissConcept');
    });

    // Planetarium controls
    this.viewOrreryBtn.addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('setPlanetariumView', 'orrery');
    });
    this.viewSkyBtn.addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('setPlanetariumView', 'surface_sky');
    });
    this.speedSlider.addEventListener('input', () => {
      const val = parseFloat(this.speedSlider.value);
      this.speedLabel.textContent = `${val.toFixed(1)}×`;
      this.bus.emit('setTimeScale', val);
    });
    this.mercuryToggleBtn.addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.mercuryCompare = !this.mercuryCompare;
      this.mercuryToggleBtn.classList.toggle('active', this.mercuryCompare);
      this.bus.emit('setMercuryCompare', this.mercuryCompare);
    });
    this.moonToggleBtn.addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.showMoonCompare = !this.showMoonCompare;
      this.moonToggleBtn.classList.toggle('active', this.showMoonCompare);
    });
    this.mustEl('btn-exit-planetarium').addEventListener('click', () => {
      this.bus.emit('uiClick');
      this.bus.emit('exitPlanetarium');
    });
  }

  public setTitleReady(hasSavedProgress: boolean): void {
    this.startBtn.disabled = false;
    this.continueBtn.classList.toggle('hidden', !hasSavedProgress);
  }

  public setScreen(screen: GameScreen): void {
    this.screen = screen;
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.hudTop.classList.toggle('hidden', screen === 'title');
    this.planetariumBar.classList.toggle('hidden', screen !== 'planetarium');

    if (screen !== 'planetarium') {
      this.surfaceSkyOverlay.classList.add('hidden');
    } else {
      this.closeInspector();
      this.hideTutorial();
      this.setPlanetariumView(this.planetariumView);
    }
  }

  public setPlanetariumView(view: PlanetariumView): void {
    this.planetariumView = view;
    this.viewOrreryBtn.classList.toggle('active', view === 'orrery');
    this.viewSkyBtn.classList.toggle('active', view === 'surface_sky');
    this.mercuryToggleBtn.classList.toggle('hidden', view !== 'orrery');
    this.moonToggleBtn.classList.toggle('hidden', view !== 'surface_sky');
    this.surfaceSkyOverlay.classList.toggle('hidden', this.screen !== 'planetarium' || view !== 'surface_sky');
  }

  public updateHud(params: {
    score: number;
    stability: number;
    lockedCount: number;
    evaluatedCount: number;
    badgeCount: number;
    planetariumUnlocked: boolean;
    toolMode: ToolMode;
    muted: boolean;
  }): void {
    this.scoreEl.textContent = `${params.score}`;
    this.stabilityValEl.textContent = `${params.stability}%`;
    this.stabilityBarEl.style.width = `${params.stability}%`;
    this.lockedValEl.textContent = `${params.lockedCount}/7`;
    this.loggedValEl.textContent = `${params.evaluatedCount}/7`;
    this.badgesBtn.textContent = `Badges ${params.badgeCount}/${BADGES.length}`;

    this.toolDragBtn.classList.toggle('active', params.toolMode === 'drag');
    this.toolJwstBtn.classList.toggle('active', params.toolMode === 'jwst');

    this.planetariumBtn.disabled = !params.planetariumUnlocked;
    this.planetariumBtn.classList.toggle('unlocked-glow', params.planetariumUnlocked);
    this.planetariumBtn.textContent = params.planetariumUnlocked ? '★ Planetarium' : '🔒 Planetarium';

    this.muteBtn.textContent = params.muted ? '🔇' : '🔊';
    this.muteBtn.setAttribute('aria-label', params.muted ? 'Unmute audio' : 'Mute audio');
  }

  public showTutorialStep(stepIndex: number): void {
    const step = TUTORIAL_STEPS[stepIndex];
    if (!step) {
      this.hideTutorial();
      return;
    }
    this.tutorialCard.classList.remove('hidden');
    this.tutorialStepLabel.textContent = `STEP ${stepIndex + 1} OF ${TUTORIAL_STEPS.length}`;
    this.tutorialTitle.textContent = step.title;
    this.tutorialBody.textContent = step.body;
    this.tutorialHint.textContent = step.actionHint;
    this.tutorialNextBtn.textContent =
      stepIndex === TUTORIAL_STEPS.length - 1 ? 'Start Mapping' : 'Next →';
  }

  public hideTutorial(): void {
    this.tutorialCard.classList.add('hidden');
  }

  public openInspector(planet: PlanetData, state: PlanetRuntimeState): void {
    this.currentPlanet = planet;
    this.currentPlanetState = state;
    this.jwstPanel.classList.remove('hidden');

    this.jwstPlanetTitle.textContent = planet.name;
    this.jwstMeta.textContent = `Period: ${planet.periodDays}d • Ratio: ${planet.adjacentRatio} • ${planet.semiMajorAxisAU} AU (${Math.round((planet.semiMajorAxisAU / 0.387) * 100)}% of Mercury)`;
    this.jwstAtmosphere.textContent = planet.atmosphereHint;
    this.jwstFinding.textContent = planet.jwstFinding;

    this.updateInspectorStatus(state);
    this.jwstFeedback.textContent = state.evaluated
      ? `Logged! ${planet.surfaceSummary}`
      : 'Use the JWST heat curve and terminator readout above to classify habitability:';
    this.jwstFeedback.className = state.evaluated ? 'jwst-feedback success' : 'jwst-feedback';

    this.drawSpectrumGraph(planet, 0);
    this.drawTerminatorDiagram(planet);
  }

  public updateInspectorStatus(state: PlanetRuntimeState): void {
    this.currentPlanetState = state;
    if (state.evaluated) {
      this.jwstStatusPill.textContent = '✓ LOGGED';
      this.jwstStatusPill.className = 'status-pill logged';
    } else if (state.locked) {
      this.jwstStatusPill.textContent = 'ORBIT LOCKED';
      this.jwstStatusPill.className = 'status-pill locked';
    } else {
      this.jwstStatusPill.textContent = 'DRIFTING';
      this.jwstStatusPill.className = 'status-pill drifting';
    }

    this.evalButtons.forEach((btn) => {
      const choice = btn.dataset.choice as HabitabilityClass;
      btn.classList.toggle('selected', state.evaluatedClass === choice);
      btn.disabled = state.evaluated;
    });
  }

  public showEvalFeedback(correct: boolean, message: string): void {
    this.jwstFeedback.textContent = message;
    this.jwstFeedback.className = correct ? 'jwst-feedback success' : 'jwst-feedback hint';
  }

  public closeInspector(): void {
    this.currentPlanet = null;
    this.currentPlanetState = null;
    this.jwstPanel.classList.add('hidden');
  }

  public showConceptPopup(id: ConceptId): void {
    const entry = CONCEPTS[id];
    if (!entry) return;
    this.conceptIcon.textContent = entry.icon;
    this.conceptTitle.textContent = entry.title;
    this.conceptSubtitle.textContent = entry.subtitle;
    this.conceptBody.textContent = entry.plainExplanation;
    this.conceptLink.textContent = entry.realWorldLink;
    this.conceptModal.classList.remove('hidden');
  }

  public updateBadgesModal(unlockedIds: BadgeId[]): void {
    this.badgesList.innerHTML = '';
    for (const badge of BADGES) {
      const unlocked = unlockedIds.includes(badge.id);
      const card = document.createElement('div');
      card.className = `badge-card ${unlocked ? 'unlocked' : 'locked'}`;
      card.innerHTML = `
        <div class="badge-icon">${badge.icon}</div>
        <div class="badge-info">
          <div class="badge-title">${badge.title} ${unlocked ? '✓' : ''}</div>
          <div class="badge-desc">${badge.description}</div>
          <div class="badge-pts">${unlocked ? `Unlocked (+${badge.pointsBonus} pts)` : `+${badge.pointsBonus} pts`}</div>
        </div>
      `;
      this.badgesList.appendChild(card);
    }
  }

  public showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.remove('hidden');
    this.toastTimer = 3.2;
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of Object.values(CONCEPTS)) {
      const card = document.createElement('div');
      card.className = 'glossary-card';
      card.innerHTML = `
        <div class="glossary-head">
          <span class="glossary-icon">${entry.icon}</span>
          <div>
            <div class="glossary-title">${entry.title}</div>
            <div class="glossary-sub">${entry.subtitle}</div>
          </div>
        </div>
        <p class="glossary-body">${entry.plainExplanation}</p>
        <p class="glossary-link"><strong>Real-World Science:</strong> ${entry.realWorldLink}</p>
      `;
      this.glossaryList.appendChild(card);
    }
  }

  public tick(dt: number): void {
    this.skyAnimPhase += dt;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastEl.classList.add('hidden');
      }
    }

    if (this.currentPlanet && !this.jwstPanel.classList.contains('hidden')) {
      this.drawSpectrumGraph(this.currentPlanet, this.skyAnimPhase);
    }

    if (this.screen === 'planetarium' && this.planetariumView === 'surface_sky') {
      this.renderSurfaceSkyView();
    }
  }

  private drawSpectrumGraph(planet: PlanetData, t: number): void {
    const canvas = this.spectrumCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background grid
    ctx.fillStyle = '#0d0914';
    ctx.fillRect(0, 0, w, h);

    const padL = 32;
    const padR = 12;
    const padT = 18;
    const padB = 22;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    ctx.strokeStyle = 'rgba(255, 140, 120, 0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    }

    const toX = (um: number) => padL + ((um - 1.5) / (15.0 - 1.5)) * plotW;
    const toY = (flux: number) => padT + plotH - flux * plotH;

    // Area under infrared spectrum curve
    ctx.beginPath();
    planet.spectralCurve.forEach((pt, idx) => {
      const x = toX(pt.wavelengthUm);
      const y = toY(pt.flux);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(toX(15.0), padT + plotH);
    ctx.lineTo(toX(1.5), padT + plotH);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, 'rgba(255, 107, 74, 0.42)');
    grad.addColorStop(1, 'rgba(255, 107, 74, 0.04)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Curve line
    ctx.beginPath();
    planet.spectralCurve.forEach((pt, idx) => {
      const x = toX(pt.wavelengthUm);
      const y = toY(pt.flux);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#ff8566';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Animated JWST spectrometer scanline
    const scanX = padL + (((t * 0.28) % 1) * plotW);
    ctx.strokeStyle = 'rgba(100, 223, 223, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(scanX, padT);
    ctx.lineTo(scanX, padT + plotH);
    ctx.stroke();

    // Spectral feature markers
    ctx.font = '10px "Space Mono", monospace';
    for (const feat of planet.spectralFeatures) {
      const fx = toX(feat.wavelengthUm);
      ctx.strokeStyle = feat.color;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(fx, padT);
      ctx.lineTo(fx, padT + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = feat.color;
      ctx.textAlign = fx > w - 85 ? 'right' : 'left';
      ctx.fillText(feat.label, fx > w - 85 ? fx - 4 : fx + 4, padT + 11);
    }

    // Axes labels
    ctx.fillStyle = '#c9b7be';
    ctx.font = '10px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('1.5 μm', padL, h - 6);
    ctx.textAlign = 'center';
    ctx.fillText('JWST INFRARED WAVELENGTH', padL + plotW * 0.5, h - 6);
    ctx.textAlign = 'right';
    ctx.fillText('15 μm', w - padR, h - 6);
  }

  private drawTerminatorDiagram(planet: PlanetData): void {
    const canvas = this.terminatorCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#0d0914';
    ctx.fillRect(0, 0, w, h);

    // Crimson starlight rays from left
    const rayGrad = ctx.createLinearGradient(0, 0, w * 0.48, 0);
    rayGrad.addColorStop(0, 'rgba(255, 77, 61, 0.36)');
    rayGrad.addColorStop(1, 'rgba(255, 77, 61, 0)');
    ctx.fillStyle = rayGrad;
    ctx.fillRect(0, 0, w * 0.48, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = Math.min(w, h) * 0.34;

    // Planet sphere split into hot dayside (left), twilight terminator band (center), cold nightside (right)
    const sphereGrad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
    if (planet.habClass === 'too_hot') {
      sphereGrad.addColorStop(0, '#ff5d38');
      sphereGrad.addColorStop(0.5, '#b83b28');
      sphereGrad.addColorStop(1, '#1c1424');
    } else if (planet.habClass === 'temperate_terminator') {
      sphereGrad.addColorStop(0, '#e87a53');
      sphereGrad.addColorStop(0.45, '#4ee6c8');
      sphereGrad.addColorStop(0.58, '#2b8a89');
      sphereGrad.addColorStop(1, '#121324');
    } else {
      sphereGrad.addColorStop(0, '#7ca7c7');
      sphereGrad.addColorStop(0.5, '#3b5170');
      sphereGrad.addColorStop(1, '#0e1121');
    }

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = sphereGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 229, 220, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Highlighted Terminator Ring line
    ctx.strokeStyle = planet.habClass === 'temperate_terminator' ? '#6fffe9' : '#ffd166';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.16, r, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Temperature readouts
    const kToC = (k: number) => `${k - 273}°C`;
    ctx.font = 'bold 11px "Chakra Petch", sans-serif';

    ctx.fillStyle = '#ff9b7a';
    ctx.textAlign = 'left';
    ctx.fillText('DAYSIDE', 10, 20);
    ctx.font = '11px "Space Mono", monospace';
    ctx.fillText(`${planet.daysideTempK} K`, 10, 36);
    ctx.fillText(`(${kToC(planet.daysideTempK)})`, 10, 50);

    ctx.font = 'bold 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#9ec5fe';
    ctx.textAlign = 'right';
    ctx.fillText('NIGHTSIDE', w - 10, 20);
    ctx.font = '11px "Space Mono", monospace';
    ctx.fillText(`${planet.nightsideTempK} K`, w - 10, 36);
    ctx.fillText(`(${kToC(planet.nightsideTempK)})`, w - 10, 50);

    ctx.font = 'bold 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = planet.habClass === 'temperate_terminator' ? '#6fffe9' : '#ffd166';
    ctx.textAlign = 'center';
    ctx.fillText(`TERMINATOR: ${planet.terminatorTempK} K (${kToC(planet.terminatorTempK)})`, cx, h - 8);
  }

  private renderSurfaceSkyView(): void {
    const canvas = this.surfaceSkyCanvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || window.innerWidth;
    const cssH = canvas.clientHeight || window.innerHeight;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Draw TRAPPIST-1e twilight horizon backdrop
    if (this.horizonLoaded) {
      const scale = Math.max(cssW / this.horizonImg.width, cssH / this.horizonImg.height);
      const dw = this.horizonImg.width * scale;
      const dh = this.horizonImg.height * scale;
      ctx.drawImage(this.horizonImg, (cssW - dw) * 0.5, cssH - dh, dw, dh);
    } else {
      ctx.fillStyle = '#140814';
      ctx.fillRect(0, 0, cssW, cssH);
    }

    // 2. Stationary Crimson Red Dwarf Star hanging low in the eternal sunset sky
    const starX = cssW * 0.24;
    const starY = cssH * 0.56;
    const starR = Math.max(38, Math.min(76, cssW * 0.065));

    const sunGlow = ctx.createRadialGradient(starX, starY, starR * 0.2, starX, starY, starR * 3.4);
    sunGlow.addColorStop(0, 'rgba(255, 95, 65, 0.72)');
    sunGlow.addColorStop(0.45, 'rgba(205, 38, 46, 0.26)');
    sunGlow.addColorStop(1, 'rgba(205, 38, 46, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(starX, starY, starR * 3.4, 0, Math.PI * 2);
    ctx.fill();

    if (this.starImgLoaded) {
      ctx.drawImage(this.starImg, starX - starR * 1.25, starY - starR * 1.25, starR * 2.5, starR * 2.5);
    }

    // 3. Orbiting Silhouetted Neighbor Planets (b, c, d, f, g, h) gliding across TRAPPIST-1e's sky!
    const moonBaseR = Math.max(15, Math.min(26, cssW * 0.021));
    const neighbors = PLANETS.filter((p) => p.id !== 'e');
    const skySlots = [
      { baseX: 0.34, yOffset: -0.06 }, // b
      { baseX: 0.46, yOffset: 0.05 },  // c
      { baseX: 0.57, yOffset: -0.07 }, // d
      { baseX: 0.69, yOffset: 0.04 },  // f
      { baseX: 0.80, yOffset: -0.06 }, // g
      { baseX: 0.90, yOffset: 0.07 },  // h
    ];

    neighbors.forEach((p, idx) => {
      const slot = skySlots[idx] ?? { baseX: 0.5, yOffset: 0 };
      const drift = Math.sin(this.skyAnimPhase * (0.28 + idx * 0.06) + idx * 1.1) * 0.035;
      const px = cssW * (slot.baseX + drift);
      const py = cssH * (0.37 + slot.yOffset + Math.cos(this.skyAnimPhase * 0.22 + idx) * 0.015);
      const pr = moonBaseR * p.skyAngularScaleVsMoon;

      // Silhouetted crescent planet with crimson rim lighting from the Red Dwarf
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.clip();

      const pImg = this.planetImages.get(p.id);
      if (pImg && pImg.complete && pImg.naturalWidth > 0) {
        ctx.globalAlpha = 0.82;
        ctx.drawImage(pImg, px - pr, py - pr, pr * 2, pr * 2);
        ctx.globalAlpha = 1;
      }

      // Deep atmospheric twilight silhouette shading
      const litAngle = Math.atan2(starY - py, starX - px);
      const shadeGrad = ctx.createLinearGradient(
        px + Math.cos(litAngle) * pr,
        py + Math.sin(litAngle) * pr,
        px - Math.cos(litAngle) * pr,
        py - Math.sin(litAngle) * pr,
      );
      shadeGrad.addColorStop(0, 'rgba(255, 110, 82, 0.28)');
      shadeGrad.addColorStop(0.45, 'rgba(18, 9, 24, 0.62)');
      shadeGrad.addColorStop(1, 'rgba(8, 5, 14, 0.94)');
      ctx.fillStyle = shadeGrad;
      ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
      ctx.restore();

      // Crimson crescent rim highlight
      ctx.strokeStyle = 'rgba(255, 130, 96, 0.82)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px, py, pr, litAngle - 1.15, litAngle + 1.15);
      ctx.stroke();

      // Crisp pill-backed label
      const lbl = `1${p.id} (${p.skyAngularScaleVsMoon.toFixed(1)}× Moon)`;
      ctx.font = 'bold 12px "Chakra Petch", sans-serif';
      const tw = ctx.measureText(lbl).width + 12;
      const ly = py + pr + 6;
      ctx.fillStyle = 'rgba(12, 7, 18, 0.78)';
      ctx.fillRect(px - tw * 0.5, ly, tw, 18);
      ctx.fillStyle = '#ffe5dc';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, px, ly + 13);
    });

    // 4. Optional Earth's Full Moon Size Comparison Ring
    if (this.showMoonCompare) {
      const mx = cssW * 0.14;
      const my = cssH * 0.28;
      ctx.save();
      ctx.strokeStyle = '#ffd166';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(mx, my, moonBaseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255, 209, 102, 0.16)';
      ctx.fill();

      ctx.fillStyle = '#ffd166';
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('EARTH’S FULL MOON', mx, my + moonBaseR + 16);
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillText('(1.0× reference)', mx, my + moonBaseR + 29);
      ctx.restore();
    }

    // 5. Caption plate at top-center
    ctx.fillStyle = 'rgba(14, 8, 18, 0.72)';
    const boxW = Math.min(cssW - 32, 540);
    const boxX = (cssW - boxW) * 0.5;
    const boxY = cssH < 500 ? 64 : 78;
    ctx.fillRect(boxX, boxY, boxW, 44);
    ctx.strokeStyle = 'rgba(255, 130, 105, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX, boxY, boxW, 44);

    ctx.fillStyle = '#ffe5dc';
    ctx.font = 'bold 13px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STANDING ON TRAPPIST-1e’S TWILIGHT TERMINATOR', cssW * 0.5, boxY + 18);
    ctx.fillStyle = '#d8b4bc';
    ctx.font = '12px "Chakra Petch", sans-serif';
    ctx.fillText(
      'The Red Dwarf never sets—while neighboring rocky worlds glide overhead larger than our Moon!',
      cssW * 0.5,
      boxY + 35,
    );

    ctx.restore();
  }
}
