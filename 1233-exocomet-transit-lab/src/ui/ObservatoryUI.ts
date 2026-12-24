import type { OrbitalEngine } from '../simulation/OrbitalEngine';
import { GLOSSARY_TERMS, PHASE_WIZARDS, TUTORIAL_STEPS } from '../data/education';
import type { WizardConfig } from '../types';
import { observatoryAudio } from '../audio';

export class ObservatoryUI {
  private engine: OrbitalEngine;
  private onStartClicked: () => void;

  // DOM Elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStartLab = document.getElementById('btn-start-lab') as HTMLButtonElement;
  private btnTitleGlossary = document.getElementById('btn-title-glossary') as HTMLButtonElement;

  private statLogged = document.getElementById('stat-logged')!;
  private statH2o = document.getElementById('stat-h2o')!;
  private statScore = document.getElementById('stat-score')!;

  private pic1Pct = document.getElementById('pic1-pct')!;
  private pic1Bar = document.getElementById('pic1-bar')!;
  private meterPic2 = document.getElementById('meter-pic2')!;
  private pic2Pct = document.getElementById('pic2-pct')!;
  private pic2Bar = document.getElementById('pic2-bar')!;

  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnSpeed1 = document.getElementById('btn-speed-1') as HTMLButtonElement;
  private btnSpeed2 = document.getElementById('btn-speed-2') as HTMLButtonElement;
  private btnSpeed5 = document.getElementById('btn-speed-5') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnToggleDock = document.getElementById('btn-toggle-dock') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private guideBanner = document.getElementById('guide-banner')!;
  private guideStepTag = document.getElementById('guide-step-tag')!;
  private guideBody = document.getElementById('guide-body')!;
  private btnGuideNext = document.getElementById('btn-guide-next') as HTMLButtonElement;
  private btnGuideSkip = document.getElementById('btn-guide-skip') as HTMLButtonElement;

  private bottomDock = document.getElementById('bottom-dock')!;
  private detectiveStatus = document.getElementById('detective-status')!;
  private lightCurveCanvas = document.getElementById('lightcurve-canvas') as HTMLCanvasElement;
  private lightCurveCtx = this.lightCurveCanvas.getContext('2d')!;
  private dipChips = document.getElementById('dip-chips')!;

  private spectroCanvas = document.getElementById('spectro-canvas') as HTMLCanvasElement;
  private spectroCtx = this.spectroCanvas.getContext('2d')!;
  private spectroVel = document.getElementById('spectro-vel')!;
  private spectroCaption = document.getElementById('spectro-caption')!;
  private shepherdStatus = document.getElementById('shepherd-status')!;
  private btnShepherd = document.getElementById('btn-shepherd') as HTMLButtonElement;

  private toastBanner = document.getElementById('toast-banner')!;
  private toastTimer = 0;

  // Wizard Modal
  private wizardModal = document.getElementById('wizard-modal')!;
  private wizardKicker = document.getElementById('wizard-kicker')!;
  private wizardTitle = document.getElementById('wizard-title')!;
  private wizardBody = document.getElementById('wizard-body')!;
  private wizardCallout = document.getElementById('wizard-callout')!;
  private wizardDots = document.getElementById('wizard-dots')!;
  private btnWizardClose = document.getElementById('btn-wizard-close') as HTMLButtonElement;
  private btnWizardPrev = document.getElementById('btn-wizard-prev') as HTMLButtonElement;
  private btnWizardNext = document.getElementById('btn-wizard-next') as HTMLButtonElement;
  private activeWizard: WizardConfig | null = null;
  private wizardPageIndex = 0;

  // Glossary Modal & Term Popover
  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private termPopover = document.getElementById('term-popover')!;
  private termPopTitle = document.getElementById('term-pop-title')!;
  private termPopBody = document.getElementById('term-pop-body')!;
  private termPopFact = document.getElementById('term-pop-fact')!;
  private btnTermPopClose = document.getElementById('btn-term-pop-close') as HTMLButtonElement;

  private dockVisible = true;
  private lastDipSignature = '';

