import { BADGES, BADGE_MAP, CONCEPTS, TUTORIAL_STEPS, drawTutorialDiagram } from './education';
import { BadgeId, ConceptId, ScreenState, SimParams, SimSnapshot } from './types';

export interface UICallbacks {
  onStartLab: () => void;
  onFinishTutorial: () => void;
  onParamChange: (partial: Partial<SimParams>, triggerConcept?: ConceptId) => void;
  onReset: () => void;
  onToggleMute: () => void;
  onDismissConcept: () => void;
  onOpenTutorial: () => void;
  onClickSfx: () => void;
  onTickSfx: () => void;
}

export class LabUI {
  private root: HTMLElement;
  private cb: UICallbacks;

  // Cached DOM references
  private titleOverlay!: HTMLElement;
  private hudLayer!: HTMLElement;
  private tutorialModal!: HTMLElement;
  private tutorialCanvas!: HTMLCanvasElement;
  private tutorialCtx!: CanvasRenderingContext2D;
  private tutorialTitle!: HTMLElement;
  private tutorialSubtitle!: HTMLElement;
  private tutorialBody!: HTMLElement;
  private tutorialTip!: HTMLElement;
  private tutorialDots!: HTMLElement;
  private tutorialPrevBtn!: HTMLButtonElement;
  private tutorialNextBtn!: HTMLButtonElement;

  private conceptModal!: HTMLElement;
  private conceptContent!: HTMLElement;
  private badgesModal!: HTMLElement;
  private badgesGrid!: HTMLElement;
  private toastEl!: HTMLElement;

  // Telemetry refs
  private seasonText!: HTMLElement;
  private eventPill!: HTMLElement;
  private badgeCountEl!: HTMLElement;
  private muteBtn!: HTMLButtonElement;

  private northVal!: HTMLElement;
  private northBar!: HTMLElement;
  private eqVal!: HTMLElement;
  private eqBar!: HTMLElement;
  private southVal!: HTMLElement;
  private southBar!: HTMLElement;
  private habVal!: HTMLElement;
  private habBar!: HTMLElement;
  private stabVal!: HTMLElement;

  // Control refs
  private tiltSlider!: HTMLInputElement;
  private tiltReadout!: HTMLElement;
  private eccSlider!: HTMLInputElement;
  private eccReadout!: HTMLElement;
  private oceanSlider!: HTMLInputElement;
  private oceanReadout!: HTMLElement;
  private ringSlider!: HTMLInputElement;
  private ringReadout!: HTMLElement;
  private moonBtn!: HTMLButtonElement;
  private pauseBtn!: HTMLButtonElement;
  private presetBtns: HTMLButtonElement[] = [];
  private speedBtns: HTMLButtonElement[] = [];

  private mobileTab: 'climate' | 'defenses' = 'climate';
  private toastTimeout: number | null = null;
  public tutorialStep = 0;

  constructor(root: HTMLElement, cb: UICallbacks) {
    this.root = root;
    this.cb = cb;
    this.buildDOM();
    this.bindEvents();
  }

