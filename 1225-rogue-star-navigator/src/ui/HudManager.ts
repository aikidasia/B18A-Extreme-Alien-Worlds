import { EDUCATIONAL_CONCEPTS, TUTORIAL_STEPS, UPGRADE_CONFIGS } from '../data/education';
import { MAX_EPOCH_MYR, MIN_EPOCH_MYR, formatAU, formatEpoch } from '../data/stars';
import type { GameController } from '../game/GameController';
import type { GameSnapshot, UpgradeId } from '../types';

export class HudManager {
  private readonly controller: GameController;
  private readonly root: HTMLElement;
  private readonly isCoarsePointer: boolean;

  private titleOverlay!: HTMLElement;
  private startBtn!: HTMLButtonElement;
  private hudLayer!: HTMLElement;
  private endOverlay!: HTMLElement;

  // Top bar elements
  private epochValueEl!: HTMLElement;
  private stabilityBarEl!: HTMLElement;
  private stabilityValEl!: HTMLElement;
  private energyBarEl!: HTMLElement;
  private energyValEl!: HTMLElement;
  private rpValEl!: HTMLElement;
  private progressValEl!: HTMLElement;
  private muteBtn!: HTMLButtonElement;
  private upgradesBadgeEl!: HTMLElement;

  // Left Star Rail & Right Telemetry Panel
  private starRailListEl!: HTMLElement;
  private starNameEl!: HTMLElement;
  private starTypeEl!: HTMLElement;
  private starTaglineEl!: HTMLElement;
  private starDistEl!: HTMLElement;
  private starClosestEl!: HTMLElement;
  private starSpeedEl!: HTMLElement;
  private starStatusEl!: HTMLElement;
  private traceBtn!: HTMLButtonElement;
  private forecastBtn!: HTMLButtonElement;
  private dampenerBtn!: HTMLButtonElement;
  private jumpBtn!: HTMLButtonElement;

  // Timeline Scrubber
  private timelineRange!: HTMLInputElement;
  private timelinePinsEl!: HTMLElement;
  private playBtn!: HTMLButtonElement;
  private revBtn!: HTMLButtonElement;
  private fwdBtn!: HTMLButtonElement;
  private speedBtn!: HTMLButtonElement;

  // Floating overlays
  private statusBannerEl!: HTMLElement;
  private slowMoCardEl!: HTMLElement;
  private slowMoTitleEl!: HTMLElement;
  private slowMoSubEl!: HTMLElement;
  private tutorialCardEl!: HTMLElement;
  private tutorialStepBadgeEl!: HTMLElement;
  private tutorialTitleEl!: HTMLElement;
  private tutorialBodyEl!: HTMLElement;
  private tutorialHintEl!: HTMLElement;
  private tutorialNextBtn!: HTMLButtonElement;

  // Modals (Concept Astro-Card, Upgrades Drawer, Field Guide)
  private conceptModalEl!: HTMLElement;
  private conceptBadgeEl!: HTMLElement;
  private conceptTitleEl!: HTMLElement;
  private conceptSummaryEl!: HTMLElement;
  private conceptAnalogyEl!: HTMLElement;
  private conceptRealEl!: HTMLElement;

  private upgradesModalEl!: HTMLElement;
  private upgradesListEl!: HTMLElement;
  private upgradesRpEl!: HTMLElement;

  private guideModalEl!: HTMLElement;
  private guideListEl!: HTMLElement;

  private endTitleEl!: HTMLElement;
  private endSubEl!: HTMLElement;
  private endStatsEl!: HTMLElement;
  private endSandboxBtn!: HTMLButtonElement;

  private starRailOpen = false;
  private lastSnap: GameSnapshot | null = null;

  constructor(controller: GameController, root: HTMLElement) {
    this.controller = controller;
    this.root = root;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;

    this.buildDOM();
    this.bindEvents();

    this.controller.on('state', (snap: GameSnapshot) => this.render(snap));
  }

