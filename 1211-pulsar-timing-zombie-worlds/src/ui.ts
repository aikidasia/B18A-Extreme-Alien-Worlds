import { CONCEPTS, PLANETS, PULSAR_LOG_ENTRY, TUTORIAL_STEPS } from './data';
import type { ObservatoryAudio } from './audio';
import type { ObservatoryRenderer } from './renderer';
import type { PulsarSimulation } from './simulation';
import type { ConceptId, PlanetSpec, SimSnapshot, TutorialStepId } from './types';

export class ObservatoryUI {
  private sim: PulsarSimulation;
  private audio: ObservatoryAudio;
  private renderer: ObservatoryRenderer;

  private topBar = document.getElementById('top-bar')!;
  private controlDeck = document.getElementById('control-deck')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private hudStageTitle = document.getElementById('hud-stage-title')!;
  private hudStageSub = document.getElementById('hud-stage-sub')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudPlanetPills = document.getElementById('hud-planet-pills')!;
  private btnFieldGuide = document.getElementById('btn-field-guide') as HTMLButtonElement;
  private logUnreadBadge = document.getElementById('log-unread-badge')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private noiseFilter = document.getElementById('noise-filter') as HTMLInputElement;
  private filterMhz = document.getElementById('filter-mhz')!;
  private filterMatchTag = document.getElementById('filter-match-tag')!;
  private btnRecalibrate = document.getElementById('btn-recalibrate') as HTMLButtonElement;
  private btnLock = document.getElementById('btn-lock') as HTMLButtonElement;
  private lockBtnSub = document.getElementById('lock-btn-sub')!;

  private toastBanner = document.getElementById('toast-banner')!;
  private toastTimeout: number | null = null;

  // Tutorial elements
  private tutorialBox = document.getElementById('tutorial-box')!;
  private tutArrow = document.getElementById('tut-arrow')!;
  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutHint = document.getElementById('tut-hint')!;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  // Concept modal
  private conceptModal = document.getElementById('concept-modal')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptKeyIdea = document.getElementById('concept-key-idea')!;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  // Discovery modal
  private discoveryModal = document.getElementById('discovery-modal')!;
  private discTitle = document.getElementById('disc-title')!;
  private discImg = document.getElementById('disc-img') as HTMLImageElement;
  private discSummary = document.getElementById('disc-summary')!;
  private discOrbit = document.getElementById('disc-orbit')!;
  private discMass = document.getElementById('disc-mass')!;
  private discWobble = document.getElementById('disc-wobble')!;
  private discFact = document.getElementById('disc-fact')!;
  private btnDiscContinue = document.getElementById('btn-disc-continue') as HTMLButtonElement;

  // Victory modal
  private victoryModal = document.getElementById('victory-modal')!;
  private vicScore = document.getElementById('vic-score')!;
  private vicBest = document.getElementById('vic-best')!;
  private vicLogs = document.getElementById('vic-logs')!;
  private btnVicLogs = document.getElementById('btn-vic-logs') as HTMLButtonElement;
  private btnVicReplay = document.getElementById('btn-vic-replay') as HTMLButtonElement;

  // Field Guide drawer
  private drawer = document.getElementById('field-guide-drawer')!;
  private drawerList = document.getElementById('drawer-list')!;
  private btnCloseDrawer = document.getElementById('btn-close-drawer') as HTMLButtonElement;

  constructor(sim: PulsarSimulation, audio: ObservatoryAudio, renderer: ObservatoryRenderer) {
    this.sim = sim;
    this.audio = audio;
    this.renderer = renderer;

    this.bindDOM();
    this.bindSimEvents();
    this.updateMuteLabel();
  }

  getTopInset(): number {
    return this.topBar.classList.contains('hidden') ? 16 : this.topBar.offsetHeight + 16;
  }

  getBottomInset(): number {
    return this.controlDeck.classList.contains('hidden') ? 16 : this.controlDeck.offsetHeight + 18;
  }

