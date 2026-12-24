import { GLOSSARY_TERMS, SPECTRAL_INFO, TUTORIAL_STEPS } from './education';
import type { GameAudio } from './audio';
import type { SubstellarSim } from './simulation';
import type { SimStateSnapshot } from './types';

export class HudController {
  private readonly sim: SubstellarSim;
  private readonly audio: GameAudio;
  private readonly isCoarsePointer: boolean;

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiRoot = document.getElementById('ui-root')!;
  private hudMass = document.getElementById('hud-mass')!;
  private hudTemp = document.getElementById('hud-temp')!;
  private hudFuel = document.getElementById('hud-fuel')!;
  private hudClassBadge = document.getElementById('hud-class-badge')!;
  private hudStabilityBar = document.getElementById('hud-stability-bar')!;
  private hudScore = document.getElementById('hud-score')!;
  private spectrumNeedle = document.getElementById('spectrum-needle')!;
  private objectivePill = document.getElementById('objective-pill')!;

  private btnCool = document.getElementById('btn-cool')!;
  private btnMute = document.getElementById('btn-mute')!;
  private groupIsotope = document.getElementById('group-isotope')!;
  private groupShield = document.getElementById('group-shield')!;
  private btnShieldLeft = document.getElementById('btn-shield-left')!;
  private btnShieldTop = document.getElementById('btn-shield-top')!;
  private btnShieldRight = document.getElementById('btn-shield-right')!;

  // Tutorial card
  private tutorialCard = document.getElementById('tutorial-card')!;
  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private btnTutNext = document.getElementById('btn-tut-next')!;

  // Educational popup
  private eduModal = document.getElementById('edu-modal')!;
  private eduEyebrow = document.getElementById('edu-eyebrow')!;
  private eduTitle = document.getElementById('edu-title')!;
  private eduBody = document.getElementById('edu-body')!;
  private eduVocab = document.getElementById('edu-vocab')!;

  // Glossary modal
  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryChecklist = document.getElementById('glossary-checklist')!;
  private glossaryList = document.getElementById('glossary-list')!;

  // End / Milestone modal
  private endModal = document.getElementById('end-modal')!;
  private endEyebrow = document.getElementById('end-eyebrow')!;
  private endTitle = document.getElementById('end-title')!;
  private endBody = document.getElementById('end-body')!;
  private endStats = document.getElementById('end-stats')!;
  private btnEndSandbox = document.getElementById('btn-end-sandbox')!;

  private lastPopupId: string | null = null;

  constructor(sim: SubstellarSim, audio: GameAudio) {
    this.sim = sim;
    this.audio = audio;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;

    this.populateGlossaryStatic();
    this.bindControls();
    this.bindKeyboard();

    this.sim.on('state', (snap) => this.render(snap));
    this.render(this.sim.getSnapshot());
  }

  private populateGlossaryStatic(): void {
    this.glossaryList.innerHTML = GLOSSARY_TERMS.map(
      (item) => `<div class="glossary-item"><h4>${item.term}</h4><p>${item.def}</p></div>`,
    ).join('');
  }

