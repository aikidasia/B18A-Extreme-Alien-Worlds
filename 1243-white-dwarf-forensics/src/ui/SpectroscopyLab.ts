import {
  CONCEPT_CARDS,
  ELEMENT_ORDER,
  ELEMENTS,
  GLOSSARY_ENTRIES,
  PLANET_TYPES,
  STAR_CASES,
  TUTORIAL_STEPS
} from '../data/cases';
import { LabAudio } from '../audio';
import {
  ConceptCard,
  ElementKey,
  ElementMix,
  GameScreen,
  GameStateSnapshot,
  PersistedProgress,
  PlanetCategory,
  StarCase
} from '../types';

export interface LabCallbacks {
  onStateChange: (snapshot: GameStateSnapshot) => void;
  onSaveProgress: (progress: PersistedProgress) => void;
  getStarPosition: () => { x: number; y: number };
}

export class SpectroscopyLab {
  private audio: LabAudio;
  private callbacks: LabCallbacks;
  private progress: PersistedProgress;

  private screen: GameScreen = 'title';
  private score = 0;
  private lives = 3;
  private caseIndex = 0;
  private timeRemaining = 120;
  private playerMix: ElementMix = { Fe: 50, Mg: 50, Si: 50, O: 50 };
  private spectrumLocked = false;
  private prevLocked = false;

  // Solar flare state
  private flareCooldown = 0;
  private flareTimer = 0;
  private flareIntensity = 0; // 0..1
  private flareBannerTimer = 0;

  // Educational & tutorial state
  private seenConcepts = new Set<string>();
  private activeConcept: ConceptCard | null = null;
  private glossaryOpen = false;
  private tutorialStep = 0;
  private paused = false;
  private feedbackMsg = '';
  private feedbackKind: 'info' | 'good' | 'warn' | 'bad' = 'info';
  private feedbackTimer = 0;

  // DOM references
  private root!: HTMLElement;
  private titleOverlay!: HTMLElement;
  private hudLayer!: HTMLElement;
  private starBadge!: HTMLElement;
  private tutorialBanner!: HTMLElement;
  private spectrumCanvas!: HTMLCanvasElement;
  private staticCanvas!: HTMLCanvasElement;
  private flarePulseEl!: HTMLElement;
  private flareAlertEl!: HTMLElement;
  private modalBackdrop!: HTMLElement;
  private modalContent!: HTMLElement;
  private endOverlay!: HTMLElement;
  private endContent!: HTMLElement;

  // Cached dynamic HUD nodes
  private hudCaseLabel!: HTMLElement;
  private hudScoreVal!: HTMLElement;
  private hudLivesVal!: HTMLElement;
  private hudTimerText!: HTMLElement;
  private hudTimerFill!: HTMLElement;
  private hudMuteBtn!: HTMLButtonElement;
  private matchBadge!: HTMLElement;
  private deductionSection!: HTMLElement;
  private deductionHint!: HTMLElement;
  private feedbackToast!: HTMLElement;
  private sliderInputs = new Map<ElementKey, HTMLInputElement>();
  private sliderValues = new Map<ElementKey, HTMLElement>();
  private sliderDots = new Map<ElementKey, HTMLElement>();
  private planetButtons = new Map<PlanetCategory, HTMLButtonElement>();

  private noiseSeed = 1;

