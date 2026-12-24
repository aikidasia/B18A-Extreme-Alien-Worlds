import {
  CONCEPT_POPUPS,
  GLOSSARY,
  MISSIONS,
  TUTORIAL_STEPS
} from '../data/astrobiology';
import { SoundManager } from '../audio/SoundManager';
import { EnergeticsModel } from '../sim/EnergeticsModel';
import { ConceptPopup, SimulationState, WorldMission, ZoneId } from '../types';

export class HudController {
  private root: HTMLElement;
  private model: EnergeticsModel;
  private sound: SoundManager;

  // Tutorial & Popup state
  public tutorialActive = false;
  private tutorialIndex = 0;
  private seenPopups = new Set<string>();
  private activeModal: 'none' | 'tutorial' | 'concept' | 'glossary' | 'worlds' | 'complete' = 'none';
  private activeConcept: ConceptPopup | null = null;
  private focusedGlossaryId: string | null = null;
  private completedMissionData: WorldMission | null = null;

  // Cached DOM references for smooth 60fps updates without recreating sliders
  private titleOverlay!: HTMLElement;
  private gameplayHud!: HTMLElement;
  private tutorialCoach!: HTMLElement;
  private modalBackdrop!: HTMLElement;
  private modalCard!: HTMLElement;

  private worldBtnLabel!: HTMLElement;
  private biosphereBadge!: HTMLElement;
  private scoreReadout!: HTMLElement;
  private muteBtn!: HTMLButtonElement;

  private fulcrumBeam!: SVGGElement;
  private fulcrumRatioPill!: HTMLElement;
  private fulcrumSunVal!: HTMLElement;
  private fulcrumSubVal!: HTMLElement;

  private thermalCard!: HTMLElement;
  private thermalPct!: HTMLElement;
  private thermalFill!: HTMLElement;
  private thermalMsg!: HTMLElement;

  private goalList!: HTMLElement;
  private labActionsWrap!: HTMLElement;

  private surfaceCard!: HTMLElement;
  private surfaceVal!: HTMLElement;
  private surfaceSlider!: HTMLInputElement;
  private surfaceTierEl!: HTMLElement;
  private surfaceMinus!: HTMLButtonElement;
  private surfacePlus!: HTMLButtonElement;

  private iceCard!: HTMLElement;
  private iceVal!: HTMLElement;
  private iceSlider!: HTMLInputElement;
  private iceTierEl!: HTMLElement;
  private iceMinus!: HTMLButtonElement;
  private icePlus!: HTMLButtonElement;

  private ventsCard!: HTMLElement;
  private ventsVal!: HTMLElement;
  private ventsSlider!: HTMLInputElement;
  private ventsTierEl!: HTMLElement;
  private ventsMinus!: HTMLButtonElement;
  private ventsPlus!: HTMLButtonElement;

  constructor(root: HTMLElement, model: EnergeticsModel, sound: SoundManager) {
    this.root = root;
    this.model = model;
    this.sound = sound;
    this.buildDom();
    this.bindModelEvents();
    this.renderState(this.model.state);
  }