  private buildDOM(): void {
    const orbitHint = this.isCoarsePointer
      ? 'Drag to orbit • Pinch to zoom • Tap stars to inspect'
      : 'Drag to orbit • Scroll to zoom • Click stars or press SPACE / F / D';

    this.root.innerHTML = `
      <!-- TITLE SCREEN OVERLAY -->
      <div id="title-overlay" class="overlay-screen">
        <div class="title-card">
          <div class="title-eyebrow">ESA GAIA ASTROMETRY SIMULATION • ±5 MILLION YEARS</div>
          <h1 class="title-heading">ROGUE STAR<br><span>NAVIGATOR</span></h1>
          <p class="title-desc">
            Track neighboring stars like <strong>Scholz's Star</strong> (-70,000 yr) and
            <strong>Gliese 710</strong> (+1.29 Myr) as they slice through our Oort Cloud.
            Trace 3D star-velocity vectors, forecast comet showers, and stabilize the Solar System!
          </p>
          <div class="title-actions">
            <button id="btn-start-mission" class="btn-primary btn-lg" data-gate="loading" disabled>
              Initializing Star Map...
            </button>
            <button id="btn-start-quick" class="btn-secondary" data-gate="loading" disabled>
              Skip Tutorial
            </button>
          </div>
          <div class="title-hint">${orbitHint}</div>
        </div>
      </div>

      <!-- ACTIVE GAMEPLAY HUD -->
      <div id="hud-layer" class="hud-layer hidden">
        <!-- TOP TELEMETRY BAR -->
        <header class="hud-top">
          <div class="hud-pill epoch-pill">
            <span class="pill-label">TIMELINE EPOCH</span>
            <span id="hud-epoch-val" class="mono-val">-20,000 yr</span>
          </div>

          <div class="hud-meters">
            <div class="meter-box" title="Oort Cloud Stability — Don't let comet waves drop this to 0%!">
              <div class="meter-head">
                <span class="pill-label">OORT STABILITY</span>
                <span id="hud-stab-val" class="mono-sm">100%</span>
              </div>
              <div class="meter-track"><div id="hud-stab-bar" class="meter-fill stab-fill"></div></div>
            </div>
            <div class="meter-box" title="Astrometry Energy — Used to fire the Perturbation Dampener">
              <div class="meter-head">
                <span class="pill-label">ENERGY</span>
                <span id="hud-energy-val" class="mono-sm">100</span>
              </div>
              <div class="meter-track"><div id="hud-energy-bar" class="meter-fill energy-fill"></div></div>
            </div>
          </div>

          <div class="hud-stats-group">
            <div class="hud-pill compact-pill">
              <span class="pill-label">RESEARCH</span>
              <span id="hud-rp-val" class="mono-val accent-gold">0 RP</span>
            </div>
            <div class="hud-pill compact-pill">
              <span class="pill-label">FORECASTS</span>
              <span id="hud-prog-val" class="mono-val accent-cyan">0 / 8</span>
            </div>
          </div>

          <div class="hud-top-actions">
            <button id="btn-toggle-rail" class="btn-icon mobile-only" title="Star List">★ Stars</button>
            <button id="btn-open-upgrades" class="btn-tool">
              Upgrades <span id="upgrades-badge" class="badge-dot hidden">!</span>
            </button>
            <button id="btn-open-guide" class="btn-tool">Guide</button>
            <button id="btn-cam-reset" class="btn-icon" title="Reset 3D Camera">3D</button>
            <button id="btn-cam-top" class="btn-icon" title="Top-Down View">Top</button>
            <button id="btn-mute" class="btn-icon" title="Toggle Sound">🔊</button>
          </div>
        </header>

        <!-- STATUS BANNER -->
        <div id="status-banner" class="status-banner hidden"></div>

        <!-- SLOW-MO VECTOR ZOOM HIGHLIGHT BANNER -->
        <div id="slowmo-card" class="slowmo-card hidden">
          <div class="slowmo-tag">SLOW-MO VECTOR ZOOM • CLOSEST APPROACH</div>
          <div id="slowmo-title" class="slowmo-title">Gliese 710</div>
          <div id="slowmo-sub" class="slowmo-sub">10,600 AU from Sun • +1.29 Myr</div>
          <button id="btn-dismiss-slowmo" class="btn-secondary btn-xs">Resume Normal Speed</button>
        </div>

        <!-- MIDDLE WORKSPACE: LEFT STAR RAIL + RIGHT TELEMETRY PANEL -->
        <div class="hud-middle">
          <aside id="star-rail" class="hud-panel star-rail">
            <div class="panel-header">
              <span>ROGUE STARS (±5 Myr)</span>
              <button id="btn-close-rail" class="btn-close mobile-only">✕</button>
            </div>
            <div id="star-rail-list" class="star-rail-list"></div>
          </aside>

          <aside id="telemetry-panel" class="hud-panel telemetry-panel">
            <div class="panel-header">
              <span id="star-name">Scholz's Star</span>
              <span id="star-status" class="status-chip">UNTRACED</span>
            </div>
            <div id="star-type" class="star-type">Red + Brown Dwarf Binary</div>
            <div id="star-tagline" class="star-tagline">70,000 years ago — Grazed our Outer Oort Cloud!</div>

            <div class="telemetry-grid">
              <div class="tele-cell">
                <span class="tele-label">LIVE DISTANCE</span>
                <span id="star-dist" class="mono-sm">52,000 AU</span>
              </div>
              <div class="tele-cell">
                <span class="tele-label">CLOSEST PASS</span>
                <span id="star-closest" class="mono-sm accent-cyan">??? AU</span>
              </div>
              <div class="tele-cell">
                <span class="tele-label">VELOCITY</span>
                <span id="star-speed" class="mono-sm">82.4 km/s</span>
              </div>
            </div>

            <div class="action-stack">
              <button id="btn-trace" class="btn-primary btn-action">
                Trace 3D Vector ${this.isCoarsePointer ? '' : '<kbd>Space</kbd>'}
              </button>
              <div class="action-row">
                <button id="btn-forecast" class="btn-accent btn-action">
                  Forecast Pass ${this.isCoarsePointer ? '' : '<kbd>F</kbd>'}
                </button>
                <button id="btn-jump" class="btn-secondary btn-action" title="Jump timeline near this star's flyby">
                  Jump to Pass
                </button>
              </div>
              <button id="btn-dampener" class="btn-warn btn-action">
                Fire Perturbation Dampener ${this.isCoarsePointer ? '' : '<kbd>D</kbd>'}
              </button>
            </div>
          </aside>
        </div>

        <!-- INTERACTIVE TUTORIAL WIZARD CARD -->
        <div id="tutorial-card" class="tutorial-card hidden">
          <div class="tut-head">
            <span id="tut-step-badge" class="tut-badge">TUTORIAL 1 / 4</span>
            <button id="btn-tut-skip" class="btn-link">Skip Tutorial</button>
          </div>
          <h3 id="tut-title" class="tut-title">Welcome!</h3>
          <p id="tut-body" class="tut-body"></p>
          <div class="tut-footer">
            <span id="tut-hint" class="tut-hint"></span>
            <button id="btn-tut-next" class="btn-primary btn-sm">Next →</button>
          </div>
        </div>

        <!-- BOTTOM TIMELINE SCRUBBER -->
        <footer class="hud-bottom">
          <div class="timeline-controls">
            <button id="btn-time-rev" class="btn-icon" title="Play Backward">◀</button>
            <button id="btn-time-play" class="btn-primary btn-play" title="Play / Pause">▶ Play</button>
            <button id="btn-time-fwd" class="btn-icon" title="Play Forward">▶</button>
            <button id="btn-time-speed" class="btn-tool mono-sm" title="Cycle Timeline Speed">1x</button>
          </div>

          <div class="timeline-track-wrap">
            <div class="timeline-scale-labels">
              <span>-5 Myr (Past)</span>
              <span>Present (0)</span>
              <span>+5 Myr (Future)</span>
            </div>
            <div class="timeline-slider-box">
              <div id="timeline-pins" class="timeline-pins"></div>
              <input
                id="timeline-range"
                type="range"
                min="${MIN_EPOCH_MYR}"
                max="${MAX_EPOCH_MYR}"
                step="0.005"
                value="-0.02"
                aria-label="Timeline Epoch in Millions of Years"
              />
            </div>
          </div>
        </footer>
      </div>

      <!-- AUTO-TRIGGERED K-12 CONCEPT ASTRO-CARD MODAL -->
      <div id="concept-modal" class="modal-backdrop hidden">
        <div class="modal-card concept-card">
          <div id="concept-badge" class="concept-badge">ASTRONOMY CONCEPT</div>
          <h2 id="concept-title" class="modal-title">The Oort Cloud</h2>
          <p id="concept-summary" class="modal-body"></p>
          <div class="analogy-box">
            <div class="analogy-label">KID-FRIENDLY SCALE & ANALOGY</div>
            <p id="concept-analogy"></p>
          </div>
          <div class="realworld-box">
            <div class="analogy-label">REAL-WORLD GAIA SCIENCE</div>
            <p id="concept-real"></p>
          </div>
          <div class="modal-actions">
            <button id="btn-concept-close" class="btn-primary">Got It! Continue</button>
          </div>
        </div>
      </div>

      <!-- UPGRADES / PERKS MODAL -->
      <div id="upgrades-modal" class="modal-backdrop hidden">
        <div class="modal-card wide-modal">
          <div class="modal-head-row">
            <div>
              <div class="concept-badge">GAIA OBSERVATORY UPGRADES</div>
              <h2 class="modal-title">Astrometry Tools & Perks</h2>
            </div>
            <div class="modal-rp-pill">
              Available: <strong id="upgrades-rp" class="accent-gold">0 RP</strong>
            </div>
          </div>
          <div id="upgrades-list" class="upgrades-grid"></div>
          <div class="modal-actions">
            <button id="btn-upgrades-close" class="btn-secondary">Close</button>
          </div>
        </div>
      </div>

      <!-- FIELD GUIDE GLOSSARY MODAL -->
      <div id="guide-modal" class="modal-backdrop hidden">
        <div class="modal-card wide-modal">
          <div class="modal-head-row">
            <div>
              <div class="concept-badge">K-12 ASTRONOMY FIELD GUIDE</div>
              <h2 class="modal-title">Discovered Concepts & Glossary</h2>
            </div>
            <button id="btn-guide-close" class="btn-close">✕</button>
          </div>
          <div id="guide-list" class="guide-list"></div>
          <div class="modal-actions">
            <button id="btn-guide-done" class="btn-primary">Back to Observatory</button>
          </div>
        </div>
      </div>

      <!-- VICTORY / GAMEOVER OVERLAY -->
      <div id="end-overlay" class="overlay-screen hidden">
        <div class="title-card end-card">
          <div class="title-eyebrow">GAIA ASTROMETRY MISSION REPORT</div>
          <h2 id="end-title" class="title-heading">MISSION COMPLETE!</h2>
          <p id="end-sub" class="title-desc"></p>
          <div id="end-stats" class="end-stats-grid"></div>
          <div class="title-actions">
            <button id="btn-end-replay" class="btn-primary btn-lg">Play Again</button>
            <button id="btn-end-sandbox" class="btn-secondary">Explore Sandbox</button>
          </div>
        </div>
      </div>
    `;

    // Cache references
    this.titleOverlay = this.q('#title-overlay');
    this.startBtn = this.q('#btn-start-mission') as HTMLButtonElement;
    this.hudLayer = this.q('#hud-layer');
    this.endOverlay = this.q('#end-overlay');

    this.epochValueEl = this.q('#hud-epoch-val');
    this.stabilityBarEl = this.q('#hud-stab-bar');
    this.stabilityValEl = this.q('#hud-stab-val');
    this.energyBarEl = this.q('#hud-energy-bar');
    this.energyValEl = this.q('#hud-energy-val');
    this.rpValEl = this.q('#hud-rp-val');
    this.progressValEl = this.q('#hud-prog-val');
    this.muteBtn = this.q('#btn-mute') as HTMLButtonElement;
    this.upgradesBadgeEl = this.q('#upgrades-badge');

    this.starRailListEl = this.q('#star-rail-list');
    this.starNameEl = this.q('#star-name');
    this.starTypeEl = this.q('#star-type');
    this.starTaglineEl = this.q('#star-tagline');
    this.starDistEl = this.q('#star-dist');
    this.starClosestEl = this.q('#star-closest');
    this.starSpeedEl = this.q('#star-speed');
    this.starStatusEl = this.q('#star-status');
    this.traceBtn = this.q('#btn-trace') as HTMLButtonElement;
    this.forecastBtn = this.q('#btn-forecast') as HTMLButtonElement;
    this.dampenerBtn = this.q('#btn-dampener') as HTMLButtonElement;
    this.jumpBtn = this.q('#btn-jump') as HTMLButtonElement;

    this.timelineRange = this.q('#timeline-range') as HTMLInputElement;
    this.timelinePinsEl = this.q('#timeline-pins');
    this.playBtn = this.q('#btn-time-play') as HTMLButtonElement;
    this.revBtn = this.q('#btn-time-rev') as HTMLButtonElement;
    this.fwdBtn = this.q('#btn-time-fwd') as HTMLButtonElement;
    this.speedBtn = this.q('#btn-time-speed') as HTMLButtonElement;

    this.statusBannerEl = this.q('#status-banner');
    this.slowMoCardEl = this.q('#slowmo-card');
    this.slowMoTitleEl = this.q('#slowmo-title');
    this.slowMoSubEl = this.q('#slowmo-sub');
    this.tutorialCardEl = this.q('#tutorial-card');
    this.tutorialStepBadgeEl = this.q('#tut-step-badge');
    this.tutorialTitleEl = this.q('#tut-title');
    this.tutorialBodyEl = this.q('#tut-body');
    this.tutorialHintEl = this.q('#tut-hint');
    this.tutorialNextBtn = this.q('#btn-tut-next') as HTMLButtonElement;

    this.conceptModalEl = this.q('#concept-modal');
    this.conceptBadgeEl = this.q('#concept-badge');
    this.conceptTitleEl = this.q('#concept-title');
    this.conceptSummaryEl = this.q('#concept-summary');
    this.conceptAnalogyEl = this.q('#concept-analogy');
    this.conceptRealEl = this.q('#concept-real');

    this.upgradesModalEl = this.q('#upgrades-modal');
    this.upgradesListEl = this.q('#upgrades-list');
    this.upgradesRpEl = this.q('#upgrades-rp');

    this.guideModalEl = this.q('#guide-modal');
    this.guideListEl = this.q('#guide-list');

    this.endTitleEl = this.q('#end-title');
    this.endSubEl = this.q('#end-sub');
    this.endStatsEl = this.q('#end-stats');
    this.endSandboxBtn = this.q('#btn-end-sandbox') as HTMLButtonElement;

    this.buildTimelinePins();
  }

