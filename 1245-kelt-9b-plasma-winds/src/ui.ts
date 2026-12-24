import { CONCEPTS, GLOSSARY_TERMS, STAGES, TUTORIAL_STEPS } from './content';
import { GameAudio } from './audio';
import { SimulationEngine } from './simulation';
import { SimulationSnapshot } from './types';

export class UIManager {
  private sim: SimulationEngine;
  private audio: GameAudio;
  private onSaveRequest: () => void;

  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private stageBadge = document.getElementById('stage-badge')!;
  private stageName = document.getElementById('stage-name')!;
  private researchFill = document.getElementById('research-fill')!;
  private researchPct = document.getElementById('research-pct')!;
  private scoreVal = document.getElementById('score-val')!;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private valDay = document.getElementById('val-day')!;
  private barDay = document.getElementById('bar-day')!;
  private valNight = document.getElementById('val-night')!;
  private barNight = document.getElementById('bar-night')!;
  private cardSwing = document.getElementById('card-swing')!;
  private valSwing = document.getElementById('val-swing')!;
  private barSwing = document.getElementById('bar-swing')!;
  private subSwing = document.getElementById('sub-swing')!;
  private valRatio = document.getElementById('val-ratio')!;
  private barH2 = document.getElementById('bar-h2')!;
  private bar2H = document.getElementById('bar-2h')!;
  private cardStability = document.getElementById('card-stability')!;
  private valStability = document.getElementById('val-stability')!;
  private barStability = document.getElementById('bar-stability')!;
  private subStability = document.getElementById('sub-stability')!;
  private alertBanner = document.getElementById('alert-banner')!;

  private sliderWind = document.getElementById('slider-wind') as HTMLInputElement;
  private readoutWind = document.getElementById('readout-wind')!;
  private targetWind = document.getElementById('target-wind')!;
  private sliderThermal = document.getElementById('slider-thermal') as HTMLInputElement;
  private readoutThermal = document.getElementById('readout-thermal')!;
  private targetThermal = document.getElementById('target-thermal')!;
  private btnDamper = document.getElementById('btn-damper') as HTMLButtonElement;
  private toolStatus = document.getElementById('tool-status')!;

  // Tutorial elements
  private tutorialDock = document.getElementById('tutorial-dock')!;
  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutPlain = document.getElementById('tut-plain')!;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

  // Concept popup elements
  private conceptModal = document.getElementById('concept-modal')!;
  private conceptTag = document.getElementById('concept-tag')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptPlain = document.getElementById('concept-plain')!;
  private conceptRealWorld = document.getElementById('concept-realworld')!;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  // Glossary elements
  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  // End modal elements
  private endModal = document.getElementById('end-modal')!;
  private endTag = document.getElementById('end-tag')!;
  private endTitle = document.getElementById('end-title')!;
  private endBody = document.getElementById('end-body')!;
  private endScore = document.getElementById('end-score')!;
  private endBest = document.getElementById('end-best')!;
  private endStage = document.getElementById('end-stage')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private tutorialIndex = 0;
  private seenConcepts = new Set<string>();
  private conceptQueue: string[] = [];
  private activeModal: 'none' | 'tutorial' | 'concept' | 'glossary' | 'end' = 'none';
  private tutorialCompleted = false;

  constructor(
    sim: SimulationEngine,
    audio: GameAudio,
    onSaveRequest: () => void,
    initialSeenConcepts: string[] = [],
    initialTutorialDone = false
  ) {
    this.sim = sim;
    this.audio = audio;
    this.onSaveRequest = onSaveRequest;
    this.seenConcepts = new Set(initialSeenConcepts);
    this.tutorialCompleted = initialTutorialDone;

    this.populateGlossary();
    this.bindEvents();
    this.updateMuteLabel();
  }

  public markSceneReady(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'LAUNCH SIMULATION';
  }

  public getSeenConcepts(): string[] {
    return Array.from(this.seenConcepts);
  }

