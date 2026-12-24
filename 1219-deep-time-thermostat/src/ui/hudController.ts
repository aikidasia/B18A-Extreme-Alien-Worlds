import { GLOSSARY_ENTRIES, TUTORIAL_STEPS } from '../data/education';
import { SoundEngine } from '../audio/soundEngine';
import { ThermostatSim } from '../sim/thermostatSim';
import { EraEvent, ExperimentId, ScreenState, SimulationSnapshot } from '../types';

export interface HudCallbacks {
  onScreenChange: (screen: ScreenState) => void;
}

export class HudController {
  private sim: ThermostatSim;
  private sound: SoundEngine;
  private callbacks: HudCallbacks;

  private screen: ScreenState = 'title';
  private tutorialIndex = 0;
  private pausedBeforeModal = false;
  private activeEvent: EraEvent | null = null;

  // Cached DOM references
  private titleOverlay!: HTMLElement;
  private hudLayer!: HTMLElement;
  private tutorialModal!: HTMLElement;
  private eventModal!: HTMLElement;
  private glossaryModal!: HTMLElement;
  private endModal!: HTMLElement;

  // Top telemetry
  private tempValueEl!: HTMLElement;
  private tempMarkerEl!: HTMLElement;
  private statusBadgeEl!: HTMLElement;
  private sunPctEl!: HTMLElement;
  private co2ReadoutEl!: HTMLElement;
  private ageReadoutEl!: HTMLElement;
  private eraReadoutEl!: HTMLElement;
  private scoreReadoutEl!: HTMLElement;
  private activeEventsBarEl!: HTMLElement;
  private crisisBarWrapEl!: HTMLElement;
  private crisisBarFillEl!: HTMLElement;
  private crisisLabelEl!: HTMLElement;

  // Controls
  private volcanicSliderEl!: HTMLInputElement;
  private volcanicValEl!: HTMLElement;
  private weatheringSliderEl!: HTMLInputElement;
  private weatheringValEl!: HTMLElement;
  private autoFeedbackBtn!: HTMLButtonElement;
  private pauseBtn!: HTMLButtonElement;
  private speedBtns!: NodeListOf<HTMLButtonElement>;
  private scrubberEl!: HTMLInputElement;
  private muteBtn!: HTMLButtonElement;
  private glossaryBadgeEl!: HTMLElement;

  // Sparkline
  private sparkCanvas!: HTMLCanvasElement;
  private sparkCtx!: CanvasRenderingContext2D | null;

  constructor(sim: ThermostatSim, sound: SoundEngine, callbacks: HudCallbacks) {
    this.sim = sim;
    this.sound = sound;
    this.callbacks = callbacks;
    this.bindDom();
    this.wireInteractions();
  }

  public getScreen(): ScreenState {
    return this.screen;
  }

  public startFromTitle(showTutorial = true): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    this.titleOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
    this.sim.setPaused(false);
    this.setScreen('playing');

