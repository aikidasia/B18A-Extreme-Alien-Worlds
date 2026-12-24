import { labBus } from '../sim/bus';
import {
  GLOSSARY_TERMS,
  MILESTONE_LIST,
  PROPULSION_EXPLANATIONS,
  TUTORIAL_STEPS,
  type ConceptCard,
} from '../sim/education';
import { PLANET_PRESETS, formatMassRatio } from '../sim/physics';
import type { LabSnapshot, PresetId, PropulsionId } from '../types';

export interface HudCallbacks {
  onFirstGesture: () => void;
  onToggleMute: () => boolean;
  onSaveProgress: (snapshot: LabSnapshot, seenProps: PropulsionId[], tourDone: boolean) => void;
}

export class HudController {
  private uiRoot = document.getElementById('ui-root')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private hudGravity = document.getElementById('hud-gravity')!;
  private hudVorb = document.getElementById('hud-vorb')!;
  private hudDv = document.getElementById('hud-dv')!;
  private hudMilestones = document.getElementById('hud-milestones')!;

  private btnMilestones = document.getElementById('btn-milestones') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private flightBanner = document.getElementById('flight-banner')!;
  private bannerTitle = document.getElementById('banner-title')!;
  private bannerBody = document.getElementById('banner-body')!;

  private sliderMass = document.getElementById('slider-mass') as HTMLInputElement;
  private sliderRadius = document.getElementById('slider-radius') as HTMLInputElement;
  private valMass = document.getElementById('val-mass')!;
  private valRadius = document.getElementById('val-radius')!;

  private gaugeRatio = document.getElementById('gauge-ratio')!;
  private gaugeFill = document.getElementById('gauge-fill')!;
  private gaugeAnalogy = document.getElementById('gauge-analogy')!;

  private btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;

  private conceptModal = document.getElementById('concept-modal')!;
  private modalKicker = document.getElementById('modal-kicker')!;
  private modalTitle = document.getElementById('modal-title')!;
  private modalBody = document.getElementById('modal-body')!;
  private modalCallout = document.getElementById('modal-callout')!;
  private modalActions = document.getElementById('modal-actions')!;

  private guideModal = document.getElementById('guide-modal')!;
  private guideKicker = document.getElementById('guide-kicker')!;
  private guideTitle = document.getElementById('guide-title')!;
  private guideList = document.getElementById('guide-list')!;
  private btnCloseGuide = document.getElementById('btn-close-guide') as HTMLButtonElement;
  private btnReplayTour = document.getElementById('btn-replay-tour') as HTMLButtonElement;

  private presetButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.preset-btn'));
  private propButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.prop-btn'));