  private buildDOM(): void {
    this.root.innerHTML = `
      <!-- TITLE OVERLAY -->
      <div id="title-overlay" class="overlay title-overlay">
        <div class="title-card">
          <div class="title-eyebrow">K–12 PLANETARY CLIMATE SANDBOX</div>
          <h1 class="title-heading">EXOPLANET TILT LAB</h1>
          <p class="title-tagline">
            Tilt an ocean world from 0° to 90°, stretch its orbit, and discover how axial tilt,
            oceans, rings, and giant moons sculpt wild alien seasons.
          </p>
          <div class="title-legend">
            <span>❄️ Icy Belts</span>
            <span>🌍 Habitable Zones</span>
            <span>☀️ Baking Poles</span>
          </div>
          <button id="btn-launch" class="btn-primary btn-launch" type="button">
            Launch Lab
          </button>
        </div>
      </div>

      <!-- IN-GAME HUD -->
      <div id="hud-layer" class="hud-layer hidden">
        <!-- Top-Left Status & Actions -->
        <div class="top-bar">
          <div class="status-pill">
            <span class="status-dot"></span>
            <span id="season-text">Year 1 • Day 1 • N. Spring</span>
          </div>
          <div id="event-pill" class="event-pill hidden"></div>
          <div class="top-actions">
            <button id="btn-badges" class="btn-chip" type="button" title="Habitability Badges & Summary Cards">
              🏆 <span id="badge-count">0/6</span>
            </button>
            <button id="btn-guide" class="btn-chip" type="button" title="Interactive Tutorial">
              ? Guide
            </button>
            <button id="btn-mute" class="btn-chip btn-icon" type="button" title="Toggle Audio">
              🔊
            </button>
          </div>
        </div>

        <!-- Bottom-Left Temperature & Habitability Gauges -->
        <div class="gauges-panel">
          <div class="gauge-row">
            <span class="gauge-label">N. Pole</span>
            <div class="gauge-track"><div id="bar-north" class="gauge-fill"></div></div>
            <span id="val-north" class="gauge-val">-10°C</span>
          </div>
          <div class="gauge-row">
            <span class="gauge-label">Equator</span>
            <div class="gauge-track"><div id="bar-eq" class="gauge-fill"></div></div>
            <span id="val-eq" class="gauge-val">25°C</span>
          </div>
          <div class="gauge-row">
            <span class="gauge-label">S. Pole</span>
            <div class="gauge-track"><div id="bar-south" class="gauge-fill"></div></div>
            <span id="val-south" class="gauge-val">-12°C</span>
          </div>
          <div class="gauge-divider"></div>
          <div class="gauge-row hab-row">
            <span class="gauge-label">Habitable</span>
            <div class="gauge-track hab-track"><div id="bar-hab" class="gauge-fill hab-fill"></div></div>
            <span id="val-hab" class="gauge-val hab-val">68%</span>
          </div>
          <div class="stability-line">
            <span>Climate Stability</span>
            <strong id="val-stab">76%</strong>
          </div>
        </div>

        <!-- Right-Side / Bottom Control Dock -->
        <aside class="control-dock">
          <div class="mobile-tabs">
            <button class="tab-btn active" data-tab="climate" type="button">Orbit & Tilt</button>
            <button class="tab-btn" data-tab="defenses" type="button">Oceans & Shields</button>
          </div>

          <div class="dock-section" data-section="climate">
            <div class="control-group">
              <div class="control-header">
                <label for="slider-tilt">Axial Tilt (Obliquity)</label>
                <span id="readout-tilt" class="control-val">23.5°</span>
              </div>
              <input id="slider-tilt" type="range" min="0" max="90" step="0.5" value="23.5" />
              <div class="preset-row">
                <button class="preset-btn" data-tilt="0" type="button">0° Spring</button>
                <button class="preset-btn active" data-tilt="23.5" type="button">23.5° Earth</button>
                <button class="preset-btn" data-tilt="60" type="button">60° Wild</button>
                <button class="preset-btn" data-tilt="85" type="button">85° Uranus</button>
              </div>
            </div>

            <div class="control-group">
              <div class="control-header">
                <label for="slider-ecc">Orbital Eccentricity</label>
                <span id="readout-ecc" class="control-val">0.05</span>
              </div>
              <input id="slider-ecc" type="range" min="0" max="0.6" step="0.01" value="0.05" />
            </div>
          </div>

          <div class="dock-section" data-section="defenses">
            <div class="control-group">
              <div class="control-header">
                <label for="slider-ocean">Ocean Heat Capacity</label>
                <span id="readout-ocean" class="control-val">65%</span>
              </div>
              <input id="slider-ocean" type="range" min="0.1" max="1" step="0.05" value="0.65" />
            </div>

            <div class="control-group">
              <div class="control-header">
                <label for="slider-ring">Planetary Ring Shade</label>
                <span id="readout-ring" class="control-val">0%</span>
              </div>
              <input id="slider-ring" type="range" min="0" max="1" step="0.05" value="0" />
            </div>

            <div class="control-group moon-group">
              <button id="btn-moon" class="moon-toggle active" type="button">
                <span class="moon-icon">🌙</span>
                <span class="moon-text">
                  <strong>Giant Moon Stabilizer</strong>
                  <small id="moon-sub">ON — Axis Locked Steady</small>
                </span>
              </button>
            </div>
          </div>

          <div class="sim-controls">
            <button id="btn-pause" class="sim-btn" type="button">⏸ Pause</button>
            <div class="speed-group">
              <button class="speed-btn active" data-speed="1" type="button">1×</button>
              <button class="speed-btn" data-speed="2" type="button">2×</button>
              <button class="speed-btn" data-speed="4" type="button">4×</button>
            </div>
            <button id="btn-reset" class="sim-btn sim-reset" type="button">↺ Reset</button>
          </div>
        </aside>
      </div>

      <!-- BADGE UNLOCK TOAST -->
      <div id="badge-toast" class="badge-toast hidden" role="status"></div>

      <!-- ANIMATED SIDE-BY-SIDE ONBOARDING TUTORIAL MODAL -->
      <div id="tutorial-modal" class="overlay modal-backdrop hidden">
        <div class="modal-card tutorial-card">
          <div class="modal-top">
            <div>
              <div class="modal-eyebrow">INTERACTIVE LAB BRIEFING</div>
              <h2 id="tut-title" class="modal-title"></h2>
              <div id="tut-subtitle" class="modal-subtitle"></div>
            </div>
            <button id="btn-tut-skip" class="btn-ghost" type="button">Skip</button>
          </div>
          <canvas id="tut-canvas" class="tut-canvas" width="520" height="190"></canvas>
          <p id="tut-body" class="modal-body"></p>
          <div id="tut-tip" class="tut-tip"></div>
          <div class="modal-footer">
            <div id="tut-dots" class="tut-dots"></div>
            <div class="modal-nav">
              <button id="btn-tut-prev" class="btn-secondary" type="button">Back</button>
              <button id="btn-tut-next" class="btn-primary" type="button">Next</button>
            </div>
          </div>
        </div>
      </div>

      <!-- IN-GAME EDUCATIONAL CONCEPT POP-UP -->
      <div id="concept-modal" class="overlay modal-backdrop hidden">
        <div class="modal-card concept-card">
          <div id="concept-content"></div>
          <div class="concept-footer">
            <button id="btn-concept-ok" class="btn-primary" type="button">Got It!</button>
          </div>
        </div>
      </div>

      <!-- HABITABILITY BADGES & SUMMARY CARDS MODAL -->
      <div id="badges-modal" class="overlay modal-backdrop hidden">
        <div class="modal-card badges-card">
          <div class="modal-top">
            <div>
              <div class="modal-eyebrow">CLIMATE DISCOVERY LOG</div>
              <h2 class="modal-title">Habitability Badges & Summary Cards</h2>
            </div>
            <button id="btn-badges-close" class="btn-secondary" type="button">Close</button>
          </div>
          <div id="badges-grid" class="badges-grid"></div>
        </div>
      </div>
    `;

    this.titleOverlay = this.q('#title-overlay');
    this.hudLayer = this.q('#hud-layer');
    this.tutorialModal = this.q('#tutorial-modal');
    this.tutorialCanvas = this.q('#tut-canvas') as HTMLCanvasElement;
    this.tutorialCtx = this.tutorialCanvas.getContext('2d')!;
    this.tutorialTitle = this.q('#tut-title');
    this.tutorialSubtitle = this.q('#tut-subtitle');
    this.tutorialBody = this.q('#tut-body');
    this.tutorialTip = this.q('#tut-tip');
    this.tutorialDots = this.q('#tut-dots');
    this.tutorialPrevBtn = this.q('#btn-tut-prev') as HTMLButtonElement;
    this.tutorialNextBtn = this.q('#btn-tut-next') as HTMLButtonElement;

    this.conceptModal = this.q('#concept-modal');
    this.conceptContent = this.q('#concept-content');
    this.badgesModal = this.q('#badges-modal');
    this.badgesGrid = this.q('#badges-grid');
    this.toastEl = this.q('#badge-toast');

    this.seasonText = this.q('#season-text');
    this.eventPill = this.q('#event-pill');
    this.badgeCountEl = this.q('#badge-count');
    this.muteBtn = this.q('#btn-mute') as HTMLButtonElement;

    this.northVal = this.q('#val-north');
    this.northBar = this.q('#bar-north');
    this.eqVal = this.q('#val-eq');
    this.eqBar = this.q('#bar-eq');
    this.southVal = this.q('#val-south');
    this.southBar = this.q('#bar-south');
    this.habVal = this.q('#val-hab');
    this.habBar = this.q('#bar-hab');
    this.stabVal = this.q('#val-stab');

    this.tiltSlider = this.q('#slider-tilt') as HTMLInputElement;
    this.tiltReadout = this.q('#readout-tilt');
    this.eccSlider = this.q('#slider-ecc') as HTMLInputElement;
    this.eccReadout = this.q('#readout-ecc');
    this.oceanSlider = this.q('#slider-ocean') as HTMLInputElement;
    this.oceanReadout = this.q('#readout-ocean');
    this.ringSlider = this.q('#slider-ring') as HTMLInputElement;
    this.ringReadout = this.q('#readout-ring');
    this.moonBtn = this.q('#btn-moon') as HTMLButtonElement;
    this.pauseBtn = this.q('#btn-pause') as HTMLButtonElement;
    this.presetBtns = Array.from(this.root.querySelectorAll('.preset-btn'));
    this.speedBtns = Array.from(this.root.querySelectorAll('.speed-btn'));
  }