  constructor(
    root: HTMLElement,
    audio: LabAudio,
    initialProgress: PersistedProgress,
    callbacks: LabCallbacks
  ) {
    this.root = root;
    this.audio = audio;
    this.progress = { ...initialProgress };
    this.callbacks = callbacks;

    this.buildDom();
    this.bindKeyboard();
    this.renderTitleScreen();
    this.emitState();
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <!-- Amber Solar Flare Pulse & Static Noise Overlay -->
      <div id="flare-pulse" class="flare-pulse" aria-hidden="true"></div>
      <canvas id="static-canvas" class="static-canvas" aria-hidden="true"></canvas>
      <div id="flare-alert" class="flare-alert hidden" role="status">
        <span class="flare-dot"></span>
        <span>SOLAR FLARE INTERFERENCE — READINGS DRIFTING!</span>
      </div>

      <!-- Title Screen Overlay -->
      <section id="title-overlay" class="title-overlay">
        <div class="title-card">
          <div class="title-kicker">EXO-GEOCHEMISTRY OBSERVATORY</div>
          <h1 class="title-heading">WHITE DWARF<br/><span>FORENSICS</span></h1>
          <p class="title-tagline">
            Analyze pulverized alien planet debris on dead stars. Match metal absorption lines, survive solar flares, and deduce what kind of world was shredded.
          </p>
          <div id="title-stats" class="title-stats"></div>
          <div class="title-actions">
            <button id="btn-start" class="btn-primary btn-start" type="button">
              START INVESTIGATION
            </button>
            <button id="btn-title-mute" class="btn-ghost" type="button" aria-label="Toggle Sound">
              SOUND: ON
            </button>
          </div>
          <div class="title-footnote">
            K–12 Astronomy Lab • Interactive Tutorial Included
          </div>
        </div>
      </section>

      <!-- Active Gameplay HUD Layer -->
      <div id="hud-layer" class="hud-layer hidden">
        <!-- Top Telemetry Bar -->
        <header class="top-hud">
          <div class="hud-group hud-case-group">
            <span id="hud-case-label" class="hud-case-label">CASE 1 / 6</span>
            <span class="hud-divider">•</span>
            <span class="hud-stat">SCORE <strong id="hud-score-val">0</strong></span>
            <span class="hud-stat hud-probes">PROBES <strong id="hud-lives-val">●●●</strong></span>
          </div>

          <div class="hud-wind-wrap" title="Stellar Wind Countdown">
            <div class="hud-wind-header">
              <span>STELLAR WIND</span>
              <strong id="hud-timer-text">120s</strong>
            </div>
            <div class="hud-wind-track">
              <div id="hud-timer-fill" class="hud-wind-fill"></div>
            </div>
          </div>

          <div class="hud-actions">
            <button id="btn-glossary" class="hud-icon-btn" type="button" title="Field Glossary">
              ? LAB GUIDE
            </button>
            <button id="btn-hud-mute" class="hud-icon-btn" type="button" title="Toggle Sound">
              SFX ON
            </button>
          </div>
        </header>

        <!-- Main Responsive Play Area -->
        <div class="play-grid">
          <!-- Left / Top Viewport Window over the Animated Star -->
          <div class="star-viewport-spacer">
            <div id="tutorial-banner" class="tutorial-banner hidden"></div>
            <div id="feedback-toast" class="feedback-toast hidden" role="status"></div>
            <div id="star-badge" class="star-badge"></div>
          </div>

          <!-- Right / Bottom Spectroscopy Lab Console -->
          <aside class="lab-console" aria-label="Spectroscopy Lab Console">
            <!-- 1. Live Spectroscopy Readout -->
            <section class="panel spectrum-panel">
              <div class="panel-header">
                <div class="panel-title">ABSORPTION SPECTRUM</div>
                <div id="match-badge" class="match-badge">MATCH 0%</div>
              </div>
              <div class="spectrum-canvas-wrap">
                <canvas id="spectrum-canvas" width="520" height="108"></canvas>
              </div>
              <div class="spectrum-legend">
                <span>TOP: Star’s Observed Lines</span>
                <span>BOTTOM: Your Lab Mix</span>
              </div>
            </section>

            <!-- 2. Elemental Sliders -->
            <section class="panel sliders-panel" id="sliders-panel">
              <div class="panel-header">
                <div class="panel-title">ELEMENTAL MIXER</div>
                <div class="panel-subtitle" id="tolerance-hint">Tolerance ±7%</div>
              </div>
              <div class="sliders-list" id="sliders-list"></div>
            </section>

            <!-- 3. Exoplanet Deduction Cards -->
            <section class="panel deduction-panel" id="deduction-section">
              <div class="panel-header">
                <div class="panel-title">EXOPLANET DEDUCTION</div>
                <div id="deduction-hint" class="panel-subtitle">Match spectrum to unlock</div>
              </div>
              <div class="planet-cards" id="planet-cards"></div>
            </section>
          </aside>
        </div>
      </div>

      <!-- Educational Concept / Glossary / Case Complete Modal -->
      <div id="modal-backdrop" class="modal-backdrop hidden" role="dialog" aria-modal="true">
        <div id="modal-content" class="modal-card"></div>
      </div>

      <!-- Victory / Game Over Overlay -->
      <div id="end-overlay" class="modal-backdrop hidden" role="dialog" aria-modal="true">
        <div id="end-content" class="modal-card end-card"></div>
      </div>
    `;

    // Cache references
    this.titleOverlay = this.root.querySelector('#title-overlay')!;
    this.hudLayer = this.root.querySelector('#hud-layer')!;
    this.starBadge = this.root.querySelector('#star-badge')!;
    this.tutorialBanner = this.root.querySelector('#tutorial-banner')!;
    this.spectrumCanvas = this.root.querySelector('#spectrum-canvas')!;
    this.staticCanvas = this.root.querySelector('#static-canvas')!;
    this.flarePulseEl = this.root.querySelector('#flare-pulse')!;
    this.flareAlertEl = this.root.querySelector('#flare-alert')!;
    this.modalBackdrop = this.root.querySelector('#modal-backdrop')!;
    this.modalContent = this.root.querySelector('#modal-content')!;
    this.endOverlay = this.root.querySelector('#end-overlay')!;
    this.endContent = this.root.querySelector('#end-content')!;

    this.hudCaseLabel = this.root.querySelector('#hud-case-label')!;
    this.hudScoreVal = this.root.querySelector('#hud-score-val')!;
    this.hudLivesVal = this.root.querySelector('#hud-lives-val')!;
    this.hudTimerText = this.root.querySelector('#hud-timer-text')!;
    this.hudTimerFill = this.root.querySelector('#hud-timer-fill')!;
    this.hudMuteBtn = this.root.querySelector('#btn-hud-mute')!;
    this.matchBadge = this.root.querySelector('#match-badge')!;
    this.deductionSection = this.root.querySelector('#deduction-section')!;
    this.deductionHint = this.root.querySelector('#deduction-hint')!;
    this.feedbackToast = this.root.querySelector('#feedback-toast')!;

    // Build elemental sliders
    const slidersList = this.root.querySelector('#sliders-list')!;
    for (const key of ELEMENT_ORDER) {
      const meta = ELEMENTS[key];
      const row = document.createElement('div');
      row.className = 'slider-row';
      row.innerHTML = `
        <div class="slider-meta">
          <span class="el-chip" style="border-color:${meta.color}; color:${meta.color}">${meta.key}</span>
          <div class="el-name-wrap">
            <span class="el-name">${meta.name}</span>
            <span class="el-wl">${meta.wavelengthNm} nm</span>
          </div>
          <span class="el-val" id="val-${key}">50%</span>
          <span class="el-lock-dot" id="dot-${key}" title="Target Match Status"></span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value="50"
          class="el-range"
          id="range-${key}"
          aria-label="${meta.name} (${meta.key}) abundance percentage"
          style="--el-color:${meta.color}"
        />
      `;
      slidersList.appendChild(row);

      const input = row.querySelector(`#range-${key}`) as HTMLInputElement;
      const valEl = row.querySelector(`#val-${key}`) as HTMLElement;
      const dotEl = row.querySelector(`#dot-${key}`) as HTMLElement;

      input.addEventListener('input', () => {
        if (this.screen !== 'playing' || this.isModalBlocking()) return;
        const val = Number(input.value);
        this.playerMix[key] = val;
        this.audio.playSfx('tick', {
          volume: 0.4,
          rate: 0.85 + (val / 100) * 0.45,
          minGapMs: 55
        });
        this.evaluateSpectrum();
        this.updateSlidersUi();
        this.drawSpectrum();
        this.emitState();
      });

      this.sliderInputs.set(key, input);
      this.sliderValues.set(key, valEl);
      this.sliderDots.set(key, dotEl);
    }