  private callbacks: HudCallbacks;
  private lastSnapshot?: LabSnapshot;
  private seenPropulsions = new Set<PropulsionId>(['chemical']);
  private tourCompleted = false;
  private tourIndex = 0;
  private simSpeeds = [1, 2, 4];
  private simSpeedIdx = 0;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.bindDom();
    this.bindBus();
  }

  public hydrate(seenProps: PropulsionId[], tourDone: boolean): void {
    this.seenPropulsions = new Set<PropulsionId>(['chemical', ...seenProps]);
    this.tourCompleted = tourDone;
  }

  public setMutedIcon(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public dismissAllModals(): void {
    this.conceptModal.classList.add('hidden');
    this.guideModal.classList.add('hidden');
  }

  public enterLab(skipTour = false): void {
    this.callbacks.onFirstGesture();
    this.titleOverlay.classList.add('hidden');
    labBus.emit('sfx', 'click');
    labBus.emit('requestStartLab');

    if (!this.tourCompleted && !skipTour) {
      this.startGuidedTour();
    }
  }

  private bindDom(): void {
    // Start CTA (also allow tapping anywhere on title backdrop)
    this.btnStart.addEventListener('click', (e) => {
      e.stopPropagation();
      this.enterLab(false);
    });
    this.titleOverlay.addEventListener('click', () => {
      this.enterLab(false);
    });

    // Presets
    for (const btn of this.presetButtons) {
      btn.addEventListener('click', () => {
        this.callbacks.onFirstGesture();
        labBus.emit('sfx', 'click');
        const id = btn.dataset.preset as Exclude<PresetId, 'custom'>;
        const preset = PLANET_PRESETS[id];
        if (preset) {
          labBus.emit('requestPlanet', { ...preset });
        }
      });
    }

    // Sliders
    this.sliderMass.addEventListener('input', () => {
      this.callbacks.onFirstGesture();
      labBus.emit('sfx', 'tick');
      const massEarths = parseFloat(this.sliderMass.value);
      const radiusEarths = parseFloat(this.sliderRadius.value);
      labBus.emit('requestPlanet', { massEarths, radiusEarths, preset: 'custom' });
    });

    this.sliderRadius.addEventListener('input', () => {
      this.callbacks.onFirstGesture();
      labBus.emit('sfx', 'tick');
      const massEarths = parseFloat(this.sliderMass.value);
      const radiusEarths = parseFloat(this.sliderRadius.value);
      labBus.emit('requestPlanet', { massEarths, radiusEarths, preset: 'custom' });
    });

    // Propulsion buttons
    for (const btn of this.propButtons) {
      btn.addEventListener('click', () => {
        this.callbacks.onFirstGesture();
        const prop = btn.dataset.prop as PropulsionId;
        labBus.emit('sfx', 'click');
        labBus.emit('requestPropulsion', prop);

        if (!this.seenPropulsions.has(prop)) {
          this.seenPropulsions.add(prop);
          this.showConceptCard(PROPULSION_EXPLANATIONS[prop]);
          this.persist();
        }
      });
    }

    // Launch / Reset / Speed
    this.btnLaunch.addEventListener('click', () => {
      this.callbacks.onFirstGesture();
      this.dismissAllModals();
      labBus.emit('requestLaunch');
    });

    this.btnReset.addEventListener('click', () => {
      this.callbacks.onFirstGesture();
      labBus.emit('requestReset');
    });

    this.btnSpeed.addEventListener('click', () => {
      this.callbacks.onFirstGesture();
      labBus.emit('sfx', 'click');
      this.simSpeedIdx = (this.simSpeedIdx + 1) % this.simSpeeds.length;
      const spd = this.simSpeeds[this.simSpeedIdx];
      this.btnSpeed.textContent = `${spd}×`;
      labBus.emit('requestSimSpeed', spd);
    });

    // Top bar modals & audio
    this.btnMilestones.addEventListener('click', () => {
      this.callbacks.onFirstGesture();
      labBus.emit('sfx', 'popup');
      this.openGuideModal('milestones');
    });

    this.btnGlossary.addEventListener('click', () => {
      this.callbacks.onFirstGesture();
      labBus.emit('sfx', 'popup');
      this.openGuideModal('glossary');
    });

    this.btnMute.addEventListener('click', () => {
      this.callbacks.onFirstGesture();
      const muted = this.callbacks.onToggleMute();
      this.setMutedIcon(muted);
    });

    this.btnCloseGuide.addEventListener('click', () => {
      labBus.emit('sfx', 'click');
      this.guideModal.classList.add('hidden');
    });

    this.btnReplayTour.addEventListener('click', () => {
      labBus.emit('sfx', 'click');
      this.guideModal.classList.add('hidden');
      this.startGuidedTour();
    });

    // Clickable educational glossary badges
    document.querySelectorAll<HTMLElement>('[data-term]').forEach((el) => {
      el.addEventListener('click', () => {
        this.callbacks.onFirstGesture();
        const key = el.dataset.term;
        if (key && GLOSSARY_TERMS[key]) {
          this.showConceptCard(GLOSSARY_TERMS[key]);
        }
      });
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.dismissAllModals();
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        if (!this.titleOverlay.classList.contains('hidden')) {
          e.preventDefault();
          this.enterLab(false);
        } else if (
          this.guideModal.classList.contains('hidden') &&
          !(document.activeElement instanceof HTMLButtonElement && document.activeElement.offsetParent !== null)
        ) {
          e.preventDefault();
          this.callbacks.onFirstGesture();
          this.dismissAllModals();
          labBus.emit('requestLaunch');
        }
      }
    });
  }

  private bindBus(): void {
    labBus.on('stateChanged', (snap) => {
      this.lastSnapshot = snap;
      this.renderState(snap);
    });

    labBus.on('flightEvent', (ev) => {
      this.flightBanner.classList.remove('hidden', 'success', 'danger', 'warn');
      if (ev.tone !== 'info') {
        this.flightBanner.classList.add(ev.tone);
      }
      this.bannerTitle.textContent = ev.title;
      this.bannerBody.textContent = ev.body;
    });

    labBus.on('milestoneUnlocked', () => {
      this.persist();
    });
  }

  private persist(): void {
    if (!this.lastSnapshot) return;
    this.callbacks.onSaveProgress(
      this.lastSnapshot,
      Array.from(this.seenPropulsions),
      this.tourCompleted,
    );
  }

  private renderState(snap: LabSnapshot): void {
    if (snap.screen !== 'title') {
      this.titleOverlay.classList.add('hidden');
      this.uiRoot.classList.remove('hud-hidden');
    }

    const { calc, planet, propulsion, phase, milestones } = snap;

    // Telemetry strip
    this.hudGravity.textContent = `${calc.surfaceGravityG.toFixed(2)} g`;
    this.hudGravity.className = `tele-val ${calc.surfaceGravityG >= 2.4 ? 'danger' : calc.surfaceGravityG >= 1.5 ? 'warn' : 'ok'}`;

    this.hudVorb.textContent = `${calc.orbitalVelocityKmS.toFixed(1)} km/s`;
    this.hudDv.textContent = `${calc.effectiveDeltaVKmS.toFixed(1)} km/s`;

    const doneCount = Object.values(milestones).filter(Boolean).length;
    this.hudMilestones.textContent = `${doneCount}/4`;

    // Planet sliders & presets
    this.sliderMass.value = String(planet.massEarths);
    this.sliderRadius.value = String(planet.radiusEarths);
    this.valMass.textContent = `${planet.massEarths.toFixed(1)}× Earth`;
    this.valRadius.textContent = `${planet.radiusEarths.toFixed(2)}× Earth`;

    for (const btn of this.presetButtons) {
      btn.classList.toggle('active', btn.dataset.preset === planet.preset);
    }

    // Propulsion buttons
    for (const btn of this.propButtons) {
      btn.classList.toggle('active', btn.dataset.prop === propulsion);
    }

    // Visual Fuel Weight Gauge
    this.gaugeRatio.textContent = formatMassRatio(calc.realisticMassRatio);
    this.gaugeRatio.className = `fuel-ratio ${calc.severity}`;

    this.gaugeFill.style.width = `${calc.fuelGaugePercent.toFixed(0)}%`;
    this.gaugeFill.className = `fuel-bar-fill ${calc.severity === 'ok' ? '' : calc.severity}`;

    this.gaugeAnalogy.className = `fuel-analogy ${calc.severity}`;
    this.gaugeAnalogy.innerHTML = `<strong>${calc.sizeAnalogyTitle}</strong> ${calc.sizeAnalogyText}`;

    // Launch button state
    const inFlight = phase === 'ascending' || phase === 'tether_catch';
    this.btnLaunch.disabled = inFlight;
    this.btnLaunch.textContent = inFlight
      ? 'IN FLIGHT...'
      : phase === 'orbit_locked' || phase === 'suborbital_crash'
        ? 'RE-LAUNCH'
        : 'LAUNCH';
  }

  private startGuidedTour(): void {
    this.tourIndex = 0;
    this.renderTourStep();
  }

  private renderTourStep(): void {
    const step = TUTORIAL_STEPS[this.tourIndex];
    if (!step) return;
    labBus.emit('sfx', 'popup');

    this.modalKicker.textContent = step.kicker;
    this.modalTitle.textContent = step.title;
    this.modalBody.textContent = step.body;
    this.modalCallout.textContent = step.callout;

    this.modalActions.innerHTML = '';

    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'btn-secondary';
    skipBtn.style.minHeight = '38px';
    skipBtn.style.padding = '6px 14px';
    skipBtn.textContent = 'Skip Tour';
    skipBtn.addEventListener('click', () => {
      labBus.emit('sfx', 'click');
      this.tourCompleted = true;
      this.conceptModal.classList.add('hidden');
      this.persist();
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-primary';
    nextBtn.style.minHeight = '38px';
    nextBtn.style.padding = '6px 18px';
    nextBtn.style.fontSize = '14px';
    const isLast = this.tourIndex === TUTORIAL_STEPS.length - 1;
    nextBtn.textContent = isLast ? 'START EXPERIMENTING' : 'NEXT →';
    nextBtn.addEventListener('click', () => {
      labBus.emit('sfx', 'click');
      if (isLast) {
        this.tourCompleted = true;
        this.conceptModal.classList.add('hidden');
        this.persist();
      } else {
        this.tourIndex++;
        this.renderTourStep();
      }
    });

    this.modalActions.append(skipBtn, nextBtn);
    this.conceptModal.classList.remove('hidden');
  }

  private showConceptCard(card: ConceptCard): void {
    labBus.emit('sfx', 'popup');
    this.modalKicker.textContent = card.kicker;
    this.modalTitle.textContent = card.title;
    this.modalBody.textContent = card.body;
    this.modalCallout.textContent = card.callout;

    this.modalActions.innerHTML = '';
    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'btn-primary';
    okBtn.style.minHeight = '38px';
    okBtn.style.padding = '6px 20px';
    okBtn.style.fontSize = '14px';
    okBtn.textContent = 'GOT IT!';
    okBtn.addEventListener('click', () => {
      labBus.emit('sfx', 'click');
      this.conceptModal.classList.add('hidden');
    });

    this.modalActions.append(okBtn);
    this.conceptModal.classList.remove('hidden');
  }

  private openGuideModal(tab: 'milestones' | 'glossary'): void {
    this.guideList.innerHTML = '';
    if (tab === 'milestones') {
      this.guideKicker.textContent = 'EXOGEOPHYSICS MISSION LOG';
      this.guideTitle.textContent = '4 Educational Lab Goals';
      const m = this.lastSnapshot?.milestones;
      for (const item of MILESTONE_LIST) {
        const done = Boolean(m && m[item.key]);
        const row = document.createElement('div');
        row.className = `glossary-item${done ? ' done' : ''}`;
        row.innerHTML = `<div class="glossary-term"><span>${item.title}</span><span>${done ? '✓ COMPLETE' : 'IN PROGRESS'}</span></div><div class="glossary-def">${item.desc}</div>`;
        this.guideList.append(row);
      }
    } else {
      this.guideKicker.textContent = 'PLAIN-ENGLISH SCIENCE GLOSSARY';
      this.guideTitle.textContent = 'Rocket & Gravity Terms';
      for (const card of Object.values(GLOSSARY_TERMS)) {
        const row = document.createElement('div');
        row.className = 'glossary-item';
        row.innerHTML = `<div class="glossary-term"><span>${card.title}</span></div><div class="glossary-def">${card.body}</div>`;
        this.guideList.append(row);
      }
    }
    this.guideModal.classList.remove('hidden');
  }
}
