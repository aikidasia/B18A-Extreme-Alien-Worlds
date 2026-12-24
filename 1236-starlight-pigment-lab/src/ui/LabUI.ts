import { CONCEPTS, MISSIONS, PIGMENT_PRESETS } from '../data/science';
import {
  ConceptEntry,
  EvaluationResult,
  MissionConfig,
  PigmentCurve,
  SaveData,
  StarId,
} from '../types';
import { SpectrumCanvas } from './SpectrumCanvas';

export interface LabUICallbacks {
  onStartGame: () => void;
  onSelectMission: (id: StarId) => void;
  onPigmentChange: (key: keyof PigmentCurve, val: number) => void;
  onApplyPreset: (curve: PigmentCurve) => void;
  onToggleTest: () => void;
  onShieldShift: () => void;
  onToggleMute: () => void;
  onModalClosed: () => void;
  onTutorialDone: () => void;
}

const TUTORIAL_STEPS = [
  {
    step: 'STEP 1 OF 4 • READ THE SPECTRUM',
    text: 'Look at the glowing dashed curve! It shows what colors of light our host star emits—from UV to Infrared.',
    needsAction: false,
  },
  {
    step: 'STEP 2 OF 4 • TUNE LEAF PIGMENTS',
    text: 'Drag a point on the graph or move any Pigment Slider (or tap a Preset) to shape what light your alien leaf absorbs!',
    needsAction: true,
  },
  {
    step: 'STEP 3 OF 4 • RUN A GROWTH TEST',
    text: 'Great tuning! Now press RUN GROWTH TEST to turn on the Star Lamp and watch photons fuel your plant.',
    needsAction: true,
  },
  {
    step: 'STEP 4 OF 4 • WATCH BIOMASS GROW',
    text: 'Absorbed photons spark into green bio-energy while reflected photons bounce off—giving your plant its leaf color!',
    needsAction: false,
  },
];

export class LabUI {
  private cbs: LabUICallbacks;
  public spectrumCanvas: SpectrumCanvas;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private topBar = document.getElementById('top-bar')!;
  private labWorkspace = document.getElementById('lab-workspace')!;
  private missionTabsEl = document.getElementById('mission-tabs')!;
  private hudScoreEl = document.getElementById('hud-score')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;

  private starDot = document.getElementById('star-dot')!;
  private starName = document.getElementById('star-name')!;
  private starDesc = document.getElementById('star-desc')!;
  private flareBanner = document.getElementById('flare-banner')!;
  private leafSwatch = document.getElementById('leaf-swatch')!;
  private leafLabel = document.getElementById('leaf-label')!;
  private testTimer = document.getElementById('test-timer')!;
  private valGrowth = document.getElementById('val-growth')!;
  private barGrowth = document.getElementById('bar-growth')!;
  private valHealth = document.getElementById('val-health')!;
  private barHealth = document.getElementById('bar-health')!;
  private btnShieldShift = document.getElementById('btn-shield-shift') as HTMLButtonElement;
  private shieldHint = document.getElementById('shield-hint')!;

  private presetRow = document.getElementById('preset-row')!;
  private btnRunTest = document.getElementById('btn-run-test') as HTMLButtonElement;

  private sliders: Record<keyof PigmentCurve, HTMLInputElement>;
  private sliderLabels: Record<keyof PigmentCurve, HTMLElement>;

  private metricEnergy = document.getElementById('metric-energy')!;
  private metricUv = document.getElementById('metric-uv')!;
  private metricHeat = document.getElementById('metric-heat')!;

  private tutorialBar = document.getElementById('tutorial-bar')!;
  private tutorialStepEl = document.getElementById('tutorial-step')!;
  private tutorialTextEl = document.getElementById('tutorial-text')!;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  private modalOverlay = document.getElementById('modal-overlay')!;
  private modalCard = document.getElementById('modal-card')!;

  private tutorialIndex = -1;
  private isTouchDevice = false;

  constructor(cbs: LabUICallbacks) {
    this.cbs = cbs;
    this.isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

    const canvasEl = document.getElementById('spectrum-canvas') as HTMLCanvasElement;
    this.spectrumCanvas = new SpectrumCanvas(canvasEl, (key, val) => {
      this.cbs.onPigmentChange(key, val);
    });

    this.sliders = {
      uvShield: document.getElementById('sl-uv') as HTMLInputElement,
      blue: document.getElementById('sl-blue') as HTMLInputElement,
      green: document.getElementById('sl-green') as HTMLInputElement,
      red: document.getElementById('sl-red') as HTMLInputElement,
      ir: document.getElementById('sl-ir') as HTMLInputElement,
    };

    this.sliderLabels = {
      uvShield: document.getElementById('lbl-uv')!,
      blue: document.getElementById('lbl-blue')!,
      green: document.getElementById('lbl-green')!,
      red: document.getElementById('lbl-red')!,
      ir: document.getElementById('lbl-ir')!,
    };

    if (this.isTouchDevice) {
      this.shieldHint.textContent = '(TAP)';
    }

    this.buildPresetButtons();
    this.bindEvents();
  }