    // Build Exoplanet Deduction Cards
    const planetCardsWrap = this.root.querySelector('#planet-cards')!;
    for (const pt of PLANET_TYPES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'planet-card locked';
      btn.dataset.category = pt.id;
      btn.style.setProperty('--card-accent', pt.accentColor);
      btn.innerHTML = `
        <img class="planet-icon" src="${pt.iconPath}" alt="${pt.title}" />
        <div class="planet-card-body">
          <div class="planet-card-title">${pt.title}</div>
          <div class="planet-card-rule">${pt.shortRule}</div>
        </div>
      `;
      btn.addEventListener('click', () => this.handleDeductionClick(pt.id));
      planetCardsWrap.appendChild(btn);
      this.planetButtons.set(pt.id, btn);
    }

    // Wire Title & HUD buttons
    const btnStart = this.root.querySelector('#btn-start') as HTMLButtonElement;
    btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('click');
      this.startNewRun();
    });

    const btnTitleMute = this.root.querySelector('#btn-title-mute') as HTMLButtonElement;
    btnTitleMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.syncMuteLabels(muted);
    });

    this.hudMuteBtn.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.syncMuteLabels(muted);
    });

    const btnGlossary = this.root.querySelector('#btn-glossary') as HTMLButtonElement;
    btnGlossary.addEventListener('click', () => {
      this.audio.playSfx('popup');
      this.openGlossary();
    });

    this.syncMuteLabels(this.audio.isMuted());
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.glossaryOpen) {
        this.closeModal();
        return;
      }
      if (e.key === 'Enter' && this.screen === 'title') {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('click');
        this.startNewRun();
        return;
      }
      if (this.screen === 'playing' && !this.isModalBlocking()) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'd' || e.key === 'D') {
          this.nudgePrimarySlider(3);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'a' || e.key === 'A') {
          this.nudgePrimarySlider(-3);
        }
      }
    });
  }

  private nudgePrimarySlider(delta: number): void {
    const star = this.getCurrentCase();
    // Pick first unmatched element so keyboard players can smoothly calibrate
    const targetKey =
      ELEMENT_ORDER.find((k) => Math.abs(this.playerMix[k] - star.targetMix[k]) > star.tolerance) ??
      'Fe';
    const nextVal = Math.max(0, Math.min(100, Math.round(this.playerMix[targetKey] + delta)));
    if (nextVal !== this.playerMix[targetKey]) {
      this.playerMix[targetKey] = nextVal;
      this.audio.playSfx('tick', {
        volume: 0.35,
        rate: 0.85 + (nextVal / 100) * 0.45,
        minGapMs: 55
      });
      this.evaluateSpectrum();
      this.updateSlidersUi();
      this.drawSpectrum();
      this.emitState();
    }
  }

  private syncMuteLabels(muted: boolean): void {
    const titleBtn = this.root.querySelector('#btn-title-mute');
    if (titleBtn) titleBtn.textContent = muted ? 'SOUND: OFF' : 'SOUND: ON';
    this.hudMuteBtn.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  private renderTitleScreen(): void {
    this.screen = 'title';
    this.titleOverlay.classList.remove('hidden');
    this.hudLayer.classList.add('hidden');
    this.modalBackdrop.classList.add('hidden');
    this.endOverlay.classList.add('hidden');

    const statsEl = this.root.querySelector('#title-stats')!;
    if (this.progress.highScore > 0 || this.progress.casesCompleted > 0) {
      statsEl.innerHTML = `
        <span class="stat-pill">BEST SCORE: <strong>${this.progress.highScore}</strong></span>
        <span class="stat-pill">STARS SOLVED: <strong>${this.progress.casesCompleted} / ${STAR_CASES.length}</strong></span>
      `;
    } else {
      statsEl.innerHTML = `
        <span class="stat-pill">6 STAR SYSTEMS</span>
        <span class="stat-pill">4 SPECTRAL ELEMENTS</span>
        <span class="stat-pill">3 EXOPLANET CLASSES</span>
      `;
    }
  }

  public startNewRun(): void {
    this.score = 0;
    this.lives = 3;
    this.caseIndex = 0;
    this.seenConcepts.clear();
    this.titleOverlay.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
    this.loadCase(0);
  }

  private getCurrentCase(): StarCase {
    return STAR_CASES[Math.min(this.caseIndex, STAR_CASES.length - 1)];
  }

  private loadCase(index: number): void {
    this.caseIndex = index;
    const star = this.getCurrentCase();
    this.screen = 'playing';
    this.timeRemaining = star.timeLimitSec;
    this.playerMix = { ...star.initialMix };
    this.spectrumLocked = false;
    this.prevLocked = false;
    this.flareTimer = 0;
    this.flareIntensity = 0;
    this.flareBannerTimer = 0;
    this.flareCooldown = star.flareIntervalSec > 0 ? Math.max(8, star.flareIntervalSec * 0.65) : 0;
    this.tutorialStep = star.isTutorial ? 0 : -1;
    this.feedbackMsg = '';
    this.feedbackTimer = 0;

    // Update static case metadata in DOM
    this.hudCaseLabel.textContent = `CASE ${star.caseNumber} / ${STAR_CASES.length}`;
    const tolHint = this.root.querySelector('#tolerance-hint');
    if (tolHint) tolHint.textContent = `Tolerance ±${star.tolerance}%`;

    this.starBadge.innerHTML = `
      <div class="star-badge-top">
        <span class="star-cat">${star.catalogName}</span>
        <span class="star-dist">${star.distanceLy} ly</span>
      </div>
      <div class="star-nick">${star.nickname}</div>
      <div class="star-clue">${star.clueBrief}</div>
    `;

    this.evaluateSpectrum();
    this.updateSlidersUi();
    this.updateHudUi();
    this.updateTutorialUi();
    this.drawSpectrum();

    // Automatically open educational concept card on Cases 2+ when new hazards/concepts appear
    // (Case 1 launches straight into the interactive on-screen tutorial wizard)
    if (!star.isTutorial && star.introConceptId && !this.seenConcepts.has(star.introConceptId)) {
      const card = CONCEPT_CARDS[star.introConceptId];
      if (card) {
        this.seenConcepts.add(star.introConceptId);
        this.openConceptModal(card);
      }
    }

    this.emitState();
  }

  private isModalBlocking(): boolean {
    return Boolean(this.activeConcept || this.glossaryOpen || this.screen !== 'playing');
  }

  private openConceptModal(card: ConceptCard): void {
    this.activeConcept = card;
    this.glossaryOpen = false;
    this.audio.playSfx('popup');
    this.hudLayer.classList.add('hidden');
    this.modalBackdrop.classList.remove('hidden');
    this.modalContent.innerHTML = `
      <div class="modal-badge">${card.badge}</div>
      <h2 class="modal-title">${card.title}</h2>
      <p class="modal-summary">${card.summary}</p>
      <ul class="modal-bullets">
        ${card.bullets.map((b) => `<li>${b}</li>`).join('')}
      </ul>
      <div class="modal-realworld">
        <strong>Real-World Astronomy:</strong> ${card.realWorldNote}
      </div>
      <div class="modal-actions">
        <button id="btn-modal-ok" class="btn-primary" type="button">${card.ctaLabel}</button>
      </div>
    `;
    this.modalContent.querySelector('#btn-modal-ok')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
    this.emitState();
  }

  private openGlossary(): void {
    this.glossaryOpen = true;
    this.hudLayer.classList.add('hidden');
    this.modalBackdrop.classList.remove('hidden');
    this.modalContent.innerHTML = `
      <div class="modal-badge">K–12 FIELD GLOSSARY</div>
      <h2 class="modal-title">Exo-Geochemistry Quick Guide</h2>
      <div class="glossary-list">
        ${GLOSSARY_ENTRIES.map(
          (g) => `
          <div class="glossary-item">
            <div class="glossary-term">${g.term}</div>
            <div class="glossary-def">${g.definition}</div>
          </div>
        `
        ).join('')}
      </div>
      <div class="modal-actions">
        <button id="btn-modal-ok" class="btn-primary" type="button">Return to Lab</button>
      </div>
    `;
    this.modalContent.querySelector('#btn-modal-ok')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.closeModal();
    });
    this.emitState();
  }

  private closeModal(): void {
    this.activeConcept = null;
    this.glossaryOpen = false;
    this.modalBackdrop.classList.add('hidden');
    if (this.screen === 'playing') {
      this.hudLayer.classList.remove('hidden');
    }
    this.emitState();
  }

  private evaluateSpectrum(): void {
    const star = this.getCurrentCase();
    let allWithin = true;
    let totalDiff = 0;

    for (const key of ELEMENT_ORDER) {
      const diff = Math.abs(this.playerMix[key] - star.targetMix[key]);
      totalDiff += diff;
      if (diff > star.tolerance) {
        allWithin = false;
      }
    }

    this.spectrumLocked = allWithin;

    if (this.spectrumLocked && !this.prevLocked) {
      this.audio.playSfx('lock');
      if (star.isTutorial && this.tutorialStep === 0) {
        this.tutorialStep = 1;
        this.updateTutorialUi();
      }
      this.showFeedback('Spectrum Locked! Select the shredded exoplanet type.', 'good', 3.5);
    }
    this.prevLocked = this.spectrumLocked;

    const avgDiff = totalDiff / ELEMENT_ORDER.length;
    const matchPct = Math.max(0, Math.min(100, Math.round(100 - avgDiff * 1.45)));

    this.matchBadge.textContent = this.spectrumLocked ? 'LOCKED 100%' : `MATCH ${matchPct}%`;
    this.matchBadge.classList.toggle('locked', this.spectrumLocked);

    this.deductionSection.classList.toggle('unlocked', this.spectrumLocked);
    this.deductionHint.textContent = this.spectrumLocked
      ? 'Ready! Choose the planet class'
      : 'Match all 4 lines to unlock';

    for (const [, btn] of this.planetButtons) {
      btn.classList.toggle('locked', !this.spectrumLocked);
      btn.disabled = !this.spectrumLocked;
    }
  }

  private updateSlidersUi(): void {
    const star = this.getCurrentCase();
    for (const key of ELEMENT_ORDER) {
      const val = Math.round(this.playerMix[key]);
      const input = this.sliderInputs.get(key);
      const valEl = this.sliderValues.get(key);
      const dotEl = this.sliderDots.get(key);
      if (input) input.value = String(val);
      if (valEl) valEl.textContent = `${val}%`;
      if (dotEl) {
        const diff = Math.abs(val - star.targetMix[key]);
        const ok = diff <= star.tolerance;
        dotEl.classList.toggle('ok', ok);
        dotEl.classList.toggle('near', !ok && diff <= star.tolerance * 2.2);
      }
    }
  }

  private updateTutorialUi(): void {
    const star = this.getCurrentCase();
    const slidersPanel = this.root.querySelector('#sliders-panel');
    slidersPanel?.classList.remove('tutorial-highlight');
    this.deductionSection.classList.remove('tutorial-highlight');

    if (!star.isTutorial || this.tutorialStep < 0 || this.tutorialStep >= TUTORIAL_STEPS.length) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }

    const step = TUTORIAL_STEPS[this.tutorialStep];
    this.tutorialBanner.classList.remove('hidden');
    this.tutorialBanner.innerHTML = `
      <div class="tut-title">${step.title}</div>
      <div class="tut-text">${step.text}</div>
      ${
        this.tutorialStep === 0
          ? `<button id="btn-tut-briefing" class="hud-icon-btn" type="button" style="margin-top:7px;">WHAT IS A WHITE DWARF?</button>`
          : ''
      }
    `;
    this.tutorialBanner.querySelector('#btn-tut-briefing')?.addEventListener('click', () => {
      const card = CONCEPT_CARDS.white_dwarf_intro;
      if (card) this.openConceptModal(card);
    });

    if (step.highlightTarget === 'sliders') {
      slidersPanel?.classList.add('tutorial-highlight');
    } else if (step.highlightTarget === 'deduction') {
      this.deductionSection.classList.add('tutorial-highlight');
    }
  }

  private handleDeductionClick(category: PlanetCategory): void {
    if (this.screen !== 'playing' || !this.spectrumLocked || this.isModalBlocking()) return;
    const star = this.getCurrentCase();

    if (category === star.expectedCategory) {
      this.audio.playSfx('success');
      const timeBonus = Math.round(this.timeRemaining * 8);
      const casePoints = 500 + timeBonus;
      this.score += casePoints;

      const completedSet = new Set(this.progress.completedIds);
      completedSet.add(star.id);
      this.progress = {
        schemaVersion: 1,
        highScore: Math.max(this.progress.highScore, this.score),
        casesCompleted: Math.max(this.progress.casesCompleted, completedSet.size),
        completedIds: Array.from(completedSet)
      };
      this.callbacks.onSaveProgress(this.progress);

      this.openCaseCompleteModal(star, casePoints, timeBonus);
    } else {
      this.audio.playSfx('fail');
      this.lives = Math.max(0, this.lives - 1);
      this.updateHudUi();

      if (this.lives <= 0) {
        this.triggerGameOver('All 3 Forensic Probes lost due to misclassified planetary debris.');
      } else {
        const hint =
          star.expectedCategory === 'iron_core'
            ? 'Look closely: Iron (Fe) is the highest element!'
            : star.expectedCategory === 'icy_crust'
              ? 'Look closely: Oxygen (O) spikes far above the metals!'
              : 'Look closely: Magnesium (Mg) and Silicon (Si) dominate!';
        this.showFeedback(`Incorrect classification (-1 Probe). ${hint}`, 'bad', 4.2);
      }
      this.emitState();
    }
  }

  private openCaseCompleteModal(star: StarCase, casePoints: number, timeBonus: number): void {
    this.screen = 'case_complete';
    this.flareIntensity = 0;
    this.flareTimer = 0;
    this.updateFlareOverlay();
    this.hudLayer.classList.add('hidden');

    const matchedType = PLANET_TYPES.find((p) => p.id === star.expectedCategory)!;
    const isLast = this.caseIndex >= STAR_CASES.length - 1;

    this.modalBackdrop.classList.remove('hidden');
    this.modalContent.innerHTML = `
      <div class="modal-badge modal-badge-good">FORENSIC REPORT CONFIRMED</div>
      <div class="report-hero">
        <img src="${matchedType.iconPath}" alt="${matchedType.title}" class="report-icon" />
        <div>
          <h2 class="modal-title">${matchedType.title}</h2>
          <div class="report-star-line">${star.catalogName} • ${star.nickname}</div>
        </div>
      </div>
      <p class="modal-summary">${star.geochemistryReport}</p>
      <div class="modal-realworld">
        <strong>Real-World Science:</strong> ${star.realWorldConnection}
      </div>
      <div class="score-breakdown">
        <span>Base Analysis: <strong>+500</strong></span>
        <span>Stellar Wind Bonus: <strong>+${timeBonus}</strong></span>
        <span>Total Earned: <strong>+${casePoints}</strong></span>
      </div>
      <div class="modal-actions">
        <button id="btn-next-case" class="btn-primary" type="button">
          ${isLast ? 'VIEW FINAL SURVEY REPORT' : `NEXT STAR: ${STAR_CASES[this.caseIndex + 1].catalogName}`}
        </button>
      </div>
    `;

    this.modalContent.querySelector('#btn-next-case')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.modalBackdrop.classList.add('hidden');
      if (isLast) {
        this.triggerVictory();
      } else {
        this.hudLayer.classList.remove('hidden');
        this.loadCase(this.caseIndex + 1);
      }
    });

    this.emitState();
  }

  private triggerVictory(): void {
    this.screen = 'victory';
    this.hudLayer.classList.add('hidden');
    this.endOverlay.classList.remove('hidden');
    this.endContent.innerHTML = `
      <div class="modal-badge modal-badge-good">SURVEY COMPLETE</div>
      <h2 class="modal-title">Master Exo-Geochemist!</h2>
      <p class="modal-summary">
        You analyzed all ${STAR_CASES.length} polluted white dwarfs, reading shredded alien iron cores, vaporized icy crusts, and exotic silicate mantles across the galaxy!
      </p>
      <div class="score-breakdown">
        <span>Final Score: <strong>${this.score}</strong></span>
        <span>Best Score: <strong>${this.progress.highScore}</strong></span>
        <span>Probes Left: <strong>${this.lives} / 3</strong></span>
      </div>
      <div class="modal-actions">
        <button id="btn-replay" class="btn-primary" type="button">PLAY AGAIN</button>
        <button id="btn-to-title" class="btn-ghost" type="button">TITLE SCREEN</button>
      </div>
    `;
    this.bindEndButtons();
    this.emitState();
  }

  private triggerGameOver(reason: string): void {
    this.screen = 'gameover';
    this.flareIntensity = 0;
    this.flareTimer = 0;
    this.updateFlareOverlay();
    this.hudLayer.classList.add('hidden');
    this.modalBackdrop.classList.add('hidden');
    this.endOverlay.classList.remove('hidden');

    this.endContent.innerHTML = `
      <div class="modal-badge modal-badge-warn">MISSION INTERRUPTED</div>
      <h2 class="modal-title">Telemetry Lost</h2>
      <p class="modal-summary">${reason}</p>
      <div class="score-breakdown">
        <span>Score Reached: <strong>${this.score}</strong></span>
        <span>Best Score: <strong>${this.progress.highScore}</strong></span>
        <span>Case Reached: <strong>${this.caseIndex + 1} / ${STAR_CASES.length}</strong></span>
      </div>
      <div class="modal-actions">
        <button id="btn-replay" class="btn-primary" type="button">RETRY MISSION</button>
        <button id="btn-to-title" class="btn-ghost" type="button">TITLE SCREEN</button>
      </div>
    `;
    this.bindEndButtons();
    this.emitState();
  }

  private bindEndButtons(): void {
    this.endContent.querySelector('#btn-replay')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.startNewRun();
    });
    this.endContent.querySelector('#btn-to-title')?.addEventListener('click', () => {
      this.audio.playSfx('click');
      this.renderTitleScreen();
      this.emitState();
    });
  }

  public triggerSolarFlare(): void {
    if (this.screen !== 'playing') return;
    const star = this.getCurrentCase();
    const strength = Math.max(12, star.flareStrength || 15);

    this.flareTimer = 3.2;
    this.flareIntensity = 1.0;
    this.flareBannerTimer = 3.2;
    this.audio.playSfx('flare', { volume: 0.72 });

    // Drift 2 random elemental sliders slightly off their current values
    const keys = [...ELEMENT_ORDER];
    for (let i = 0; i < 2; i++) {
      const pickIdx = Math.floor(Math.random() * keys.length);
      const key = keys.splice(pickIdx, 1)[0];
      const dir = Math.random() < 0.5 ? -1 : 1;
      const delta = Math.round((0.55 + Math.random() * 0.45) * strength) * dir;
      this.playerMix[key] = Math.max(0, Math.min(100, Math.round(this.playerMix[key] + delta)));
    }

    this.evaluateSpectrum();
    this.updateSlidersUi();
    this.updateFlareOverlay();
    this.drawSpectrum();
    this.emitState();
  }

  public solveSpectrumForDebug(): void {
    if (this.screen !== 'playing') return;
    const star = this.getCurrentCase();
    this.playerMix = { ...star.targetMix };
    this.evaluateSpectrum();
    this.updateSlidersUi();
    this.drawSpectrum();
    this.emitState();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public step(dtSec: number): void {
    const dt = Math.min(Math.max(dtSec, 0), 0.1);

    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
      if (this.feedbackTimer === 0) {
        this.feedbackToast.classList.add('hidden');
      }
    }

    if (this.screen !== 'playing' || this.paused || this.isModalBlocking()) {
      return;
    }

    const star = this.getCurrentCase();

    // Countdown stellar wind timer
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.audio.playSfx('fail');
      this.triggerGameOver(
        `Stellar wind overwhelmed the spectrograph on ${star.catalogName} before your report was filed.`
      );
      return;
    }

    // Periodic solar flares
    if (star.flareIntervalSec > 0) {
      this.flareCooldown -= dt;
      if (this.flareCooldown <= 0) {
        this.flareCooldown = star.flareIntervalSec;
        this.triggerSolarFlare();
      }
    }

    // Decay flare pulse & static
    if (this.flareTimer > 0) {
      this.flareTimer = Math.max(0, this.flareTimer - dt);
      this.flareIntensity = Math.min(1, this.flareTimer / 2.2);
      this.flareBannerTimer = Math.max(0, this.flareBannerTimer - dt);
      this.updateFlareOverlay();
      this.drawSpectrum();
    } else if (this.flareIntensity > 0) {
      this.flareIntensity = 0;
      this.updateFlareOverlay();
      this.drawSpectrum();
    }

    this.updateHudUi();
    this.emitState();
  }

  private updateHudUi(): void {
    const star = this.getCurrentCase();
    this.hudScoreVal.textContent = String(this.score);
    this.hudLivesVal.textContent = '●'.repeat(this.lives) + '○'.repeat(Math.max(0, 3 - this.lives));
    this.hudTimerText.textContent = `${Math.ceil(this.timeRemaining)}s`;

    const pct = Math.max(0, Math.min(100, (this.timeRemaining / star.timeLimitSec) * 100));
    this.hudTimerFill.style.width = `${pct}%`;
    this.hudTimerFill.classList.toggle('warn', pct < 35 && pct >= 16);
    this.hudTimerFill.classList.toggle('danger', pct < 16);
  }

  private updateFlareOverlay(): void {
    const active = this.flareIntensity > 0.02;
    this.flarePulseEl.style.opacity = active ? String(0.25 + this.flareIntensity * 0.55) : '0';
    this.flareAlertEl.classList.toggle('hidden', !active);

    const ctx = this.staticCanvas.getContext('2d');
    if (!ctx) return;

    if (!active) {
      this.staticCanvas.style.opacity = '0';
      ctx.clearRect(0, 0, this.staticCanvas.width, this.staticCanvas.height);
      return;
    }

    // Lightweight retro-sci-fi amber static scanlines
    const w = 240;
    const h = 135;
    if (this.staticCanvas.width !== w || this.staticCanvas.height !== h) {
      this.staticCanvas.width = w;
      this.staticCanvas.height = h;
    }
    this.staticCanvas.style.opacity = String(0.14 + this.flareIntensity * 0.24);
    ctx.clearRect(0, 0, w, h);

    this.noiseSeed = (this.noiseSeed * 1664525 + 1013904223) >>> 0;
    let s = this.noiseSeed;
    for (let i = 0; i < 160; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const x = s % w;
      s = (s * 1664525 + 1013904223) >>> 0;
      const y = s % h;
      const len = 4 + (s % 28);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 190, 80, 0.7)' : 'rgba(255, 240, 210, 0.45)';
      ctx.fillRect(x, y, len, 1.5);
    }
  }

  private drawSpectrum(): void {
    const canvas = this.spectrumCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const star = this.getCurrentCase();

    ctx.clearRect(0, 0, w, h);

    // Deep obsidian instrument plate
    ctx.fillStyle = '#070b16';
    ctx.fillRect(0, 0, w, h);

    // Two horizontal spectrum bands:
    // Top band (y: 16..58) = Star's Observed Absorption Spectrum
    // Bottom band (y: 66..108) = Player's Lab Model Spectrum
    const topY = 10;
    const botY = 52;
    const bandH = 34;

    const drawRainbowBand = (y: number) => {
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0.0, '#1e2b6b');
      grad.addColorStop(0.2, '#2d72b8');
      grad.addColorStop(0.42, '#2ea888');
      grad.addColorStop(0.66, '#b8a038');
      grad.addColorStop(0.86, '#b84f3c');
      grad.addColorStop(1.0, '#591b2e');
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.34;
      ctx.fillRect(10, y, w - 20, bandH);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = 'rgba(165, 220, 255, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(10, y, w - 20, bandH);
    };

    drawRainbowBand(topY);
    drawRainbowBand(botY);

    // Band labels on left edge
    ctx.font = 'bold 10px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(198, 228, 255, 0.72)';
    ctx.fillText('STAR', 14, topY + 12);
    ctx.fillText('LAB', 14, botY + 12);

    // Draw each element's absorption line & intensity bar
    for (const key of ELEMENT_ORDER) {
      const meta = ELEMENTS[key];
      const cx = 10 + ((w - 20) * meta.bandPositionPct) / 100;
      const jitter =
        this.flareIntensity > 0.05
          ? Math.sin(this.noiseSeed * 0.01 + meta.wavelengthNm) * this.flareIntensity * 7
          : 0;

      const targetVal = star.targetMix[key];
      const playerVal = this.playerMix[key];
      const matched = Math.abs(playerVal - targetVal) <= star.tolerance;

      // Top: Star Target absorption dip (dark core + bright colored intensity bar)
      const tWidth = 4 + (targetVal / 100) * 18;
      const tBarH = Math.max(4, (targetVal / 100) * (bandH - 6));

      ctx.fillStyle = 'rgba(4, 7, 16, 0.85)';
      ctx.fillRect(cx - tWidth / 2 + jitter, topY + 1, tWidth, bandH - 2);
      ctx.fillStyle = meta.color;
      ctx.fillRect(cx - 2.5 + jitter, topY + bandH - tBarH - 2, 5, tBarH);

      // Bottom: Player Lab Model absorption dip
      const pWidth = 4 + (playerVal / 100) * 18;
      const pBarH = Math.max(4, (playerVal / 100) * (bandH - 6));

      ctx.fillStyle = 'rgba(4, 7, 16, 0.85)';
      ctx.fillRect(cx - pWidth / 2, botY + 1, pWidth, bandH - 2);
      ctx.fillStyle = matched ? '#66ffb2' : meta.color;
      ctx.fillRect(cx - 2.5, botY + bandH - pBarH - 2, 5, pBarH);

      // Vertical alignment guide between top & bottom
      ctx.strokeStyle = matched ? 'rgba(102, 255, 178, 0.65)' : 'rgba(255, 255, 255, 0.16)';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(cx, topY + bandH);
      ctx.lineTo(cx, botY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Element symbol & wavelength caption at bottom
      ctx.font = 'bold 11px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = matched ? '#66ffb2' : meta.color;
      ctx.fillText(`${meta.key} ${meta.wavelengthNm}nm`, cx, h - 5);
      ctx.textAlign = 'left';
    }

    // Amber static bars inside spectrum during flare
    if (this.flareIntensity > 0.05) {
      ctx.fillStyle = `rgba(255, 174, 48, ${this.flareIntensity * 0.28})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  private showFeedback(msg: string, kind: 'info' | 'good' | 'warn' | 'bad', durationSec: number): void {
    this.feedbackMsg = msg;
    this.feedbackKind = kind;
    this.feedbackTimer = durationSec;
    this.feedbackToast.textContent = msg;
    this.feedbackToast.className = `feedback-toast toast-${kind}`;
  }

  public getSnapshot(): GameStateSnapshot {
    const star = this.getCurrentCase();
    let totalDiff = 0;
    for (const key of ELEMENT_ORDER) {
      totalDiff += Math.abs(this.playerMix[key] - star.targetMix[key]);
    }
    const matchScorePct = Math.max(
      0,
      Math.min(100, Math.round(100 - (totalDiff / ELEMENT_ORDER.length) * 1.45))
    );

    return {
      screen: this.screen,
      score: this.score,
      highScore: this.progress.highScore,
      lives: this.lives,
      caseIndex: this.caseIndex,
      totalCases: STAR_CASES.length,
      caseId: star.id,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      timeLimit: star.timeLimitSec,
      playerMix: { ...this.playerMix },
      targetMix: { ...star.targetMix },
      tolerance: star.tolerance,
      matchScorePct,
      spectrumLocked: this.spectrumLocked,
      flareActive: this.flareIntensity > 0.05,
      flareIntensity: Math.round(this.flareIntensity * 100) / 100,
      modalOpen: this.isModalBlocking(),
      tutorialStep: this.tutorialStep,
      player: this.callbacks.getStarPosition()
    };
  }

  private emitState(): void {
    this.callbacks.onStateChange(this.getSnapshot());
  }
}
