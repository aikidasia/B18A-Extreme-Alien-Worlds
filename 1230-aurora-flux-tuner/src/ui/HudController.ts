import { CONCEPTS, EXOPLANET_SYSTEMS } from '../data/systems';
import { SoundEngine } from '../audio/SoundEngine';
import { PhysicsEngine } from '../sim/PhysicsEngine';
import { ConceptId, ExoplanetSystem, SimulationState } from '../types';

export class HudController {
  private physics: PhysicsEngine;
  private sound: SoundEngine;

  // Main HUD elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private topHud = document.getElementById('top-hud')!;
  private tunerConsole = document.getElementById('tuner-console')!;
  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private anomalyBanner = document.getElementById('anomaly-banner')!;

  private hudSysIndex = document.getElementById('hud-sys-index')!;
  private hudSysName = document.getElementById('hud-sys-name')!;
  private hudLockPct = document.getElementById('hud-lock-pct')!;
  private hudLockFill = document.getElementById('hud-lock-fill')!;
  private hudAlfvenPill = document.getElementById('hud-alfven-pill')!;

  private telPeriod = document.getElementById('tel-period')!;
  private telFlux = document.getElementById('tel-flux')!;
  private telMatch = document.getElementById('tel-match')!;

  private sliderOrbit = document.getElementById('slider-orbit') as HTMLInputElement;
  private sliderDynamo = document.getElementById('slider-dynamo') as HTMLInputElement;
  private sliderFreq = document.getElementById('slider-freq') as HTMLInputElement;

  private valOrbit = document.getElementById('val-orbit')!;
  private valDynamo = document.getElementById('val-dynamo')!;
  private valFreq = document.getElementById('val-freq')!;

  private cardOrbit = document.getElementById('card-orbit')!;
  private cardDynamo = document.getElementById('card-dynamo')!;
  private cardFreq = document.getElementById('card-freq')!;

  // Tutorial
  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutTitle = document.getElementById('tut-title')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutorialHidden = false;

  // Modals
  private conceptModal = document.getElementById('concept-modal')!;
  private conceptTag = document.getElementById('concept-tag')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptFact = document.getElementById('concept-fact')!;

  private starchartModal = document.getElementById('starchart-modal')!;
  private systemsList = document.getElementById('systems-list')!;
  private starChartCanvas = document.getElementById('star-chart-canvas') as HTMLCanvasElement;

  private glossaryModal = document.getElementById('glossary-modal')!;
  private glossaryList = document.getElementById('glossary-list')!;

  private victoryModal = document.getElementById('victory-modal')!;
  private victoryTag = document.getElementById('victory-tag')!;
  private victoryTitle = document.getElementById('victory-title')!;
  private victoryBody = document.getElementById('victory-body')!;
  private victoryFact = document.getElementById('victory-fact')!;
  private btnVictoryNext = document.getElementById('btn-victory-next') as HTMLButtonElement;

  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private scopeCanvas = document.getElementById('scope-canvas') as HTMLCanvasElement;
  private scopeCtx: CanvasRenderingContext2D | null = null;
  private scopePhase = 0;

  constructor(physics: PhysicsEngine, sound: SoundEngine) {
    this.physics = physics;
    this.sound = sound;
    this.scopeCtx = this.scopeCanvas.getContext('2d');

    this.bindDomEvents();
    this.bindPhysicsEvents();
    this.populateGlossary();
    this.updateMuteButton();
  }