  private buildDom(): void {
    this.root.innerHTML = `
      <!-- Title Overlay -->
      <div class="title-overlay" id="title-overlay">
        <div class="title-card">
          <div class="title-eyebrow">Astrobiology Energetics Modeler</div>
          <h1 class="title-heading">STARLIGHT vs. SEAFLOOR</h1>
          <p class="title-sub">
            Compare golden surface starlight against deep-ocean hydrothermal vents and icy crusts.
            Budget biological wattage to predict how complex alien ecosystems can grow!
          </p>
          <div class="title-pills">
            <span class="title-pill">Sunlit Forests vs. Abyssal Vents</span>
            <span class="title-pill">Interactive Balance Fulcrum</span>
            <span class="title-pill">K-12 Science Glossary</span>
          </div>
          <button class="btn-primary interactive" id="btn-start-game">Launch Mission</button>
        </div>
      </div>

      <!-- Main Gameplay HUD -->
      <div id="gameplay-hud" style="display:none; flex-direction:column; justify-content:space-between; height:100%; width:100%;">
        <!-- Top Bar -->
        <div class="top-bar">
          <div class="top-left-group">
            <button class="world-btn interactive" id="btn-worlds" title="Switch Alien World">
              <span id="world-btn-label">Kepler-442b</span>
              <span style="font-size:11px; opacity:0.8;">▼</span>
            </button>
            <div class="hud-chip">
              <span class="biosphere-badge" id="biosphere-badge">Microbial Mats</span>
            </div>
            <div class="hud-chip">
              <span class="score-readout" id="score-readout">0 PTS</span>
            </div>
          </div>
          <div class="top-right-group">
            <button class="icon-btn interactive" id="btn-glossary" title="Science Glossary">Glossary</button>
            <button class="icon-btn interactive" id="btn-tutorial" title="Replay Tutorial">Guide</button>
            <button class="icon-btn interactive" id="btn-mute" title="Toggle Audio">Sound: On</button>
          </div>
        </div>

        <!-- Middle Row: Balance Fulcrum + Thermal Alert & Goals -->
        <div class="mid-row">
          <div class="left-column">
            <div class="panel-card interactive">
              <div class="panel-header">
                <span class="panel-title">Balance Scale Fulcrum</span>
                <button class="term-link" data-term="wattage" style="white-space:nowrap;">W/m²?</button>
              </div>
              <div class="fulcrum-wrap">
                <svg class="fulcrum-svg" viewBox="0 0 220 82" aria-label="Starlight vs Subsurface Balance Scale">
                  <!-- Fulcrum Base -->
                  <polygon points="110,44 96,74 124,74" fill="#3a5c8a" stroke="#78d2ff" stroke-width="1.5" />
                  <rect x="86" y="74" width="48" height="6" rx="3" fill="#233b5e" />
                  <!-- Tilting Beam Group -->
                  <g id="fulcrum-beam" transform="rotate(0 110 44)">
                    <line x1="26" y1="44" x2="194" y2="44" stroke="#e4f2ff" stroke-width="4" stroke-linecap="round" />
                    <!-- Left Pan: Starlight -->
                    <line x1="34" y1="44" x2="34" y2="59" stroke="#ffcc5c" stroke-width="1.5" />
                    <path d="M16,59 Q34,70 52,59 Z" fill="#ffcc5c" opacity="0.9" />
                    <circle cx="34" cy="30" r="8" fill="#ffe08a" />
                    <!-- Right Pan: Subsurface -->
                    <line x1="186" y1="44" x2="186" y2="59" stroke="#4ce2ff" stroke-width="1.5" />
                    <path d="M168,59 Q186,70 204,59 Z" fill="#4ce2ff" opacity="0.9" />
                    <polygon points="186,23 178,36 194,36" fill="#4ce2ff" />
                  </g>
                  <circle cx="110" cy="44" r="4.5" fill="#ffe08a" stroke="#0b162a" stroke-width="1.5" />
                </svg>
                <div class="fulcrum-numbers">
                  <span style="color:#ffe08a;">☀ <span id="fulcrum-sun-val">60 W</span></span>
                  <span style="color:#4ce2ff;">🌋 <span id="fulcrum-sub-val">0.25 W</span></span>
                </div>
                <div class="fulcrum-ratio-pill" id="fulcrum-ratio-pill">240× Surface Power</div>
              </div>
            </div>
          </div>

          <div class="center-column">
            <div class="tutorial-coach hidden" id="tutorial-coach"></div>
          </div>

          <div class="right-column">
            <div class="panel-card thermal-card interactive" id="thermal-card">
              <div class="panel-header">
                <span class="panel-title">Thermal Stability</span>
                <span class="score-readout" id="thermal-pct" style="color:#4de09d;">96%</span>
              </div>
              <div class="meter-track">
                <div class="meter-fill" id="thermal-fill"></div>
              </div>
              <div class="thermal-msg" id="thermal-msg">Seafloor vent heat is balanced and safe for life.</div>
            </div>

            <div class="panel-card interactive">
              <div class="panel-header">
                <span class="panel-title">Mission Goals</span>
                <button class="term-link" data-term="trophic">Trophic Levels?</button>
              </div>
              <ul class="goal-list" id="goal-list"></ul>
              <div id="lab-actions-wrap" style="display:none; margin-top:8px;"></div>
            </div>
          </div>
        </div>

        <!-- Bottom Wattage Slider Dock -->
        <div class="sliders-dock">
          <!-- Photosynthetic Surface -->
          <div class="zone-card surface interactive" id="zone-card-surface">
            <div class="zone-top">
              <span class="zone-name">☀ Photosynthetic Surface</span>
              <span class="zone-watt" id="val-surface">60 W/m²</span>
            </div>
            <div class="slider-row">
              <button class="step-btn" id="minus-surface" aria-label="Decrease Surface Wattage">−</button>
              <input type="range" class="watt-slider" id="slider-surface" min="0" max="400" step="5" value="60" />
              <button class="step-btn" id="plus-surface" aria-label="Increase Surface Wattage">+</button>
            </div>
            <div class="zone-bottom">
              <span class="tier-pill" id="tier-surface">Moss & Shrubs</span>
              <button class="term-link" data-term="photosynthesis">Photosynthesis?</button>
            </div>
          </div>

          <!-- Radiolytic Ice Crust -->
          <div class="zone-card ice interactive" id="zone-card-ice">
            <div class="zone-top">
              <span class="zone-name">❄ Radiolytic Ice Crust</span>
              <span class="zone-watt" id="val-ice">0 mW/m²</span>
            </div>
            <div class="slider-row">
              <button class="step-btn" id="minus-ice" aria-label="Decrease Ice Wattage">−</button>
              <input type="range" class="watt-slider" id="slider-ice" min="0" max="200" step="5" value="0" />
              <button class="step-btn" id="plus-ice" aria-label="Increase Ice Wattage">+</button>
            </div>
            <div class="zone-bottom">
              <span class="tier-pill dormant" id="tier-ice">Locked on this World</span>
              <button class="term-link" data-term="radiolysis">Radiolysis?</button>
            </div>
          </div>

          <!-- Tidal-Vent Seafloor -->
          <div class="zone-card vents interactive" id="zone-card-vents">
            <div class="zone-top">
              <span class="zone-name">🌋 Tidal-Vent Seafloor</span>
              <span class="zone-watt" id="val-vents">0.25 W/m²</span>
            </div>
            <div class="slider-row">
              <button class="step-btn" id="minus-vents" aria-label="Decrease Vent Wattage">−</button>
              <input type="range" class="watt-slider" id="slider-vents" min="0" max="200" step="5" value="25" />
              <button class="step-btn" id="plus-vents" aria-label="Increase Vent Wattage">+</button>
            </div>
            <div class="zone-bottom">
              <span class="tier-pill" id="tier-vents">Microbial Mats</span>
              <button class="term-link" data-term="chemosynthesis">Chemosynthesis?</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Shared Modal Backdrop (Tutorial / Concept Popups / Glossary / Worlds / Complete) -->
      <div class="modal-backdrop hidden" id="modal-backdrop">
        <div class="modal-card" id="modal-card"></div>
      </div>
    `;

    // Cache refs
    this.titleOverlay = this.q('#title-overlay');
    this.gameplayHud = this.q('#gameplay-hud');
    this.tutorialCoach = this.q('#tutorial-coach');
    this.modalBackdrop = this.q('#modal-backdrop');
    this.modalCard = this.q('#modal-card');

    this.worldBtnLabel = this.q('#world-btn-label');
    this.biosphereBadge = this.q('#biosphere-badge');
    this.scoreReadout = this.q('#score-readout');
    this.muteBtn = this.q('#btn-mute') as HTMLButtonElement;

    this.fulcrumBeam = this.root.querySelector('#fulcrum-beam') as SVGGElement;
    this.fulcrumRatioPill = this.q('#fulcrum-ratio-pill');
    this.fulcrumSunVal = this.q('#fulcrum-sun-val');
    this.fulcrumSubVal = this.q('#fulcrum-sub-val');

    this.thermalCard = this.q('#thermal-card');
    this.thermalPct = this.q('#thermal-pct');
    this.thermalFill = this.q('#thermal-fill');
    this.thermalMsg = this.q('#thermal-msg');

    this.goalList = this.q('#goal-list');
    this.labActionsWrap = this.q('#lab-actions-wrap');

    this.surfaceCard = this.q('#zone-card-surface');
    this.surfaceVal = this.q('#val-surface');
    this.surfaceSlider = this.q('#slider-surface') as HTMLInputElement;
    this.surfaceTierEl = this.q('#tier-surface');
    this.surfaceMinus = this.q('#minus-surface') as HTMLButtonElement;
    this.surfacePlus = this.q('#plus-surface') as HTMLButtonElement;

    this.iceCard = this.q('#zone-card-ice');
    this.iceVal = this.q('#val-ice');
    this.iceSlider = this.q('#slider-ice') as HTMLInputElement;
    this.iceTierEl = this.q('#tier-ice');
    this.iceMinus = this.q('#minus-ice') as HTMLButtonElement;
    this.icePlus = this.q('#plus-ice') as HTMLButtonElement;

    this.ventsCard = this.q('#zone-card-vents');
    this.ventsVal = this.q('#val-vents');
    this.ventsSlider = this.q('#slider-vents') as HTMLInputElement;
    this.ventsTierEl = this.q('#tier-vents');
    this.ventsMinus = this.q('#minus-vents') as HTMLButtonElement;
    this.ventsPlus = this.q('#plus-vents') as HTMLButtonElement;

    this.bindDomEvents();
  }