  private buildPresetButtons(): void {
    this.presetRow.innerHTML = '';
    for (const preset of PIGMENT_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.innerHTML = `<span class="leaf-swatch" style="background:${preset.swatch}; width:9px; height:9px;"></span>${preset.name}`;
      btn.addEventListener('click', () => {
        this.cbs.onApplyPreset({ ...preset.curve });
      });
      this.presetRow.appendChild(btn);
    }
  }

  private bindEvents(): void {
    this.btnStartGame.addEventListener('click', () => this.cbs.onStartGame());
    this.btnRunTest.addEventListener('click', () => this.cbs.onToggleTest());
    this.btnShieldShift.addEventListener('click', () => this.cbs.onShieldShift());
    this.btnMute.addEventListener('click', () => this.cbs.onToggleMute());
    this.btnGuide.addEventListener('click', () => this.openFieldGuide());

    for (const key of Object.keys(this.sliders) as Array<keyof PigmentCurve>) {
      this.sliders[key].addEventListener('input', () => {
        const val = Number(this.sliders[key].value);
        this.cbs.onPigmentChange(key, val);
      });
    }

    this.btnTutNext.addEventListener('click', () => this.advanceTutorial(true));
    this.btnTutSkip.addEventListener('click', () => this.endTutorial());
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.topBar.classList.add('hidden');
    this.labWorkspace.classList.add('hidden');
    this.tutorialBar.classList.add('hidden');
  }

  public showLab(): void {
    this.titleOverlay.classList.add('hidden');
    this.topBar.classList.remove('hidden');
    this.labWorkspace.classList.remove('hidden');
  }

  public renderMissionTabs(currentId: StarId, save: SaveData): void {
    this.missionTabsEl.innerHTML = '';
    for (const m of MISSIONS) {
      const unlocked = m.index <= save.unlockedIndex;
      const stars = save.bestStars[m.id] || 0;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mission-tab' + (m.id === currentId ? ' active' : '');
      btn.disabled = !unlocked;
      const starBadge = stars > 0 ? ` ${'★'.repeat(stars)}` : unlocked ? '' : ' 🔒';
      btn.innerHTML = `<span class="mission-dot" style="background:${m.starColorHex};"></span><span>${m.shortName}${starBadge}</span>`;
      btn.addEventListener('click', () => {
        if (unlocked) this.cbs.onSelectMission(m.id);
      });
      this.missionTabsEl.appendChild(btn);
    }
  }