  private q(sel: string): HTMLElement {
    const el = this.root.querySelector<HTMLElement>(sel);
    if (!el) throw new Error(`Missing UI element: ${sel}`);
    return el;
  }

  private bindEvents(): void {
    this.q('#btn-launch').addEventListener('click', () => {
      this.cb.onClickSfx();
      this.cb.onStartLab();
    });

    this.q('#btn-tut-skip').addEventListener('click', () => {
      this.cb.onClickSfx();
      this.cb.onFinishTutorial();
    });

    this.tutorialPrevBtn.addEventListener('click', () => {
      this.cb.onClickSfx();
      if (this.tutorialStep > 0) {
        this.tutorialStep -= 1;
        this.renderTutorialStep();
      }
    });

    this.tutorialNextBtn.addEventListener('click', () => {
      this.cb.onClickSfx();
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep += 1;
        this.renderTutorialStep();
      } else {
        this.cb.onFinishTutorial();
      }
    });

    this.q('#btn-concept-ok').addEventListener('click', () => {
      this.cb.onClickSfx();
      this.cb.onDismissConcept();
    });

    this.q('#btn-badges').addEventListener('click', () => {
      this.cb.onClickSfx();
      this.badgesModal.classList.remove('hidden');
    });

    this.q('#btn-badges-close').addEventListener('click', () => {
      this.cb.onClickSfx();
      this.badgesModal.classList.add('hidden');
    });