  public isTutorialCompleted(): boolean {
    return this.tutorialCompleted;
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const item of GLOSSARY_TERMS) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `<h4>${item.term}</h4><p>${item.definition}</p>`;
      this.glossaryList.appendChild(div);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.startGameplay();
    });

    this.sliderWind.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setWindSpeed(parseFloat(this.sliderWind.value));
      this.audio.playSliderTick();
    });

    this.sliderThermal.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.sim.setThermalFlow(parseFloat(this.sliderThermal.value));
      this.audio.playSliderTick();
    });

    this.btnDamper.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.sim.fireMagneticDamper()) {
        this.audio.playDamperPulse();
      }
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.openGlossary();
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.playClick();
      this.closeGlossary();
    });

    this.btnTutNext.addEventListener('click', () => {
      this.audio.playClick();
      this.tutorialIndex += 1;
      if (this.tutorialIndex >= TUTORIAL_STEPS.length) {
        this.finishTutorial();
      } else {
        this.renderTutorialStep();
      }
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.audio.playClick();
      this.finishTutorial();
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.audio.playClick();
      this.closeConceptModal();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.endModal.classList.add('hidden');
      this.activeModal = 'none';
      this.startGameplay(true);
    });

    // Listen to simulation events
    this.sim.on('turbulenceHit', () => {
      this.audio.playLightningBurst();
    });

    this.sim.on('vortexCleared', () => {
      this.audio.playClick();
    });

    this.sim.on('conceptTrigger', (conceptId: string) => {
      this.queueConcept(conceptId);
    });

    this.sim.on('stageAdvance', (_stageIdx: number, unlockConceptId?: string) => {
      this.audio.playUnlock();
      this.onSaveRequest();
      if (unlockConceptId) {
        this.queueConcept(unlockConceptId, true);
      }
    });

    this.sim.on('gameOver', (reason: string) => {
      this.onSaveRequest();
      this.showEndModal(reason);
    });
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  private startGameplay(skipTutorial = false): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');

    this.sim.startNewRun();
    this.sliderWind.value = String(this.sim.windSpeedKms);
    this.sliderThermal.value = String(this.sim.thermalFlowPct);

    if (!skipTutorial && !this.tutorialCompleted) {
      this.tutorialIndex = 0;
      this.activeModal = 'tutorial';
      this.sim.paused = false;
      this.tutorialDock.classList.remove('hidden');
      this.renderTutorialStep();
    } else {
      this.sim.paused = false;
      this.activeModal = 'none';
    }
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialIndex];
    this.tutStepTag.textContent = `INTERACTIVE BRIEFING • STEP ${this.tutorialIndex + 1} OF ${TUTORIAL_STEPS.length}`;
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutPlain.innerHTML = `<strong>Key Idea:</strong> ${step.plainLanguage}`;
    this.btnTutNext.textContent = step.cta;
  }

  private finishTutorial(): void {
    this.tutorialCompleted = true;
    this.tutorialDock.classList.add('hidden');
    this.activeModal = 'none';
    this.sim.paused = false;
    this.onSaveRequest();
    this.flushConceptQueue();
  }

  public queueConcept(conceptId: string, forceShow = false): void {
    if (!CONCEPTS[conceptId]) return;
    if (!forceShow && this.seenConcepts.has(conceptId)) return;
    this.seenConcepts.add(conceptId);
    if (!this.conceptQueue.includes(conceptId)) {
      this.conceptQueue.push(conceptId);
    }
    this.flushConceptQueue();
  }

  private flushConceptQueue(): void {
    if (this.activeModal !== 'none' || this.conceptQueue.length === 0) return;
    const nextId = this.conceptQueue.shift()!;
    const concept = CONCEPTS[nextId];
    if (!concept) return;

    this.activeModal = 'concept';
    this.sim.paused = true;
    this.conceptTag.textContent = concept.tag;
    this.conceptTitle.textContent = concept.title;
    this.conceptBody.textContent = concept.body;
    this.conceptPlain.innerHTML = `<strong>Accessible Science:</strong> ${concept.plainLanguage}`;
    this.conceptRealWorld.innerHTML = `<strong>Real-World Connection:</strong> ${concept.realWorld}`;
    this.conceptModal.classList.remove('hidden');
  }

  private closeConceptModal(): void {
    this.conceptModal.classList.add('hidden');
    this.activeModal = 'none';
    if (this.conceptQueue.length > 0) {
      this.flushConceptQueue();
    } else {
      this.sim.paused = false;
    }
  }

  private openGlossary(): void {
    if (this.activeModal === 'end') return;
    this.sim.paused = true;
    this.glossaryModal.classList.remove('hidden');
  }

  private closeGlossary(): void {
    this.glossaryModal.classList.add('hidden');
    if (this.activeModal === 'none') {
      this.sim.paused = false;
    }
  }

  private showEndModal(reason: string): void {
    const snap = this.sim.getSnapshot();
    this.activeModal = 'end';
    this.conceptModal.classList.add('hidden');
    this.tutorialDock.classList.add('hidden');
    this.glossaryModal.classList.add('hidden');

    this.endTag.textContent = snap.masteryAchieved
      ? 'EXOPLANET CLIMATOLOGY MASTERY'
      : 'ATMOSPHERIC MODEL DIVERGED';
    this.endTitle.textContent = snap.masteryAchieved
      ? 'KELT-9b Fully Modeled!'
      : 'Thermal Swing Exceeded Limits';
    this.endBody.textContent = reason;
    this.endScore.textContent = String(snap.score);
    this.endBest.textContent = String(snap.highScore);
    this.endStage.textContent = `${snap.stageIndex + 1}/${STAGES.length}`;
    this.endModal.classList.remove('hidden');
  }

  public sync(snap: SimulationSnapshot): void {
    if (snap.screen === 'title') return;

    const stage = STAGES[snap.stageIndex] ?? STAGES[0];
    this.stageBadge.textContent = stage.shortLabel;
    this.stageName.textContent = snap.masteryAchieved
      ? `${stage.name} • MASTERED`
      : stage.name;
    this.researchFill.style.width = `${snap.researchProgress}%`;
    this.researchPct.textContent = snap.masteryAchieved
      ? 'MAX DATA'
      : `${snap.researchProgress}% DATA`;
    this.scoreVal.textContent = String(snap.score);

    // Telemetry readouts
    this.valDay.textContent = `${snap.daysideTempC.toLocaleString()}°C`;
    const dayPct = Math.max(15, Math.min(100, ((snap.daysideTempC - 3500) / 1300) * 100));
    this.barDay.style.width = `${dayPct}%`;

    this.valNight.textContent = `${snap.nightsideTempC.toLocaleString()}°C`;
    const nightPct = Math.max(15, Math.min(100, ((snap.nightsideTempC - 1800) / 1800) * 100));
    this.barNight.style.width = `${nightPct}%`;

    this.valSwing.textContent = `${snap.tempSwingC.toLocaleString()}°C`;
    const swingGood = snap.tempSwingC <= snap.targetSwingMaxC + (snap.hasGcmTrim ? 110 : 0);
    const swingPct = Math.max(10, Math.min(100, (snap.tempSwingC / 2400) * 100));
    this.barSwing.style.width = `${swingPct}%`;
    this.barSwing.style.background = swingGood ? '#46f2b4' : '#ff4f79';
    this.subSwing.textContent = `Target: < ${snap.targetSwingMaxC.toLocaleString()}°C`;
    this.cardSwing.classList.toggle('good', swingGood);
    this.cardSwing.classList.toggle('alert', !swingGood);

    this.valRatio.textContent = `${snap.h2Percent}% / ${snap.atom2HPercent}%`;
    this.barH2.style.width = `${snap.h2Percent}%`;
    this.bar2H.style.width = `${snap.atom2HPercent}%`;

    this.valStability.textContent = `${snap.stability}%`;
    this.barStability.style.width = `${snap.stability}%`;
    const stabLow = snap.stability < 40;
    this.barStability.style.background = stabLow
      ? '#ff4f79'
      : snap.stability < 70
      ? '#ffbe4f'
      : '#46f2b4';
    this.subStability.textContent = stabLow
      ? 'CRITICAL! Balance ΔT'
      : swingGood
      ? 'Model Balanced (+Data)'
      : 'Swing High — Tune Sliders';
    this.cardStability.classList.toggle('alert', stabLow);
    this.cardStability.classList.toggle('good', !stabLow && swingGood);

    // Turbulence alert banner
    if (snap.vortices.length > 0 || snap.turbulenceLevel > 0.45) {
      this.alertBanner.classList.remove('hidden');
      this.alertBanner.textContent = snap.hasMagDamper
        ? '⚡ SUPERSONIC TURBULENCE! TAP VORTEX OR HIT MAG-DAMPER!'
        : '⚡ SUPERSONIC TURBULENCE! TAP SWIRLING VORTEX OR ADJUST WINDS!';
    } else {
      this.alertBanner.classList.add('hidden');
    }

    // Sliders & optimal phase-curve target markers
    if (document.activeElement !== this.sliderWind) {
      this.sliderWind.value = String(snap.windSpeedKms);
    }
    if (document.activeElement !== this.sliderThermal) {
      this.sliderThermal.value = String(snap.thermalFlowPct);
    }
    this.readoutWind.textContent = `${snap.windSpeedKms.toFixed(1)} km/s`;
    this.readoutThermal.textContent = `${snap.thermalFlowPct}%`;

    if (snap.hasPhaseMarkers) {
      this.targetWind.classList.remove('hidden');
      this.targetThermal.classList.remove('hidden');
      const windPct = ((snap.optimalWindKms - 1.0) / 11.0) * 100;
      const thermalPct = ((snap.optimalThermalPct - 10) / 90) * 100;
      this.targetWind.style.left = `${windPct}%`;
      this.targetThermal.style.left = `${thermalPct}%`;
    } else {
      this.targetWind.classList.add('hidden');
      this.targetThermal.classList.add('hidden');
    }

    // Unlocked research tools button
    if (!snap.hasMagDamper) {
      this.btnDamper.disabled = true;
      this.btnDamper.textContent = 'MAG-DAMPER (STAGE 3)';
      this.toolStatus.textContent = snap.hasPhaseMarkers
        ? 'Active: Phase-Curve Markers'
        : 'Stage 2: Phase-Curve Markers';
    } else if (snap.damperCooldown > 0) {
      this.btnDamper.disabled = true;
      this.btnDamper.textContent = `RECHARGING (${Math.ceil(snap.damperCooldown)}s)`;
      this.toolStatus.textContent = snap.hasGcmTrim
        ? 'Active: 3D GCM Auto-Trim'
        : 'Active: Magnetic Damper';
    } else {
      this.btnDamper.disabled = false;
      this.btnDamper.textContent = '⚡ FIRE MAG-DAMPER';
      this.toolStatus.textContent = snap.hasGcmTrim
        ? 'Active: 3D GCM Auto-Trim'
        : 'Ready (Spacebar or Tap)';
    }
  }
}
