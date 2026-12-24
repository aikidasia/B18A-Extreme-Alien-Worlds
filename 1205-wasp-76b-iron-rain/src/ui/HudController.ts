import { GLOSSARY_ENTRIES } from '../educationData';
import type { GameAudio } from '../audio';
import type { GameState } from '../gameState';
import type { EduPopup } from '../types';

export class HudController {
  private state: GameState;
  private audio: GameAudio;
  private toastTimer: number | null = null;
  private morningButtons = new Map<string, HTMLButtonElement>();
  private eveningLinesBuilt = false;

  // DOM Elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private topHud = document.getElementById('top-hud')!;
  private zoneStrip = document.getElementById('zone-strip')!;
  private bottomConsole = document.getElementById('bottom-console')!;
  private statusToast = document.getElementById('status-toast')!;

  private hudPhase = document.getElementById('hud-phase')!;
  private hudDetections = document.getElementById('hud-detections')!;
  private hudTemp = document.getElementById('hud-temp')!;
  private hudSignalText = document.getElementById('hud-signal-text')!;
  private hudSignalBar = document.getElementById('hud-signal-bar')!;
  private hudScore = document.getElementById('hud-score')!;

  private consoleHint = document.getElementById('console-hint')!;
  private spectrumEvening = document.getElementById('spectrum-evening')!;
  private spectrumMorning = document.getElementById('spectrum-morning')!;
  private eveningBands = document.getElementById('evening-bands')!;
  private morningBands = document.getElementById('morning-bands')!;

  private prismCard = document.getElementById('prism-card')!;
  private prismStatus = document.getElementById('prism-status')!;
  private prismSlider = document.getElementById('prism-slider') as HTMLInputElement;

  private ventCard = document.getElementById('vent-card')!;
  private ventStatus = document.getElementById('vent-status')!;
  private btnCoolVent = document.getElementById('btn-cool-vent') as HTMLButtonElement;
  private btnWindPulse = document.getElementById('btn-wind-pulse') as HTMLButtonElement;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnTitleGlossary = document.getElementById('btn-title-glossary') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private eduModal = document.getElementById('edu-modal')!;
  private eduTag = document.getElementById('edu-tag')!;
  private eduTitle = document.getElementById('edu-title')!;
  private eduBody = document.getElementById('edu-body')!;
  private eduVocab = document.getElementById('edu-vocab')!;
  private btnEduSkip = document.getElementById('btn-edu-skip') as HTMLButtonElement;
  private btnEduNext = document.getElementById('btn-edu-next') as HTMLButtonElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;
  private btnGlossaryClose = document.getElementById('btn-glossary-close') as HTMLButtonElement;

