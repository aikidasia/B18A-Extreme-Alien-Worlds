import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { StudioAudio } from './audio';
import {
  AEROSOL_LABELS,
  computeSkyOptics,
  evaluateWorldMatch,
  rgbToCss,
} from './optics';
import { OpticsOscilloscope } from './oscilloscope';
import { SkyRenderer } from './skyRenderer';
import type {
  AerosolType,
  AtmosphereParams,
  GameMode,
  GameScreen,
  MatchEvaluation,
  SaveData,
  WorldDef,
} from './types';
import { CONCEPTS, WORLDS } from './worlds';

const SAVE_KEY = 'alien_sky_studio_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  tutorialDone: false,
  currentWorldIndex: 0,
  completedWorlds: {},
  bestPercents: {},
  seenConcepts: [],
  score: 0,
};

interface TutorialStep {
  title: string;
  body: string;
  prompt: string;
  highlightId?: string;
  buttonLabel: string;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to Alien Sky Studio!',
    body: 'You are an atmospheric-optics artist. Combine starlight color, Rayleigh gas scattering, and cosmic dust to paint scientifically faithful skies for 10 worlds.',
    prompt: 'Watch the live Optics Wave Oscilloscope react as you paint.',
    buttonLabel: 'Let’s Begin',
  },
  {
    title: '1. Tune the Host-Star Temperature',
    body: 'Every star shines a different color based on temperature. Slide Host-Star Temperature toward ~5,780 K (our white G-star Sun) to match Earth’s starlight!',
    prompt: 'Try dragging the Host-Star Temperature slider.',
    highlightId: 'ctrl-star',
    buttonLabel: 'Next Step',
  },
  {
    title: '2. Scatter Blue Light (Rayleigh)',
    body: 'Earth’s nitrogen-oxygen air scatters short blue light waves across the sky. Raise Rayleigh Scattering near ~62% and lower Aerosols near ~14% for crisp blue air.',
    prompt: 'Watch the Blue 450nm wave grow on the oscilloscope!',
    highlightId: 'ctrl-rayleigh',
    buttonLabel: 'Next Step',
  },
  {
    title: '3. Compare Daytime & Sunset',
    body: 'Tap Sunset to lower the Sun near the horizon. Light travels through 10× more air, turning Earth’s blue sky crimson-gold (and Mars’s butterscotch sky eerie blue!).',
    prompt: 'Tap the Sunset button to see optical path length in action.',
    highlightId: 'ctrl-elevation',
    buttonLabel: 'Next Step',
  },
  {
    title: '4. Submit Your Verified Sky',
    body: 'When your Sky Accuracy meter reaches 88% or higher, click Submit Sky to earn stars and explore all 10 worlds — or switch to Sandbox Mode anytime!',
    prompt: 'Click Finish Tour, match Earth, and hit Submit Sky!',
    highlightId: 'challenge-panel',
    buttonLabel: 'Finish Tour',
  },
];

class AlienSkyStudioApp {
  private skyRenderer: SkyRenderer;
  private osc: OpticsOscilloscope;
  private audio = new StudioAudio();

  private screen: GameScreen = 'title';
  private mode: GameMode = 'challenge';
  private worldIndex = 0;
  private params: AtmosphereParams = {
    starTempK: 5780,
    rayleigh: 62,
    aerosol: 14,
    aerosolType: 'clear',
    solarElevation: 55,
  };

  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private tutorialStep = -1; // -1 = inactive
  private paused = false;
  private timeSec = 0;
  private lastRafMs = 0;
  private lastEval: MatchEvaluation;

  // DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private titleProgressNote = document.getElementById('title-progress-note')!;
  private hud = document.getElementById('hud')!;
  private challengePanel = document.getElementById('challenge-panel')!;

  private worldIndexBadge = document.getElementById('world-index-badge')!;
  private hudWorldName = document.getElementById('hud-world-name')!;
  private hudWorldSub = document.getElementById('hud-world-sub')!;
  private hudWorldsCleared = document.getElementById('hud-worlds-cleared')!;
  private hudStarsCount = document.getElementById('hud-stars-count')!;

  private btnModeChallenge = document.getElementById('btn-mode-challenge')!;
  private btnModeSandbox = document.getElementById('btn-mode-sandbox')!;
  private muteGlyph = document.getElementById('mute-glyph')!;