  private q(sel: string): HTMLElement {
    const el = this.root.querySelector(sel);
    if (!el) throw new Error(`Missing HUD element: ${sel}`);
    return el as HTMLElement;
  }

  private buildTimelinePins(): void {
    this.timelinePinsEl.innerHTML = '';
    const span = MAX_EPOCH_MYR - MIN_EPOCH_MYR;
    for (const st of this.controller.stars) {
      const pct = ((st.config.closestEpochMyr - MIN_EPOCH_MYR) / span) * 100;
      const pin = document.createElement('span');
      pin.className = 'timeline-pin';
      pin.dataset.starId = st.config.id;
      pin.style.left = `${pct}%`;
      pin.style.setProperty('--pin-color', st.config.colorHex);
      pin.title = `${st.config.name} (${st.config.closestEpochMyr > 0 ? '+' : ''}${st.config.closestEpochMyr} Myr)`;
      this.timelinePinsEl.appendChild(pin);
    }
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => this.controller.startGame(false));
    this.q('#btn-start-quick').addEventListener('click', () => this.controller.startGame(true));

    this.traceBtn.addEventListener('click', () => this.controller.traceSelectedStar());
    this.forecastBtn.addEventListener('click', () => this.controller.forecastSelectedStar());
    this.dampenerBtn.addEventListener('click', () => this.controller.fireDampener());
    this.jumpBtn.addEventListener('click', () => {
      const id = this.controller.getSelectedStar().config.id;
      this.controller.jumpToStar(id);
    });

