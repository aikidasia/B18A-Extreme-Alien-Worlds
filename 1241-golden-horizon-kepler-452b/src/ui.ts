import { CONCEPT_CARDS, GLOSSARY_LIST, TUTORIAL_STEPS } from './education';
import { RADIATOR_COST, MAGNETIC_COST } from './simulation';
import type { ClimateState, SaveData } from './types';

export interface UIActions {
  onStartGame: () => void;
  onRestartGame: () => void;
  onTogglePause: () => void;
  onSetSpeed: (speed: 1 | 2) => void;
  onStepEpoch: () => void;
  onAlbedoChange: (val: number) => void;
  onRetentionChange: (val: number) => void;
  onDeployRadiator: () => void;
  onToggleOverdrive: () => void;
  onMagneticPulse: () => void;
  onResonantFlash: () => void;
  onToggleMute: () => boolean;
  onModalStateChange: (open: boolean) => void;
}

export class HorizonUI {
  private actions: UIActions;

  private titleScreen = document.getElementById('title-screen')!;
  private titleBest = document.getElementById('title-best-record')!;
  private uiLayer = document.getElementById('ui-layer')!;
  private modalBackdrop = document.getElementById('edu-modal-backdrop')!;
  private modalCard = document.getElementById('edu-modal-card')!;

  private hudAge = document.getElementById('hud-age')!;
  private hudLum = document.getElementById('hud-lum')!;
  private hudTemp = document.getElementById('hud-temp')!;
  private hudEnergy = document.getElementById('hud-energy')!;
  private hudBalanceLabel = document.getElementById('hud-balance-label')!;
  private hudFulcrumMarker = document.getElementById('hud-fulcrum-marker')!;
  private hudOceanVal = document.getElementById('hud-ocean-val')!;
  private hudOceanFill = document.getElementById('hud-ocean-fill')!;
  private alertBanner = document.getElementById('alert-banner')!;

  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnSpeed1 = document.getElementById('btn-speed-1x') as HTMLButtonElement;
  private btnSpeed2 = document.getElementById('btn-speed-2x') as HTMLButtonElement;
  private btnStepEpoch = document.getElementById('btn-step-epoch') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private sliderAlbedo = document.getElementById('slider-albedo') as HTMLInputElement;
  private lblAlbedo = document.getElementById('lbl-albedo')!;
  private sliderRetention = document.getElementById('slider-retention') as HTMLInputElement;
  private lblRetention = document.getElementById('lbl-retention')!;

  private btnRadiator = document.getElementById('btn-radiator') as HTMLButtonElement;
  private lblRadiator = document.getElementById('lbl-radiator')!;
  private subRadiator = document.getElementById('sub-radiator')!;
  private btnOverdrive = document.getElementById('btn-overdrive') as HTMLButtonElement;
  private subOverdrive = document.getElementById('sub-overdrive')!;
  private btnMagPulse = document.getElementById('btn-mag-pulse') as HTMLButtonElement;
  private subMagPulse = document.getElementById('sub-mag-pulse')!;
  private btnResonant = document.getElementById('btn-resonant-flash') as HTMLButtonElement;
  private subResonant = document.getElementById('sub-resonant-flash')!;

  private modalOpen = false;
  private tutorialIndex = 0;

  constructor(actions: UIActions) {
    this.actions = actions;
    this.bindEvents();
  }