    if (showTutorial) {
      this.tutorialIndex = 0;
      this.renderTutorialStep();
      this.tutorialModal.classList.remove('hidden');
    } else {
      this.tutorialModal.classList.add('hidden');
    }
  }

  public skipTutorial(): void {
    this.tutorialModal.classList.add('hidden');
    this.titleOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
    this.sim.setPaused(false);
    this.setScreen('playing');
  }

  public showEraEvent(ev: EraEvent): void {
    if (this.screen !== 'playing') return;
    this.activeEvent = ev;
    this.pausedBeforeModal = this.sim.isPaused();
    this.sim.setPaused(true);
    this.sound.playPopupChime();

    (document.getElementById('event-era-badge') as HTMLElement).textContent = ev.eraLabel;
    (document.getElementById('event-title') as HTMLElement).textContent = ev.title;
    (document.getElementById('event-subtitle') as HTMLElement).textContent = ev.subtitle;
    (document.getElementById('event-summary') as HTMLElement).textContent = ev.summary;
    (document.getElementById('event-realworld') as HTMLElement).textContent = ev.realWorldLink;
    (document.getElementById('event-tip') as HTMLElement).textContent = ev.tip;

    const termsWrap = document.getElementById('event-terms-wrap') as HTMLElement;
    termsWrap.innerHTML = '';
    for (const termId of ev.unlocksTerms) {
      const entry = GLOSSARY_ENTRIES.find((g) => g.id === termId);
      if (entry) {
        const chip = document.createElement('span');
        chip.className = 'term-chip';
        chip.textContent = `Unlocked: ${entry.term}`;
        termsWrap.appendChild(chip);
      }
    }

    this.eventModal.classList.remove('hidden');
  }

  public showCrisis(type: 'snowball' | 'greenhouse'): void {
    this.sim.setPaused(true);
    this.eventModal.classList.add('hidden');
    this.setScreen('gameover');
    this.sound.playWarning(type === 'greenhouse');

    const snap = this.sim.getSnapshot();
    const isSnowball = type === 'snowball';
    (document.getElementById('end-badge') as HTMLElement).textContent = isSnowball
      ? 'PLANETARY TIPPING POINT · SNOWBALL EARTH'
      : 'PLANETARY TIPPING POINT · RUNAWAY GREENHOUSE';
    (document.getElementById('end-title') as HTMLElement).textContent = isSnowball
      ? 'Earth Froze Into a Global Glacier!'
      : 'Earth’s Oceans Boiled Into Steam!';
    (document.getElementById('end-desc') as HTMLElement).textContent = isSnowball
      ? 'Surface temperatures stayed below 0°C too long. Bright white ice reflected sunlight (high Albedo), locking in the freeze! In real Earth history, volcanoes eventually built up enough CO₂ to melt the ice.'
      : 'Surface temperatures stayed above 50°C too long. Excess CO₂ and water vapor trapped heat faster than silicate weathering could remove it—similar to how Venus lost its oceans.';

    this.populateEndStats(snap);
    (document.getElementById('btn-end-recover') as HTMLElement).classList.remove('hidden');
    this.endModal.classList.remove('hidden');
  }

  public showVictory(): void {
    this.sim.setPaused(true);
    this.eventModal.classList.add('hidden');
    this.setScreen('victory');
    this.sound.playMilestoneFanfare();

    const snap = this.sim.getSnapshot();
    (document.getElementById('end-badge') as HTMLElement).textContent =
      'MISSION COMPLETE · 5 BILLION YEARS NAVIGATED';
    (document.getElementById('end-title') as HTMLElement).textContent =
      'Earth’s Geological Thermostat Succeeded!';
    (document.getElementById('end-desc') as HTMLElement).textContent =
      'You guided Earth from the Faint Young Sun (70% brightness) all the way to +0.5 billion years in the future! By balancing volcanic CO₂ outgassing against rain-driven silicate weathering, you kept liquid oceans thriving across deep time.';

    this.populateEndStats(snap);
    (document.getElementById('btn-end-recover') as HTMLElement).classList.add('hidden');
    this.endModal.classList.remove('hidden');
  }

  public render(snap: SimulationSnapshot): void {
    // Temperature readout & gauge marker (-30°C to +80°C mapped to 0%..100%)
    this.tempValueEl.textContent = `${snap.tempC.toFixed(1)}°C`;
    const pct = Math.max(0, Math.min(100, ((snap.tempC + 30) / 110) * 100));
    this.tempMarkerEl.style.left = `${pct}%`;

    this.statusBadgeEl.textContent = snap.statusLabel;
    this.statusBadgeEl.className = `status-pill status-${snap.status}`;

    this.sunPctEl.textContent = `${snap.solarLuminosityPct}%`;

    // Format CO2 clearly for K-12
    const palStr = snap.co2PAL >= 10 ? `${Math.round(snap.co2PAL)}×` : `${snap.co2PAL.toFixed(1)}×`;
    const ppmStr =
      snap.co2Ppm >= 10000
        ? `${(snap.co2Ppm / 1000).toFixed(0)}k ppm`
        : `${snap.co2Ppm.toLocaleString()} ppm`;
    this.co2ReadoutEl.textContent = `${ppmStr} (${palStr})`;

    this.ageReadoutEl.textContent = snap.displayAgeLabel;
    this.eraReadoutEl.textContent = snap.eraName;
    this.scoreReadoutEl.textContent = `${snap.score}`;

    // Sync sliders & toggles
    this.volcanicSliderEl.value = String(snap.volcanicSlider);
    this.volcanicValEl.textContent = `${snap.volcanicSlider.toFixed(2)}×`;
    this.weatheringSliderEl.value = String(snap.weatheringSlider);
    this.weatheringValEl.textContent = `${snap.weatheringSlider.toFixed(2)}×`;
    this.scrubberEl.value = snap.timeGyr.toFixed(2);

    this.autoFeedbackBtn.classList.toggle('active', snap.autoFeedback);
    this.autoFeedbackBtn.textContent = snap.autoFeedback
      ? 'Auto-Feedback: ON'
      : 'Auto-Feedback: OFF';

    this.pauseBtn.textContent = snap.paused ? '▶ Play' : '⏸ Pause';
    this.speedBtns.forEach((btn) => {
      const spd = Number(btn.dataset.speed);
      btn.classList.toggle('active', !snap.paused && snap.timeSpeed === spd);
    });

    this.glossaryBadgeEl.textContent = `${snap.unlockedTerms.length}/${GLOSSARY_ENTRIES.length}`;

    // Active perturbations chips
    if (snap.activePerturbations.length === 0) {
      this.activeEventsBarEl.innerHTML = '';
      this.activeEventsBarEl.classList.add('hidden');
    } else {
      this.activeEventsBarEl.classList.remove('hidden');
      this.activeEventsBarEl.innerHTML = snap.activePerturbations
        .map(
          (p) =>
            `<span class="active-event-pill" style="border-color:${p.accentColor}">⚡ ${p.name} (${Math.ceil(
              p.remainingSimSec
            )}s)</span>`
        )
        .join('');
    }

    // Crisis countdown bar
    if (snap.crisisTimerSec > 0.2 && snap.crisisType !== 'none') {
      this.crisisBarWrapEl.classList.remove('hidden');
      const frac = Math.min(100, (snap.crisisTimerSec / 7.0) * 100);
      this.crisisBarFillEl.style.width = `${frac}%`;
      this.crisisBarFillEl.style.background =
        snap.crisisType === 'snowball' ? '#38bdf8' : '#f97316';
      this.crisisLabelEl.textContent =
        snap.crisisType === 'snowball'
          ? '❄ SNOWBALL FREEZE RISK — RAISE CO₂!'
          : '🔥 GREENHOUSE OVERHEAT — DRAIN CO₂!';
    } else {
      this.crisisBarWrapEl.classList.add('hidden');
    }

    // Draw live sparkline history graph
    this.drawSparkline(snap);
  }

  private setScreen(next: ScreenState): void {
    this.screen = next;
    this.callbacks.onScreenChange(next);
  }

  private bindDom(): void {
    this.titleOverlay = document.getElementById('title-overlay') as HTMLElement;
    this.hudLayer = document.getElementById('hud-layer') as HTMLElement;
    this.tutorialModal = document.getElementById('tutorial-coach') as HTMLElement;
    this.eventModal = document.getElementById('event-modal') as HTMLElement;
    this.glossaryModal = document.getElementById('glossary-modal') as HTMLElement;
    this.endModal = document.getElementById('end-modal') as HTMLElement;

    this.tempValueEl = document.getElementById('temp-value') as HTMLElement;
    this.tempMarkerEl = document.getElementById('temp-marker') as HTMLElement;
    this.statusBadgeEl = document.getElementById('status-badge') as HTMLElement;
    this.sunPctEl = document.getElementById('sun-pct') as HTMLElement;
    this.co2ReadoutEl = document.getElementById('co2-readout') as HTMLElement;
    this.ageReadoutEl = document.getElementById('age-readout') as HTMLElement;
    this.eraReadoutEl = document.getElementById('era-readout') as HTMLElement;
    this.scoreReadoutEl = document.getElementById('score-readout') as HTMLElement;
    this.activeEventsBarEl = document.getElementById('active-events-bar') as HTMLElement;
    this.crisisBarWrapEl = document.getElementById('crisis-bar-wrap') as HTMLElement;
    this.crisisBarFillEl = document.getElementById('crisis-bar-fill') as HTMLElement;
    this.crisisLabelEl = document.getElementById('crisis-label') as HTMLElement;

    this.volcanicSliderEl = document.getElementById('slider-volcanic') as HTMLInputElement;
    this.volcanicValEl = document.getElementById('val-volcanic') as HTMLElement;
    this.weatheringSliderEl = document.getElementById('slider-weathering') as HTMLInputElement;
    this.weatheringValEl = document.getElementById('val-weathering') as HTMLElement;
    this.autoFeedbackBtn = document.getElementById('btn-auto-feedback') as HTMLButtonElement;
    this.pauseBtn = document.getElementById('btn-pause') as HTMLButtonElement;
    this.speedBtns = document.querySelectorAll<HTMLButtonElement>('.speed-btn');
    this.scrubberEl = document.getElementById('time-scrubber') as HTMLInputElement;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
    this.glossaryBadgeEl = document.getElementById('glossary-count') as HTMLElement;

    this.sparkCanvas = document.getElementById('sparkline-canvas') as HTMLCanvasElement;
    this.sparkCtx = this.sparkCanvas.getContext('2d');
  }

  private wireInteractions(): void {
    // Title screen CTA
    document.getElementById('btn-start-sim')?.addEventListener('click', () => {
      this.startFromTitle(true);
    });
    document.getElementById('btn-start-skip')?.addEventListener('click', () => {
      this.startFromTitle(false);
    });

    // Tutorial wizard navigation
    document.getElementById('btn-tut-next')?.addEventListener('click', () => {
      this.sound.playClick();
      if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
        this.tutorialIndex++;
        this.renderTutorialStep();
      } else {
        this.skipTutorial();
      }
    });
    document.getElementById('btn-tut-skip')?.addEventListener('click', () => {
      this.sound.playClick();
      this.skipTutorial();
    });

    // Event popup dismiss
    document.getElementById('btn-event-close')?.addEventListener('click', () => {
      this.sound.playClick();
      this.eventModal.classList.add('hidden');
      this.activeEvent = null;
      if (!this.pausedBeforeModal) {
        this.sim.setPaused(false);
      }
    });

    // Sliders & steppers
    this.volcanicSliderEl.addEventListener('input', () => {
      const val = parseFloat(this.volcanicSliderEl.value);
      this.sim.setVolcanicSlider(val);
      this.sound.playTick(0.8 + val * 0.25);
    });
    document.getElementById('btn-volc-minus')?.addEventListener('click', () => {
      this.sim.setVolcanicSlider(this.sim.getSnapshot().volcanicSlider - 0.15);
      this.sound.playTick(0.85);
    });
    document.getElementById('btn-volc-plus')?.addEventListener('click', () => {
      this.sim.setVolcanicSlider(this.sim.getSnapshot().volcanicSlider + 0.15);
      this.sound.playTick(1.15);
    });

    this.weatheringSliderEl.addEventListener('input', () => {
      const val = parseFloat(this.weatheringSliderEl.value);
      this.sim.setWeatheringSlider(val);
      this.sound.playTick(0.8 + val * 0.25);
    });
    document.getElementById('btn-weath-minus')?.addEventListener('click', () => {
      this.sim.setWeatheringSlider(this.sim.getSnapshot().weatheringSlider - 0.15);
      this.sound.playTick(0.85);
    });
    document.getElementById('btn-weath-plus')?.addEventListener('click', () => {
      this.sim.setWeatheringSlider(this.sim.getSnapshot().weatheringSlider + 0.15);
      this.sound.playTick(1.15);
    });

    // Auto-Feedback toggle
    this.autoFeedbackBtn.addEventListener('click', () => {
      const next = !this.sim.getSnapshot().autoFeedback;
      this.sim.setAutoFeedback(next);
      this.sound.playClick();
    });

    // Time speed & pause
    this.pauseBtn.addEventListener('click', () => {
      this.sim.setPaused(!this.sim.isPaused());
      this.sound.playClick();
    });
    this.speedBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const spd = Number(btn.dataset.speed) || 1;
        this.sim.setTimeSpeed(spd);
        this.sound.playClick();
      });
    });

    // Deep Time Scrubber
    this.scrubberEl.addEventListener('input', () => {
      const target = parseFloat(this.scrubberEl.value);
      this.sim.scrubTo(target);
      this.sound.playTick(1.0);
    });

    // Geological Experiment buttons
    document.querySelectorAll<HTMLButtonElement>('.exp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expId = btn.dataset.exp as ExperimentId;
        if (expId) {
          this.sim.triggerExperiment(expId);
          this.sound.playPopupChime();
        }
      });
    });

    // Glossary / Field Guide modal
    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.sound.playClick();
      this.openGlossary();
    });
    document.getElementById('btn-glossary-close')?.addEventListener('click', () => {
      this.sound.playClick();
      this.glossaryModal.classList.add('hidden');
      if (!this.pausedBeforeModal && this.screen === 'playing' && !this.activeEvent) {
        this.sim.setPaused(false);
      }
    });

    // Mute button
    this.muteBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Audio';
    });

    // Reset button
    document.getElementById('btn-reset')?.addEventListener('click', () => {
      this.sound.playClick();
      this.sim.reset();
      this.eventModal.classList.add('hidden');
      this.endModal.classList.add('hidden');
      this.setScreen('playing');
    });

    // End modal buttons
    document.getElementById('btn-end-restart')?.addEventListener('click', () => {
      this.sound.playClick();
      this.endModal.classList.add('hidden');
      this.sim.reset();
      this.setScreen('playing');
    });
    document.getElementById('btn-end-recover')?.addEventListener('click', () => {
      this.sound.playClick();
      this.endModal.classList.add('hidden');
      this.sim.stabilizeRecovery();
      this.setScreen('playing');
    });
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    (document.getElementById('tut-badge') as HTMLElement).textContent = step.badge;
    (document.getElementById('tut-title') as HTMLElement).textContent = step.title;
    (document.getElementById('tut-body') as HTMLElement).textContent = step.body;
    (document.getElementById('btn-tut-next') as HTMLElement).textContent = step.ctaLabel;

    // Progress dots
    const dotsWrap = document.getElementById('tut-dots') as HTMLElement;
    dotsWrap.innerHTML = TUTORIAL_STEPS.map(
      (_, i) => `<span class="tut-dot ${i === this.tutorialIndex ? 'active' : ''}"></span>`
    ).join('');
  }

  private openGlossary(): void {
    this.pausedBeforeModal = this.sim.isPaused();
    this.sim.setPaused(true);

    const unlocked = new Set(this.sim.getSnapshot().unlockedTerms);
    const listEl = document.getElementById('glossary-list') as HTMLElement;
    listEl.innerHTML = GLOSSARY_ENTRIES.map((entry) => {
      const isUnlocked = unlocked.has(entry.id);
      return `
        <div class="glossary-card ${isUnlocked ? 'unlocked' : 'locked'}">
          <div class="glossary-card-head">
            <span class="glossary-term">${entry.term}</span>
            <span class="glossary-cat cat-${entry.category.toLowerCase()}">${entry.category}</span>
          </div>
          <p class="glossary-def">${entry.shortDef}</p>
          <p class="glossary-analogy"><strong>Everyday Analogy:</strong> ${entry.analogy}</p>
        </div>
      `;
    }).join('');

    this.glossaryModal.classList.remove('hidden');
  }

  private populateEndStats(snap: SimulationSnapshot): void {
    (document.getElementById('end-stat-score') as HTMLElement).textContent = `${snap.score}`;
    (document.getElementById('end-stat-hab') as HTMLElement).textContent = `${snap.habitablePercent}%`;
    (document.getElementById('end-stat-temp') as HTMLElement).textContent = `${snap.avgTempC.toFixed(1)}°C`;
    (document.getElementById('end-stat-terms') as HTMLElement).textContent =
      `${snap.unlockedTerms.length}/${GLOSSARY_ENTRIES.length}`;
  }

  private drawSparkline(snap: SimulationSnapshot): void {
    const ctx = this.sparkCtx;
    if (!ctx) return;
    const w = this.sparkCanvas.width;
    const h = this.sparkCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Habitable band (0°C to 50°C mapped inside -25°C..75°C vertical range)
    const tempToY = (t: number) => h - ((t + 25) / 100) * h;
    const y50 = tempToY(50);
    const y0 = tempToY(0);

    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    ctx.fillRect(0, y50, w, y0 - y50);

    // 0°C and 50°C dashed threshold lines
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.lineTo(w, y0);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, y50);
    ctx.lineTo(w, y50);
    ctx.stroke();
    ctx.setLineDash([]);

    const pts = snap.history;
    if (pts.length < 2) return;

    // CO2 log curve (amber dashed/thin line)
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const x = (idx / (pts.length - 1)) * w;
      const logNorm = Math.max(0, Math.min(1, (Math.log(Math.max(0.04, pt.co2PAL)) + 3.2) / 10.5));
      const y = h - 6 - logNorm * (h - 12);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Temperature curve (bright cyan-emerald line)
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const x = (idx / (pts.length - 1)) * w;
      const y = Math.max(3, Math.min(h - 3, tempToY(pt.tempC)));
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
}