  private matchPercentEl = document.getElementById('match-percent')!;
  private matchBarFill = document.getElementById('match-bar-fill')!;
  private challengeHintEl = document.getElementById('challenge-hint')!;
  private swatchTargetDay = document.getElementById('swatch-target-day')!;
  private swatchTargetSunset = document.getElementById('swatch-target-sunset')!;
  private swatchLiveDay = document.getElementById('swatch-live-day')!;
  private swatchLiveSunset = document.getElementById('swatch-live-sunset')!;
  private btnSubmitSky = document.getElementById('btn-submit-sky') as HTMLButtonElement;
  private btnNextWorld = document.getElementById('btn-next-world') as HTMLButtonElement;

  private oscPeakReadout = document.getElementById('osc-peak-readout')!;
  private oscAirmass = document.getElementById('osc-airmass')!;

  private sliderTemp = document.getElementById('slider-temp') as HTMLInputElement;
  private sliderRayleigh = document.getElementById('slider-rayleigh') as HTMLInputElement;
  private sliderAerosol = document.getElementById('slider-aerosol') as HTMLInputElement;
  private sliderElevation = document.getElementById('slider-elevation') as HTMLInputElement;

  private valTemp = document.getElementById('val-temp')!;
  private valRayleigh = document.getElementById('val-rayleigh')!;
  private valAerosol = document.getElementById('val-aerosol')!;
  private valElevation = document.getElementById('val-elevation')!;
  private btnDaytime = document.getElementById('btn-daytime')!;
  private btnSunset = document.getElementById('btn-sunset')!;

  private sandboxAerosolRow = document.getElementById('sandbox-aerosol-row')!;
  private aerosolChipList = document.getElementById('aerosol-chip-list')!;
  private studioDock = document.getElementById('studio-dock')!;
  private dockToggleLabel = document.getElementById('dock-toggle-label')!;

  private tutorialCard = document.getElementById('tutorial-card')!;
  private tutorialStepBadge = document.getElementById('tutorial-step-badge')!;
  private tutorialTitle = document.getElementById('tutorial-title')!;
  private tutorialBody = document.getElementById('tutorial-body')!;
  private tutorialPrompt = document.getElementById('tutorial-prompt')!;
  private btnTutorialNext = document.getElementById('btn-tutorial-next')!;

  private worldModal = document.getElementById('world-modal')!;
  private worldGrid = document.getElementById('world-grid')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptKicker = document.getElementById('concept-kicker')!;
  private conceptModalTitle = document.getElementById('concept-modal-title')!;
  private conceptTabs = document.getElementById('concept-tabs')!;
  private conceptBody = document.getElementById('concept-body')!;

  private resultModal = document.getElementById('result-modal')!;
  private resultKicker = document.getElementById('result-kicker')!;
  private resultModalTitle = document.getElementById('result-modal-title')!;
  private resultStars = document.getElementById('result-stars')!;
  private resultScoreLine = document.getElementById('result-score-line')!;
  private resultScience = document.getElementById('result-science')!;
  private resultDayBox = document.getElementById('result-day-box')!;
  private resultSunsetBox = document.getElementById('result-sunset-box')!;
  private btnResultNext = document.getElementById('btn-result-next')!;

  constructor() {
    const skyCanvas = document.getElementById('sky-canvas') as HTMLCanvasElement;
    const oscCanvas = document.getElementById('osc-canvas') as HTMLCanvasElement;
    this.skyRenderer = new SkyRenderer(skyCanvas);
    this.osc = new OpticsOscilloscope(oscCanvas);

    this.lastEval = evaluateWorldMatch(this.params, this.currentWorld());

    this.buildAerosolChips();
    this.bindEvents();
    this.registerWindowGame();
    void this.hydrateSave();

    // Start live animation loop (powers both title backdrop & gameplay)
    this.lastRafMs = performance.now();
    requestAnimationFrame((now) => this.loop(now));
  }