  private endModal = document.getElementById('end-modal')!;
  private endTag = document.getElementById('end-tag')!;
  private endTitle = document.getElementById('end-title')!;
  private endBody = document.getElementById('end-body')!;
  private endDetections = document.getElementById('end-detections')!;
  private endClouds = document.getElementById('end-clouds')!;
  private endFlares = document.getElementById('end-flares')!;
  private endScore = document.getElementById('end-score')!;
  private btnSandbox = document.getElementById('btn-sandbox') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  constructor(state: GameState, audio: GameAudio) {
    this.state = state;
    this.audio = audio;
    this.populateGlossary();
    this.buildSpectra();
    this.bindControls();
    this.bindEvents();
    this.render();
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    for (const entry of GLOSSARY_ENTRIES) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      div.innerHTML = `<div class="glossary-term">${entry.term}</div><div class="glossary-def">${entry.definition}</div>`;
      this.glossaryList.appendChild(div);
    }
  }

  private buildSpectra(): void {
    if (this.eveningLinesBuilt) return;
    this.eveningLinesBuilt = true;
    this.eveningBands.innerHTML = '';
    this.morningBands.innerHTML = '';
    this.morningButtons.clear();

    for (const line of this.state.lines) {
      // Evening reference line (always present)
      const evEl = document.createElement('div');
      evEl.className = 'spec-line-btn';
      evEl.style.left = `${line.positionPct}%`;
      evEl.style.pointerEvents = 'none';
      evEl.innerHTML = `<div class="spec-line-bar"></div><span class="spec-line-tag">${line.element} ${line.wavelengthNm}</span>`;
      this.eveningBands.appendChild(evEl);

      // Morning interactive spectral line
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spec-line-btn';
      btn.style.left = `${line.positionPct}%`;
      btn.setAttribute('aria-label', `${line.element} ${line.wavelengthNm} nanometers morning spectral line`);
      btn.innerHTML = `<div class="spec-line-bar"></div><span class="spec-line-tag">${line.element}</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.state.clickSpectralLine(line.id);
      });
      this.morningBands.appendChild(btn);
      this.morningButtons.set(line.id, btn);
    }
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.state.startNewGame(false);
    });

    this.btnTitleGlossary.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.openGlossary();
    });

    this.btnGlossary.addEventListener('click', () => {
      this.audio.play('click');
      this.openGlossary();
    });

    this.btnGlossaryClose.addEventListener('click', () => {
      this.audio.play('click');
      this.glossaryModal.classList.add('hidden');
      this.state.setGlossaryOpen(false);
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    this.btnEduNext.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.advancePopup();
    });

    this.btnEduSkip.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.skipTutorial();
    });

    this.prismSlider.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.state.setPrismUserPos(Number(this.prismSlider.value));
    });

    this.btnCoolVent.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.activateThermalVent();
    });

    this.btnWindPulse.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.state.triggerWindPulse();
    });

    this.btnSandbox.addEventListener('click', () => {
      this.audio.play('click');
      this.endModal.classList.add('hidden');
      this.state.continueSandbox();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.play('click');
      this.endModal.classList.add('hidden');
      this.state.startNewGame(true);
    });

    // Keyboard shortcuts for instruments & spectral catches
    window.addEventListener('keydown', (e) => {
      if (this.state.screen !== 'playing') return;
      if (this.state.activePopup) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.state.advancePopup();
        }
        return;
      }
      if (this.state.glossaryOpen) {
        if (e.code === 'Escape') {
          this.glossaryModal.classList.add('hidden');
          this.state.setGlossaryOpen(false);
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        this.state.triggerWindPulse();
      } else if (e.code === 'KeyC') {
        this.state.activateThermalVent();
      } else if (e.code === 'KeyQ') {
        this.state.nudgePrism(-14);
      } else if (e.code === 'KeyE') {
        this.state.nudgePrism(14);
      } else if (e.key === '1') {
        this.state.clickSpectralLine('fe-438');
      } else if (e.key === '2') {
        this.state.clickSpectralLine('fe-527');
      } else if (e.key === '3') {
        this.state.clickSpectralLine('fe-619');
      } else if (e.key === '4') {
        this.state.clickSpectralLine('fe-649');
      }
    });
  }

  private bindEvents(): void {
    this.state.on('stateChanged', () => this.render());
    this.state.on('toast', (msg, tone) => this.showToast(msg, tone));
    this.state.on('popup', (popup) => this.renderPopup(popup));
    this.state.on('sfx', (name) => this.audio.play(name));
  }

  private openGlossary(): void {
    this.state.setGlossaryOpen(true);
    this.glossaryModal.classList.remove('hidden');
  }

  private showToast(msg: string, tone: 'info' | 'warn' | 'success'): void {
    this.statusToast.textContent = msg;
    this.statusToast.className = `visible ${tone}`;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.statusToast.classList.remove('visible');
    }, 3200);
  }

  private renderPopup(popup: EduPopup | null): void {
    if (!popup) {
      this.eduModal.classList.add('hidden');
      return;
    }
    this.eduTag.textContent = popup.tag;
    this.eduTitle.textContent = popup.title;
    this.eduBody.textContent = popup.body;
    this.eduVocab.innerHTML = `<strong>Key Term — ${popup.vocabTerm}:</strong> ${popup.vocabDef}`;

    if (popup.isTutorial) {
      this.btnEduSkip.classList.remove('hidden');
      this.btnEduNext.textContent =
        popup.stepIndex === popup.totalSteps ? 'Begin Observation!' : 'Next Step →';
    } else {
      this.btnEduSkip.classList.add('hidden');
      this.btnEduNext.textContent = 'Got It!';
    }

    this.eduModal.classList.remove('hidden');
  }

  private render(): void {
    const s = this.state;
    const isPlaying = s.screen === 'playing';
    const isTitle = s.screen === 'title';
    const modalOpen =
      Boolean(s.activePopup) ||
      s.glossaryOpen ||
      s.screen === 'victory' ||
      s.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle || s.glossaryOpen);
    this.topHud.classList.toggle('hidden', isTitle || modalOpen);
    this.zoneStrip.classList.toggle('hidden', !isPlaying || modalOpen);
    this.bottomConsole.classList.toggle('hidden', isTitle || modalOpen);

    // Top HUD values
    this.hudPhase.textContent = s.sandboxMode ? 'Free' : `${s.phase} / 3`;
    this.hudDetections.textContent = s.sandboxMode
      ? `${s.detections}`
      : `${s.detections} / ${s.targetDetections}`;

    const tempStr = `${Math.round(s.terminatorTempC).toLocaleString()}°C`;
    this.hudTemp.textContent = tempStr;
    this.hudTemp.className = `hud-value ${s.terminatorTempC > 2050 ? 'danger' : 'amber'}`;
    const zoneTerm = document.getElementById('zone-term-tag');
    if (zoneTerm) {
      zoneTerm.textContent = `Evening Terminator · ${tempStr}`;
    }

    const sig = Math.round(s.signal);
    this.hudSignalText.textContent = `${sig}%`;
    this.hudSignalText.className = `hud-value ${sig < 35 ? 'danger' : 'cyan'}`;
    this.hudSignalBar.style.width = `${sig}%`;
    this.hudScore.textContent = Math.round(s.score).toLocaleString();
    this.btnMute.textContent = this.audio.isMuted() ? 'Sound: Off' : 'Sound: On';

    // Spectral lines visual update
    const prismErr = s.getPrismError();
    const drifted = s.solarFlareActive && !s.isPrismAligned();
    this.spectrumEvening.classList.toggle('drifted', drifted);
    this.spectrumMorning.classList.toggle('drifted', drifted);
    const shiftPx = drifted ? prismErr * 0.42 : 0;
    this.eveningBands.style.transform = `translateX(${shiftPx}px)`;
    this.morningBands.style.transform = `translateX(${shiftPx}px)`;

    let activeDisappearingCount = 0;
    for (const line of s.lines) {
      const btn = this.morningButtons.get(line.id);
      if (!btn) continue;
      btn.classList.toggle('disappearing', line.disappearing);
      btn.classList.toggle('caught', line.caughtFlash > 0);
      if (line.disappearing) activeDisappearingCount++;
    }

    // Dynamic console instruction hint (device-aware)
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (drifted) {
      this.consoleHint.textContent = isTouch
        ? 'SOLAR FLARE: Drag the Prism slider until locked!'
        : 'SOLAR FLARE: Drag Prism slider (or press Q / E) to re-lock!';
    } else if (s.thermalSurgeActive) {
      this.consoleHint.textContent = isTouch
        ? 'THERMAL SURGE: Tap "Cool Terminator" to restore iron rain!'
        : 'THERMAL SURGE: Click "Cool Terminator" (or press C) to cool!';
    } else if (activeDisappearingCount > 0) {
      this.consoleHint.textContent = isTouch
        ? 'IRON RAIN DETECTED! Tap the glowing disappearing Fe line below!'
        : 'IRON RAIN DETECTED! Click the glowing disappearing Fe line (or press 1–4)!';
    } else {
      this.consoleHint.textContent = isTouch
        ? 'Drag in the sky to steer golden vapor clouds across the terminator!'
        : 'Drag/click sky (or WASD) to steer golden vapor clouds across the terminator!';
    }

    // Prism tool card
    this.prismCard.classList.toggle('alert', drifted);
    this.prismStatus.textContent = drifted
      ? `Drift: ${prismErr > 0 ? '+' : ''}${Math.round(prismErr)} nm`
      : 'Prism: Locked';
    if (Number(this.prismSlider.value) !== Math.round(s.prismUserPos)) {
      this.prismSlider.value = String(Math.round(s.prismUserPos));
    }

    // Thermal vent tool card
    this.ventCard.classList.toggle('alert', s.thermalSurgeActive);
    this.ventStatus.textContent = s.thermalSurgeActive ? 'Thermal: SURGE!' : 'Thermal: Optimal';
    this.btnCoolVent.classList.toggle('urgent', s.thermalSurgeActive);
    this.btnCoolVent.disabled = s.coolCooldown > 0;
    this.btnCoolVent.textContent =
      s.coolCooldown > 0 ? `Cooling (${s.coolCooldown.toFixed(1)}s)` : 'Cool Terminator';

    // Wind pulse button
    this.btnWindPulse.disabled = s.windPulseCooldown > 0;
    this.btnWindPulse.textContent =
      s.windPulseCooldown > 0 ? `Charging (${s.windPulseCooldown.toFixed(1)}s)` : 'Wind Pulse';

    // End-of-mission modal (Victory or Game Over)
    if (s.screen === 'victory' || s.screen === 'gameover') {
      const won = s.screen === 'victory';
      this.endTag.textContent = won ? 'Scientific Discovery Confirmed' : 'Observatory Signal Lost';
      this.endTitle.textContent = won
        ? 'WASP-76b Iron-Rain Report Published!'
        : 'Recalibrate & Try Again';
      this.endBody.textContent = won
        ? 'Outstanding work, Exoplanet Spectroscopist! By catching 10 disappearing iron-vapor lines between the Evening and Morning terminators, you proved that 2,400°C dayside iron condenses into molten iron rain across WASP-76b’s 1,500°C nightside!'
        : 'Solar flares and thermal surges overwhelmed the spectrograph signal. Remember to center the Prism slider during flares and cool the terminator during surges!';
      this.endDetections.textContent = `${s.detections}`;
      this.endClouds.textContent = `${s.cloudsCondensed}`;
      this.endFlares.textContent = `${s.flaresCalibrated}`;
      this.endScore.textContent = Math.round(s.score).toLocaleString();
      this.btnSandbox.classList.toggle('hidden', !won);
      this.endModal.classList.remove('hidden');
    } else {
      this.endModal.classList.add('hidden');
    }
  }
}
