import EventEmitter from 'eventemitter3';
import {
  CARBON_THRESHOLD_CO,
  CONCEPTS,
  MISSIONS,
  SOLAR_CO,
  STAR_PRESETS,
  TUTORIAL_STEPS,
} from '../data/cosmochemistry';
import type {
  ConceptDef,
  LayerId,
  MissionDef,
  PlanetRecipe,
  RatioParams,
  SaveData,
  ZoneType,
} from '../types';

export interface LabUICallbacks {
  onStartGame: () => void;
  onParamsChange: (params: RatioParams) => void;
  onSynthesize: () => void;
  onSelectLayer: (layer: LayerId) => void;
  onToggleMute: () => boolean;
  onTutorialComplete: () => void;
  onSelectStarPreset: (co: number, mgsi: number, zone: ZoneType) => void;
  onClickAudio: () => void;
}

export class LabUI {
  private cb: LabUICallbacks;
  private events: EventEmitter;

  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private startBtn: HTMLButtonElement;

  private coSlider: HTMLInputElement;
  private mgsiSlider: HTMLInputElement;
  private coValEl: HTMLElement;
  private mgsiValEl: HTMLElement;
  private coTagEl: HTMLElement;
  private mgsiTagEl: HTMLElement;
  private zoneHabBtn: HTMLButtonElement;
  private zoneHotBtn: HTMLButtonElement;
  private synthBtn: HTMLButtonElement;

  private planetClassEl: HTMLElement;
  private planetTaglineEl: HTMLElement;
  private diamondStatEl: HTMLElement;
  private mineralBarsEl: HTMLElement;

  private layerTitleEl: HTMLElement;
  private layerFormulaEl: HTMLElement;
  private layerSummaryEl: HTMLElement;
  private layerWhyEl: HTMLElement;
  private layerFactEl: HTMLElement;
  private layerPills: NodeListOf<HTMLButtonElement>;

  private missionBadgeEl: HTMLElement;
  private missionTitleEl: HTMLElement;
  private missionGoalEl: HTMLElement;
  private scoreEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private btnSpectrum: HTMLButtonElement;
  private btnPhase: HTMLButtonElement;
  private btnGlossary: HTMLButtonElement;
  private btnHelp: HTMLButtonElement;

  private tutorialCard: HTMLElement;
  private tutStepBadge: HTMLElement;
  private tutTitle: HTMLElement;
  private tutBody: HTMLElement;
  private tutNextBtn: HTMLButtonElement;
  private tutSkipBtn: HTMLButtonElement;

  private conceptModal: HTMLElement;
  private conceptTag: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptDef: HTMLElement;
  private conceptHow: HTMLElement;
  private conceptAnalogy: HTMLElement;
  private conceptCloseBtn: HTMLButtonElement;

  private toolModal: HTMLElement;
  private toolModalTitle: HTMLElement;
  private toolModalBody: HTMLElement;
  private toolModalCloseBtn: HTMLButtonElement;

  private toastEl: HTMLElement;
  private toastTimer: number | null = null;

  private currentRecipe!: PlanetRecipe;
  private currentLayer: LayerId = 'mantle';
  private tutorialStep = -1;
  private activeTool: 'spectrum' | 'phase' | 'glossary' | null = null;
  private lastSave!: SaveData;