  private currentWorld(): WorldDef {
    return WORLDS[this.worldIndex] ?? WORLDS[0];
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    this.saveData = {
      ...structuredClone(DEFAULT_SAVE),
      ...raw,
      currentWorldIndex:
        typeof raw.currentWorldIndex === 'number' &&
        raw.currentWorldIndex >= 0 &&
        raw.currentWorldIndex < WORLDS.length
          ? raw.currentWorldIndex
          : 0,
      completedWorlds:
        raw.completedWorlds && typeof raw.completedWorlds === 'object'
          ? { ...raw.completedWorlds }
          : {},
      bestPercents:
        raw.bestPercents && typeof raw.bestPercents === 'object' ? { ...raw.bestPercents } : {},
      seenConcepts: Array.isArray(raw.seenConcepts) ? [...raw.seenConcepts] : [],
      score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
    };

    const cleared = Object.keys(this.saveData.completedWorlds).length;
    if (cleared > 0) {
      this.titleProgressNote.textContent = `Saved Progress: ${cleared}/10 Worlds Cleared • ${this.totalStars()} ★ Earned`;
    }
    this.updateMuteIcon();

    registerAutoSave(() => this.saveData, { intervalMs: 12000, key: SAVE_KEY });
  }

  private persistSave(): void {
    this.saveData.currentWorldIndex = this.worldIndex;
    void saveState(SAVE_KEY, this.saveData);
  }

  private totalStars(): number {
    return Object.values(this.saveData.completedWorlds).reduce((sum, s) => sum + s, 0);
  }