  private bindDomEvents(): void {
    const startBtn = document.getElementById('btn-start')!;
    const handleStart = () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.enterGameplay();
    };
    startBtn.addEventListener('click', handleStart);
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        handleStart();
      }
    });

    // Sliders
    const onSliderChange = (source: 'orbit' | 'dynamo' | 'freq') => {
      this.sound.unlockAndStartBgm();
      const orbit = parseFloat(this.sliderOrbit.value);
      const dynamo = parseFloat(this.sliderDynamo.value);
      const freq = parseFloat(this.sliderFreq.value);
      this.physics.setControls(orbit, dynamo, freq);

      const norm =
        source === 'orbit'
          ? (orbit - 2) / 10
          : source === 'dynamo'
            ? (dynamo - 0.2) / 4.8
            : (freq - 60) / 260;
      this.sound.playSliderTick(norm);
    };

    this.sliderOrbit.addEventListener('input', () => onSliderChange('orbit'));
    this.sliderDynamo.addEventListener('input', () => onSliderChange('dynamo'));
    this.sliderFreq.addEventListener('input', () => onSliderChange('freq'));

    // Concept info buttons on slider labels
    document.querySelectorAll<HTMLButtonElement>('[data-concept]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        const id = btn.dataset.concept as ConceptId;
        if (id && CONCEPTS[id]) {
          this.openConceptModal(id);
        }
      });
    });

    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.sound.playUiClick();
      this.conceptModal.classList.add('hidden');
      this.physics.setPaused(false);
    });

    // Star Chart
    document.getElementById('btn-starchart')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.openStarChart();
    });
    document.getElementById('btn-starchart-close')!.addEventListener('click', () => {
      this.sound.playUiClick();
      this.starchartModal.classList.add('hidden');
      this.physics.setPaused(false);
    });

    // Glossary
    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.glossaryModal.classList.remove('hidden');
      this.physics.setPaused(true);
    });
    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.sound.playUiClick();
      this.glossaryModal.classList.add('hidden');
      this.physics.setPaused(false);
    });

    // Mute toggle
    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.updateMuteButton();
    });

    // Skip/hide tutorial
    document.getElementById('btn-tut-skip')!.addEventListener('click', () => {
      this.sound.playUiClick();
      this.tutorialHidden = true;
      this.tutorialBanner.classList.add('hidden');
    });

    // Victory buttons
    document.getElementById('btn-victory-chart')!.addEventListener('click', () => {
      this.sound.playUiClick();
      this.victoryModal.classList.add('hidden');
      this.openStarChart();
    });

    this.btnVictoryNext.addEventListener('click', () => {
      this.sound.playUiClick();
      this.victoryModal.classList.add('hidden');
      this.physics.setPaused(false);
      const nextIdx = (this.physics.state.systemIndex + 1) % EXOPLANET_SYSTEMS.length;
      this.physics.selectSystem(nextIdx);
    });
  }

  private bindPhysicsEvents(): void {
    this.physics.on('stateChanged', (state, sys) => {
      this.syncHud(state, sys);
    });

    this.physics.on('systemChanged', (sys) => {
      this.syncSlidersFromState();
      this.syncHud(this.physics.state, sys);
    });

    this.physics.on('alfvenEntered', () => {
      this.sound.playAlfvenEnter();
    });

    this.physics.on('fluxIgnited', () => {
      this.sound.playFluxIgnite();
    });

    this.physics.on('radioBurstPing', (match) => {
      if (match > 0.45) {
        this.sound.playRadioPing(match);
      }
    });

    this.physics.on('anomalyStarted', () => {
      this.sound.playAnomalyAlert();
    });

    this.physics.on('conceptDiscovered', (conceptId) => {
      if (this.physics.state.screen === 'playing') {
        this.openConceptModal(conceptId);
      }
    });

    this.physics.on('systemVerified', (sys, allComplete) => {
      this.sound.playShieldVerified();
      this.openVictoryModal(sys, allComplete);
    });
  }

  public enterGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.tunerConsole.classList.remove('hidden');
    this.physics.startGame();
    this.syncSlidersFromState();
    this.syncHud(this.physics.state, this.physics.getCurrentSystem());
  }

  public syncSlidersFromState(): void {
    const st = this.physics.state;
    this.sliderOrbit.value = st.orbitRadius.toFixed(1);
    this.sliderDynamo.value = st.dynamoStrength.toFixed(1);
    this.sliderFreq.value = String(Math.round(st.receiverFreq));
  }

  private updateMuteButton(): void {
    const muted = this.sound.isMuted();
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    this.btnMute.classList.toggle('active-glow', !muted);
  }

  private syncHud(st: SimulationState, sys: ExoplanetSystem): void {
    this.hudSysIndex.textContent = `SYSTEM ${sys.index + 1} / ${EXOPLANET_SYSTEMS.length}`;
    this.hudSysName.textContent = sys.name;

    const pct = Math.round(st.lockProgress);
    this.hudLockPct.textContent = `${pct}%`;
    this.hudLockFill.style.width = `${pct}%`;

    this.valOrbit.textContent = `${st.orbitRadius.toFixed(1)} R★`;
    this.valDynamo.textContent = `${st.dynamoStrength.toFixed(1)} G`;
    this.valFreq.textContent = `${Math.round(st.receiverFreq)} MHz`;

    this.telPeriod.textContent = `${st.orbitalPeriodDays.toFixed(2)} d`;
    this.telFlux.textContent = st.fluxActive ? (st.anomaly.active ? 'SURGE!' : 'ACTIVE') : 'OFFLINE';
    this.telFlux.style.color = st.fluxActive
      ? st.anomaly.active
        ? '#FFB703'
        : '#00F5D4'
      : '#A7B8DC';
    this.telMatch.textContent = `${Math.round(st.signalMatch * 100)}%`;
    this.telMatch.style.color = st.signalMatch >= 0.78 ? '#00F5D4' : '#FFFFFF';

    // Alfvén Zone status pill
    if (st.anomaly.active) {
      this.hudAlfvenPill.textContent = 'ANOMALY SURGE!';
      this.hudAlfvenPill.className = 'status-pill danger';
    } else if (st.fluxActive) {
      this.hudAlfvenPill.textContent = 'FLUX TUBE LINKED';
      this.hudAlfvenPill.className = 'status-pill ok';
    } else if (st.insideAlfven) {
      this.hudAlfvenPill.textContent = 'IN ALFVÉN ZONE';
      this.hudAlfvenPill.className = 'status-pill warn';
    } else {
      this.hudAlfvenPill.textContent = 'OUTSIDE ALFVÉN ZONE';
      this.hudAlfvenPill.className = 'status-pill';
    }

    // Anomaly Banner
    this.anomalyBanner.classList.toggle('hidden', !st.anomaly.active || st.screen !== 'playing');

    // Interactive Tutorial Banner (System 1)
    const showTutorial =
      st.screen === 'playing' &&
      !this.tutorialHidden &&
      !st.anomaly.active &&
      st.tutorialStep < 3;

    this.tutorialBanner.classList.toggle('hidden', !showTutorial);
    this.cardOrbit.classList.toggle('highlight', showTutorial && st.tutorialStep === 0);
    this.cardDynamo.classList.toggle('highlight', showTutorial && st.tutorialStep === 1);
    this.cardFreq.classList.toggle('highlight', showTutorial && st.tutorialStep === 2);

    this.cardOrbit.classList.toggle('locked-match', st.orbitMatch > 0.8);
    this.cardDynamo.classList.toggle('locked-match', st.dynamoMatch > 0.8);
    this.cardFreq.classList.toggle('locked-match', st.freqMatch > 0.8);

    if (showTutorial) {
      if (st.tutorialStep === 0) {
        this.tutStepTag.textContent = 'STEP 1 OF 3 • ORBIT';
        this.tutTitle.textContent = 'Enter the Alfvén Zone';
        this.tutBody.textContent = `Slide Orbital Distance inward below ${sys.alfvenRadius.toFixed(1)} R★ so the exoplanet crosses inside the glowing dashed turquoise ring.`;
      } else if (st.tutorialStep === 1) {
        this.tutStepTag.textContent = 'STEP 2 OF 3 • DYNAMO';
        this.tutTitle.textContent = 'Ignite the Magnetic Flux Tube';
        this.tutBody.textContent = `Raise Dynamo Strength above ${sys.minDynamoForFlux.toFixed(1)} G to power the planet's molten-iron shield and bridge electric plasma to the star!`;
      } else {
        this.tutStepTag.textContent = 'STEP 3 OF 3 • RADIO LOCK';
        this.tutTitle.textContent = 'Match the Radio Aurora Wave';
        this.tutBody.textContent = 'Fine-tune Orbital Distance, Dynamo Strength, and Receiver Frequency until the cyan wave overlaps the dashed violet target wave and Shield Lock hits 100%!';
      }
    }
  }

  public renderOscilloscope(dt: number): void {
    const ctx = this.scopeCtx;
    if (!ctx || this.tunerConsole.classList.contains('hidden')) return;

    const rect = this.scopeCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(120, Math.floor(rect.width * dpr));
    const h = Math.max(60, Math.floor(rect.height * dpr));
    if (this.scopeCanvas.width !== w || this.scopeCanvas.height !== h) {
      this.scopeCanvas.width = w;
      this.scopeCanvas.height = h;
    }

    const st = this.physics.state;
    const targets = this.physics.getEffectiveTargets();
    this.scopePhase += dt * 3.4;

    ctx.clearRect(0, 0, w, h);

    // Subtle oscilloscope grid
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.10)';
    ctx.lineWidth = 1;
    const cols = 8;
    const rows = 4;
    for (let c = 1; c < cols; c++) {
      const x = (c / cols) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      const y = (r / rows) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const midY = h * 0.54;
    const maxAmp = h * 0.34;

    // 1. Target Periodic Radio Burst Waveform (dashed violet/amber)
    const targetCycles = 1.6 + (12 - targets.orbit) * 0.28;
    const targetAmp = maxAmp * (0.28 + (targets.dynamo / 5.0) * 0.72);
    const targetCarrier = 2.2 + ((targets.freq - 60) / 260) * 7.5;

    ctx.save();
    ctx.setLineDash([6 * dpr, 4 * dpr]);
    ctx.strokeStyle = st.anomaly.active ? '#FFB703' : '#C77DFF';
    ctx.lineWidth = 2.2 * dpr;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const u = x / w;
      const envelope = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(u * Math.PI * targetCycles - this.scopePhase * 0.45)), 1.6);
      const y = midY - Math.sin(u * Math.PI * 2 * targetCarrier - this.scopePhase) * targetAmp * envelope;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // 2. Player's Tuned Signal Waveform (glowing turquoise)
    const playerCycles = 1.6 + (12 - st.orbitRadius) * 0.28;
    const playerAmp = st.fluxActive
      ? maxAmp * (0.28 + (st.dynamoStrength / 5.0) * 0.72)
      : maxAmp * 0.08;
    const playerCarrier = 2.2 + ((st.receiverFreq - 60) / 260) * 7.5;

    ctx.save();
    ctx.strokeStyle = st.signalMatch >= 0.78 ? '#00F5D4' : '#4CC9F0';
    ctx.shadowColor = '#00F5D4';
    ctx.shadowBlur = (st.signalMatch >= 0.78 ? 10 : 4) * dpr;
    ctx.lineWidth = 2.5 * dpr;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const u = x / w;
      const envelope = st.fluxActive
        ? 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(u * Math.PI * playerCycles - this.scopePhase * 0.45)), 1.6)
        : 1;
      const noise = st.fluxActive ? 0 : Math.sin(x * 0.7 + this.scopePhase * 5) * 3 * dpr;
      const y = midY - Math.sin(u * Math.PI * 2 * playerCarrier - this.scopePhase) * playerAmp * envelope + noise;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  private openConceptModal(id: ConceptId): void {
    const entry = CONCEPTS[id];
    if (!entry) return;
    this.conceptTag.textContent = entry.tag;
    this.conceptTitle.textContent = entry.title;
    this.conceptBody.textContent = entry.plainDefinition;
    this.conceptFact.textContent = `Real-World Astronomy: ${entry.realWorldConnection}`;
    this.conceptModal.classList.remove('hidden');
    this.physics.setPaused(true);
  }

  private openStarChart(): void {
    this.physics.setPaused(true);
    this.starchartModal.classList.remove('hidden');
    this.renderStarChartCanvas();

    this.systemsList.innerHTML = '';
    const unlocked = this.physics.save.unlockedIndex;
    const verified = new Set(this.physics.save.verifiedIds);

    EXOPLANET_SYSTEMS.forEach((sys) => {
      const isUnlocked = sys.index <= unlocked;
      const isVerified = verified.has(sys.id);
      const isCurrent = sys.index === this.physics.state.systemIndex;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `system-item${isCurrent ? ' current' : ''}${isVerified ? ' verified' : ''}`;
      btn.disabled = !isUnlocked;

      const badgeText = isVerified ? 'VERIFIED' : isUnlocked ? 'UNLOCKED' : 'LOCKED';
      btn.innerHTML = `
        <div class="system-item-head">
          <span class="system-item-name">${sys.name}</span>
          <span class="system-item-badge${isVerified ? ' done' : ''}">${badgeText}</span>
        </div>
        <div class="system-item-desc">${sys.starType} • ${sys.distanceLy} ly${sys.hasAnomalies ? ' • ⚡ Anomalies' : ''}</div>
      `;

      btn.addEventListener('click', () => {
        this.sound.playUiClick();
        this.starchartModal.classList.add('hidden');
        this.physics.setPaused(false);
        this.physics.selectSystem(sys.index);
      });

      this.systemsList.appendChild(btn);
    });
  }

  private renderStarChartCanvas(): void {
    const ctx = this.starChartCanvas.getContext('2d');
    if (!ctx) return;
    const rect = this.starChartCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, Math.floor(rect.width * dpr));
    const h = Math.max(120, Math.floor(rect.height * dpr));
    this.starChartCanvas.width = w;
    this.starChartCanvas.height = h;

    ctx.clearRect(0, 0, w, h);

    const unlocked = this.physics.save.unlockedIndex;
    const verified = new Set(this.physics.save.verifiedIds);

    // Draw constellation routes
    for (let i = 0; i < EXOPLANET_SYSTEMS.length - 1; i++) {
      const a = EXOPLANET_SYSTEMS[i];
      const b = EXOPLANET_SYSTEMS[i + 1];
      ctx.beginPath();
      ctx.moveTo(a.mapX * w, a.mapY * h);
      ctx.lineTo(b.mapX * w, b.mapY * h);
      ctx.strokeStyle = i < unlocked ? 'rgba(0, 245, 212, 0.72)' : 'rgba(157, 78, 221, 0.25)';
      ctx.lineWidth = (i < unlocked ? 2.5 : 1.5) * dpr;
      ctx.stroke();
    }

    // Draw star nodes
    EXOPLANET_SYSTEMS.forEach((sys) => {
      const x = sys.mapX * w;
      const y = sys.mapY * h;
      const isUnlocked = sys.index <= unlocked;
      const isVerified = verified.has(sys.id);

      if (isVerified) {
        ctx.fillStyle = 'rgba(0, 245, 212, 0.24)';
        ctx.beginPath();
        ctx.arc(x, y, 16 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isVerified ? '#00F5D4' : isUnlocked ? '#C77DFF' : '#4C567A';
      ctx.beginPath();
      ctx.arc(x, y, 7 * dpr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isUnlocked ? '#F0F6FF' : '#7B88AE';
      ctx.font = `700 ${11 * dpr}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(sys.name, x, y - 13 * dpr);
    });
  }

  private populateGlossary(): void {
    this.glossaryList.innerHTML = '';
    (Object.keys(CONCEPTS) as ConceptId[]).forEach((id) => {
      const c = CONCEPTS[id];
      const div = document.createElement('div');
      div.className = 'glossary-entry';
      div.innerHTML = `
        <div class="glossary-term">${c.title}</div>
        <div class="glossary-def">${c.plainDefinition}</div>
      `;
      this.glossaryList.appendChild(div);
    });
  }

  private openVictoryModal(sys: ExoplanetSystem, allComplete: boolean): void {
    this.physics.setPaused(true);
    this.victoryTag.textContent = allComplete
      ? 'GALACTIC MAGNETOSPHERE SURVEY COMPLETE!'
      : 'PLANETARY MAGNETIC SHIELD VERIFIED!';
    this.victoryTitle.textContent = `${sys.name} Confirmed`;
    this.victoryBody.textContent = sys.discoverySummary;
    this.victoryFact.textContent = `Real-World Astronomy: ${sys.realWorldInsight}`;

    const hasNext = sys.index + 1 < EXOPLANET_SYSTEMS.length;
    this.btnVictoryNext.textContent = hasNext ? 'Next Star System' : 'Replay From System 1';
    this.victoryModal.classList.remove('hidden');
  }
}