  private bindEvents(): void {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.actions.onStartGame();
    });

    document.getElementById('btn-title-glossary')?.addEventListener('click', () => {
      this.openGlossary();
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.openGlossary();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.actions.onToggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'Sound';
    });

    this.btnPause.addEventListener('click', () => this.actions.onTogglePause());
    this.btnSpeed1.addEventListener('click', () => this.actions.onSetSpeed(1));
    this.btnSpeed2.addEventListener('click', () => this.actions.onSetSpeed(2));
    this.btnStepEpoch.addEventListener('click', () => this.actions.onStepEpoch());

    this.sliderAlbedo.addEventListener('input', () => {
      const val = Number(this.sliderAlbedo.value);
      this.lblAlbedo.textContent = `${val}%`;
      this.actions.onAlbedoChange(val);
    });

    this.sliderRetention.addEventListener('input', () => {
      const val = Number(this.sliderRetention.value);
      this.lblRetention.textContent = `${val}%`;
      this.actions.onRetentionChange(val);
    });

    this.btnRadiator.addEventListener('click', () => this.actions.onDeployRadiator());
    this.btnOverdrive.addEventListener('click', () => this.actions.onToggleOverdrive());
    this.btnMagPulse.addEventListener('click', () => this.actions.onMagneticPulse());
    this.btnResonant.addEventListener('click', () => this.actions.onResonantFlash());
  }

  public setSavedRecord(save: SaveData): void {
    if (save.bestScore > 0) {
      this.titleBest.classList.remove('hidden');
      this.titleBest.textContent = `Best Run: ${save.bestAgeGyr.toFixed(2)} Gyr · ${Math.round(save.bestOceanPct)}% Ocean Saved · Score ${save.bestScore}`;
    }
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Muted' : 'Sound';
  }

  public showTitle(): void {
    this.titleScreen.classList.remove('hidden');
    this.uiLayer.classList.add('hidden');
    this.closeModal();
  }

  public showPlaying(): void {
    this.titleScreen.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
  }

  public isModalOpen(): boolean {
    return this.modalOpen;
  }

  public closeModal(): void {
    this.modalOpen = false;
    this.modalBackdrop.classList.add('hidden');
    this.actions.onModalStateChange(false);
  }

  public openTutorial(stepIndex = 0): void {
    this.tutorialIndex = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, stepIndex));
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    const isLast = this.tutorialIndex === TUTORIAL_STEPS.length - 1;

    this.modalCard.innerHTML = `
      <div class="edu-header">
        <img class="edu-portrait" src="assets/sprites/futurist_guide.png" alt="Stellar-Climate Futurist Guide" />
        <div>
          <div class="edu-badge">${step.badge}</div>
          <h2 class="edu-title">${step.title}</h2>
        </div>
      </div>
      <p class="edu-body">${step.body}</p>
      <div class="edu-callout"><strong>Science Tip:</strong> ${step.tip}</div>
      <div class="edu-footer">
        <span class="edu-step-label">Interactive Onboarding (${this.tutorialIndex + 1}/${TUTORIAL_STEPS.length})</span>
        <div class="edu-btn-row">
          <button id="tut-skip" class="btn-secondary" type="button">Skip Tutorial</button>
          <button id="tut-next" class="btn-primary" type="button" style="padding:10px 20px;font-size:15px;">
            ${isLast ? 'Begin Mission' : 'Next →'}
          </button>
        </div>
      </div>
    `;

    this.modalOpen = true;
    this.modalBackdrop.classList.remove('hidden');
    this.actions.onModalStateChange(true);

    document.getElementById('tut-skip')?.addEventListener('click', () => this.closeModal());
    document.getElementById('tut-next')?.addEventListener('click', () => {
      if (isLast) {
        this.closeModal();
      } else {
        this.openTutorial(this.tutorialIndex + 1);
      }
    });
  }

  public openConcept(conceptId: string): void {
    const card = CONCEPT_CARDS[conceptId];
    if (!card) return;

    this.modalCard.innerHTML = `
      <div class="edu-header">
        <img class="edu-portrait" src="assets/sprites/futurist_guide.png" alt="Stellar-Climate Futurist Guide" />
        <div>
          <div class="edu-badge">${card.badge}</div>
          <h2 class="edu-title">${card.title}</h2>
        </div>
      </div>
      <p class="edu-body"><strong>Plain Definition:</strong> ${card.plainDefinition}</p>
      <p class="edu-body">${card.howItWorks}</p>
      <div class="edu-callout"><strong>Real-World Connection:</strong> ${card.realWorldConnection}</div>
      <div class="edu-footer">
        <span class="edu-step-label">Simulation paused while reading</span>
        <div class="edu-btn-row">
          <button id="concept-close" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;">Got It!</button>
        </div>
      </div>
    `;

    this.modalOpen = true;
    this.modalBackdrop.classList.remove('hidden');
    this.actions.onModalStateChange(true);

    document.getElementById('concept-close')?.addEventListener('click', () => this.closeModal());
  }

  public openGlossary(): void {
    const itemsHtml = GLOSSARY_LIST.map(
      (c) => `
        <div class="glossary-item">
          <strong>${c.title}</strong>
          <p>${c.plainDefinition} ${c.realWorldConnection}</p>
        </div>
      `
    ).join('');

    this.modalCard.innerHTML = `
      <div class="edu-header">
        <img class="edu-portrait" src="assets/sprites/futurist_guide.png" alt="Stellar-Climate Futurist Guide" />
        <div>
          <div class="edu-badge">K–12 Science Reference</div>
          <h2 class="edu-title">Stellar-Climate Glossary</h2>
        </div>
      </div>
      <div class="glossary-list">${itemsHtml}</div>
      <div class="edu-footer">
        <span class="edu-step-label">Plain-language terms for students &amp; parents</span>
        <button id="glossary-close" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;">Close</button>
      </div>
    `;

    this.modalOpen = true;
    this.modalBackdrop.classList.remove('hidden');
    this.actions.onModalStateChange(true);

    document.getElementById('glossary-close')?.addEventListener('click', () => this.closeModal());
  }

  public openEndReport(state: ClimateState, victory: boolean, bestScore: number): void {
    const grade = !victory
      ? 'Experiment Complete'
      : state.oceanPct >= 80
      ? 'S · Master Climate Futurist'
      : state.oceanPct >= 55
      ? 'A · Horizon Guardian'
      : 'B · Ocean Preserver';

    const summary = victory
      ? `Incredible work! You guided Kepler-452b across 5.5 billion years of stellar brightening all the way to the 10.0 Gyr Golden Horizon with ${Math.round(state.oceanPct)}% of its surface oceans intact.`
      : `At ${state.ageGyr.toFixed(2)} Gyr, Kepler-452b’s oceans evaporated into a Moist Greenhouse runaway. Raising Albedo Reflectors earlier, deploying Thermal Radiators, and deflecting Solar Ejections with Resonant Flashes will help oceans survive much longer!`;

    this.modalCard.innerHTML = `
      <div class="edu-header">
        <img class="edu-portrait" src="assets/sprites/futurist_guide.png" alt="Stellar-Climate Futurist Guide" />
        <div>
          <div class="edu-badge">${victory ? '10.0 Gyr Golden Horizon Reached!' : 'Ocean Desiccation Reached'}</div>
          <h2 class="edu-title">${grade}</h2>
        </div>
      </div>
      <p class="edu-body">${summary}</p>
      <div class="report-grid">
        <div class="report-stat"><span>Final Star Age</span><strong>${state.ageGyr.toFixed(2)} Gyr</strong></div>
        <div class="report-stat"><span>Ocean Remaining</span><strong>${Math.round(state.oceanPct)}%</strong></div>
        <div class="report-stat"><span>Solar Ejections Deflected</span><strong>${state.cmesDeflected}</strong></div>
        <div class="report-stat"><span>Mission Score (Best: ${bestScore})</span><strong>${state.score}</strong></div>
      </div>
      <div class="edu-callout">
        <strong>What We Learned:</strong> Even without human greenhouse emissions, every Sun-like star slowly brightens over billions of years. Understanding energy balance—incoming heat versus reflection and cooling—is the key to planetary habitability!
      </div>
      <div class="edu-footer">
        <span class="edu-step-label">Peak Temp: ${Math.round(state.peakTempC)} °C</span>
        <div class="edu-btn-row">
          <button id="end-glossary" class="btn-secondary" type="button">Review Glossary</button>
          <button id="end-restart" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;">Play Again</button>
        </div>
      </div>
    `;

    this.modalOpen = true;
    this.modalBackdrop.classList.remove('hidden');
    this.actions.onModalStateChange(true);

    document.getElementById('end-glossary')?.addEventListener('click', () => this.openGlossary());
    document.getElementById('end-restart')?.addEventListener('click', () => {
      this.closeModal();
      this.actions.onRestartGame();
    });
  }

  public sync(state: ClimateState): void {
    if (state.screen === 'title') return;

    this.hudAge.textContent = `${state.ageGyr.toFixed(2)} Gyr`;
    this.hudLum.textContent = `${state.luminosity.toFixed(2)} L☉`;
    this.hudEnergy.textContent = `${Math.floor(state.energy)}`;

    const tempC = Math.round(state.surfaceTempC);
    this.hudTemp.textContent = `${tempC} °C`;
    this.hudTemp.className =
      'stat-value ' +
      (tempC >= 80 ? 'danger' : tempC >= 52 ? 'amber' : tempC < -5 ? 'cyan' : 'emerald');

    // Balance Scale Fulcrum marker: left = Heat (+balanceDelta), right = Cooling (-balanceDelta)
    const norm = Math.max(-1, Math.min(1, -state.balanceDelta / 38));
    const pctLeft = 50 + norm * 44;
    this.hudFulcrumMarker.style.left = `${pctLeft.toFixed(1)}%`;
    if (state.balanceDelta > 10) {
      this.hudBalanceLabel.textContent = 'Heating Up';
      this.hudBalanceLabel.style.color = '#ff8a5b';
    } else if (state.balanceDelta < -10) {
      this.hudBalanceLabel.textContent = 'Cooling Down';
      this.hudBalanceLabel.style.color = '#5ed7f7';
    } else {
      this.hudBalanceLabel.textContent = 'Balanced';
      this.hudBalanceLabel.style.color = '#52d999';
    }

    // Ocean lifespan meter
    const oceanInt = Math.round(state.oceanPct);
    this.hudOceanVal.textContent = `${oceanInt}%`;
    this.hudOceanFill.style.width = `${oceanInt}%`;
    this.hudOceanFill.style.background =
      oceanInt > 50
        ? 'linear-gradient(90deg, #329df7, #5ed7f7)'
        : oceanInt > 25
        ? 'linear-gradient(90deg, #f58a3d, #f7c35c)'
        : 'linear-gradient(90deg, #d93b3b, #ff6157)';

    // Sync sliders if updated externally
    if (Number(this.sliderAlbedo.value) !== state.albedoPct) {
      this.sliderAlbedo.value = String(state.albedoPct);
      this.lblAlbedo.textContent = `${state.albedoPct}%`;
    }
    if (Number(this.sliderRetention.value) !== state.vaporRetentionPct) {
      this.sliderRetention.value = String(state.vaporRetentionPct);
      this.lblRetention.textContent = `${state.vaporRetentionPct}%`;
    }

    // Time buttons
    this.btnPause.textContent = state.paused ? 'Resume' : 'Pause';
    this.btnPause.classList.toggle('active', state.paused);
    this.btnSpeed1.classList.toggle('active', !state.paused && state.speedMultiplier === 1);
    this.btnSpeed2.classList.toggle('active', !state.paused && state.speedMultiplier === 2);

    // Action buttons
    this.lblRadiator.textContent = `Radiator (${state.radiators}/${state.maxRadiators})`;
    const radMaxed = state.radiators >= state.maxRadiators;
    this.btnRadiator.disabled = radMaxed || state.energy < RADIATOR_COST;
    this.subRadiator.innerHTML = radMaxed
      ? 'MAX'
      : `${RADIATOR_COST} Energy <span class="desktop-key">[R]</span>`;

    this.btnOverdrive.disabled = state.radiators === 0;
    this.btnOverdrive.classList.toggle('active-toggle', state.radiatorOverdrive);
    this.subOverdrive.innerHTML = `${state.radiatorOverdrive ? 'ON' : 'OFF'} <span class="desktop-key">[T]</span>`;

    const magReady = state.magneticCooldown <= 0 && state.energy >= MAGNETIC_COST;
    this.btnMagPulse.disabled = !magReady;
    this.btnMagPulse.classList.toggle('active-toggle', state.magneticTimer > 0);
    this.subMagPulse.innerHTML =
      state.magneticTimer > 0
        ? `Active ${state.magneticTimer.toFixed(1)}s`
        : state.magneticCooldown > 0
        ? `${Math.ceil(state.magneticCooldown)}s CD`
        : `${MAGNETIC_COST} Energy <span class="desktop-key">[M]</span>`;

    const resReady = state.resonantCharge >= 100;
    this.btnResonant.disabled = !resReady;
    this.btnResonant.classList.toggle('gold-ready', resReady);
    this.subResonant.innerHTML = resReady
      ? `READY! <span class="desktop-key">[Space]</span>`
      : `Charging ${Math.floor(state.resonantCharge)}%`;

    // Alert banner
    if (state.alertText && state.alertTimer > 0) {
      this.alertBanner.textContent = state.alertText;
      this.alertBanner.className = state.alertKind === 'info' ? 'info' : '';
    } else {
      this.alertBanner.className = 'hidden';
    }
  }
}