  public updateMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
  }

  public updateScore(score: number): void {
    this.hudScoreEl.textContent = String(Math.round(score));
  }

  public updateMissionHeader(mission: MissionConfig): void {
    this.starDot.style.background = mission.starColorHex;
    this.starName.textContent = mission.name;
    this.starDesc.textContent = `${mission.starClass} • ${mission.temperatureK.toLocaleString()} K — ${mission.subtitle}`;
  }

  public syncSliders(curve: PigmentCurve): void {
    for (const key of Object.keys(this.sliders) as Array<keyof PigmentCurve>) {
      const v = Math.round(curve[key]);
      if (Number(this.sliders[key].value) !== v) {
        this.sliders[key].value = String(v);
      }
      this.sliderLabels[key].textContent = `${v}%`;
    }
  }

  public updateTelemetry(params: {
    evalRes: EvaluationResult;
    testing: boolean;
    biomass: number;
    health: number;
    timeRemaining: number;
    flarePhase: 'none' | 'warning' | 'active';
    shieldBoostActive: boolean;
    shieldCooldown: number;
  }): void {
    const { evalRes, testing, biomass, health, timeRemaining, flarePhase, shieldBoostActive, shieldCooldown } = params;

    this.leafSwatch.style.background = evalRes.leafHex;
    this.leafLabel.textContent = evalRes.leafColorName;

    const gPct = Math.min(100, Math.max(0, Math.round(biomass)));
    const hPct = Math.min(100, Math.max(0, Math.round(health)));
    this.valGrowth.textContent = `${gPct}%`;
    this.barGrowth.style.width = `${gPct}%`;
    this.valHealth.textContent = `${hPct}%`;
    this.barHealth.style.width = `${hPct}%`;
    this.barHealth.style.background =
      hPct < 35
        ? 'linear-gradient(90deg, #ef4444, #f97316)'
        : hPct < 65
        ? 'linear-gradient(90deg, #f59e0b, #eab308)'
        : 'linear-gradient(90deg, #39e58c, #a3e635)';

    this.testTimer.textContent = testing ? `${timeRemaining.toFixed(1)}s` : 'READY';

    // Metrics
    this.metricEnergy.textContent = `+${evalRes.netEnergyRate.toFixed(1)}/s`;
    this.metricEnergy.style.color =
      evalRes.netEnergyRate >= 7.2
        ? '#39e58c'
        : evalRes.netEnergyRate >= 4.5
        ? '#ffbe4f'
        : '#fb7185';

    this.metricUv.textContent = evalRes.uvRiskLevel;
    this.metricUv.style.color =
      evalRes.uvRiskLevel === 'SAFE'
        ? '#3ef0dc'
        : evalRes.uvRiskLevel === 'LOW'
        ? '#a3e635'
        : evalRes.uvRiskLevel === 'HIGH'
        ? '#ffbe4f'
        : '#ff4d6d';

    this.metricHeat.textContent = evalRes.heatStatus;
    this.metricHeat.style.color =
      evalRes.heatStatus === 'OPTIMAL'
        ? '#39e58c'
        : evalRes.heatStatus === 'SCARCE'
        ? '#60a5fa'
        : '#ff6b6b';

    // Flare alert banner
    if (testing && flarePhase !== 'none') {
      this.flareBanner.classList.remove('hidden');
      const titleEl = this.flareBanner.querySelector('.flare-banner-title')!;
      titleEl.textContent =
        flarePhase === 'warning' ? 'UV SOLAR FLARE INCOMING!' : 'UV FLARE STRIKING NOW!';
    } else {
      this.flareBanner.classList.add('hidden');
    }

    // Shield shift button
    this.btnShieldShift.disabled = !testing || shieldCooldown > 0;
    this.btnShieldShift.classList.toggle('urgent', testing && flarePhase !== 'none' && !shieldBoostActive);
    this.btnShieldShift.classList.toggle('active-shield', shieldBoostActive);

    const firstSpan = this.btnShieldShift.querySelector('span')!;
    if (shieldBoostActive) {
      firstSpan.textContent = 'UV SHIELD ACTIVE!';
    } else if (shieldCooldown > 0) {
      firstSpan.textContent = `RECHARGING (${shieldCooldown.toFixed(1)}s)`;
    } else {
      firstSpan.textContent = 'ACTIVATE UV SHIELD SHIFT';
    }

    // Run Test button
    this.btnRunTest.textContent = testing ? 'STOP GROWTH TEST' : 'RUN GROWTH TEST';
    this.btnRunTest.classList.toggle('running', testing);
  }

  // Interactive Tutorial
  public startTutorial(): void {
    this.tutorialIndex = 0;
    this.renderTutorialStep();
  }

  public notifyTutorialAction(action: 'pigment_tuned' | 'test_started'): void {
    if (this.tutorialIndex === 1 && action === 'pigment_tuned') {
      this.advanceTutorial(true);
    } else if (this.tutorialIndex === 2 && action === 'test_started') {
      this.advanceTutorial(true);
    }
  }

  private advanceTutorial(force: boolean): void {
    if (this.tutorialIndex < 0) return;
    if (!force && TUTORIAL_STEPS[this.tutorialIndex]?.needsAction) return;
    this.tutorialIndex += 1;
    if (this.tutorialIndex >= TUTORIAL_STEPS.length) {
      this.endTutorial();
    } else {
      this.renderTutorialStep();
    }
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    if (!step) {
      this.tutorialBar.classList.add('hidden');
      return;
    }
    this.tutorialBar.classList.remove('hidden');
    this.tutorialStepEl.textContent = step.step;
    this.tutorialTextEl.textContent = step.text;
    this.btnTutNext.textContent = this.tutorialIndex === TUTORIAL_STEPS.length - 1 ? 'Done' : 'Next';
    this.btnTutNext.classList.toggle('hidden', step.needsAction);
  }

  public endTutorial(): void {
    this.tutorialIndex = -1;
    this.tutorialBar.classList.add('hidden');
    this.cbs.onTutorialDone();
  }

  // Concept Pop-up Dialogue
  public showConceptModal(concept: ConceptEntry): void {
    this.modalCard.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/botanist_portrait.png" alt="Dr. Lin" />
        <div>
          <div class="modal-tag">${concept.tag}</div>
          <h2 class="modal-title">${concept.title}</h2>
        </div>
      </div>
      <p class="modal-body">${concept.body}</p>
      <div class="real-world-box">
        <strong>Real-World Astro-Botany</strong>
        ${concept.realWorld}
      </div>
      <div class="modal-btn-row">
        <button id="modal-close-btn" class="primary-btn" type="button" style="flex:0 0 auto; min-width:140px;">Got It!</button>
      </div>
    `;
    this.modalOverlay.classList.remove('hidden');
    document.getElementById('modal-close-btn')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  // Mission Complete / Scorched Summary Modal
  public showResultModal(params: {
    won: boolean;
    mission: MissionConfig;
    stars: number;
    scoreEarned: number;
    biomass: number;
    health: number;
    leafColorName: string;
    nextMissionId: StarId | null;
    onNext: () => void;
    onRetry: () => void;
  }): void {
    const starStr = params.won ? '★'.repeat(params.stars) + '☆'.repeat(3 - params.stars) : '☆☆☆';
    const title = params.won ? 'SPECIMEN THRIVED!' : 'SPECIMEN SCORCHED / STALLED';
    const tag = params.won ? `${params.mission.shortName} • GROWTH COMPLETE` : `${params.mission.shortName} • TRY ADJUSTING PIGMENTS`;
    const body = params.won
      ? `Your ${params.leafColorName} specimen thrived under ${params.mission.name}! You captured enough starlight to reach full bloom while keeping the leaves healthy.`
      : params.health <= 0
      ? `Intense UV radiation scorched your plant! Try raising the UV Shielding slider or triggering SHIELD SHIFT during solar flares.`
      : `Your plant didn't capture enough net energy before the test ended. Hint: ${params.mission.idealHint}`;

    this.modalCard.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/botanist_portrait.png" alt="Dr. Lin" />
        <div>
          <div class="modal-tag">${tag}</div>
          <h2 class="modal-title">${title}</h2>
        </div>
      </div>
      <div class="stars-display" style="color:${params.won ? '#ffbe4f' : '#64748b'};">${starStr}</div>
      <div class="result-stats">
        <div class="metric-card">
          <div class="metric-card-label">Biomass</div>
          <div class="metric-card-val" style="color:#39e58c;">${Math.round(params.biomass)}%</div>
        </div>
        <div class="metric-card">
          <div class="metric-card-label">Health</div>
          <div class="metric-card-val" style="color:#3ef0dc;">${Math.round(params.health)}%</div>
        </div>
        <div class="metric-card">
          <div class="metric-card-label">Score</div>
          <div class="metric-card-val" style="color:#ffbe4f;">+${params.scoreEarned}</div>
        </div>
      </div>
      <p class="modal-body">${body}</p>
      <div class="modal-btn-row">
        <button id="modal-retry-btn" class="secondary-btn" type="button">Tune Again</button>
        ${
          params.won && params.nextMissionId
            ? `<button id="modal-next-btn" class="primary-btn" type="button" style="flex:0 0 auto; min-width:160px;">Next Star →</button>`
            : ''
        }
      </div>
    `;
    this.modalOverlay.classList.remove('hidden');
    document.getElementById('modal-retry-btn')?.addEventListener('click', () => {
      this.closeModal();
      params.onRetry();
    });
    document.getElementById('modal-next-btn')?.addEventListener('click', () => {
      this.closeModal();
      params.onNext();
    });
  }

  public openFieldGuide(): void {
    const itemsHtml = Object.values(CONCEPTS)
      .map(
        (c) => `
        <div class="guide-item">
          <h4>${c.title}</h4>
          <p>${c.body}</p>
        </div>`
      )
      .join('');

    this.modalCard.innerHTML = `
      <div class="modal-header">
        <img class="modal-portrait" src="assets/sprites/botanist_portrait.png" alt="Dr. Lin" />
        <div>
          <div class="modal-tag">KEPLER-186F RESEARCH ARCHIVE</div>
          <h2 class="modal-title">Astro-Botany Field Guide</h2>
        </div>
      </div>
      <div class="guide-list">${itemsHtml}</div>
      <div class="modal-btn-row">
        <button id="modal-close-btn" class="primary-btn" type="button" style="flex:0 0 auto; min-width:130px;">Close Guide</button>
      </div>
    `;
    this.modalOverlay.classList.remove('hidden');
    document.getElementById('modal-close-btn')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  public isModalOpen(): boolean {
    return !this.modalOverlay.classList.contains('hidden');
  }

  public closeModal(): void {
    this.modalOverlay.classList.add('hidden');
    this.cbs.onModalClosed();
  }
}