    this.timelineRange.addEventListener('input', () => {
      this.controller.setEpoch(parseFloat(this.timelineRange.value));
    });
    this.playBtn.addEventListener('click', () => this.controller.togglePlayTime());
    this.revBtn.addEventListener('click', () => this.controller.setTimeDirection(-1));
    this.fwdBtn.addEventListener('click', () => this.controller.setTimeDirection(1));
    this.speedBtn.addEventListener('click', () => this.controller.cycleSpeed());

    this.q('#btn-cam-reset').addEventListener('click', () => {
      this.controller.spaceScene.resetOverviewCamera();
    });
    this.q('#btn-cam-top').addEventListener('click', () => {
      this.controller.spaceScene.setTopDownCamera();
    });
    this.muteBtn.addEventListener('click', () => this.controller.toggleMute());

    this.q('#btn-dismiss-slowmo').addEventListener('click', () => this.controller.dismissSlowMo());
    this.tutorialNextBtn.addEventListener('click', () => this.controller.nextTutorialStep());
    this.q('#btn-tut-skip').addEventListener('click', () => this.controller.skipTutorial());
    this.q('#btn-concept-close').addEventListener('click', () => this.controller.closeConcept());

    this.q('#btn-open-upgrades').addEventListener('click', () => {
      this.upgradesModalEl.classList.remove('hidden');
      if (this.lastSnap) this.renderUpgrades(this.lastSnap);
    });
    this.q('#btn-upgrades-close').addEventListener('click', () => {
      this.upgradesModalEl.classList.add('hidden');
    });