  constructor(events: EventEmitter, cb: LabUICallbacks) {
    this.events = events;
    this.cb = cb;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudRoot = document.getElementById('hud-root')!;
    this.startBtn = document.getElementById('btn-start') as HTMLButtonElement;

    this.coSlider = document.getElementById('slider-co') as HTMLInputElement;
    this.mgsiSlider = document.getElementById('slider-mgsi') as HTMLInputElement;
    this.coValEl = document.getElementById('val-co')!;
    this.mgsiValEl = document.getElementById('val-mgsi')!;
    this.coTagEl = document.getElementById('tag-co')!;
    this.mgsiTagEl = document.getElementById('tag-mgsi')!;
    this.zoneHabBtn = document.getElementById('btn-zone-hab') as HTMLButtonElement;
    this.zoneHotBtn = document.getElementById('btn-zone-hot') as HTMLButtonElement;
    this.synthBtn = document.getElementById('btn-synthesize') as HTMLButtonElement;

    this.planetClassEl = document.getElementById('planet-class-name')!;
    this.planetTaglineEl = document.getElementById('planet-class-tagline')!;
    this.diamondStatEl = document.getElementById('diamond-stat')!;
    this.mineralBarsEl = document.getElementById('mineral-bars')!;

    this.layerTitleEl = document.getElementById('layer-title')!;
    this.layerFormulaEl = document.getElementById('layer-formula')!;
    this.layerSummaryEl = document.getElementById('layer-summary')!;
    this.layerWhyEl = document.getElementById('layer-why')!;
    this.layerFactEl = document.getElementById('layer-fact')!;
    this.layerPills = document.querySelectorAll('.layer-pill');

    this.missionBadgeEl = document.getElementById('mission-badge')!;
    this.missionTitleEl = document.getElementById('mission-title')!;
    this.missionGoalEl = document.getElementById('mission-goal')!;
    this.scoreEl = document.getElementById('score-val')!;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnSpectrum = document.getElementById('btn-tool-spectrum') as HTMLButtonElement;
    this.btnPhase = document.getElementById('btn-tool-phase') as HTMLButtonElement;
    this.btnGlossary = document.getElementById('btn-tool-glossary') as HTMLButtonElement;
    this.btnHelp = document.getElementById('btn-help') as HTMLButtonElement;

    this.tutorialCard = document.getElementById('tutorial-card')!;
    this.tutStepBadge = document.getElementById('tut-step-badge')!;
    this.tutTitle = document.getElementById('tut-title')!;
    this.tutBody = document.getElementById('tut-body')!;
    this.tutNextBtn = document.getElementById('btn-tut-next') as HTMLButtonElement;
    this.tutSkipBtn = document.getElementById('btn-tut-skip') as HTMLButtonElement;

    this.conceptModal = document.getElementById('concept-modal')!;
    this.conceptTag = document.getElementById('concept-tag')!;
    this.conceptTitle = document.getElementById('concept-title')!;
    this.conceptDef = document.getElementById('concept-def')!;
    this.conceptHow = document.getElementById('concept-how')!;
    this.conceptAnalogy = document.getElementById('concept-analogy')!;
    this.conceptCloseBtn = document.getElementById('btn-concept-close') as HTMLButtonElement;

    this.toolModal = document.getElementById('tool-modal')!;
    this.toolModalTitle = document.getElementById('tool-modal-title')!;
    this.toolModalBody = document.getElementById('tool-modal-body')!;
    this.toolModalCloseBtn = document.getElementById('btn-tool-close') as HTMLButtonElement;

    this.toastEl = document.getElementById('lab-toast')!;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => {
      this.cb.onStartGame();
    });

    const emitRatios = () => {
      const co = parseFloat(this.coSlider.value);
      const mgsi = parseFloat(this.mgsiSlider.value);
      const zone: ZoneType = this.zoneHotBtn.classList.contains('active') ? 'hot' : 'habitable';
      this.cb.onParamsChange({ co, mgsi, zone });
    };

    this.coSlider.addEventListener('input', emitRatios);
    this.mgsiSlider.addEventListener('input', emitRatios);

    this.zoneHabBtn.addEventListener('click', () => {
      this.cb.onClickAudio();
      this.zoneHabBtn.classList.add('active');
      this.zoneHotBtn.classList.remove('active');
      emitRatios();
    });

    this.zoneHotBtn.addEventListener('click', () => {
      this.cb.onClickAudio();
      this.zoneHotBtn.classList.add('active');
      this.zoneHabBtn.classList.remove('active');
      emitRatios();
    });

    this.synthBtn.addEventListener('click', () => {
      this.cb.onSynthesize();
    });