  private bindControls(): void {
    const startWithAudio = (sandbox: boolean) => {
      void this.audio.unlockAndStart();
      this.audio.play('ui_click');
      this.sim.startNewRun(sandbox);
    };

    document.getElementById('btn-start-sim')?.addEventListener('click', () => startWithAudio(false));
    document.getElementById('btn-start-sandbox')?.addEventListener('click', () => startWithAudio(true));

    document.getElementById('btn-add-1')?.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.sim.addMass(1);
    });
    document.getElementById('btn-add-5')?.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.sim.addMass(5);
    });
    document.getElementById('btn-add-10')?.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.sim.addMass(10);
    });
    this.btnCool.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.sim.toggleCooling();
    });

    document.getElementById('btn-feed-d')?.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.sim.quickSort('feed_d');
    });
    document.getElementById('btn-divert-h')?.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.sim.quickSort('divert_h');
    });

    this.btnShieldLeft.addEventListener('click', () => this.sim.setShieldArc('left'));
    this.btnShieldTop.addEventListener('click', () => this.sim.setShieldArc('top'));
    this.btnShieldRight.addEventListener('click', () => this.sim.setShieldArc('right'));

    this.btnMute.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.sim.setPaused(true);
      this.glossaryModal.classList.remove('hidden');
      this.renderChecklist(this.sim.getSnapshot());
    });

    document.getElementById('btn-glossary-close')?.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.glossaryModal.classList.add('hidden');
      this.sim.setPaused(false);
    });

    document.getElementById('btn-restart-from-log')?.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.glossaryModal.classList.add('hidden');
      this.sim.startNewRun(this.sim.sandbox);
    });

    this.btnTutNext.addEventListener('click', () => this.sim.advanceTutorial());
    document.getElementById('btn-tut-skip')?.addEventListener('click', () => this.sim.skipTutorial());
    document.getElementById('btn-edu-close')?.addEventListener('click', () => this.sim.dismissPopup());

    this.btnEndSandbox.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.sim.enterSandboxFromComplete();
    });
    document.getElementById('btn-end-restart')?.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.sim.startNewRun(false);
    });
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.sim.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          void this.audio.unlockAndStart();
          this.sim.startNewRun(false);
        }
        return;
      }

      if (this.sim.activePopup) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          this.sim.dismissPopup();
        }
        return;
      }

      if (!this.glossaryModal.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          this.glossaryModal.classList.add('hidden');
          this.sim.setPaused(false);
        }
        return;
      }

      if (this.sim.screen !== 'playing') return;

      switch (e.key.toLowerCase()) {
        case '1':
          this.sim.addMass(1);
          break;
        case '2':
          this.sim.addMass(5);
          break;
        case '3':
          this.sim.addMass(10);
          break;
        case 'c':
        case 'r':
          this.sim.toggleCooling();
          break;
        case 'f':
        case ' ':
          e.preventDefault();
          this.sim.quickSort('feed_d');
          break;
        case 'h':
        case 'x':
          this.sim.quickSort('divert_h');
          break;
        case 'a':
        case 'arrowleft':
          this.sim.setShieldArc('left');
          break;
        case 'w':
        case 'arrowup':
          this.sim.setShieldArc('top');
          break;
        case 'd':
        case 'arrowright':
          this.sim.setShieldArc('right');
          break;
        case 'm': {
          const muted = this.audio.toggleMute();
          this.btnMute.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
          break;
        }
      }
    });
  }

  private renderChecklist(snap: SimStateSnapshot): void {
    const m = snap.milestones;
    const items = [
      { label: 'Cross 13 MJ (Deuterium Fusion)', done: m.ignitedDeuterium },
      { label: `Sort 3 Deuterium Orbs (${Math.min(3, m.sortedDeuterium)}/3)`, done: m.sortedDeuterium >= 3 },
      { label: `Block a Radiation Flare (${m.blockedFlares})`, done: m.blockedFlares >= 1 },
      { label: 'Log L-Type (Iron Clouds)', done: m.observedL },
      { label: 'Log T-Type (Methane Clouds)', done: m.observedT },
      { label: 'Log Y-Type (Ultra-Cool)', done: m.observedY },
      { label: 'Cross 80 MJ (True Star)', done: m.ignitedHydrogen },
    ];
    this.glossaryChecklist.innerHTML = items
      .map(
        (it) =>
          `<div class="check-item ${it.done ? 'done' : ''}"><span>${it.done ? '&#10004;' : '&#9675;'}</span><span>${it.label}</span></div>`,
      )
      .join('');
  }

  private getObjectiveText(snap: SimStateSnapshot): string {
    const m = snap.milestones;
    if (snap.sandbox) {
      return 'Free Sandbox: Experiment freely from 1 MJ to 100 MJ and explore L, T, and Y clouds!';
    }
    if (!m.ignitedDeuterium) {
      return `Objective: Pack mass to 13 MJ (${snap.massMJ.toFixed(1)}/13 MJ) to ignite Deuterium Fusion!`;
    }
    if (m.sortedDeuterium < 3) {
      return `Objective: Feed 3 magenta Deuterium (D) orbs into the core (${m.sortedDeuterium}/3) and divert H!`;
    }
    if (snap.activeFlare) {
      return `ALERT: Radiation Flare incoming from ${snap.activeFlare.arc.toUpperCase()}! Angle Magnetic Shield!`;
    }
    const loggedCount = [m.observedL, m.observedT, m.observedY].filter(Boolean).length;
    if (!m.ignitedHydrogen && loggedCount < 3) {
      return `Objective: Reach 80 MJ for a True Star OR Cool/Vent to log L, T & Y clouds (${loggedCount}/3 logged)!`;
    }
    return 'Objective: Keep Core Equilibrium steady to complete your Substellar Research!';
  }

  private render(snap: SimStateSnapshot): void {
    // Screen visibility
    const isTitle = snap.screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.uiRoot.classList.toggle('hidden', isTitle);

    // Sync mute label
    this.btnMute.textContent = this.audio.isMuted() ? 'Sound: OFF' : 'Sound: ON';

    if (isTitle) {
      this.tutorialCard.classList.add('hidden');
      this.eduModal.classList.add('hidden');
      this.endModal.classList.add('hidden');
      return;
    }

    // Top telemetry
    this.hudMass.textContent = `${snap.massMJ.toFixed(1)} MJ`;
    this.hudTemp.textContent = `${snap.temperatureK} K`;
    this.hudFuel.textContent = `${snap.deuteriumFuel}%`;
    this.hudScore.textContent = `${snap.score}`;

    const meta = SPECTRAL_INFO[snap.spectralClass];
    this.hudClassBadge.textContent = meta.shortLabel;
    this.hudClassBadge.style.background = meta.badgeBg;
    this.hudClassBadge.style.borderColor = meta.badgeBorder;

    this.hudStabilityBar.style.width = `${snap.stability}%`;
    this.hudStabilityBar.style.background =
      snap.stability > 55
        ? 'linear-gradient(90deg, #34d399, #38bdf8)'
        : snap.stability > 28
          ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
          : 'linear-gradient(90deg, #ef4444, #fb7185)';

    const needlePct = Math.max(1, Math.min(99, snap.massMJ));
    this.spectrumNeedle.style.left = `${needlePct}%`;
    this.objectivePill.textContent = this.getObjectiveText(snap);

    // Cool / Vent active state
    this.btnCool.classList.toggle('active', snap.coolingActive);
    this.btnCool.textContent = snap.coolingActive ? 'Cooling: ON' : 'Cool / Vent';

    // Progressive unlock of Isotope Sorter & Magnetic Shield controls
    this.groupIsotope.classList.toggle('hidden', snap.massMJ < 13);
    this.groupShield.classList.toggle('hidden', snap.massMJ < 16);

    this.btnShieldLeft.classList.toggle('active', snap.shieldArc === 'left');
    this.btnShieldTop.classList.toggle('active', snap.shieldArc === 'top');
    this.btnShieldRight.classList.toggle('active', snap.shieldArc === 'right');

    const flareArc = snap.activeFlare?.arc ?? null;
    this.btnShieldLeft.classList.toggle('alert', flareArc === 'left' && snap.shieldArc !== 'left');
    this.btnShieldTop.classList.toggle('alert', flareArc === 'top' && snap.shieldArc !== 'top');
    this.btnShieldRight.classList.toggle('alert', flareArc === 'right' && snap.shieldArc !== 'right');

    // Interactive Tutorial Card
    if (snap.tutorialStep >= 0 && !snap.activePopup && snap.screen === 'playing') {
      const step = TUTORIAL_STEPS[snap.tutorialStep];
      this.tutorialCard.classList.remove('hidden');
      this.tutStepTag.textContent = `Tutorial • Step ${snap.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
      this.tutTitle.textContent = step.title;
      this.tutBody.textContent = this.isCoarsePointer && step.touchBody ? step.touchBody : step.body;
      this.btnTutNext.textContent = snap.tutorialStep + 1 < TUTORIAL_STEPS.length ? 'Next' : 'Start Packing!';
    } else {
      this.tutorialCard.classList.add('hidden');
    }

    // Contextual Educational Popup
    if (snap.activePopup) {
      if (this.lastPopupId !== snap.activePopup.id) {
        this.lastPopupId = snap.activePopup.id;
        this.eduEyebrow.textContent = snap.activePopup.eyebrow;
        this.eduTitle.textContent = snap.activePopup.title;
        this.eduBody.textContent = snap.activePopup.body;
        this.eduVocab.innerHTML = `<strong>Key Term — ${snap.activePopup.vocabTerm}:</strong> ${snap.activePopup.vocabDef}`;
      }
      this.eduModal.classList.remove('hidden');
    } else {
      this.lastPopupId = null;
      this.eduModal.classList.add('hidden');
    }

    // End / Milestone Complete Modal
    if (snap.screen === 'gameover') {
      this.endModal.classList.remove('hidden');
      if (snap.missionComplete) {
        this.endEyebrow.textContent = 'Astrophysics Research Complete!';
        this.endTitle.textContent = 'Substellar Scale Mastered!';
        this.endBody.textContent =
          'Outstanding work, Astrophysicist! You bridged the cosmic gap between planets and stars, stabilized heavy-hydrogen fusion, and observed the substellar spectrum.';
        this.btnEndSandbox.classList.remove('hidden');
      } else {
        this.endEyebrow.textContent = 'Core Instability Alert';
        this.endTitle.textContent = 'Thermal Equilibrium Lost';
        this.endBody.textContent = snap.gameOverReason ?? 'The core became too unstable.';
        this.btnEndSandbox.classList.remove('hidden');
      }
      const classesLogged = [
        snap.milestones.observedL ? 'L' : null,
        snap.milestones.observedT ? 'T' : null,
        snap.milestones.observedY ? 'Y' : null,
      ]
        .filter(Boolean)
        .join(', ');
      this.endStats.innerHTML = `
        <strong>Research Score:</strong> ${snap.score} (Best: ${snap.highScore})<br/>
        <strong>Final Mass:</strong> ${snap.massMJ.toFixed(1)} MJ (${meta.label})<br/>
        <strong>Deuterium Sorted:</strong> ${snap.milestones.sortedDeuterium} &nbsp;|&nbsp;
        <strong>Flares Blocked:</strong> ${snap.milestones.blockedFlares} &nbsp;|&nbsp;
        <strong>Brown Dwarf Classes:</strong> ${classesLogged || 'None yet'}
      `;
    } else {
      this.endModal.classList.add('hidden');
    }
  }
}