    this.q('#btn-open-guide').addEventListener('click', () => {
      this.guideModalEl.classList.remove('hidden');
      if (this.lastSnap) this.renderGuide(this.lastSnap);
    });
    this.q('#btn-guide-close').addEventListener('click', () => this.guideModalEl.classList.add('hidden'));
    this.q('#btn-guide-done').addEventListener('click', () => this.guideModalEl.classList.add('hidden'));

    const rail = this.q('#star-rail');
    this.q('#btn-toggle-rail').addEventListener('click', () => {
      this.starRailOpen = !this.starRailOpen;
      rail.classList.toggle('open', this.starRailOpen);
    });
    this.q('#btn-close-rail').addEventListener('click', () => {
      this.starRailOpen = false;
      rail.classList.remove('open');
    });

    this.q('#btn-end-replay').addEventListener('click', () => this.controller.startGame(true));
    this.endSandboxBtn.addEventListener('click', () => this.controller.enterSandboxMode());
  }

  public render(snap: GameSnapshot): void {
    this.lastSnap = snap;

    // Gate ready state on Start buttons
    const quickBtn = this.q('#btn-start-quick') as HTMLButtonElement;
    if (snap.ready) {
      this.startBtn.dataset.gate = 'ready';
      this.startBtn.disabled = false;
      this.startBtn.textContent = 'Launch Mission';
      quickBtn.dataset.gate = 'ready';
      quickBtn.disabled = false;
    }

    // Screen visibility
    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.hudLayer.classList.toggle('hidden', snap.screen !== 'playing');
    this.endOverlay.classList.toggle('hidden', snap.screen !== 'victory' && snap.screen !== 'gameover');

    if (snap.screen === 'victory' || snap.screen === 'gameover') {
      this.renderEndScreen(snap);
      return;
    }

    if (snap.screen !== 'playing') return;

    // Top telemetry
    this.epochValueEl.textContent = formatEpoch(snap.epochMyr);
    this.stabilityValEl.textContent = `${snap.stability}%`;
    this.stabilityBarEl.style.width = `${snap.stability}%`;
    this.stabilityBarEl.classList.toggle('danger', snap.stability < 35);

    this.energyValEl.textContent = `${snap.energy}`;
    this.energyBarEl.style.width = `${snap.energy}%`;

    this.rpValEl.textContent = `${snap.researchPoints} RP`;
    this.progressValEl.textContent = `${snap.forecastedCount} / ${snap.totalStars}`;
    this.muteBtn.textContent = snap.muted ? '♪ Off' : '♪ On';

    // Show upgrade indicator dot if player can afford any upgrade
    const canBuyUpgrade = UPGRADE_CONFIGS.some((u) => {
      const lvl = snap.upgrades[u.id];
      return lvl < u.maxLevel && snap.researchPoints >= u.costs[lvl];
    });
    this.upgradesBadgeEl.classList.toggle('hidden', !canBuyUpgrade);

    // Timeline controls
    if (document.activeElement !== this.timelineRange) {
      this.timelineRange.value = snap.epochMyr.toFixed(3);
    }
    this.playBtn.textContent = snap.isPlayingTime ? '❚❚ Pause' : '▶ Play';
    this.revBtn.classList.toggle('active', snap.isPlayingTime && snap.timeDirection === -1);
    this.fwdBtn.classList.toggle('active', snap.isPlayingTime && snap.timeDirection === 1);
    this.speedBtn.textContent = snap.timeSpeedLabel;

    // Update timeline pins status
    this.timelinePinsEl.querySelectorAll<HTMLElement>('.timeline-pin').forEach((pin) => {
      const id = pin.dataset.starId;
      const st = this.controller.stars.find((s) => s.config.id === id);
      if (!st) return;
      pin.classList.toggle('selected', id === snap.selectedStarId);
      pin.classList.toggle('done', st.forecasted);
      pin.classList.toggle('traced', st.traced && !st.forecasted);
    });

    // Render Star Rail
    this.renderStarRail(snap);

    // Render Right Selected Star Telemetry Panel
    const sel = this.controller.getSelectedStar();
    this.starNameEl.textContent = sel.config.name;
    this.starNameEl.style.color = sel.config.colorHex;
    this.starTypeEl.textContent = sel.config.spectralType;
    this.starTaglineEl.textContent = sel.config.tagline;
    this.starDistEl.textContent = formatAU(sel.currentDistanceAU);
    this.starClosestEl.textContent =
      sel.traced || snap.upgrades.parallax >= 2
        ? `${formatAU(sel.config.closestDistanceAU)} (${sel.config.closestEpochMyr > 0 ? '+' : ''}${sel.config.closestEpochMyr} Myr)`
        : 'Trace Vector to Reveal';
    this.starSpeedEl.textContent = `${sel.config.speedKmS.toFixed(1)} km/s`;

    if (sel.forecasted) {
      this.starStatusEl.textContent = 'FORECASTED';
      this.starStatusEl.className = 'status-chip done';
    } else if (sel.traced) {
      this.starStatusEl.textContent = 'TRACED';
      this.starStatusEl.className = 'status-chip traced';
    } else {
      this.starStatusEl.textContent = 'UNTRACED';
      this.starStatusEl.className = 'status-chip';
    }

    this.traceBtn.disabled = sel.traced;
    this.traceBtn.textContent = sel.traced ? '✓ 3D Vector Locked' : 'Trace 3D Vector';
    this.forecastBtn.disabled = !sel.traced || sel.forecasted;
    this.forecastBtn.textContent = sel.forecasted ? '✓ Forecasted' : 'Forecast Pass';

    const dampCost = [28, 24, 20, 16][snap.upgrades.dampener] ?? 28;
    this.dampenerBtn.disabled = snap.energy < dampCost;
    this.dampenerBtn.textContent = `Perturbation Dampener (${dampCost} EN)`;

    // Status Banner (hidden while tutorial wizard is active to avoid clutter/overlap)
    if (snap.statusBanner && !snap.tutorialActive) {
      this.statusBannerEl.textContent = snap.statusBanner;
      this.statusBannerEl.classList.remove('hidden');
    } else {
      this.statusBannerEl.classList.add('hidden');
    }

    // Slow-Mo Vector Zoom Highlight
    if (snap.slowMo) {
      this.slowMoTitleEl.textContent = snap.slowMo.starName;
      this.slowMoSubEl.textContent = `Closest Pass: ${formatAU(snap.slowMo.distanceAU)} at ${formatEpoch(snap.slowMo.epochMyr)}`;
      this.slowMoCardEl.classList.remove('hidden');
    } else {
      this.slowMoCardEl.classList.add('hidden');
    }

    // Interactive Tutorial Wizard
    this.hudLayer.classList.toggle('tutorial-open', snap.tutorialActive);
    if (snap.tutorialActive) {
      const step = TUTORIAL_STEPS[snap.tutorialStepIndex] || TUTORIAL_STEPS[0];
      this.tutorialStepBadgeEl.textContent = `TUTORIAL ${snap.tutorialStepIndex + 1} / ${TUTORIAL_STEPS.length}`;
      this.tutorialTitleEl.textContent = step.title;
      this.tutorialBodyEl.textContent = step.body;
      this.tutorialHintEl.textContent = step.hint;
      this.tutorialNextBtn.textContent =
        snap.tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? 'Start Mission!' : 'Next →';
      this.tutorialCardEl.classList.remove('hidden');
    } else {
      this.tutorialCardEl.classList.add('hidden');
    }

    // Concept Pop-up Modal
    if (snap.activeConceptId && EDUCATIONAL_CONCEPTS[snap.activeConceptId]) {
      const c = EDUCATIONAL_CONCEPTS[snap.activeConceptId];
      this.conceptBadgeEl.textContent = c.badge;
      this.conceptTitleEl.textContent = c.title;
      this.conceptSummaryEl.textContent = c.summary;
      this.conceptAnalogyEl.textContent = c.analogy;
      this.conceptRealEl.textContent = c.realWorldLink;
      this.conceptModalEl.classList.remove('hidden');
    } else {
      this.conceptModalEl.classList.add('hidden');
    }

    if (!this.upgradesModalEl.classList.contains('hidden')) {
      this.renderUpgrades(snap);
    }
  }

  private renderStarRail(snap: GameSnapshot): void {
    // Only rebuild if star count differs, otherwise update classes cleanly
    if (this.starRailListEl.children.length !== this.controller.stars.length) {
      this.starRailListEl.innerHTML = '';
      for (const st of this.controller.stars) {
        const btn = document.createElement('button');
        btn.className = 'star-rail-item';
        btn.dataset.starId = st.config.id;
        btn.innerHTML = `
          <span class="star-dot" style="background:${st.config.colorHex}; box-shadow:0 0 8px ${st.config.colorHex}"></span>
          <span class="star-rail-meta">
            <span class="star-rail-name">${st.config.name}</span>
            <span class="star-rail-epoch">${st.config.closestEpochMyr > 0 ? '+' : ''}${st.config.closestEpochMyr} Myr</span>
          </span>
          <span class="star-rail-flag"></span>
        `;
        btn.addEventListener('click', () => {
          this.controller.selectStar(st.config.id, true);
          this.starRailOpen = false;
          this.q('#star-rail').classList.remove('open');
        });
        this.starRailListEl.appendChild(btn);
      }
    }

    Array.from(this.starRailListEl.children).forEach((el) => {
      const btn = el as HTMLElement;
      const id = btn.dataset.starId;
      const st = this.controller.stars.find((s) => s.config.id === id);
      if (!st) return;
      btn.classList.toggle('selected', id === snap.selectedStarId);
      btn.classList.toggle('alert', st.perturbationActive && !st.dampened);
      const flag = btn.querySelector('.star-rail-flag');
      if (flag) {
        flag.textContent = st.forecasted ? '✓' : st.traced ? '◎' : '';
      }
    });
  }

  private renderUpgrades(snap: GameSnapshot): void {
    this.upgradesRpEl.textContent = `${snap.researchPoints} RP`;
    this.upgradesListEl.innerHTML = '';

    for (const u of UPGRADE_CONFIGS) {
      const lvl = snap.upgrades[u.id];
      const maxed = lvl >= u.maxLevel;
      const cost = maxed ? 0 : u.costs[lvl];
      const canAfford = !maxed && snap.researchPoints >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div class="upg-top">
          <span class="upg-name">${u.name}</span>
          <span class="upg-lvl">Lv ${lvl}/${u.maxLevel}</span>
        </div>
        <div class="upg-tool">Real-World Tool: ${u.realWorldTool}</div>
        <p class="upg-desc">${u.description}</p>
        <div class="upg-next">${maxed ? 'MAX LEVEL REACHED' : `Next: ${u.effectSummary[lvl]}`}</div>
        <button class="btn-primary btn-sm upg-buy" ${canAfford ? '' : 'disabled'}>
          ${maxed ? 'Maxed' : `Upgrade (${cost} RP)`}
        </button>
      `;
      const btn = card.querySelector('.upg-buy') as HTMLButtonElement;
      btn.addEventListener('click', () => this.controller.buyUpgrade(u.id as UpgradeId));
      this.upgradesListEl.appendChild(card);
    }
  }

  private renderGuide(snap: GameSnapshot): void {
    this.guideListEl.innerHTML = '';
    for (const entry of Object.values(EDUCATIONAL_CONCEPTS)) {
      const unlocked = snap.discoveredConcepts.includes(entry.id);
      const item = document.createElement('div');
      item.className = `guide-item ${unlocked ? '' : 'locked'}`;
      item.innerHTML = `
        <div class="guide-item-head">
          <span class="concept-badge">${entry.badge}</span>
          <span class="guide-status">${unlocked ? 'Discovered' : 'Reference'}</span>
        </div>
        <h4>${entry.title}</h4>
        <p>${entry.summary}</p>
        <p class="guide-analogy"><strong>Scale:</strong> ${entry.analogy}</p>
      `;
      this.guideListEl.appendChild(item);
    }
  }

  private renderEndScreen(snap: GameSnapshot): void {
    const isWin = snap.screen === 'victory';
    this.endTitleEl.innerHTML = isWin ? 'OORT CLOUD<br><span>STABILIZED!</span>' : 'RUNAWAY<br><span>COMET SHOWER</span>';
    this.endSubEl.textContent = isWin
      ? 'Outstanding Gaia astrometry! You traced and forecasted every rogue star flyby across 10 million years—from Scholz’s Star to Gliese 710—and protected the Solar System.'
      : 'Unmitigated gravitational ripples stirred too many icy comets out of the Oort Cloud. Use Forecast Pass and Perturbation Dampener early during close flybys!';

    this.endStatsEl.innerHTML = `
      <div class="end-stat"><span>Final Score</span><strong>${snap.score.toLocaleString()}</strong></div>
      <div class="end-stat"><span>Stars Traced</span><strong>${snap.tracedCount} / ${snap.totalStars}</strong></div>
      <div class="end-stat"><span>Forecasts</span><strong>${snap.forecastedCount} / ${snap.totalStars}</strong></div>
      <div class="end-stat"><span>Oort Stability</span><strong>${snap.stability}%</strong></div>
    `;
    this.endSandboxBtn.classList.toggle('hidden', !isWin);
  }
}