  private bindDOM(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.sim.startNewGame();
    });

    this.noiseFilter.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      const val = Number(this.noiseFilter.value);
      this.sim.setFilterValue(val);
      this.audio.playTune(val / 100);
    });

    this.btnRecalibrate.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.sim.recalibrate()) {
        this.audio.playRecalibrate();
        this.showToast('Wave baseline stabilized!', 'success');
      } else {
        this.audio.playWarn();
      }
    });

    this.btnLock.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.sim.tryLockSignal();
    });

    this.btnTutNext.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.advanceTutorialFromRead();
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.skipTutorial();
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.dismissConcept();
    });

    this.btnDiscContinue.addEventListener('click', () => {
      this.audio.playClick();
      this.sim.continueAfterDiscovery();
    });

    this.btnVicReplay.addEventListener('click', () => {
      this.audio.playClick();
      this.victoryModal.classList.add('hidden');
      this.sim.startNewGame();
    });

    this.btnVicLogs.addEventListener('click', () => {
      this.audio.playClick();
      this.openDrawer();
    });

    this.btnFieldGuide.addEventListener('click', () => {
      this.audio.playClick();
      this.openDrawer();
    });

    this.btnCloseDrawer.addEventListener('click', () => {
      this.audio.playClick();
      this.drawer.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });
  }

  private bindSimEvents(): void {
    this.sim.on('tick', (residual) => {
      this.audio.playTick(residual);
    });

    this.sim.on('staticSurge', () => {
      this.audio.playStatic();
      if (this.sim.tutorialStep === 'done') {
        this.showToast('Cosmic static burst! Check Filter & Recalibrate.', 'warn');
      }
    });

    this.sim.on('lockFailed', (msg) => {
      this.audio.playWarn();
      this.showToast(msg, 'warn');
    });

    this.sim.on('planetDiscovered', (planet) => {
      this.audio.playDiscover();
      this.showDiscoveryModal(planet);
    });

    this.sim.on('conceptOpened', (id) => {
      this.showConceptModal(id);
    });

    this.sim.on('tutorialChanged', (step) => {
      this.updateTutorialUI(step);
    });

    this.sim.on('victory', () => {
      this.audio.playDiscover();
      this.showVictoryModal();
    });

    this.sim.on('stateChanged', (snap) => {
      this.sync(snap);
    });
  }

  private updateMuteLabel(): void {
    const muted = this.audio.isMuted();
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  showToast(message: string, variant: 'info' | 'warn' | 'success' = 'info'): void {
    this.toastBanner.textContent = message;
    this.toastBanner.className = `show ${variant}`;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastBanner.classList.remove('show');
    }, 2600);
  }

  private showConceptModal(id: ConceptId): void {
    const data = CONCEPTS[id];
    this.conceptTitle.textContent = data.title;
    this.conceptBody.textContent = data.body;
    this.conceptKeyIdea.innerHTML = data.keyIdea;
    this.conceptModal.classList.remove('hidden');
  }

  private showDiscoveryModal(planet: PlanetSpec): void {
    this.discTitle.textContent = `${planet.name} (${planet.designation})`;
    this.discImg.src = planet.spritePath;
    this.discSummary.textContent = planet.summary;
    this.discOrbit.textContent = planet.orbitDays;
    this.discMass.textContent = planet.massEarths;
    this.discWobble.textContent = planet.wobbleLabel;
    this.discFact.innerHTML = `<strong>1992 Discovery Science:</strong> ${planet.scienceFact.replace(/^Key Fact:\s*/i, '')}`;
    this.btnDiscContinue.textContent =
      this.sim.stageIndex + 1 < PLANETS.length ? 'Next Signal →' : 'Mission Summary →';
    this.discoveryModal.classList.remove('hidden');
  }

  private showVictoryModal(): void {
    this.vicScore.textContent = String(this.sim.score);
    this.vicBest.textContent = String(this.sim.bestScore);
    this.vicLogs.textContent = `${this.sim.unlockedLogs.size} / 4`;
    this.victoryModal.classList.remove('hidden');
  }

  private openDrawer(): void {
    this.sim.markLogsRead();
    this.drawerList.innerHTML = '';

    // 1. Pulsar baseline entry
    const pulsarCard = document.createElement('div');
    pulsarCard.className = 'log-card';
    pulsarCard.innerHTML = `
      <div class="log-card-top">
        <img src="${PULSAR_LOG_ENTRY.spritePath}" alt="PSR B1257+12" />
        <div>
          <h3>${PULSAR_LOG_ENTRY.name}</h3>
          <div class="log-sub">${PULSAR_LOG_ENTRY.designation}</div>
        </div>
      </div>
      <p>${PULSAR_LOG_ENTRY.detail}</p>
    `;
    this.drawerList.appendChild(pulsarCard);

    // 2. Three Zombie Planets
    for (const p of PLANETS) {
      const unlocked = this.sim.unlockedLogs.has(p.id);
      const card = document.createElement('div');
      card.className = unlocked ? 'log-card' : 'log-card locked';
      if (unlocked) {
        card.innerHTML = `
          <div class="log-card-top">
            <img src="${p.spritePath}" alt="${p.name}" />
            <div>
              <h3>${p.name}</h3>
              <div class="log-sub">${p.designation} · ${p.orbitDays} · ${p.massEarths}</div>
            </div>
          </div>
          <p>${p.logDetail}</p>
        `;
      } else {
        card.innerHTML = `
          <div class="log-card-top">
            <div>
              <h3>UNDISCOVERED WORLD (${p.designation})</h3>
              <div class="log-sub">LOCK TIMING SIGNAL TO DECODE DATA LOG</div>
            </div>
          </div>
          <p>Analyze the pulsar radio ticks and confirm this planet’s timing residual to unlock its scientific profile.</p>
        `;
      }
      this.drawerList.appendChild(card);
    }

    // 3. K-12 Astronomy Glossary
    const glossaryHeader = document.createElement('div');
    glossaryHeader.style.cssText =
      'font-family: var(--font-mono); font-size: 11px; color: var(--cyan); letter-spacing: 0.1em; margin-top: 8px; text-transform: uppercase;';
    glossaryHeader.textContent = 'K–12 Astronomy Glossary';
    this.drawerList.appendChild(glossaryHeader);

    for (const concept of Object.values(CONCEPTS)) {
      const cCard = document.createElement('div');
      cCard.className = 'log-card';
      cCard.innerHTML = `
        <h3 style="color: var(--cyan); font-size: 14px;">${concept.title}</h3>
        <p>${concept.body}</p>
      `;
      this.drawerList.appendChild(cCard);
    }

    this.drawer.classList.remove('hidden');
  }

  updateTutorialUI(step: TutorialStepId): void {
    if (this.sim.screen !== 'playing' || step === 'done' || this.sim.isModalOpen) {
      this.tutorialBox.classList.add('hidden');
      return;
    }

    const spec = TUTORIAL_STEPS.find((s) => s.id === step);
    if (!spec) {
      this.tutorialBox.classList.add('hidden');
      return;
    }

    this.tutStepTag.textContent = `GUIDED TUTORIAL ${spec.stepNumber}/4`;
    this.tutTitle.textContent = spec.title;
    this.tutBody.textContent = spec.body;
    this.tutHint.textContent = spec.hint;
    this.btnTutNext.classList.toggle('hidden', !spec.hasNextButton);
    this.tutorialBox.classList.remove('hidden');
    this.positionTutorialCard(spec.anchor);
  }

  positionTutorialCard(anchor: 'oscilloscope' | 'filter' | 'recalibrate' | 'lock'): void {
    if (this.tutorialBox.classList.contains('hidden')) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const boxW = this.tutorialBox.offsetWidth || 320;
    const boxH = this.tutorialBox.offsetHeight || 165;

    let targetX = vw * 0.5;
    let targetY = vh * 0.5;
    let pointDown = true;

    if (anchor === 'oscilloscope') {
      const osc = this.renderer.layout.oscilloscope;
      targetX = osc.x + osc.w * 0.5;
      targetY = osc.y + 76;
      pointDown = false;
    } else {
      const el =
        anchor === 'filter'
          ? this.noiseFilter
          : anchor === 'recalibrate'
            ? this.btnRecalibrate
            : this.btnLock;
      const r = el.getBoundingClientRect();
      targetX = r.left + r.width * 0.5;
      targetY = r.top - boxH - 16;
      pointDown = true;
    }

    const left = Math.max(12, Math.min(vw - boxW - 12, targetX - boxW * 0.5));
    const top = Math.max(64, Math.min(vh - boxH - 12, targetY));

    this.tutorialBox.style.left = `${Math.round(left)}px`;
    this.tutorialBox.style.top = `${Math.round(top)}px`;

    // Position pointer arrow horizontally toward targetX
    const arrowOffset = Math.max(24, Math.min(boxW - 24, targetX - left));
    this.tutArrow.style.left = `${Math.round(arrowOffset)}px`;
    this.tutArrow.style.marginLeft = '-8px';
    this.tutArrow.className = pointDown ? 'tut-arrow point-down' : 'tut-arrow point-up';
  }

  sync(snap: SimSnapshot): void {
    const isPlaying = snap.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.topBar.classList.toggle('hidden', !isPlaying);
    this.controlDeck.classList.toggle('hidden', !isPlaying);

    if (snap.activeConcept === null) {
      this.conceptModal.classList.add('hidden');
    }
    if (snap.pendingDiscovery === null) {
      this.discoveryModal.classList.add('hidden');
    }
    if (snap.screen !== 'gameover') {
      this.victoryModal.classList.add('hidden');
    }

    const planet = PLANETS[Math.min(snap.stageIndex, PLANETS.length - 1)];
    this.hudStageTitle.textContent = planet.stageLabel;
    this.hudStageSub.textContent = `PSR B1257+12 · ${snap.discovered.length}/3 WORLDS`;
    this.hudScore.textContent = String(snap.score);

    // Update planet pill badges
    const pills = this.hudPlanetPills.querySelectorAll<HTMLElement>('.planet-pill');
    pills.forEach((pill, idx) => {
      const p = PLANETS[idx];
      const found = snap.discovered.includes(p.id);
      pill.classList.toggle('found', found);
      pill.classList.toggle('active', !found && idx === snap.stageIndex);
      const letter = ['b', 'c', 'd'][idx];
      pill.textContent = found ? `${letter} · ${p.name}` : `${letter} · ???`;
    });

    // Unread log badge
    if (snap.unreadLogs > 0) {
      this.logUnreadBadge.textContent = String(snap.unreadLogs);
      this.logUnreadBadge.classList.remove('hidden');
    } else {
      this.logUnreadBadge.classList.add('hidden');
    }

    // Noise Filter controls
    if (Number(this.noiseFilter.value) !== snap.filterValue) {
      this.noiseFilter.value = String(snap.filterValue);
    }
    this.filterMhz.textContent = `${snap.filterValue * 10} MHz`;
    const freqDiff = Math.abs(snap.filterValue - snap.targetFreq);
    if (freqDiff <= 8) {
      this.filterMatchTag.textContent = 'BAND LOCKED';
      this.filterMatchTag.className = 'match-tag locked';
    } else {
      this.filterMatchTag.textContent =
        snap.filterValue < snap.targetFreq ? 'TUNE HIGHER →' : '← TUNE LOWER';
      this.filterMatchTag.className = 'match-tag';
    }

    // Recalibrate button state
    const needsRecal = Math.abs(snap.baselineDrift) > 0.24 || snap.staticSurge > 0.42;
    this.btnRecalibrate.classList.toggle('needs-recal', needsRecal && snap.recalCooldown <= 0);
    this.btnRecalibrate.classList.toggle('cooling', snap.recalCooldown > 0);
    const recalSub = this.btnRecalibrate.querySelector('.btn-sub');
    if (recalSub) {
      recalSub.textContent =
        snap.recalCooldown > 0
          ? `Ready in ${snap.recalCooldown.toFixed(1)}s`
          : needsRecal
            ? 'Drift High — Tap!'
            : 'Reset Drift';
    }

    // Lock Signal button state
    this.btnLock.classList.toggle('ready', snap.canLock);
    this.lockBtnSub.textContent = snap.canLock
      ? 'SIGNAL CLEAR — LOCK!'
      : `Clarity ${snap.signalClarity}% / 72%`;

    // Tutorial visibility & anchor
    this.updateTutorialUI(snap.tutorialStep);
  }
}
