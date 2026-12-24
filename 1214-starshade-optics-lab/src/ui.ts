import { GLOSSARY_ITEMS, MISSIONS, WAVEFRONT_MODES } from './data';
import { getActiveMission } from './optics';
import { ExoplanetDef, SimulationState, WavefrontModeKey } from './types';

export interface UICallbacks {
  onLaunchLab: () => void;
  onSelectMission: (missionIndex: number) => void;
  onModeSliderChange: (key: WavefrontModeKey, value: number) => void;
  onAdvanceStage: (stage: 2 | 3) => void;
  onToggleCoronagraph: () => void;
  onToggleStarshade: () => void;
  onStarshadeSliderChange: (axis: 'x' | 'y', value: number) => void;
  onThrusterHold: (dx: number, dy: number) => void;
  onStartExposure: () => void;
  onDismissWizard: () => void;
  onSkipTutorials: () => void;
  onToggleGlossary: () => void;
  onToggleMute: () => void;
  onNextMission: () => void;
  onReplayMission: () => void;
  onAutoHint: () => void;
}

export class LabUI {
  private cb: UICallbacks;
  private sliderEls: Partial<Record<WavefrontModeKey, HTMLInputElement>> = {};
  private sliderValEls: Partial<Record<WavefrontModeKey, HTMLElement>> = {};
  private lastStageRendered: number = -1;
  private lastMissionRendered: number = -1;
  private lastWizardId: string | null = null;
  private lastPlanetId: string | null = null;

  constructor(callbacks: UICallbacks) {
    this.cb = callbacks;
    this.bindStaticListeners();
    this.populateGlossary();
    this.populateMissionMenu();
  }

  private el<T extends HTMLElement = HTMLElement>(id: string): T {
    return document.getElementById(id) as T;
  }

  private bindStaticListeners(): void {
    this.el('btn-launch').addEventListener('click', () => this.cb.onLaunchLab());
    this.el('btn-glossary').addEventListener('click', () => this.cb.onToggleGlossary());
    this.el('btn-glossary-close').addEventListener('click', () => this.cb.onToggleGlossary());
    this.el('btn-mute').addEventListener('click', () => this.cb.onToggleMute());

    this.el('btn-wizard-next').addEventListener('click', () => this.cb.onDismissWizard());
    this.el('btn-wizard-skip').addEventListener('click', () => this.cb.onSkipTutorials());

    this.el('btn-ao-lock').addEventListener('click', () => this.cb.onAdvanceStage(2));
    this.el('btn-ao-assist').addEventListener('click', () => this.cb.onAutoHint());

    this.el('btn-deploy-coronagraph').addEventListener('click', () => this.cb.onToggleCoronagraph());
    this.el('btn-deploy-starshade').addEventListener('click', () => this.cb.onToggleStarshade());
    this.el('btn-starshade-lock').addEventListener('click', () => this.cb.onAdvanceStage(3));

    const sxSlider = this.el<HTMLInputElement>('slider-shade-x');
    const sySlider = this.el<HTMLInputElement>('slider-shade-y');
    sxSlider.addEventListener('input', () =>
      this.cb.onStarshadeSliderChange('x', parseFloat(sxSlider.value))
    );
    sySlider.addEventListener('input', () =>
      this.cb.onStarshadeSliderChange('y', parseFloat(sySlider.value))
    );

    // Tactile thruster pad buttons (support press-and-hold on mouse & touch)
    const bindThruster = (id: string, dx: number, dy: number) => {
      const btn = this.el(id);
      const start = (e: Event) => {
        e.preventDefault();
        this.cb.onThrusterHold(dx, dy);
      };
      const stop = () => this.cb.onThrusterHold(0, 0);
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
      btn.addEventListener('pointercancel', stop);
    };
    bindThruster('btn-thrust-up', 0, -1);
    bindThruster('btn-thrust-down', 0, 1);
    bindThruster('btn-thrust-left', -1, 0);
    bindThruster('btn-thrust-right', 1, 0);

    this.el('btn-start-exposure').addEventListener('click', () => this.cb.onStartExposure());
    this.el('btn-next-mission').addEventListener('click', () => this.cb.onNextMission());
    this.el('btn-replay-mission').addEventListener('click', () => this.cb.onReplayMission());

    const missionSelect = this.el<HTMLSelectElement>('mission-select');
    missionSelect.addEventListener('change', () => {
      this.cb.onSelectMission(parseInt(missionSelect.value, 10) || 0);
    });
  }