  constructor(engine: OrbitalEngine, onStartClicked: () => void) {
    this.engine = engine;
    this.onStartClicked = onStartClicked;

    this.buildGlossaryList();
    this.bindEvents();
    this.syncMuteLabel();
  }

  private bindEvents(): void {
    this.btnStartLab.addEventListener('click', () => {
      observatoryAudio.unlockAndStartBgm();
      observatoryAudio.playClick();
      this.onStartClicked();
    });

    this.btnTitleGlossary.addEventListener('click', () => {
      observatoryAudio.unlockAndStartBgm();
      observatoryAudio.playClick();
      this.openGlossary();
    });

    this.btnPause.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.engine.setPaused(!this.engine.paused);
    });

    this.btnSpeed1.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.engine.setSpeed(1);
    });
    this.btnSpeed2.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.engine.setSpeed(2);
    });
    this.btnSpeed5.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.engine.setSpeed(5);
    });

    this.btnGlossary.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.openGlossary();
    });

    this.btnToggleDock.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.dockVisible = !this.dockVisible;
      this.bottomDock.classList.toggle('hidden', !this.dockVisible);
      this.btnToggleDock.classList.toggle('active', !this.dockVisible);
    });

    this.btnMute.addEventListener('click', () => {
      observatoryAudio.unlockAndStartBgm();
      observatoryAudio.toggleMute();
      this.syncMuteLabel();
    });

    this.btnGuideNext.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.engine.advanceTutorialStep();
    });

    this.btnGuideSkip.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.engine.skipTutorial();
    });

    this.btnShepherd.addEventListener('click', () => {
      if (this.engine.triggerShepherdPulse()) {
        observatoryAudio.playShepherd();
      }
    });

    // Clicking directly on the Light Curve canvas locks onto the nearest active dip
    this.lightCurveCanvas.addEventListener('click', () => {
      const active = this.engine.getActiveDips();
      if (active.length > 0) {
        observatoryAudio.playClick();
        this.engine.selectDip(active[0].id);
      }
    });

    // Wizard modal navigation
    this.btnWizardClose.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.closeWizard();
    });
    this.btnWizardPrev.addEventListener('click', () => {
      observatoryAudio.playClick();
      if (this.wizardPageIndex > 0) {
        this.wizardPageIndex--;
        this.renderWizardPage();
      }
    });
    this.btnWizardNext.addEventListener('click', () => {
      observatoryAudio.playClick();
      if (!this.activeWizard) return;
      if (this.wizardPageIndex < this.activeWizard.pages.length - 1) {
        this.wizardPageIndex++;
        this.renderWizardPage();
      } else {
        this.closeWizard();
      }
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.glossaryModal.classList.add('hidden');
    });

    this.btnTermPopClose.addEventListener('click', () => {
      observatoryAudio.playClick();
      this.termPopover.classList.add('hidden');
    });

    // Global delegated click handler for any inline clickable vocabulary term
    document.addEventListener('click', (ev) => {
      const target = ev.target as HTMLElement | null;
      const vocabEl = target?.closest?.('.vocab-term') as HTMLElement | null;
      if (vocabEl) {
        ev.stopPropagation();
        const termId = vocabEl.dataset.term;
        if (termId && GLOSSARY_TERMS[termId]) {
          observatoryAudio.playClick();
          this.showTermPopover(termId);
        }
      }
    });

    // Engine event bindings
    this.engine.on('state-change', () => this.syncHUD());
    this.engine.on('tutorial-change', () => this.syncTutorialBanner());
    this.engine.on('toast', (msg: string) => this.showToast(msg));
    this.engine.on('dip-started', () => observatoryAudio.playDipAlert());
    this.engine.on('comet-logged', () => observatoryAudio.playDetect());
    this.engine.on('water-delivered', () => observatoryAudio.playWaterDeliver());
    this.engine.on('wizard-trigger', (wizardId: string) => {
      observatoryAudio.playMilestone();
      this.openWizard(wizardId);
    });
  }

  private buildGlossaryList(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of Object.values(GLOSSARY_TERMS)) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.dataset.termId = entry.id;
      card.innerHTML = `
        <div class="glossary-term-name">${entry.term}</div>
        <div class="glossary-plain">${entry.plain}</div>
        <div class="glossary-fact">Real Science: ${entry.realScience}</div>
      `;
      this.glossaryList.appendChild(card);
    }
  }

  openGlossary(highlightTermId?: string): void {
    this.termPopover.classList.add('hidden');
    this.glossaryModal.classList.remove('hidden');
    const items = this.glossaryList.querySelectorAll('.glossary-item');
    items.forEach((el) => {
      const h = (el as HTMLElement).dataset.termId === highlightTermId;
      el.classList.toggle('highlight', h);
      if (h) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  showTermPopover(termId: string): void {
    const entry = GLOSSARY_TERMS[termId];
    if (!entry) return;
    this.termPopTitle.textContent = entry.term;
    this.termPopBody.textContent = entry.plain;
    this.termPopFact.textContent = `Real Science: ${entry.realScience}`;
    this.termPopover.classList.remove('hidden');
  }

  openWizard(wizardId: string): void {
    const cfg = PHASE_WIZARDS[wizardId];
    if (!cfg) return;
    this.activeWizard = cfg;
    this.wizardPageIndex = 0;
    this.engine.setPaused(true);
    this.wizardKicker.textContent = cfg.kicker;
    this.wizardTitle.textContent = cfg.title;
    this.renderWizardPage();
    this.wizardModal.classList.remove('hidden');
  }

  private renderWizardPage(): void {
    if (!this.activeWizard) return;
    const page = this.activeWizard.pages[this.wizardPageIndex];
    this.wizardBody.innerHTML = `<strong style="color:var(--accent-cyan);display:block;margin-bottom:5px;">${page.heading}</strong>${page.bodyHtml}`;
    this.wizardCallout.innerHTML = page.calloutHtml;

    this.wizardDots.innerHTML = '';
    this.activeWizard.pages.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.className = 'step-dot' + (idx === this.wizardPageIndex ? ' active' : '');
      this.wizardDots.appendChild(dot);
    });

    this.btnWizardPrev.disabled = this.wizardPageIndex === 0;
    const isLast = this.wizardPageIndex === this.activeWizard.pages.length - 1;
    this.btnWizardNext.textContent = isLast ? 'Continue Observing' : 'Next';
  }

  private closeWizard(): void {
    this.wizardModal.classList.add('hidden');
    this.activeWizard = null;
    this.engine.setPaused(false);
  }

  showGameHUD(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    this.syncHUD();
    this.syncTutorialBanner();
  }

  private syncMuteLabel(): void {
    this.btnMute.textContent = observatoryAudio.isMuted() ? 'Sound: Off' : 'Sound: On';
  }

  showToast(message: string): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('show');
    }, 3400);
  }

  syncTutorialBanner(): void {
    if (!this.engine.tutorialActive || this.engine.screen !== 'playing') {
      this.guideBanner.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[this.engine.tutorialStepIndex];
    if (!step) {
      this.guideBanner.classList.add('hidden');
      return;
    }
    this.guideBanner.classList.remove('hidden');
    this.guideStepTag.textContent = `GUIDED LAB • STEP ${step.stepNum} OF ${step.totalSteps}`;
    this.guideBody.innerHTML = step.bodyHtml;
    this.btnGuideNext.classList.toggle('hidden', step.requiresAction);
  }

  syncHUD(): void {
    const snap = this.engine.getSnapshot();
    this.statLogged.textContent = String(snap.loggedComets);
    this.statH2o.textContent = `${snap.h2oDelivered} u`;
    this.statScore.textContent = String(snap.score);

    this.pic1Pct.textContent = `${snap.pic1Hydration}%`;
    this.pic1Bar.style.width = `${snap.pic1Hydration}%`;
    this.pic1Bar.classList.toggle('done', snap.pic1Hydration >= 100);

    this.meterPic2.classList.toggle('hidden', !snap.pic2Unlocked);
    if (snap.pic2Unlocked) {
      this.pic2Pct.textContent = `${snap.pic2Hydration}%`;
      this.pic2Bar.style.width = `${snap.pic2Hydration}%`;
      this.pic2Bar.classList.toggle('done', snap.pic2Hydration >= 100);
    }

    this.btnPause.textContent = snap.paused ? 'Resume' : 'Pause';
    this.btnPause.classList.toggle('active', snap.paused);
    this.btnSpeed1.classList.toggle('active', snap.speedMultiplier === 1);
    this.btnSpeed2.classList.toggle('active', snap.speedMultiplier === 2);
    this.btnSpeed5.classList.toggle('active', snap.speedMultiplier === 5);

    const ready = snap.shepherdCharge >= 0.99;
    this.btnShepherd.disabled = !ready;
    this.shepherdStatus.textContent = ready
      ? 'Gravity shepherd ready'
      : `Recharging resonance (${Math.round(snap.shepherdCharge * 100)}%)`;
  }

  /** Called every animation frame to draw crisp live Light Curve & Spectrograph canvases */
  renderInstruments(): void {
    if (this.engine.screen !== 'playing' || !this.dockVisible) return;

    this.syncHUD();
    this.renderDipChips();
    this.drawLightCurve();
    this.drawSpectrograph();
  }

  private renderDipChips(): void {
    const active = this.engine.getActiveDips();
    const sig = active.map((d) => `${d.id}:${this.engine.selectedDipId === d.id ? '1' : '0'}`).join('|');

    if (sig === this.lastDipSignature) return;
    this.lastDipSignature = sig;

    this.dipChips.innerHTML = '';
    if (active.length === 0) {
      const hint = document.createElement('span');
      hint.className = 'dock-subtitle';
      hint.textContent = 'Scanning starlight... trigger Shepherd Pulse or wait for an exocomet transit.';
      this.dipChips.appendChild(hint);
      return;
    }

    for (const dip of active) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = this.engine.selectedDipId === dip.id;
      btn.className = 'dip-chip' + (isSelected ? ' selected' : '');
      btn.textContent = isSelected
        ? `${dip.label} LOCKED — Click Comet!`
        : `Shark-Fin Dip: ${dip.label} (+${dip.redshiftKmS} km/s)`;
      btn.addEventListener('click', () => {
        observatoryAudio.playClick();
        this.engine.selectDip(dip.id);
      });
      this.dipChips.appendChild(btn);
    }
  }

  private drawLightCurve(): void {
    const canvas = this.lightCurveCanvas;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(rect.width * dpr);
    const h = Math.floor(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const ctx = this.lightCurveCtx;
    ctx.save();
    ctx.scale(dpr, dpr);
    const cw = rect.width;
    const ch = rect.height;

    // Background grid
    ctx.clearRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(94, 230, 255, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (ch / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cw, y);
      ctx.stroke();
    }

    // Flux labels
    ctx.fillStyle = 'rgba(166, 196, 224, 0.65)';
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillText('100%', 6, 18);
    ctx.fillText('97%', 6, ch * 0.56);
    ctx.fillText('94%', 6, ch - 6);

    const samples = this.engine.lightCurve;
    if (samples.length < 2) {
      ctx.restore();
      return;
    }

    const maxT = this.engine.simTime;
    const minT = maxT - this.engine.maxCurveWindowSec;
    const mapX = (t: number) => 38 + ((t - minT) / this.engine.maxCurveWindowSec) * (cw - 46);
    const mapY = (flux: number) => {
      // Flux 1.005 -> top (10px), Flux 0.935 -> bottom (ch - 10px)
      const norm = (1.005 - flux) / 0.07;
      return 10 + Math.max(0, Math.min(1, norm)) * (ch - 20);
    };

    // Baseline 1.000 reference
    const baseY = mapY(1.0);
    ctx.strokeStyle = 'rgba(94, 230, 255, 0.25)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(38, baseY);
    ctx.lineTo(cw - 8, baseY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Shaded area under curve when dipping
    ctx.beginPath();
    ctx.moveTo(mapX(samples[0].simTime), baseY);
    for (const s of samples) {
      ctx.lineTo(mapX(s.simTime), mapY(s.flux));
    }
    ctx.lineTo(mapX(samples[samples.length - 1].simTime), baseY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.fill();

    // Glowing light curve stroke
    ctx.beginPath();
    for (let i = 0; i < samples.length; i++) {
      const sx = mapX(samples[i].simTime);
      const sy = mapY(samples[i].flux);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = '#5ee6ff';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Annotate active shark-fin dips directly on the graph
    for (const dip of this.engine.dips) {
      if (dip.startTime < minT - 2) continue;
      const peakX = mapX(dip.startTime + 0.45);
      const peakY = mapY(1.0 - dip.depth);
      if (peakX < 38 || peakX > cw - 8) continue;

      const isSelected = this.engine.selectedDipId === dip.id;
      ctx.fillStyle = dip.logged ? '#34d399' : isSelected ? '#ffbe5c' : '#5ee6ff';
      ctx.beginPath();
      ctx.arc(peakX, peakY, isSelected ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 10px "Space Mono", monospace';
      ctx.fillText(dip.label, Math.min(cw - 48, peakX - 14), Math.max(12, peakY - 8));
    }

    // Update flux header text
    const pct = (this.engine.currentFlux * 100).toFixed(2);
    const activeCount = this.engine.getActiveDips().length;
    if (this.engine.selectedDipId) {
      this.detectiveStatus.textContent = 'Dip locked! Click the highlighted diving exocomet above.';
      this.detectiveStatus.style.color = '#ffbe5c';
    } else if (activeCount > 0) {
      this.detectiveStatus.textContent = `Shark-fin dip detected! Flux: ${pct}% — Click dip to lock`;
      this.detectiveStatus.style.color = '#5ee6ff';
    } else {
      this.detectiveStatus.textContent = `Beta Pictoris Flux: ${pct}% (Baseline 100%)`;
      this.detectiveStatus.style.color = '#a6c4e0';
    }

    ctx.restore();
  }

  private drawSpectrograph(): void {
    const canvas = this.spectroCanvas;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(rect.width * dpr);
    const h = Math.floor(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const ctx = this.spectroCtx;
    ctx.save();
    ctx.scale(dpr, dpr);
    const cw = rect.width;
    const ch = rect.height;

    // Subtle violet-to-blue-to-red spectrum gradient background
    const grad = ctx.createLinearGradient(0, 0, cw, 0);
    grad.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
    grad.addColorStop(0.45, 'rgba(139, 92, 246, 0.28)');
    grad.addColorStop(0.8, 'rgba(236, 72, 153, 0.22)');
    grad.addColorStop(1, 'rgba(244, 63, 94, 0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);

    const restX = cw * 0.34;
    // Rest wavelength vertical dashed marker (393.4 nm)
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.5)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(restX, 4);
    ctx.lineTo(restX, ch - 4);
    ctx.stroke();
    ctx.setLineDash([]);

    const vel = this.engine.currentRedshiftKmS;
    const shiftPx = (vel / 100) * (cw * 0.48);
    const dipCenterX = restX + shiftPx;
    const dipStrength = vel > 2 ? Math.min(1, vel / 55) : 0;

    // Draw absorption spectrum curve (stellar rest dip + redshifted comet Ca II dip)
    ctx.beginPath();
    for (let x = 0; x <= cw; x += 2) {
      // Narrow stationary stellar Ca II core at restX
      const stellarDip = 0.28 * Math.exp(-Math.pow((x - restX) / 5.5, 2));
      // Redshifted falling comet gas absorption trough to the right
      const cometDip = dipStrength * 0.62 * Math.exp(-Math.pow((x - dipCenterX) / 11, 2));
      const y = 10 + (stellarDip + cometDip) * (ch - 18);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = vel > 2 ? '#e879f9' : '#93c5fd';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Redshift arrow indicator when gas is falling into star
    if (vel > 4) {
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(restX + 4, ch * 0.35);
      ctx.lineTo(dipCenterX - 3, ch * 0.35);
      ctx.stroke();
    }

    this.spectroVel.textContent = `+${vel} km/s`;
    this.spectroCaption.textContent =
      vel > 4 ? 'Ca II diving into star (Redshift!)' : 'Baseline Ca II (No diving gas)';

    ctx.restore();
  }
}