    this.layerPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const layer = pill.dataset.layer as LayerId;
        if (layer) this.cb.onSelectLayer(layer);
      });
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.updateMuteButton(muted);
    });

    this.btnHelp.addEventListener('click', () => {
      this.cb.onClickAudio();
      this.startTutorial();
    });

    this.btnSpectrum.addEventListener('click', () => {
      this.cb.onClickAudio();
      if (!this.lastSave?.unlockedSpectrum) {
        this.showToast('Complete Mission 2 (Cross the Carbon Threshold) to unlock the Spectrum Analyzer!');
        return;
      }
      this.openToolModal('spectrum');
    });

    this.btnPhase.addEventListener('click', () => {
      this.cb.onClickAudio();
      if (!this.lastSave?.unlockedPhase) {
        this.showToast('Complete Mission 3 (Diamond-Mantle World) to unlock the Mineral Phase Diagram!');
        return;
      }
      this.openToolModal('phase');
    });

    this.btnGlossary.addEventListener('click', () => {
      this.cb.onClickAudio();
      this.openToolModal('glossary');
    });

    this.tutNextBtn.addEventListener('click', () => {
      this.cb.onClickAudio();
      this.advanceTutorial();
    });

    this.tutSkipBtn.addEventListener('click', () => {
      this.cb.onClickAudio();
      this.endTutorial();
    });

    this.conceptCloseBtn.addEventListener('click', () => {
      this.cb.onClickAudio();
      this.conceptModal.classList.add('hidden');
    });

    this.toolModalCloseBtn.addEventListener('click', () => {
      this.cb.onClickAudio();
      this.activeTool = null;
      this.toolModal.classList.add('hidden');
    });

    // Keyboard shortcuts for desktop accessibility
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.conceptModal.classList.add('hidden');
        this.toolModal.classList.add('hidden');
        this.activeTool = null;
      }
    });
  }

  public setReady(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'Start Lab';
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');
  }

  public updateMuteButton(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.title = muted ? 'Unmute Audio' : 'Mute Audio';
  }

  public renderRecipe(recipe: PlanetRecipe, selectedLayer: LayerId): void {
    this.currentRecipe = recipe;
    this.currentLayer = selectedLayer;
    const { co, mgsi, zone } = recipe.params;

    this.coSlider.value = co.toFixed(2);
    this.mgsiSlider.value = mgsi.toFixed(2);
    this.coValEl.textContent = co.toFixed(2);
    this.mgsiValEl.textContent = mgsi.toFixed(2);

    this.zoneHabBtn.classList.toggle('active', zone === 'habitable');
    this.zoneHotBtn.classList.toggle('active', zone === 'hot');

    // Regime tag on C/O readout
    if (recipe.regime === 'carbon') {
      this.coTagEl.textContent = 'Carbon World';
      this.coTagEl.className = 'ratio-chip carbon';
    } else if (recipe.regime === 'transition') {
      this.coTagEl.textContent = 'Transition Zone';
      this.coTagEl.className = 'ratio-chip transition';
    } else {
      this.coTagEl.textContent = Math.abs(co - SOLAR_CO) <= 0.05 ? 'Solar Silicate' : 'Silicate Rock';
      this.coTagEl.className = 'ratio-chip silicate';
    }

    // Mg/Si tag
    if (mgsi >= 1.25) {
      this.mgsiTagEl.textContent = 'Olivine-Rich';
      this.mgsiTagEl.className = 'ratio-chip olivine';
    } else if (mgsi <= 0.85) {
      this.mgsiTagEl.textContent = 'Pyroxene-Rich';
      this.mgsiTagEl.className = 'ratio-chip pyroxene';
    } else {
      this.mgsiTagEl.textContent = 'Balanced Mantle';
      this.mgsiTagEl.className = 'ratio-chip balanced';
    }

    this.planetClassEl.textContent = recipe.planetClass;
    this.planetTaglineEl.textContent = recipe.tagline;

    if (recipe.diamondThicknessKm > 0) {
      this.diamondStatEl.textContent = `💎 Diamond Mantle: ~${recipe.diamondThicknessKm} km`;
      this.diamondStatEl.className = 'diamond-pill active';
    } else {
      this.diamondStatEl.textContent = `🪨 Quartz Crust: ~${recipe.quartzPercent}% SiO₂`;
      this.diamondStatEl.className = 'diamond-pill silicate';
    }

    // Mineral breakdown stacked bar
    this.mineralBarsEl.innerHTML = recipe.minerals
      .map(
        (m) => `
        <div class="mineral-chip">
          <span class="mineral-dot" style="background:${m.color}"></span>
          <span class="mineral-name">${m.name}</span>
          <span class="mineral-pct">${m.percent}%</span>
        </div>`
      )
      .join('');

    this.renderLayerCard(recipe, selectedLayer);

    // If Spectrum or Phase modal is open, keep it live-synced!
    if (this.activeTool === 'spectrum') {
      this.drawSpectrumCanvas();
    } else if (this.activeTool === 'phase') {
      this.drawPhaseDiagramCanvas();
    }
  }

  public renderLayerCard(recipe: PlanetRecipe, layer: LayerId): void {
    this.currentLayer = layer;
    const info = recipe.layers[layer];
    this.layerTitleEl.textContent = `${info.title} — ${info.mineralHeadline}`;
    this.layerFormulaEl.textContent = info.formula;
    this.layerFormulaEl.style.borderColor = info.badgeColor;
    this.layerFormulaEl.style.color = info.badgeColor;
    this.layerSummaryEl.textContent = info.summary;
    this.layerWhyEl.textContent = info.whyItFormed;
    this.layerFactEl.textContent = info.realWorldFact;

    this.layerPills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.layer === layer);
    });
  }

  public renderProgress(save: SaveData, activeMission: MissionDef | null): void {
    this.lastSave = save;
    this.scoreEl.textContent = `${save.score} pts`;

    if (activeMission) {
      this.missionBadgeEl.textContent = `MISSION ${activeMission.number}/${MISSIONS.length}`;
      this.missionTitleEl.textContent = activeMission.title;
      this.missionGoalEl.textContent = activeMission.shortGoal;
    } else {
      this.missionBadgeEl.textContent = 'FREE FORGE';
      this.missionTitleEl.textContent = 'Master Cosmochemist!';
      this.missionGoalEl.textContent = 'All 5 missions complete — experiment freely!';
    }

    this.btnSpectrum.classList.toggle('locked', !save.unlockedSpectrum);
    this.btnSpectrum.textContent = save.unlockedSpectrum ? '🌈 Spectrum' : '🔒 Spectrum';

    this.btnPhase.classList.toggle('locked', !save.unlockedPhase);
    this.btnPhase.textContent = save.unlockedPhase ? '🗺 Phase Map' : '🔒 Phase Map';
  }

  public startTutorial(): void {
    this.tutorialStep = 0;
    this.renderTutorialStep();
  }

  public getTutorialStep(): number {
    return this.tutorialStep;
  }

  private advanceTutorial(): void {
    if (this.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
      this.endTutorial();
    } else {
      this.tutorialStep += 1;
      this.renderTutorialStep();
    }
  }

  public endTutorial(): void {
    this.tutorialStep = -1;
    this.clearTutorialHighlights();
    this.tutorialCard.classList.add('hidden');
    this.cb.onTutorialComplete();
  }

  private clearTutorialHighlights(): void {
    document.querySelectorAll('.tut-highlight').forEach((el) => el.classList.remove('tut-highlight'));
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialStep];
    if (!step) return;
    this.clearTutorialHighlights();
    this.tutorialCard.classList.remove('hidden');
    this.tutStepBadge.textContent = `GUIDE ${this.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutNextBtn.textContent =
      this.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Forging!' : 'Next →';

    const target = document.querySelector(step.targetSelector);
    if (target) {
      target.classList.add('tut-highlight');
    }
  }

  public showConceptPopup(concept: ConceptDef): void {
    // Do not interrupt active tutorial card; queue or show cleanly
    if (this.tutorialStep >= 0) return;
    this.conceptTag.textContent = concept.tag;
    this.conceptTitle.textContent = concept.title;
    this.conceptDef.textContent = concept.plainDefinition;
    this.conceptHow.textContent = concept.howItWorks;
    this.conceptAnalogy.textContent = concept.kitchenAnalogy;
    this.conceptModal.classList.remove('hidden');
  }

  public showToast(msg: string, isSuccess = false): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.toggle('success', isSuccess);
    this.toastEl.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 3400);
  }

  private openToolModal(tool: 'spectrum' | 'phase' | 'glossary'): void {
    this.activeTool = tool;
    this.toolModal.classList.remove('hidden');

    if (tool === 'spectrum') {
      this.toolModalTitle.textContent = '🌈 Stellar Spectrum Analyzer';
      this.toolModalBody.innerHTML = `
        <p class="tool-intro">Astronomers measure a star's <strong>C/O</strong> and <strong>Mg/Si</strong> ratios from dark absorption lines in its starlight. Select a real star below to load its nebula recipe into the Forge!</p>
        <div class="spectrum-wrap">
          <canvas id="spectrum-canvas" width="540" height="120"></canvas>
          <div class="spectrum-axis">
            <span>400 nm (Violet)</span>
            <span>518 nm Mg</span>
            <span>615 nm O</span>
            <span>658 nm C</span>
            <span>700 nm (Red)</span>
          </div>
        </div>
        <div class="star-preset-grid">
          ${STAR_PRESETS.map(
            (s) => `
            <button class="star-preset-btn" data-star="${s.id}">
              <div class="star-preset-top">
                <strong>${s.name}</strong>
                <span>C/O ${s.co.toFixed(2)} · Mg/Si ${s.mgsi.toFixed(2)}</span>
              </div>
              <div class="star-preset-note">${s.note}</div>
            </button>`
          ).join('')}
        </div>
      `;
      this.drawSpectrumCanvas();
      this.toolModalBody.querySelectorAll('.star-preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.star;
          const preset = STAR_PRESETS.find((s) => s.id === id);
          if (preset) {
            this.cb.onClickAudio();
            this.cb.onSelectStarPreset(preset.co, preset.mgsi, preset.zone);
            this.showToast(`Loaded ${preset.name} ratios into the Nebula Forge!`, true);
            this.activeTool = null;
            this.toolModal.classList.add('hidden');
          }
        });
      });
    } else if (tool === 'phase') {
      this.toolModalTitle.textContent = '🗺 Cosmochemistry Mineral Phase Diagram';
      this.toolModalBody.innerHTML = `
        <p class="tool-intro">This scientific map plots <strong>C/O Ratio</strong> (left to right) against <strong>Mg/Si Ratio</strong> (bottom to top). <strong>Tap anywhere on the chart</strong> to dial your nebula straight to that mineral zone!</p>
        <div class="phase-wrap">
          <canvas id="phase-canvas" width="520" height="270"></canvas>
        </div>
      `;
      this.drawPhaseDiagramCanvas();
      const canvas = document.getElementById('phase-canvas') as HTMLCanvasElement | null;
      if (canvas) {
        canvas.addEventListener('click', (ev) => {
          const rect = canvas.getBoundingClientRect();
          const nx = (ev.clientX - rect.left) / rect.width;
          const ny = (ev.clientY - rect.top) / rect.height;
          // Plot margins match drawPhaseDiagramCanvas
          const padL = 52 / 520;
          const padR = 18 / 520;
          const padT = 18 / 270;
          const padB = 38 / 270;
          const u = Math.max(0, Math.min(1, (nx - padL) / (1 - padL - padR)));
          const v = Math.max(0, Math.min(1, 1 - (ny - padT) / (1 - padT - padB)));
          const co = Math.round((0.30 + u * 0.90) * 100) / 100;
          const mgsi = Math.round((0.60 + v * 1.00) * 100) / 100;
          this.cb.onClickAudio();
          this.cb.onSelectStarPreset(co, mgsi, this.currentRecipe.params.zone);
          this.drawPhaseDiagramCanvas();
        });
      }
    } else {
      this.toolModalTitle.textContent = '📖 Cosmochemistry Field Guide';
      const seen = new Set(this.lastSave?.seenConcepts ?? []);
      this.toolModalBody.innerHTML = `
        <p class="tool-intro">Plain-language K–12 glossary of every planetary chemistry rule and mineral you have discovered.</p>
        <div class="glossary-list">
          ${Object.values(CONCEPTS)
            .map((c) => {
              const unlocked = seen.has(c.id);
              return `
                <div class="glossary-item ${unlocked ? '' : 'locked'}">
                  <div class="glossary-tag">${c.tag}</div>
                  <h4>${unlocked ? c.title : '🔒 Undiscovered Concept'}</h4>
                  <p>${unlocked ? c.plainDefinition : 'Keep experimenting with C/O, Mg/Si, and missions to discover this concept!'}</p>
                  ${unlocked ? `<p class="glossary-analogy">💡 <em>${c.kitchenAnalogy}</em></p>` : ''}
                </div>`;
            })
            .join('')}
        </div>
      `;
    }
  }

  private drawSpectrumCanvas(): void {
    const canvas = document.getElementById('spectrum-canvas') as HTMLCanvasElement | null;
    if (!canvas || !this.currentRecipe) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const { co, mgsi } = this.currentRecipe.params;

    // Continuous rainbow stellar spectrum
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0.0, '#4d28b5');
    grad.addColorStop(0.18, '#2866e8');
    grad.addColorStop(0.36, '#23c4c4');
    grad.addColorStop(0.52, '#4ad64a');
    grad.addColorStop(0.68, '#f0dc32');
    grad.addColorStop(0.84, '#f27824');
    grad.addColorStop(1.0, '#b51d2a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Draw dark element absorption lines scaled by current C/O and Mg/Si
    const lines = [
      { x: 0.22, label: 'Si I', strength: Math.max(0.25, 1.0 - (mgsi - 0.6) * 0.55) },
      { x: 0.39, label: 'Mg I', strength: Math.min(1.0, 0.30 + (mgsi - 0.6) * 0.68) },
      { x: 0.57, label: 'O I', strength: Math.max(0.18, 1.05 - co * 0.68) },
      { x: 0.72, label: 'O I', strength: Math.max(0.18, 1.0 - co * 0.65) },
      { x: 0.86, label: 'C I', strength: Math.min(1.0, 0.15 + (co - 0.25) * 0.88) },
      { x: 0.91, label: 'C₂', strength: Math.min(1.0, Math.max(0.05, (co - 0.62) * 1.45)) },
    ];

    for (const l of lines) {
      const px = l.x * W;
      const lw = 2 + l.strength * 7;
      ctx.fillStyle = `rgba(6, 10, 22, ${0.45 + l.strength * 0.52})`;
      ctx.fillRect(px - lw / 2, 0, lw, H);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(l.label, px, 18);
    }
  }

  private drawPhaseDiagramCanvas(): void {
    const canvas = document.getElementById('phase-canvas') as HTMLCanvasElement | null;
    if (!canvas || !this.currentRecipe) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const padL = 52;
    const padR = 18;
    const padT = 18;
    const padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xOfCo = (co: number) => padL + ((co - 0.30) / 0.90) * plotW;
    const yOfMgSi = (mgsi: number) => padT + (1 - (mgsi - 0.60) / 1.00) * plotH;

    ctx.fillStyle = '#0a1224';
    ctx.fillRect(0, 0, W, H);

    const x75 = xOfCo(0.75);
    const x85 = xOfCo(0.85);
    const y10 = yOfMgSi(1.05);

    // Region fills
    // Silicate Olivine-Rich (top-left)
    ctx.fillStyle = 'rgba(72, 168, 108, 0.32)';
    ctx.fillRect(padL, padT, x75 - padL, y10 - padT);
    // Silicate Pyroxene-Rich (bottom-left)
    ctx.fillStyle = 'rgba(214, 118, 62, 0.34)';
    ctx.fillRect(padL, y10, x75 - padL, padT + plotH - y10);
    // Hybrid Transition (center band)
    ctx.fillStyle = 'rgba(224, 178, 72, 0.32)';
    ctx.fillRect(x75, padT, x85 - x75, plotH);
    // Carbon Diamond World (right)
    ctx.fillStyle = 'rgba(64, 214, 224, 0.30)';
    ctx.fillRect(x85, padT, padL + plotW - x85, plotH);

    // 0.80 Carbon Threshold dashed line
    const x80 = xOfCo(CARBON_THRESHOLD_CO);
    ctx.strokeStyle = '#ffdf75';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x80, padT);
    ctx.lineTo(x80, padT + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Region labels
    ctx.fillStyle = '#e7f4ff';
    ctx.font = 'bold 12px ChakraPetch, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OLIVINE SILICATE', (padL + x75) / 2, padT + 42);
    ctx.fillText('PYROXENE / QUARTZ', (padL + x75) / 2, y10 + 54);
    ctx.fillText('DIAMOND & SiC', (x85 + padL + plotW) / 2, padT + plotH * 0.5);

    // Plot Solar marker
    const sx = xOfCo(SOLAR_CO);
    const sy = yOfMgSi(1.05);
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 11px SpaceMono, monospace';
    ctx.fillText('☀ Sun', sx, sy - 9);

    // Plot Current Recipe crosshair
    const px = xOfCo(this.currentRecipe.params.co);
    const py = yOfMgSi(this.currentRecipe.params.mgsi);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#72efdd';
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();

    // Axes & labels
    ctx.strokeStyle = '#6c85b0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(padL, padT, plotW, plotH);

    ctx.fillStyle = '#b9cde8';
    ctx.font = '12px SpaceMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('C/O Ratio (0.30 → 1.20)   [0.80 = Carbon Threshold]', padL + plotW / 2, H - 10);

    ctx.save();
    ctx.translate(16, padT + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Mg/Si (0.60 → 1.60)', 0, 0);
    ctx.restore();
  }
}