    this.toastEl.addEventListener('click', () => {
      this.cb.onClickSfx();
      this.badgesModal.classList.remove('hidden');
    });

    this.q('#btn-guide').addEventListener('click', () => {
      this.cb.onClickSfx();
      this.tutorialStep = 0;
      this.renderTutorialStep();
      this.cb.onOpenTutorial();
    });

    this.muteBtn.addEventListener('click', () => {
      this.cb.onToggleMute();
    });

    // Sliders
    this.tiltSlider.addEventListener('input', () => {
      const val = parseFloat(this.tiltSlider.value);
      this.cb.onTickSfx();
      this.cb.onParamChange({ axialTilt: val }, 'obliquity');
    });

    this.presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseFloat(btn.dataset.tilt || '23.5');
        this.cb.onClickSfx();
        this.cb.onParamChange({ axialTilt: val }, 'obliquity');
      });
    });

    this.eccSlider.addEventListener('input', () => {
      const val = parseFloat(this.eccSlider.value);
      this.cb.onTickSfx();
      this.cb.onParamChange({ eccentricity: val }, val >= 0.18 ? 'eccentricity' : undefined);
    });

    this.oceanSlider.addEventListener('input', () => {
      const val = parseFloat(this.oceanSlider.value);
      this.cb.onTickSfx();
      this.cb.onParamChange({ oceanCapacity: val }, 'ocean_buffer');
    });

    this.ringSlider.addEventListener('input', () => {
      const val = parseFloat(this.ringSlider.value);
      this.cb.onTickSfx();
      this.cb.onParamChange({ ringDensity: val }, val >= 0.2 ? 'ring_shadow' : undefined);
    });

    this.moonBtn.addEventListener('click', () => {
      this.cb.onClickSfx();
      const next = !this.moonBtn.classList.contains('active');
      this.cb.onParamChange({ hasMoon: next });
    });

    this.pauseBtn.addEventListener('click', () => {
      this.cb.onClickSfx();
      const currentlyPaused = this.pauseBtn.dataset.paused === 'true';
      this.cb.onParamChange({ paused: !currentlyPaused });
    });

    this.speedBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onClickSfx();
        const spd = parseInt(btn.dataset.speed || '1', 10) as 1 | 2 | 4;
        this.cb.onParamChange({ speed: spd });
      });
    });

    this.q('#btn-reset').addEventListener('click', () => {
      this.cb.onClickSfx();
      this.cb.onReset();
    });

    // Mobile portrait tabs
    const tabBtns = Array.from(this.root.querySelectorAll<HTMLButtonElement>('.tab-btn'));
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onClickSfx();
        this.mobileTab = (btn.dataset.tab as 'climate' | 'defenses') || 'climate';
        tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
        this.applyMobileTabs();
      });
    });
    this.applyMobileTabs();
  }

  private applyMobileTabs(): void {
    const sections = Array.from(this.root.querySelectorAll<HTMLElement>('.dock-section'));
    sections.forEach((sec) => {
      sec.classList.toggle('mobile-active', sec.dataset.section === this.mobileTab);
    });
  }

  public setScreen(screen: ScreenState): void {
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.hudLayer.classList.toggle('hidden', screen !== 'playing');
    this.tutorialModal.classList.toggle('hidden', screen !== 'tutorial');
    if (screen === 'tutorial') {
      this.renderTutorialStep();
    }
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialStep];
    this.tutorialTitle.textContent = step.title;
    this.tutorialSubtitle.textContent = step.subtitle;
    this.tutorialBody.textContent = step.body;
    this.tutorialTip.textContent = `Lab Tip: ${step.tip}`;
    this.tutorialPrevBtn.disabled = this.tutorialStep === 0;
    this.tutorialNextBtn.textContent =
      this.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Exploring' : 'Next';

    this.tutorialDots.innerHTML = TUTORIAL_STEPS.map(
      (_, idx) => `<span class="tut-dot ${idx === this.tutorialStep ? 'active' : ''}"></span>`,
    ).join('');
  }

  public renderTutorialAnimation(timeSec: number): void {
    if (this.tutorialModal.classList.contains('hidden')) return;
    const step = TUTORIAL_STEPS[this.tutorialStep];
    drawTutorialDiagram(
      this.tutorialCtx,
      this.tutorialCanvas.width,
      this.tutorialCanvas.height,
      step.mode,
      timeSec,
    );
  }

  public showConcept(id: ConceptId | null): void {
    if (!id) {
      this.conceptModal.classList.add('hidden');
      return;
    }
    const c = CONCEPTS[id];
    this.conceptContent.innerHTML = `
      <div class="concept-header">
        <span class="concept-icon" style="border-color:${c.accent}">${c.icon}</span>
        <div>
          <div class="concept-term" style="color:${c.accent}">${c.term}</div>
          <h3 class="concept-title">${c.title}</h3>
        </div>
      </div>
      <div class="concept-block">
        <strong>What it means:</strong>
        <p>${c.plainDefinition}</p>
      </div>
      <div class="concept-block">
        <strong>In Your Lab:</strong>
        <p>${c.inGameEffect}</p>
      </div>
      <div class="concept-block real-world">
        <strong>Real-World Space Link:</strong>
        <p>${c.realWorldLink}</p>
      </div>
    `;
    this.conceptModal.classList.remove('hidden');
  }

  public syncControls(params: SimParams): void {
    this.tiltSlider.value = String(params.axialTilt);
    this.tiltReadout.textContent = `${params.axialTilt.toFixed(1)}°`;

    this.presetBtns.forEach((btn) => {
      const target = parseFloat(btn.dataset.tilt || '-1');
      btn.classList.toggle('active', Math.abs(target - params.axialTilt) < 0.6);
    });

    this.eccSlider.value = String(params.eccentricity);
    this.eccReadout.textContent = params.eccentricity.toFixed(2);

    this.oceanSlider.value = String(params.oceanCapacity);
    this.oceanReadout.textContent = `${Math.round(params.oceanCapacity * 100)}%`;

    this.ringSlider.value = String(params.ringDensity);
    this.ringReadout.textContent = `${Math.round(params.ringDensity * 100)}%`;

    this.moonBtn.classList.toggle('active', params.hasMoon);
    const moonSub = this.q('#moon-sub');
    moonSub.textContent = params.hasMoon ? 'ON — Axis Locked Steady' : 'OFF — Chaotic Wobble Risk!';

    this.pauseBtn.dataset.paused = String(params.paused);
    this.pauseBtn.textContent = params.paused ? '▶ Play' : '⏸ Pause';

    this.speedBtns.forEach((btn) => {
      btn.classList.toggle('active', parseInt(btn.dataset.speed || '1', 10) === params.speed);
    });
  }

  public syncTelemetry(snap: SimSnapshot): void {
    this.seasonText.textContent = `Yr ${snap.orbitalYear} • Day ${snap.dayOfYear} • ${snap.seasonLabel}`;

    // Active Event Alert Pill
    if (snap.flarePhase === 'active') {
      this.eventPill.textContent = '⚡ Stellar Flare Active!';
      this.eventPill.className = 'event-pill event-flare';
    } else if (snap.flarePhase === 'warning') {
      this.eventPill.textContent = '⚠️ Stellar Flare Incoming...';
      this.eventPill.className = 'event-pill event-warn';
    } else if (snap.wobbleActive) {
      this.eventPill.textContent = '🌀 Chaotic Tilt Wobble!';
      this.eventPill.className = 'event-pill event-wobble';
    } else if (snap.stormIntensity > 0.35) {
      this.eventPill.textContent = '🌪️ Super-Storms Active';
      this.eventPill.className = 'event-pill event-storm';
    } else {
      this.eventPill.className = 'event-pill hidden';
    }

    this.updateTempGauge(this.northVal, this.northBar, snap.northPoleTemp);
    this.updateTempGauge(this.eqVal, this.eqBar, snap.equatorTemp);
    this.updateTempGauge(this.southVal, this.southBar, snap.southPoleTemp);

    const hab = Math.round(snap.habitablePercent);
    this.habVal.textContent = `${hab}%`;
    this.habBar.style.width = `${hab}%`;
    this.habBar.style.background =
      hab >= 60 ? '#34d399' : hab >= 35 ? '#fbbf24' : '#f87171';

    this.stabVal.textContent = `${Math.round(snap.stabilityScore)}%`;
  }

  private updateTempGauge(valEl: HTMLElement, barEl: HTMLElement, tempC: number): void {
    const rounded = Math.round(tempC);
    valEl.textContent = `${rounded > 0 ? '+' : ''}${rounded}°C`;
    const pct = Math.max(4, Math.min(100, ((tempC + 55) / 130) * 100));
    barEl.style.width = `${pct}%`;

    let col = '#34d399';
    if (tempC < -5) col = '#7dd3fc';
    else if (tempC < 5) col = '#38bdf8';
    else if (tempC <= 32) col = '#34d399';
    else if (tempC <= 46) col = '#fbbf24';
    else col = '#f87171';
    barEl.style.background = col;
  }

  public syncBadges(unlocked: Set<BadgeId>): void {
    this.badgeCountEl.textContent = `${unlocked.size}/${BADGES.length}`;
    this.badgesGrid.innerHTML = BADGES.map((b) => {
      const isUnlocked = unlocked.has(b.id);
      return `
        <div class="badge-card ${isUnlocked ? 'unlocked' : 'locked'}" style="--accent:${b.accent}">
          <div class="badge-head">
            <span class="badge-icon">${b.icon}</span>
            <div>
              <div class="badge-title">${b.title}</div>
              <div class="badge-sub">${isUnlocked ? b.subtitle : 'Locked Milestone'}</div>
            </div>
            <span class="badge-status">${isUnlocked ? 'UNLOCKED' : 'LOCKED'}</span>
          </div>
          ${
            isUnlocked
              ? `<p class="badge-summary">${b.summary}</p>
                 <div class="badge-fact"><strong>Science Fact:</strong> ${b.scienceFact}</div>`
              : `<p class="badge-hint"><strong>Goal:</strong> ${b.goalHint}</p>`
          }
        </div>
      `;
    }).join('');
  }

  public showBadgeToast(id: BadgeId): void {
    const b = BADGE_MAP[id];
    this.toastEl.innerHTML = `
      <span class="toast-icon">${b.icon}</span>
      <div>
        <div class="toast-eyebrow">HABITABILITY BADGE UNLOCKED!</div>
        <div class="toast-title">${b.title} — ${b.subtitle}</div>
      </div>
    `;
    this.toastEl.style.borderColor = b.accent;
    this.toastEl.classList.remove('hidden');

    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
      this.toastTimeout = null;
    }, 4400);
  }

  public setMuted(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
  }
}