  private q(selector: string): HTMLElement {
    return this.root.querySelector(selector) as HTMLElement;
  }

  private bindDomEvents(): void {
    // Launch Mission button (also accepts tapping anywhere on title card if desired)
    const startBtn = this.q('#btn-start-game');
    startBtn.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.titleOverlay.classList.add('hidden');
      this.gameplayHud.style.display = 'flex';
      this.model.startGame();
      this.startTutorial();
    });

    this.q('#btn-worlds').addEventListener('click', () => {
      this.sound.playClick();
      this.openWorldsModal();
    });

    this.q('#btn-glossary').addEventListener('click', () => {
      this.sound.playClick();
      this.openGlossaryModal(null);
    });

    this.q('#btn-tutorial').addEventListener('click', () => {
      this.sound.playClick();
      this.startTutorial();
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.muteBtn.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    // Glossary term links inside HUD
    this.root.querySelectorAll<HTMLElement>('[data-term]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.playClick();
        const termId = btn.dataset.term || null;
        this.openGlossaryModal(termId);
      });
    });

    // Surface slider & buttons
    this.surfaceSlider.addEventListener('input', () => {
      this.sound.playTick();
      this.model.setZoneWattage('surface', Number(this.surfaceSlider.value));
    });
    this.surfaceMinus.addEventListener('click', () => {
      this.sound.playTick();
      this.model.setZoneWattage('surface', this.model.state.surfaceW - 20);
    });
    this.surfacePlus.addEventListener('click', () => {
      this.sound.playTick();
      this.model.setZoneWattage('surface', this.model.state.surfaceW + 20);
    });

    // Ice slider (stored in mW in slider: 0..300 -> 0..0.30 W)
    this.iceSlider.addEventListener('input', () => {
      this.sound.playTick();
      this.model.setZoneWattage('ice', Number(this.iceSlider.value) / 1000);
    });
    this.iceMinus.addEventListener('click', () => {
      this.sound.playTick();
      this.model.setZoneWattage('ice', this.model.state.iceW - 0.02);
    });
    this.icePlus.addEventListener('click', () => {
      this.sound.playTick();
      this.model.setZoneWattage('ice', this.model.state.iceW + 0.02);
    });

    // Vents slider (stored in centi-watts: 0..300 -> 0..3.00 W)
    this.ventsSlider.addEventListener('input', () => {
      this.sound.playTick();
      this.model.setZoneWattage('vents', Number(this.ventsSlider.value) / 100);
    });
    this.ventsMinus.addEventListener('click', () => {
      this.sound.playTick();
      this.model.setZoneWattage('vents', this.model.state.ventsW - 0.1);
    });
    this.ventsPlus.addEventListener('click', () => {
      this.sound.playTick();
      this.model.setZoneWattage('vents', this.model.state.ventsW + 0.1);
    });

    // Clear zone highlight when pointer released
    const clearHighlight = () => this.model.setActiveZone(null);
    this.surfaceSlider.addEventListener('change', clearHighlight);
    this.iceSlider.addEventListener('change', clearHighlight);
    this.ventsSlider.addEventListener('change', clearHighlight);
  }

  private bindModelEvents(): void {
    this.model.on('stateChanged', (state) => {
      this.renderState(state);
    });

    this.model.on('thermalAlertTriggered', () => {
      this.sound.playAlert();
      this.triggerConceptPopupOnce('thermal_alert');
    });

    this.model.on('forestMilestone', () => {
      this.sound.playChime();
      this.triggerConceptPopupOnce('trophic_forest');
    });

    this.model.on('worldChanged', (mission) => {
      this.sound.playChime();
      if (mission.introPopupId) {
        this.triggerConceptPopupOnce(mission.introPopupId);
      }
    });

    this.model.on('missionCompleted', (mission) => {
      this.sound.playComplete();
      this.completedMissionData = mission;
      this.openCompleteModal(mission);
    });
  }

  private renderState(state: SimulationState): void {
    const m = this.model.currentMission;

    this.worldBtnLabel.textContent = m.name;
    this.biosphereBadge.textContent = state.biosphereLabel;
    this.scoreReadout.textContent = `${state.score} PTS`;
    this.muteBtn.textContent = this.sound.isMuted() ? 'Sound: Off' : 'Sound: On';

    // Fulcrum beam rotation & numbers
    this.fulcrumBeam.setAttribute('transform', `rotate(${state.fulcrumAngleDeg.toFixed(1)} 110 44)`);
    this.fulcrumSunVal.textContent = `${state.surfaceW} W`;
    this.fulcrumSubVal.textContent =
      state.subsurfaceW < 0.1
        ? `${Math.round(state.subsurfaceW * 1000)} mW`
        : `${state.subsurfaceW.toFixed(2)} W`;

    if (state.surfaceW <= 0) {
      this.fulcrumRatioPill.textContent = 'Subsurface Only — 0 W Starlight';
      this.fulcrumRatioPill.classList.add('subsurface');
    } else if (state.subsurfaceW <= 0.001) {
      this.fulcrumRatioPill.textContent = '100% Surface Starlight Power';
      this.fulcrumRatioPill.classList.remove('subsurface');
    } else if (state.powerRatio >= 1) {
      const rounded = state.powerRatio >= 100 ? Math.round(state.powerRatio).toLocaleString() : state.powerRatio.toFixed(1);
      this.fulcrumRatioPill.textContent = `${rounded}× More Surface Power!`;
      this.fulcrumRatioPill.classList.remove('subsurface');
    } else {
      const inv = (1 / Math.max(0.001, state.powerRatio)).toFixed(1);
      this.fulcrumRatioPill.textContent = `${inv}× More Subsurface Power`;
      this.fulcrumRatioPill.classList.add('subsurface');
    }

    // Thermal stability
    const stab = Math.round(state.thermalStability);
    this.thermalPct.textContent = `${stab}%`;
    this.thermalFill.style.width = `${Math.max(4, Math.min(100, stab))}%`;
    this.thermalMsg.textContent = state.thermalMessage;

    this.thermalCard.classList.remove('warning', 'critical');
    if (state.thermalStatus === 'critical') {
      this.thermalCard.classList.add('critical');
      this.thermalPct.style.color = '#ff5454';
      this.thermalFill.style.background = 'linear-gradient(90deg, #ff3b3b, #ff8a4c)';
    } else if (state.thermalStatus === 'warning') {
      this.thermalCard.classList.add('warning');
      this.thermalPct.style.color = '#ffad42';
      this.thermalFill.style.background = 'linear-gradient(90deg, #ff9933, #ffd54f)';
    } else {
      this.thermalPct.style.color = '#4de09d';
      this.thermalFill.style.background = 'linear-gradient(90deg, #3de09a, #5be8ff)';
    }

    // Mission goals checklist
    this.goalList.innerHTML = m.goals
      .map((g) => {
        const done = g.check(state);
        return `
          <li class="goal-item ${done ? 'done' : ''}">
            <span class="goal-check">${done ? '✓' : ''}</span>
            <span>${g.label}</span>
          </li>
        `;
      })
      .join('');

    // Lab mode presets & Publish Report button
    if (m.isLab && m.presets) {
      this.labActionsWrap.style.display = 'block';
      if (!this.labActionsWrap.dataset.built) {
        this.labActionsWrap.dataset.built = '1';
        this.labActionsWrap.innerHTML = `
          <div class="lab-bar">
            ${m.presets.map((p) => `<button class="lab-chip" data-preset="${p.id}">${p.label}</button>`).join('')}
          </div>
          <button class="btn-primary" id="btn-publish-report" style="width:100%; margin-top:8px; padding:9px 12px; font-size:14px; min-height:40px;">
            Publish Biosphere Report
          </button>
        `;
        this.labActionsWrap.querySelectorAll<HTMLElement>('[data-preset]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.sound.playClick();
            this.model.applyLabPreset(btn.dataset.preset || '');
          });
        });
        this.labActionsWrap.querySelector('#btn-publish-report')?.addEventListener('click', () => {
          this.sound.playChime();
          this.model.publishLabReport();
        });
      }
    } else {
      this.labActionsWrap.style.display = 'none';
      delete this.labActionsWrap.dataset.built;
    }

    // Sliders sync
    // 1. Surface
    this.surfaceCard.classList.toggle('locked', !m.surfaceUnlocked);
    this.surfaceSlider.max = String(Math.max(1, m.maxSurfaceW));
    this.surfaceSlider.value = String(state.surfaceW);
    this.surfaceSlider.disabled = !m.surfaceUnlocked;
    this.surfaceMinus.disabled = !m.surfaceUnlocked;
    this.surfacePlus.disabled = !m.surfaceUnlocked;
    this.surfaceVal.textContent = m.surfaceUnlocked ? `${state.surfaceW} W/m²` : '0 W (Blocked)';
    this.surfaceTierEl.textContent = m.surfaceUnlocked ? state.surfaceTierLabel : 'Ice Blocks Starlight';
    this.surfaceTierEl.classList.toggle('dormant', !m.surfaceUnlocked || state.surfaceTier === 0);

    // 2. Ice Crust
    this.iceCard.classList.toggle('locked', !m.iceUnlocked);
    this.iceSlider.max = String(Math.max(10, Math.round(m.maxIceW * 1000)));
    this.iceSlider.value = String(Math.round(state.iceW * 1000));
    this.iceSlider.disabled = !m.iceUnlocked;
    this.iceMinus.disabled = !m.iceUnlocked;
    this.icePlus.disabled = !m.iceUnlocked;
    this.iceVal.textContent = m.iceUnlocked ? `${Math.round(state.iceW * 1000)} mW/m²` : 'Locked';
    this.iceTierEl.textContent = m.iceUnlocked ? state.iceTierLabel : 'Unlocks on Europa';
    this.iceTierEl.classList.toggle('dormant', !m.iceUnlocked || state.iceTier === 0);

    // 3. Tidal-Vent Seafloor
    this.ventsCard.classList.toggle('locked', !m.ventsUnlocked);
    this.ventsSlider.max = String(Math.max(10, Math.round(m.maxVentsW * 100)));
    this.ventsSlider.value = String(Math.round(state.ventsW * 100));
    this.ventsSlider.disabled = !m.ventsUnlocked;
    this.ventsMinus.disabled = !m.ventsUnlocked;
    this.ventsPlus.disabled = !m.ventsUnlocked;
    this.ventsVal.textContent = `${state.ventsW.toFixed(2)} W/m²`;
    this.ventsTierEl.textContent = state.ventsTierLabel;
    this.ventsTierEl.classList.toggle('dormant', state.ventsTier === 0);
  }

  public startTutorial(): void {
    this.tutorialActive = true;
    this.tutorialIndex = 0;
    this.activeModal = 'tutorial';
    this.modalBackdrop.classList.add('hidden');
    if (this.model.state.screen === 'playing') {
      this.gameplayHud.style.display = 'flex';
    }
    this.renderTutorialModal();
  }

  private renderTutorialModal(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    if (!step) {
      this.closeModal();
      return;
    }
    if (step.highlightZone === 'surface' || step.highlightZone === 'ice' || step.highlightZone === 'vents') {
      this.model.setActiveZone(step.highlightZone);
    } else {
      this.model.setActiveZone(null);
    }

    const isLast = this.tutorialIndex === TUTORIAL_STEPS.length - 1;
    const dots = TUTORIAL_STEPS.map(
      (_, idx) => `<span class="step-dot ${idx === this.tutorialIndex ? 'active' : ''}"></span>`
    ).join('');

    this.tutorialCoach.innerHTML = `
      <div class="modal-badge">${step.badge}</div>
      <h2 class="coach-title">${step.title}</h2>
      <p class="coach-body">${step.body}</p>
      <div class="coach-tip">${step.tip}</div>
      <div class="modal-actions">
        <div class="step-dots">${dots}</div>
        <div style="display:flex; gap:8px;">
          <button class="btn-secondary" id="tut-skip" style="min-height:36px; padding:6px 12px;">Skip</button>
          <button class="btn-primary" id="tut-next" style="padding:7px 16px; font-size:14px; min-height:36px;">
            ${isLast ? 'Got It!' : 'Next →'}
          </button>
        </div>
      </div>
    `;

    this.tutorialCoach.classList.remove('hidden');

    this.tutorialCoach.querySelector('#tut-skip')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModal();
    });

    this.tutorialCoach.querySelector('#tut-next')?.addEventListener('click', () => {
      this.sound.playClick();
      if (isLast) {
        this.closeModal();
      } else {
        this.tutorialIndex++;
        this.renderTutorialModal();
      }
    });
  }

  private showFullModal(): void {
    this.tutorialActive = false;
    this.tutorialCoach.classList.add('hidden');
    this.gameplayHud.style.display = 'none';
    this.modalBackdrop.classList.remove('hidden');
  }

  private triggerConceptPopupOnce(popupId: string): void {
    if (this.seenPopups.has(popupId)) return;
    const popup = CONCEPT_POPUPS[popupId];
    if (!popup) return;
    if (this.activeModal === 'tutorial' || this.activeModal === 'complete') return;

    this.seenPopups.add(popupId);
    this.activeConcept = popup;
    this.activeModal = 'concept';

    this.modalCard.innerHTML = `
      <div class="modal-badge">${popup.badge}</div>
      <h2 class="modal-title">${popup.title}</h2>
      <p class="modal-body">${popup.body}</p>
      <div class="modal-tip">${popup.tip}</div>
      <div class="modal-actions" style="justify-content:flex-end;">
        <button class="btn-primary" id="concept-ok" style="padding:10px 22px; font-size:15px; min-height:42px;">Got It!</button>
      </div>
    `;
    this.showFullModal();
    this.modalCard.querySelector('#concept-ok')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModal();
    });
  }

  private openGlossaryModal(focusTermId: string | null): void {
    this.activeModal = 'glossary';
    this.focusedGlossaryId = focusTermId;
    const entries = Object.values(GLOSSARY);
    entries.sort((a, b) => (a.id === focusTermId ? -1 : b.id === focusTermId ? 1 : 0));

    this.modalCard.innerHTML = `
      <div class="modal-badge">K-12 Astrobiology Glossary</div>
      <h2 class="modal-title">Plain-Language Science Guide</h2>
      <div class="glossary-grid">
        ${entries
          .map(
            (e) => `
          <div class="glossary-entry" style="${e.id === focusTermId ? 'border-color:#ffcc5c; background:rgba(255,204,92,0.1);' : ''}">
            <div class="glossary-term">${e.term}</div>
            <div class="glossary-def">${e.plainDefinition}</div>
            <div class="glossary-analogy">💡 ${e.analogy}</div>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="modal-actions" style="justify-content:flex-end;">
        <button class="btn-primary" id="glossary-close" style="padding:9px 22px; font-size:15px; min-height:42px;">Back to Model</button>
      </div>
    `;
    this.showFullModal();
    this.modalCard.querySelector('#glossary-close')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModal();
    });
  }

  private openWorldsModal(): void {
    this.activeModal = 'worlds';
    const currentIdx = this.model.state.missionIndex;
    const completed = this.model.state.completedMissions;

    this.modalCard.innerHTML = `
      <div class="modal-badge">Alien World Scenarios</div>
      <h2 class="modal-title">Choose a World to Model</h2>
      <div class="world-select-grid">
        ${MISSIONS.map((m) => {
          const isDone = completed.includes(m.id);
          return `
            <button class="world-option ${m.index === currentIdx ? 'active' : ''}" data-world-idx="${m.index}">
              <div class="world-option-title">
                ${m.index + 1}. ${m.name} — ${m.subtitle} ${isDone ? '✓' : ''}
              </div>
              <div class="world-option-desc">${m.description}</div>
            </button>
          `;
        }).join('')}
      </div>
      <div class="modal-actions" style="justify-content:flex-end;">
        <button class="btn-secondary" id="worlds-close">Close</button>
      </div>
    `;

    this.showFullModal();
    this.modalCard.querySelectorAll<HTMLElement>('[data-world-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.worldIdx);
        this.closeModal();
        this.model.selectMission(idx);
      });
    });
    this.modalCard.querySelector('#worlds-close')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModal();
    });
  }

  private openCompleteModal(mission: WorldMission): void {
    this.activeModal = 'complete';
    const hasNext = mission.index < MISSIONS.length - 1;
    const nextWorld = hasNext ? MISSIONS[mission.index + 1] : null;

    this.modalCard.innerHTML = `
      <div class="modal-badge">Mission Complete • +250 PTS</div>
      <h2 class="modal-title">${mission.name} Modeled!</h2>
      <p class="modal-body">${mission.completionTakeaway}</p>
      <div class="modal-tip">🌍 <strong>Real-World Connection:</strong> ${mission.realWorldLink}</div>
      <div class="modal-actions">
        <button class="btn-secondary" id="complete-stay">Keep Exploring</button>
        ${
          nextWorld
            ? `<button class="btn-primary" id="complete-next" style="padding:10px 20px; font-size:15px; min-height:42px;">Next: ${nextWorld.name} →</button>`
            : `<button class="btn-primary" id="complete-replay" style="padding:10px 20px; font-size:15px; min-height:42px;">Replay From World 1</button>`
        }
      </div>
    `;

    this.showFullModal();
    this.modalCard.querySelector('#complete-stay')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModal();
    });
    this.modalCard.querySelector('#complete-next')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModal();
      if (nextWorld) this.model.selectMission(nextWorld.index);
    });
    this.modalCard.querySelector('#complete-replay')?.addEventListener('click', () => {
      this.sound.playClick();
      this.closeModal();
      this.model.selectMission(0);
    });
  }

  public closeModal(): void {
    this.tutorialActive = false;
    this.activeModal = 'none';
    this.activeConcept = null;
    this.focusedGlossaryId = null;
    this.model.setActiveZone(null);
    this.tutorialCoach.classList.add('hidden');
    this.modalBackdrop.classList.add('hidden');
    if (this.model.state.screen === 'playing') {
      this.gameplayHud.style.display = 'flex';
    }
  }
}