  private populateGlossary(): void {
    const list = this.el('glossary-list');
    list.innerHTML = '';
    for (const item of GLOSSARY_ITEMS) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.innerHTML = `
        <div class="glossary-term-row">
          <span class="glossary-term">${item.term}</span>
          ${item.unit ? `<span class="glossary-unit">${item.unit}</span>` : ''}
        </div>
        <p class="glossary-def">${item.plainDef}</p>
        <p class="glossary-real"><strong>Real Observatory:</strong> ${item.realWorld}</p>
      `;
      list.appendChild(card);
    }
  }

  private populateMissionMenu(): void {
    const select = this.el<HTMLSelectElement>('mission-select');
    select.innerHTML = '';
    for (const m of MISSIONS) {
      const opt = document.createElement('option');
      opt.value = String(m.index);
      opt.textContent = `M${m.index + 1}: ${m.starName}`;
      select.appendChild(opt);
    }
  }

  private rebuildModeSliders(state: SimulationState): void {
    const mission = getActiveMission(state);
    const container = this.el('ao-sliders-container');
    container.innerHTML = '';
    this.sliderEls = {};
    this.sliderValEls = {};

    for (const key of mission.activeModes) {
      const def = WAVEFRONT_MODES[key];
      const row = document.createElement('div');
      row.className = 'slider-row';
      row.innerHTML = `
        <div class="slider-header">
          <span class="slider-label">${def.label}</span>
          <span class="slider-val" id="val-mode-${key}">0.00</span>
        </div>
        <input type="range" min="-1" max="1" step="0.02" value="${state.mirrorModes[key]}"
               id="slider-mode-${key}" class="optics-slider" aria-label="${def.label}" />
      `;
      container.appendChild(row);
      const input = row.querySelector('input') as HTMLInputElement;
      const valEl = row.querySelector('.slider-val') as HTMLElement;
      this.sliderEls[key] = input;
      this.sliderValEls[key] = valEl;
      input.addEventListener('input', () => {
        this.cb.onModeSliderChange(key, parseFloat(input.value));
      });
    }
  }

  public sync(state: SimulationState): void {
    const mission = getActiveMission(state);

    // Screen visibility
    this.el('title-overlay').classList.toggle('hidden', state.screen !== 'title');
    this.el('hud-root').classList.toggle('hidden', state.screen === 'title');
    this.el('mission-complete-overlay').classList.toggle(
      'hidden',
      state.screen !== 'mission_complete'
    );

    // Mute button icon/state
    const muteBtn = this.el('btn-mute');
    muteBtn.textContent = state.muted ? '🔇 Muted' : '🔊 Audio';
    muteBtn.setAttribute('aria-pressed', String(state.muted));

    // Glossary modal
    this.el('glossary-modal').classList.toggle('hidden', !state.glossaryOpen);

    if (state.screen === 'title') {
      return;
    }

    // Rebuild sliders when mission changes
    if (this.lastMissionRendered !== state.missionIndex) {
      this.lastMissionRendered = state.missionIndex;
      this.rebuildModeSliders(state);
      this.el<HTMLSelectElement>('mission-select').value = String(state.missionIndex);
      this.el('hud-star-subtitle').textContent = `${mission.starName} • ${mission.distanceLy} ly`;
    }

    // Update top telemetry readouts
    this.el('readout-contrast').innerHTML = `10<sup>-${state.contrastExp.toFixed(1)}</sup>`;
    this.el('readout-wavefront').textContent = `${Math.round(state.wavefrontErrorNm)} nm`;
    this.el('readout-offset').textContent = state.starshadeDeployed
      ? `${state.alignmentOffsetM.toFixed(1)} m`
      : 'STOWED';

    // Color-code telemetry health
    this.el('readout-wavefront').classList.toggle('metric-good', state.aoLocked);
    this.el('readout-contrast').classList.toggle(
      'metric-good',
      state.contrastExp >= mission.targetContrastExp
    );
    this.el('readout-offset').classList.toggle(
      'metric-good',
      state.starshadeDeployed && state.alignmentOffsetM <= 3.5
    );

    // Stage stepper pills
    for (let s = 1; s <= 3; s++) {
      const pill = this.el(`step-pill-${s}`);
      pill.classList.toggle('active', state.stage === s);
      pill.classList.toggle('done', state.stage > s);
    }

    // Show active stage control panel
    if (this.lastStageRendered !== state.stage) {
      this.lastStageRendered = state.stage;
      this.el('stage1-controls').classList.toggle('hidden', state.stage !== 1);
      this.el('stage2-controls').classList.toggle('hidden', state.stage !== 2);
      this.el('stage3-controls').classList.toggle('hidden', state.stage !== 3);
    }

    // Stage 1 updates
    if (state.stage === 1) {
      const strehlPct = Math.round(state.strehlRatio * 100);
      this.el('strehl-value').textContent = `${strehlPct}%`;
      this.el('strehl-bar-fill').style.width = `${strehlPct}%`;
      this.el('ao-target-note').textContent = state.aoLocked
        ? `Wavefront flat! (< ${mission.targetWavefrontNm} nm target)`
        : `Target: < ${mission.targetWavefrontNm} nm error`;

      const lockBtn = this.el<HTMLButtonElement>('btn-ao-lock');
      lockBtn.disabled = !state.aoLocked;
      lockBtn.textContent = state.aoLocked
        ? 'Lock Mirror → Stage 2'
        : `Flatten to < ${mission.targetWavefrontNm} nm`;

      for (const key of mission.activeModes) {
        const input = this.sliderEls[key];
        const valEl = this.sliderValEls[key];
        if (input && document.activeElement !== input) {
          input.value = String(Math.round(state.mirrorModes[key] * 100) / 100);
        }
        if (valEl) {
          valEl.textContent = state.mirrorModes[key].toFixed(2);
        }
      }
    }

    // Stage 2 updates
    if (state.stage === 2) {
      const corBtn = this.el('btn-deploy-coronagraph');
      corBtn.textContent = state.coronagraphDeployed
        ? '✓ Coronagraph Active'
        : '1. Deploy Coronagraph';
      corBtn.classList.toggle('btn-active', state.coronagraphDeployed);

      const shadeBtn = this.el('btn-deploy-starshade');
      shadeBtn.textContent = state.starshadeDeployed
        ? '✓ Starshade Deployed (50,000 km)'
        : '2. Deploy Petal Starshade';
      shadeBtn.classList.toggle('btn-active', state.starshadeDeployed);

      const sxSlider = this.el<HTMLInputElement>('slider-shade-x');
      const sySlider = this.el<HTMLInputElement>('slider-shade-y');
      if (document.activeElement !== sxSlider) sxSlider.value = String(Math.round(state.starshadeX));
      if (document.activeElement !== sySlider) sySlider.value = String(Math.round(state.starshadeY));
      sxSlider.disabled = !state.starshadeDeployed;
      sySlider.disabled = !state.starshadeDeployed;

      this.el('stage2-target-note').textContent = state.starshadeLocked
        ? `10⁻${state.contrastExp.toFixed(1)} Contrast Achieved! Ready to photograph.`
        : `Goal: Align Starshade ≤ 3.5 m & reach 10⁻${mission.targetContrastExp.toFixed(1)} contrast`;

      const lockBtn = this.el<HTMLButtonElement>('btn-starshade-lock');
      lockBtn.disabled = !state.starshadeLocked;
      lockBtn.textContent = state.starshadeLocked
        ? 'Lock Alignment → Stage 3'
        : 'Center Starshade on Star';
    }

    // Stage 3 updates
    if (state.stage === 3) {
      const expBtn = this.el<HTMLButtonElement>('btn-start-exposure');
      const pct = Math.round(state.exposureProgress * 100);
      this.el('exposure-bar-fill').style.width = `${pct}%`;

      if (state.exposureComplete) {
        expBtn.disabled = true;
        expBtn.textContent = '✓ Long Exposure Complete';
        this.el('stage3-status').textContent = `Discovered ${state.discoveredCount} / ${state.planets.length} exoplanets — tap glowing dots in viewport!`;
      } else if (state.isExposing) {
        expBtn.disabled = true;
        expBtn.textContent = `Integrating Photons... ${pct}%`;
        this.el('stage3-status').textContent = 'Collecting faint planetary light above noise floor...';
      } else {
        expBtn.disabled = false;
        expBtn.textContent = 'Start Long Exposure';
        this.el('stage3-status').textContent = 'Open camera shutter to reveal hidden orbiting worlds.';
      }

      this.syncPlanetLog(state);
    }

    // Concept Wizard pop-up
    const wizOverlay = this.el('wizard-overlay');
    if (state.activeWizard) {
      wizOverlay.classList.remove('hidden');
      if (this.lastWizardId !== state.activeWizard.id) {
        this.lastWizardId = state.activeWizard.id;
        this.el('wizard-badge').textContent = state.activeWizard.badge;
        this.el('wizard-title').textContent = state.activeWizard.title;
        this.el('wizard-body').textContent = state.activeWizard.body;
        this.el('wizard-analogy').textContent = state.activeWizard.analogy;
        this.el('wizard-tip').textContent = state.activeWizard.tip;
      }
    } else {
      wizOverlay.classList.add('hidden');
      this.lastWizardId = null;
    }

    // Mission Complete summary
    if (state.screen === 'mission_complete') {
      this.el('complete-title').textContent = `${mission.starName} Survey Complete!`;
      this.el('complete-stats').innerHTML = `
        <div><span>Exoplanets Confirmed</span><strong>${state.discoveredCount} / ${state.planets.length}</strong></div>
        <div><span>Peak Starlight Suppression</span><strong>10⁻${state.contrastExp.toFixed(1)}</strong></div>
        <div><span>Lab Score</span><strong>${state.score}</strong></div>
      `;
      const hasNext = state.missionIndex < MISSIONS.length - 1;
      this.el('btn-next-mission').textContent = hasNext
        ? `Next: ${MISSIONS[state.missionIndex + 1].starName}`
        : 'Survey All Systems Again';
    }
  }

  private syncPlanetLog(state: SimulationState): void {
    const listEl = this.el('planet-log-list');
    // Rebuild cleanly when discovery count or selection changes
    const sig = `${state.discoveredCount}:${state.selectedPlanetId ?? ''}:${state.exposureComplete}`;
    if (this.lastPlanetId === sig) return;
    this.lastPlanetId = sig;

    listEl.innerHTML = '';
    for (const p of state.planets) {
      const card = document.createElement('div');
      card.className = `planet-card ${p.discovered ? 'discovered' : 'locked'} ${
        state.selectedPlanetId === p.id ? 'selected' : ''
      }`;
      if (p.discovered) {
        card.innerHTML = `
          <div class="planet-card-head">
            <span class="planet-dot" style="background:${p.color};box-shadow:0 0 8px ${p.glowColor}"></span>
            <strong>${p.name}</strong>
            <span class="planet-au">${p.orbitAu} AU</span>
          </div>
          <div class="planet-type">${p.type} • ${p.habitability}</div>
          <div class="planet-fact">${p.fact}</div>
        `;
      } else {
        card.innerHTML = `
          <div class="planet-card-head">
            <span class="planet-dot unknown"></span>
            <strong>Unconfirmed Signal</strong>
            <span class="planet-au">??? AU</span>
          </div>
          <div class="planet-type">${
            state.exposureComplete
              ? 'Tap the pulsing blue ring in the telescope view to confirm.'
              : 'Run Long Exposure to detect this world.'
          }</div>
        `;
      }
      listEl.appendChild(card);
    }
  }
}

export function showDiscoveryToast(planet: ExoplanetDef): void {
  const toast = document.getElementById('discovery-toast');
  if (!toast) return;
  toast.innerHTML = `<strong>NEW EXOPLANET LOGGED:</strong> ${planet.name} — ${planet.type} (${planet.orbitAu} AU)`;
  toast.classList.remove('hidden');
  toast.classList.add('visible');
  window.clearTimeout((toast as unknown as { _tid?: number })._tid);
  (toast as unknown as { _tid?: number })._tid = window.setTimeout(() => {
    toast.classList.remove('visible');
    toast.classList.add('hidden');
  }, 3600);
}