  private buildAerosolChips(): void {
    this.aerosolChipList.innerHTML = '';
    const types = Object.keys(AEROSOL_LABELS) as AerosolType[];
    for (const type of types) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'aerosol-chip';
      btn.dataset.type = type;
      btn.textContent = AEROSOL_LABELS[type];
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('toggle');
        this.params.aerosolType = type;
        this.syncControlsUI();
      });
      this.aerosolChipList.appendChild(btn);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.skyRenderer.resize();
      this.osc.resize();
    });

    // Title buttons
    document.getElementById('btn-start')!.addEventListener('click', () => {
      this.startGame('challenge');
    });
    document.getElementById('btn-start-sandbox')!.addEventListener('click', () => {
      this.startGame('sandbox');
    });

    // Mode switch
    this.btnModeChallenge.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('toggle');
      this.setMode('challenge');
    });
    this.btnModeSandbox.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('toggle');
      this.setMode('sandbox');
    });

    // World picker
    document.getElementById('btn-world-picker')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.openWorldModal();
    });
    document.getElementById('btn-close-worlds')!.addEventListener('click', () => {
      this.audio.play('click');
      this.worldModal.classList.add('hidden');
    });

    // Field Guide & concept info dots
    document.getElementById('btn-field-guide')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('popup');
      this.openConceptModal('rayleigh', true);
    });
    document.querySelectorAll<HTMLButtonElement>('.info-dot').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.unlockAndStartBgm();
        this.audio.play('popup');
        const id = btn.dataset.concept || 'rayleigh';
        this.openConceptModal(id, true);
      });
    });
    document.getElementById('btn-close-concept')!.addEventListener('click', () => {
      this.audio.play('click');
      this.conceptModal.classList.add('hidden');
    });
    document.getElementById('btn-concept-ok')!.addEventListener('click', () => {
      this.audio.play('click');
      this.conceptModal.classList.add('hidden');
    });

    // Tutorial replay & navigation
    document.getElementById('btn-tutorial')!.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.startTutorial();
    });
    document.getElementById('btn-tutorial-skip')!.addEventListener('click', () => {
      this.audio.play('click');
      this.endTutorial();
    });
    this.btnTutorialNext.addEventListener('click', () => {
      this.audio.play('click');
      if (this.tutorialStep + 1 >= TUTORIAL_STEPS.length) {
        this.endTutorial();
      } else {
        this.tutorialStep++;
        this.renderTutorialStep();
      }
    });

    // Mute button
    document.getElementById('btn-mute')!.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    // Mobile dock collapse toggle
    document.getElementById('btn-dock-toggle')!.addEventListener('click', () => {
      this.audio.play('click');
      const collapsed = this.studioDock.classList.toggle('collapsed');
      this.dockToggleLabel.innerHTML = collapsed ? '&#9652; Controls' : '&#9662; Controls';
      if (!collapsed) {
        requestAnimationFrame(() => this.osc.resize());
      }
    });

    // Sliders
    this.sliderTemp.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('tick');
      this.params.starTempK = Number(this.sliderTemp.value);
      this.syncControlsUI();
    });
    this.sliderRayleigh.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('tick');
      this.params.rayleigh = Number(this.sliderRayleigh.value);
      this.syncControlsUI();
    });
    this.sliderAerosol.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('tick');
      this.params.aerosol = Number(this.sliderAerosol.value);
      this.syncControlsUI();
    });
    this.sliderElevation.addEventListener('input', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('tick');
      this.params.solarElevation = Number(this.sliderElevation.value);
      this.syncControlsUI();
    });

    // Daytime / Sunset presets
    this.btnDaytime.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('toggle');
      this.params.solarElevation = 55;
      this.syncControlsUI();
    });
    this.btnSunset.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('toggle');
      this.params.solarElevation = 5;
      this.syncControlsUI();
    });

    // Submit Sky & Next World
    this.btnSubmitSky.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.submitSky();
    });
    this.btnNextWorld.addEventListener('click', () => {
      this.audio.play('planet');
      this.selectWorld((this.worldIndex + 1) % WORLDS.length);
    });

    // Result modal buttons
    document.getElementById('btn-result-stay')!.addEventListener('click', () => {
      this.audio.play('click');
      this.resultModal.classList.add('hidden');
    });
    this.btnResultNext.addEventListener('click', () => {
      this.audio.play('planet');
      this.resultModal.classList.add('hidden');
      this.selectWorld((this.worldIndex + 1) % WORLDS.length);
    });

    // Keyboard shortcuts for desktop accessibility
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.startGame('challenge');
        }
        return;
      }
      if (e.key === 'Escape') {
        this.worldModal.classList.add('hidden');
        this.conceptModal.classList.add('hidden');
        this.resultModal.classList.add('hidden');
        return;
      }
      if (e.key === 'd' || e.key === 'D') {
        this.params.solarElevation = 55;
        this.audio.play('toggle');
        this.syncControlsUI();
      } else if (e.key === 's' || e.key === 'S') {
        this.params.solarElevation = 5;
        this.audio.play('toggle');
        this.syncControlsUI();
      } else if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.updateMuteIcon();
      }
    });
  }

  private startGame(mode: GameMode): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('planet');
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.hud.classList.remove('hidden');

    this.setMode(mode);
    this.selectWorld(this.saveData.currentWorldIndex, true);
    requestAnimationFrame(() => {
      this.skyRenderer.resize();
      this.osc.resize();
    });

    if (mode === 'challenge' && !this.saveData.tutorialDone) {
      this.startTutorial();
    }
  }

  private setMode(mode: GameMode): void {
    this.mode = mode;
    this.btnModeChallenge.classList.toggle('active', mode === 'challenge');
    this.btnModeSandbox.classList.toggle('active', mode === 'sandbox');
    this.challengePanel.classList.toggle('hidden', mode !== 'challenge');
    this.sandboxAerosolRow.classList.toggle('hidden', mode !== 'sandbox');
    if (mode === 'challenge') {
      this.params.aerosolType = this.currentWorld().aerosolType;
    }
    this.syncControlsUI();
  }

  public selectWorld(index: number, silentConcept = false): void {
    const safeIdx = ((index % WORLDS.length) + WORLDS.length) % WORLDS.length;
    this.worldIndex = safeIdx;
    const world = this.currentWorld();

    if (this.mode === 'challenge') {
      this.params = {
        starTempK: world.startParams.starTempK,
        rayleigh: world.startParams.rayleigh,
        aerosol: world.startParams.aerosol,
        aerosolType: world.aerosolType,
        solarElevation: 55,
      };
    } else {
      // In Sandbox, load the scientifically accurate target sky immediately so players can inspect & tweak!
      this.params = {
        starTempK: world.target.starTempK,
        rayleigh: world.target.rayleigh,
        aerosol: world.target.aerosol,
        aerosolType: world.aerosolType,
        solarElevation: 55,
      };
    }

    this.updateWorldHeader();
    this.updateTargetSwatches();
    this.syncControlsUI();
    this.persistSave();

    // Auto-trigger concept explanation popup the first time a world's new physics concept appears
    if (
      !silentConcept &&
      this.tutorialStep === -1 &&
      !this.saveData.seenConcepts.includes(world.unlockConceptId)
    ) {
      this.saveData.seenConcepts.push(world.unlockConceptId);
      this.persistSave();
      this.audio.play('popup');
      this.openConceptModal(world.unlockConceptId, false);
    }
  }

  private updateWorldHeader(): void {
    const w = this.currentWorld();
    this.worldIndexBadge.textContent = String(w.index + 1).padStart(2, '0');
    this.hudWorldName.textContent = w.name;
    this.hudWorldSub.textContent = w.subtitle;

    const cleared = Object.keys(this.saveData.completedWorlds).length;
    this.hudWorldsCleared.textContent = `${cleared}/${WORLDS.length}`;
    this.hudStarsCount.innerHTML = `&#9733; ${this.totalStars()}`;
  }

  private updateTargetSwatches(): void {
    const w = this.currentWorld();
    const targetDay = computeSkyOptics({
      ...w.target,
      aerosolType: w.aerosolType,
      solarElevation: 55,
    });
    const targetSunset = computeSkyOptics({
      ...w.target,
      aerosolType: w.aerosolType,
      solarElevation: 5,
    });
    this.swatchTargetDay.style.background = `linear-gradient(180deg, ${rgbToCss(targetDay.zenith)}, ${rgbToCss(targetDay.horizon)})`;
    this.swatchTargetSunset.style.background = `linear-gradient(180deg, ${rgbToCss(targetSunset.midSky)}, ${rgbToCss(targetSunset.horizon)})`;
  }

  private syncControlsUI(): void {
    const w = this.currentWorld();
    this.sliderTemp.value = String(Math.round(this.params.starTempK));
    this.sliderRayleigh.value = String(Math.round(this.params.rayleigh));
    this.sliderAerosol.value = String(Math.round(this.params.aerosol));
    this.sliderElevation.value = String(Math.round(this.params.solarElevation));

    const optics = computeSkyOptics(this.params);
    this.valTemp.textContent = `${Math.round(this.params.starTempK).toLocaleString()} K • ${optics.starSpectralClass}`;
    this.valRayleigh.textContent = `${Math.round(this.params.rayleigh)}%`;
    this.valAerosol.textContent = `${Math.round(this.params.aerosol)}% • ${AEROSOL_LABELS[this.params.aerosolType]}`;
    this.valElevation.textContent = `${Math.round(this.params.solarElevation)}°`;

    this.oscPeakReadout.textContent = `Peak ${optics.peakWavelengthNm} nm`;
    this.oscAirmass.textContent = `AM ${optics.airmass.toFixed(1)}×`;

    const isSunset = this.params.solarElevation <= 18;
    this.btnDaytime.classList.toggle('active', !isSunset);
    this.btnSunset.classList.toggle('active', isSunset);

    // Update sandbox aerosol chips active state
    this.aerosolChipList.querySelectorAll<HTMLButtonElement>('.aerosol-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.type === this.params.aerosolType);
    });

    // Live swatches & match accuracy
    const liveDay = computeSkyOptics({ ...this.params, solarElevation: 55 });
    const liveSunset = computeSkyOptics({ ...this.params, solarElevation: 5 });
    this.swatchLiveDay.style.background = `linear-gradient(180deg, ${rgbToCss(liveDay.zenith)}, ${rgbToCss(liveDay.horizon)})`;
    this.swatchLiveSunset.style.background = `linear-gradient(180deg, ${rgbToCss(liveSunset.midSky)}, ${rgbToCss(liveSunset.horizon)})`;

    this.lastEval = evaluateWorldMatch(this.params, w);
    this.matchPercentEl.textContent = `${this.lastEval.percent}%`;
    this.matchPercentEl.classList.toggle('good', this.lastEval.passed);
    this.matchBarFill.style.width = `${this.lastEval.percent}%`;
    this.challengeHintEl.textContent = this.lastEval.hint;
    this.btnSubmitSky.classList.toggle('pulse-ready', this.lastEval.passed);
    this.btnNextWorld.classList.toggle(
      'hidden',
      !this.saveData.completedWorlds[w.id],
    );
  }

  public submitSky(): MatchEvaluation {
    const w = this.currentWorld();
    const res = evaluateWorldMatch(this.params, w);
    this.lastEval = res;

    if (!res.passed) {
      this.audio.play('close');
      this.challengeHintEl.textContent = `${res.percent}% (need 88%): ${res.hint}`;
      return res;
    }

    // Verified sky! Record best stars & score
    const prevStars = this.saveData.completedWorlds[w.id] ?? 0;
    const bestStars = Math.max(prevStars, res.stars);
    this.saveData.completedWorlds[w.id] = bestStars;
    this.saveData.bestPercents[w.id] = Math.max(this.saveData.bestPercents[w.id] ?? 0, res.percent);
    this.saveData.score =
      Object.values(this.saveData.bestPercents).reduce((s, p) => s + p * 10, 0) +
      this.totalStars() * 150;

    if (!this.saveData.seenConcepts.includes(w.unlockConceptId)) {
      this.saveData.seenConcepts.push(w.unlockConceptId);
    }

    this.persistSave();
    this.updateWorldHeader();
    this.syncControlsUI();
    this.audio.play('success');

    // Populate celebration modal
    const daySky = computeSkyOptics({ ...this.params, solarElevation: 55 });
    const sunsetSky = computeSkyOptics({ ...this.params, solarElevation: 5 });

    const allCleared = Object.keys(this.saveData.completedWorlds).length === WORLDS.length;
    this.resultKicker.textContent = allCleared ? 'ALL 10 ALIEN SKIES MASTERED!' : 'SKY RENDER VERIFIED';
    this.resultModalTitle.textContent = `${w.name} Complete!`;
    this.resultStars.textContent = '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars);
    this.resultScoreLine.textContent = `${res.percent}% Accuracy (Day ${res.dayMatch}% • Sunset ${res.sunsetMatch}%)`;
    this.resultScience.textContent = `${w.dayDescription} ${w.sunsetDescription} ${w.realWorldFact}`;
    this.resultDayBox.style.background = `linear-gradient(180deg, ${rgbToCss(daySky.zenith)}, ${rgbToCss(daySky.horizon)})`;
    this.resultSunsetBox.style.background = `linear-gradient(180deg, ${rgbToCss(sunsetSky.midSky)}, ${rgbToCss(sunsetSky.horizon)})`;
    this.btnResultNext.textContent =
      w.index === WORLDS.length - 1 ? 'Explore World 1 →' : `Next: ${WORLDS[w.index + 1].name} →`;

    this.resultModal.classList.remove('hidden');
    return res;
  }

  private openWorldModal(): void {
    this.worldGrid.innerHTML = '';
    for (const w of WORLDS) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'world-card' + (w.index === this.worldIndex ? ' active' : '');

      const dayOpt = computeSkyOptics({ ...w.target, aerosolType: w.aerosolType, solarElevation: 55 });
      const sunOpt = computeSkyOptics({ ...w.target, aerosolType: w.aerosolType, solarElevation: 5 });
      const stars = this.saveData.completedWorlds[w.id] ?? 0;
      const starText = stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : 'Uncharted';

      card.innerHTML = `
        <div class="world-card-top">
          <span class="world-card-title">${w.index + 1}. ${w.name}</span>
          <span class="world-card-stars">${starText}</span>
        </div>
        <div class="world-card-strip" style="background: linear-gradient(90deg, ${rgbToCss(dayOpt.zenith)}, ${rgbToCss(dayOpt.midSky)}, ${rgbToCss(sunOpt.horizon)})"></div>
        <div class="world-card-sub">${w.subtitle}</div>
      `;

      card.addEventListener('click', () => {
        this.audio.play('planet');
        this.worldModal.classList.add('hidden');
        this.selectWorld(w.index);
      });
      this.worldGrid.appendChild(card);
    }
    this.worldModal.classList.remove('hidden');
  }

  private openConceptModal(conceptId: string, showAllTabs: boolean): void {
    const concept = CONCEPTS[conceptId] ?? CONCEPTS.rayleigh;
    this.conceptKicker.textContent = showAllTabs ? 'K–12 ATMOSPHERIC OPTICS FIELD GUIDE' : 'NEW OPTICS CONCEPT';
    this.conceptModalTitle.textContent = concept.title;

    if (showAllTabs) {
      this.conceptTabs.classList.remove('hidden');
      this.conceptTabs.innerHTML = '';
      for (const c of Object.values(CONCEPTS)) {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'concept-tab' + (c.id === concept.id ? ' active' : '');
        tab.textContent = c.title;
        tab.addEventListener('click', () => {
          this.audio.play('click');
          this.openConceptModal(c.id, true);
        });
        this.conceptTabs.appendChild(tab);
      }
    } else {
      this.conceptTabs.classList.add('hidden');
    }

    this.conceptBody.innerHTML = `
      <div class="concept-section">
        <h4>In Plain Words — ${concept.shortTag}</h4>
        <p>${concept.plainEnglish}</p>
      </div>
      <div class="concept-section">
        <h4>How the Physics Works</h4>
        <p>${concept.howItWorks}</p>
      </div>
      <div class="concept-section">
        <h4>Real-World Connection</h4>
        <p>${concept.realWorldExample}</p>
      </div>
    `;
    this.conceptModal.classList.remove('hidden');
  }

  private startTutorial(): void {
    this.tutorialStep = 0;
    this.renderTutorialStep();
  }

  private clearTutorialHighlights(): void {
    document.querySelectorAll('.highlight-pulse').forEach((el) => {
      el.classList.remove('highlight-pulse');
    });
  }

  private renderTutorialStep(): void {
    this.clearTutorialHighlights();
    if (this.tutorialStep < 0 || this.tutorialStep >= TUTORIAL_STEPS.length) {
      this.tutorialCard.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[this.tutorialStep];
    this.tutorialStepBadge.textContent = `STEP ${this.tutorialStep + 1} / ${TUTORIAL_STEPS.length}`;
    this.tutorialTitle.textContent = step.title;
    this.tutorialBody.textContent = step.body;
    this.tutorialPrompt.textContent = step.prompt;
    this.btnTutorialNext.textContent = step.buttonLabel;
    this.tutorialCard.classList.remove('hidden');

    if (step.highlightId) {
      document.getElementById(step.highlightId)?.classList.add('highlight-pulse');
    }
  }

  private endTutorial(): void {
    this.clearTutorialHighlights();
    this.tutorialStep = -1;
    this.tutorialCard.classList.add('hidden');
    this.saveData.tutorialDone = true;
    this.persistSave();
  }

  private updateMuteIcon(): void {
    this.muteGlyph.innerHTML = this.audio.isMuted() ? '&#128263;' : '&#128266;';
  }

  private stepSimulation(dtSec: number): void {
    if (this.paused) return;
    this.timeSec += dtSec;

    // On the title screen, showcase a luminous golden-hour sunrise/sunset cycle
    let renderParams = this.params;
    let renderWorld = this.currentWorld();
    if (this.screen === 'title') {
      const cycle = (Math.sin(this.timeSec * 0.28 - 0.9) + 1) * 0.5; // starts near vivid golden hour
      renderWorld = WORLDS[0];
      renderParams = {
        starTempK: 5780,
        rayleigh: 70,
        aerosol: 14,
        aerosolType: 'clear',
        solarElevation: 5 + cycle * 42,
      };
    }

    const optics = computeSkyOptics(renderParams);
    this.skyRenderer.render(this.timeSec, renderParams, optics, renderWorld);
    if (this.screen === 'playing') {
      this.osc.render(this.timeSec, optics);
    }
  }

  private loop(nowMs: number): void {
    const dtSec = Math.min(0.1, Math.max(0, (nowMs - this.lastRafMs) / 1000));
    this.lastRafMs = nowMs;
    this.stepSimulation(dtSec);
    requestAnimationFrame((t) => this.loop(t));
  }

  private registerWindowGame(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.screen,
          mode: self.mode,
          score: self.saveData.score,
          lives: 3,
          worldId: self.currentWorld().id,
          worldIndex: self.worldIndex,
          worldsCleared: Object.keys(self.saveData.completedWorlds).length,
          totalStars: self.totalStars(),
          matchPercent: self.lastEval.percent,
          tutorialStep: self.tutorialStep,
          params: { ...self.params },
          player: { x: Math.round(self.params.starTempK), y: Math.round(self.params.rayleigh) },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      selectWorld(index: number) {
        self.selectWorld(index, true);
      },
      setParams(partial: Partial<AtmosphereParams>) {
        self.params = { ...self.params, ...partial };
        self.syncControlsUI();
      },
      submitSky() {
        return self.submitSky();
      },
    };
  }
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  new AlienSkyStudioApp();
}

void boot();
