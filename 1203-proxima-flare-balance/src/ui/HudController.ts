import { GLOSSARY_TERMS, TUTORIAL_STEPS } from '../data/education';
import { SoundController } from '../systems/audio';
import { ProximaSimulation } from '../systems/simulation';
import {
  ConceptPopup,
  FlareForecast,
  PersistedRecord,
  PresetName,
  SimSnapshot,
} from '../types';

export class HudController {
  private sim: ProximaSimulation;
  private sound: SoundController;

  private topBar: HTMLElement;
  private bottomDock: HTMLElement;
  private titleOverlay: HTMLElement;
  private titleBestRecord: HTMLElement;
  private tutorialOverlay: HTMLElement;
  private conceptOverlay: HTMLElement;
  private glossaryOverlay: HTMLElement;
  private summaryOverlay: HTMLElement;

  private eraLabel: HTMLElement;
  private gyrVal: HTMLElement;
  private timelineBar: HTMLElement;
  private balanceStatus: HTMLElement;
  private balanceBeamGroup: SVGGElement;
  private oceanVal: HTMLElement;
  private oceanBar: HTMLElement;
  private scoreVal: HTMLElement;
  private flareBanner: HTMLElement;
  private nextFlareBadge: HTMLElement;
  private teleLoss: HTMLElement;
  private teleFlux: HTMLElement;
  private teleTemp: HTMLElement;

  private sliderMag: HTMLInputElement;
  private sliderOzone: HTMLInputElement;
  private sliderFlora: HTMLInputElement;
  private valMag: HTMLElement;
  private valOzone: HTMLElement;
  private valFlora: HTMLElement;

  private btnSpeed: HTMLButtonElement;
  private btnPause: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private spectroCanvas: HTMLCanvasElement;
  private spectroCtx: CanvasRenderingContext2D | null;

  private tutorialIndex = 0;
  private tutorialWasRunning = false;
  private glossaryReturnToPaused = false;
  private bannerTimeout = 0;
  private rafId = 0;
  private lastSnap: SimSnapshot;

  constructor(sim: ProximaSimulation, sound: SoundController) {
    this.sim = sim;
    this.sound = sound;
    this.lastSnap = sim.getSnapshot();

    this.topBar = this.el('top-bar');
    this.bottomDock = this.el('bottom-dock');
    this.titleOverlay = this.el('title-overlay');
    this.titleBestRecord = this.el('title-best-record');
    this.tutorialOverlay = this.el('tutorial-overlay');
    this.conceptOverlay = this.el('concept-overlay');
    this.glossaryOverlay = this.el('glossary-overlay');
    this.summaryOverlay = this.el('summary-overlay');

    this.eraLabel = this.el('era-label');
    this.gyrVal = this.el('gyr-val');
    this.timelineBar = this.el('timeline-bar');
    this.balanceStatus = this.el('balance-status');
    this.balanceBeamGroup = document.getElementById('balance-beam-group') as unknown as SVGGElement;
    this.oceanVal = this.el('ocean-val');
    this.oceanBar = this.el('ocean-bar');
    this.scoreVal = this.el('score-val');
    this.flareBanner = this.el('flare-banner');
    this.nextFlareBadge = this.el('next-flare-badge');
    this.teleLoss = this.el('tele-loss');
    this.teleFlux = this.el('tele-flux');
    this.teleTemp = this.el('tele-temp');

    this.sliderMag = this.el('slider-mag') as HTMLInputElement;
    this.sliderOzone = this.el('slider-ozone') as HTMLInputElement;
    this.sliderFlora = this.el('slider-flora') as HTMLInputElement;
    this.valMag = this.el('val-mag');
    this.valOzone = this.el('val-ozone');
    this.valFlora = this.el('val-flora');

    this.btnSpeed = this.el('btn-speed') as HTMLButtonElement;
    this.btnPause = this.el('btn-pause') as HTMLButtonElement;
    this.btnMute = this.el('btn-mute') as HTMLButtonElement;

    this.spectroCanvas = this.el('spectro-canvas') as HTMLCanvasElement;
    this.spectroCtx = this.spectroCanvas.getContext('2d');

    this.populateGlossary();
    this.bindEvents();
    this.bindSimEvents();
    this.updateRecordBanner(this.sim.getRecord());
    this.startWaveformLoop();
  }

  private el(id: string): HTMLElement {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing HUD element #${id}`);
    return node;
  }

  private populateGlossary(): void {
    const list = this.el('glossary-list');
    list.innerHTML = GLOSSARY_TERMS.map(
      (item) => `
      <div class="glossary-item">
        <div class="glossary-term">${item.term}</div>
        <p class="glossary-def">${item.definition}</p>
      </div>`,
    ).join('');
  }

  private bindEvents(): void {
    // Title screen buttons
    this.el('btn-start').addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('click');
      this.beginFromTitle(false);
    });

    this.el('btn-title-glossary').addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('click');
      this.openGlossary();
    });

    // Top bar utility buttons
    this.btnSpeed.addEventListener('click', () => {
      this.sound.play('click');
      this.sim.toggleSpeed();
    });

    this.btnPause.addEventListener('click', () => {
      this.sound.play('click');
      this.sim.togglePause();
    });

    this.el('btn-glossary').addEventListener('click', () => {
      this.sound.play('click');
      this.openGlossary();
    });

    this.el('btn-tutorial').addEventListener('click', () => {
      this.sound.play('click');
      this.openTutorial(true);
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'SFX';
      this.btnMute.classList.toggle('btn-active', !muted);
    });

    // Defense Sliders
    this.sliderMag.addEventListener('input', () => {
      this.sim.setDefenseValue('mag', Number(this.sliderMag.value));
    });
    this.sliderOzone.addEventListener('input', () => {
      this.sim.setDefenseValue('ozone', Number(this.sliderOzone.value));
    });
    this.sliderFlora.addEventListener('input', () => {
      this.sim.setDefenseValue('flora', Number(this.sliderFlora.value));
    });

    // Quick Presets
    document.querySelectorAll<HTMLButtonElement>('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.preset as PresetName | undefined;
        if (!preset) return;
        this.sound.play('click', 0.45);
        this.sim.setPreset(preset);
      });
    });

    // Tutorial Wizard buttons
    this.el('tut-skip').addEventListener('click', () => {
      this.sound.play('click');
      this.closeTutorial();
    });
    this.el('tut-prev').addEventListener('click', () => {
      this.sound.play('click');
      if (this.tutorialIndex > 0) {
        this.tutorialIndex -= 1;
        this.renderTutorialStep();
      }
    });
    this.el('tut-next').addEventListener('click', () => {
      this.sound.play('click');
      if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
        this.tutorialIndex += 1;
        this.renderTutorialStep();
      } else {
        this.closeTutorial();
      }
    });

    // Concept popup close
    this.el('concept-close').addEventListener('click', () => {
      this.sound.play('click');
      this.conceptOverlay.classList.add('hidden');
      this.sim.setPaused(false);
    });

    // Glossary close
    this.el('glossary-close').addEventListener('click', () => {
      this.sound.play('click');
      this.glossaryOverlay.classList.add('hidden');
      if (this.lastSnap.screen === 'playing' && !this.glossaryReturnToPaused) {
        this.sim.setPaused(false);
      }
    });

    // Summary screen actions
    this.el('summary-glossary').addEventListener('click', () => {
      this.sound.play('click');
      this.openGlossary();
    });
    this.el('summary-retry').addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('click');
      this.summaryOverlay.classList.add('hidden');
      this.sim.startNewRun(false);
    });
  }

  private bindSimEvents(): void {
    this.sim.on('state', (snap) => {
      this.lastSnap = snap;
      this.renderHud(snap);
    });

    this.sim.on('recordLoaded', (record) => {
      this.updateRecordBanner(record);
    });

    this.sim.on('flareWarning', (forecast: FlareForecast) => {
      this.sound.play('ping', 0.55);
      this.showBanner(`SPECTROMETER ALERT: ${forecast.label} (${forecast.intensityClass})`, false, 3400);
    });

    this.sim.on('flareLaunch', (flare: FlareForecast) => {
      this.sound.play('warning', 0.55);
      this.showBanner(`${flare.label} STRIKING PROXIMA b!`, false, 3200);
    });

    this.sim.on('flareOutcome', ({ flare, deflected }) => {
      if (deflected) {
        this.sound.play('deflect', 0.65);
        this.showBanner(`${flare.label} DEFLECTED! +BONUS`, true, 2600);
      } else {
        this.sound.play('impact', 0.65);
        this.showBanner(`ATMOSPHERIC STRIPPING — REBALANCE SHIELDS!`, false, 2600);
      }
    });

    this.sim.on('eraChange', (era) => {
      this.sound.play('milestone', 0.65);
      this.showBanner(`${era.name} REACHED!`, true, 3000);
    });

    this.sim.on('conceptPopup', (popup: ConceptPopup) => {
      this.sound.play('ping', 0.5);
      this.el('concept-tag').textContent = popup.tag;
      this.el('concept-title').textContent = popup.title;
      this.el('concept-body').textContent = popup.body;
      this.el('concept-tip').textContent = popup.tip;
      this.conceptOverlay.classList.remove('hidden');
      this.syncHudVisibility();
    });

    this.sim.on('endRun', ({ victory, snapshot }) => {
      this.sound.play(victory ? 'victory' : 'gameover', 0.7);
      this.renderSummary(victory, snapshot);
    });
  }

  public beginFromTitle(skipTutorial = false): void {
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');

    const shouldShowTutorial = !skipTutorial && !this.sim.getRecord().tutorialCompleted;
    this.sim.startNewRun(shouldShowTutorial);
    if (shouldShowTutorial) {
      this.openTutorial(false);
    } else {
      this.syncHudVisibility();
    }
  }

  private isAnyModalOpen(): boolean {
    return (
      !this.titleOverlay.classList.contains('hidden') ||
      !this.tutorialOverlay.classList.contains('hidden') ||
      !this.conceptOverlay.classList.contains('hidden') ||
      !this.glossaryOverlay.classList.contains('hidden') ||
      !this.summaryOverlay.classList.contains('hidden')
    );
  }

  private syncHudVisibility(): void {
    const showHud = this.lastSnap.screen === 'playing' && !this.isAnyModalOpen();
    this.topBar.classList.toggle('hidden', !showHud);
    this.bottomDock.classList.toggle('hidden', !showHud);
  }

  private openTutorial(fromRunningGame: boolean): void {
    this.tutorialWasRunning = fromRunningGame;
    this.tutorialIndex = 0;
    if (this.lastSnap.screen === 'playing') {
      this.sim.setPaused(true);
    }
    this.renderTutorialStep();
    this.tutorialOverlay.classList.remove('hidden');
    this.syncHudVisibility();
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    this.el('tut-step-tag').textContent = `TUTORIAL ${this.tutorialIndex + 1} OF ${TUTORIAL_STEPS.length}`;
    this.el('tut-title').textContent = step.title;
    this.el('tut-body').textContent = step.body;
    this.el('tut-tip').textContent = step.tip;

    const prevBtn = this.el('tut-prev') as HTMLButtonElement;
    const nextBtn = this.el('tut-next') as HTMLButtonElement;
    prevBtn.style.visibility = this.tutorialIndex === 0 ? 'hidden' : 'visible';
    nextBtn.textContent =
      this.tutorialIndex === TUTORIAL_STEPS.length - 1
        ? this.tutorialWasRunning
          ? 'Resume'
          : 'Begin Simulation'
        : 'Next';
  }

  private closeTutorial(): void {
    this.tutorialOverlay.classList.add('hidden');
    this.sim.markTutorialCompleted();
    if (this.lastSnap.screen === 'playing') {
      this.sim.setPaused(false);
    }
    this.syncHudVisibility();
  }

  public openGlossary(): void {
    this.glossaryReturnToPaused = this.lastSnap.paused;
    if (this.lastSnap.screen === 'playing') {
      this.sim.setPaused(true);
    }
    this.glossaryOverlay.classList.remove('hidden');
    this.syncHudVisibility();
  }

  private updateRecordBanner(record: PersistedRecord): void {
    if (record.bestScore > 0) {
      this.titleBestRecord.textContent = `Best Model: ${record.bestGyr.toFixed(2)} Gyr • Score ${record.bestScore.toLocaleString()}`;
    } else {
      this.titleBestRecord.textContent = 'Target: Survive 4.50 Billion Years with ≥ 25% Ocean Retention';
    }
  }

  private showBanner(text: string, positive: boolean, durationMs: number): void {
    this.flareBanner.textContent = text;
    this.flareBanner.classList.toggle('deflected', positive);
    this.flareBanner.classList.add('visible');
    window.clearTimeout(this.bannerTimeout);
    this.bannerTimeout = window.setTimeout(() => {
      this.flareBanner.classList.remove('visible');
    }, durationMs);
  }

  private renderHud(snap: SimSnapshot): void {
    this.syncHudVisibility();

    // Timeline & Era
    this.eraLabel.textContent = snap.era.name;
    this.gyrVal.textContent = `${snap.billionYears.toFixed(2)} / ${snap.maxBillionYears.toFixed(2)} Gyr`;
    const pctTime = Math.min(100, (snap.billionYears / snap.maxBillionYears) * 100);
    this.timelineBar.style.width = `${pctTime.toFixed(1)}%`;

    // Balance Scale Fulcrum rotation (-10deg = crimson flare heavier; +10deg = emerald defense heavier)
    const angleDeg = snap.telemetry.balanceTilt * 10;
    this.balanceBeamGroup.setAttribute('transform', `rotate(${angleDeg.toFixed(1)} 110 18)`);

    this.balanceStatus.classList.remove('shielded', 'balanced', 'danger');
    this.balanceStatus.classList.add(snap.telemetry.status);
    this.balanceStatus.textContent =
      snap.telemetry.status === 'danger'
        ? 'STRIPPING!'
        : snap.telemetry.status === 'shielded'
          ? 'SHIELDED'
          : 'EQUILIBRIUM';

    // Ocean Retention & Score
    const oceanPct = Math.round(snap.oceanRetention);
    this.oceanVal.textContent = `${oceanPct}%`;
    this.oceanBar.style.width = `${Math.max(0, Math.min(100, snap.oceanRetention)).toFixed(1)}%`;
    this.oceanBar.classList.toggle('danger', snap.oceanRetention < 38);
    this.scoreVal.textContent = `SCORE: ${snap.score.toLocaleString()}`;

    // Controls state
    this.btnSpeed.textContent = `${snap.speedMultiplier}x`;
    this.btnSpeed.classList.toggle('btn-active', snap.speedMultiplier === 2);
    this.btnPause.textContent = snap.paused ? 'Resume' : 'Pause';
    this.btnPause.classList.toggle('btn-active', snap.paused);

    // Spectrometer badge & telemetry
    const refFlare = snap.activeFlare ?? snap.forecast;
    this.nextFlareBadge.classList.remove('xray', 'dual');
    if (refFlare.type === 'xray') this.nextFlareBadge.classList.add('xray');
    else if (refFlare.type === 'dual') this.nextFlareBadge.classList.add('dual');

    if (snap.activeFlare) {
      this.nextFlareBadge.textContent = `ACTIVE: ${snap.activeFlare.label}`;
    } else {
      const secs = Math.max(0, Math.ceil(snap.forecast.timeUntilHit));
      const hint =
        snap.forecast.type === 'cme'
          ? 'Need Magnet'
          : snap.forecast.type === 'xray'
            ? 'Need Ozone'
            : 'Balanced';
      this.nextFlareBadge.textContent = `${snap.forecast.label} • ${secs}s (${hint})`;
    }

    this.teleLoss.textContent = `${snap.telemetry.atmLossKgPerSec} kg/s`;
    this.teleFlux.textContent = `${snap.telemetry.xrayFluxWm2} W/m²`;
    this.teleTemp.textContent = `${snap.telemetry.twilightTempC} °C`;

    // Sliders
    this.sliderMag.value = String(snap.allocation.mag);
    this.sliderOzone.value = String(snap.allocation.ozone);
    this.sliderFlora.value = String(snap.allocation.flora);
    this.valMag.textContent = `${snap.allocation.mag}%`;
    this.valOzone.textContent = `${snap.allocation.ozone}%`;
    this.valFlora.textContent = `${snap.allocation.flora}%`;
  }

  private renderSummary(victory: boolean, snap: SimSnapshot): void {
    this.conceptOverlay.classList.add('hidden');
    this.tutorialOverlay.classList.add('hidden');

    this.el('summary-tag').textContent = victory
      ? 'HABITABLE EXOPLANET ACHIEVED!'
      : 'ATMOSPHERIC DESICCATION';
    this.el('summary-title').textContent = victory
      ? 'Proxima b Preserved Its Oceans!'
      : 'Proxima b Lost Its Liquid Oceans';
    this.el('summary-body').textContent = victory
      ? 'Incredible planetary modeling! By balancing magnetic fields, ozone/CO2 shielding, and twilight-ring flora against billions of years of Red Dwarf superflares, Proxima Centauri b remained a living ocean world.'
      : 'Intense Red Dwarf superflares stripped Proxima b’s oceans below the 25% critical threshold. Watch the Magnetic Spectrometer closely and shift power toward Magnet (for CME) or Ozone (for X-Rays) before each wave strikes!';

    this.el('sum-gyr').textContent = `${snap.billionYears.toFixed(2)} Gyr`;
    this.el('sum-ocean').textContent = `${Math.round(snap.oceanRetention)}%`;
    this.el('sum-deflected').textContent = `${snap.flaresDeflected} / ${snap.flaresTotal}`;
    this.el('sum-score').textContent = snap.score.toLocaleString();

    const rating =
      !victory
        ? 'Astrobiology Note: Even real exoplanet scientists debate whether Proxima b kept its sky—strong early magnetic fields and thick CO2/ozone layers are key!'
        : snap.oceanRetention >= 70
          ? 'Rating: S-Tier Ocean Sanctuary! Lush twilight ecosystems thrive across the permanent sunset ring.'
          : 'Rating: A-Tier Habitable World! Resilient oceans and subsurface aquifers survived 4.5 billion years.';
    this.el('summary-takeaway').textContent = rating;

    this.summaryOverlay.classList.remove('hidden');
  }

  private startWaveformLoop(): void {
    const draw = () => {
      this.drawSpectrometerWaveform();
      this.rafId = window.requestAnimationFrame(draw);
    };
    this.rafId = window.requestAnimationFrame(draw);
  }

  private drawSpectrometerWaveform(): void {
    const ctx = this.spectroCtx;
    if (!ctx) return;
    const w = this.spectroCanvas.width;
    const h = this.spectroCanvas.height;
    const snap = this.lastSnap;

    ctx.clearRect(0, 0, w, h);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const refFlare = snap.activeFlare ?? snap.forecast;
    const strokeColor =
      snap.activeFlare
        ? '#ff4d5a'
        : refFlare.type === 'xray'
          ? '#c084fc'
          : refFlare.type === 'dual'
            ? '#ffb84d'
            : '#38e8ff';

    const amp = 4 + snap.magneticTension * (h * 0.36);
    const freq = snap.activeFlare ? 0.085 : 0.045;
    const phase = snap.waveformPhase * 2.1;

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const env = Math.sin((x / w) * Math.PI);
      const y =
        h / 2 +
        Math.sin(x * freq + phase) * amp * env +
        Math.sin(x * freq * 2.7 - phase * 1.4) * (amp * 0.35) * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  public dispose(): void {
    window.cancelAnimationFrame(this.rafId);
  }
}
