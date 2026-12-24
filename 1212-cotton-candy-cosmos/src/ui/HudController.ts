import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  SCIENCE_CONCEPTS,
  SPECTRAL_ELEMENTS,
  TUTORIAL_STEPS,
  WORLD_PRESETS,
} from '../data/scienceData';
import { getPresetById, sampleTrajectory } from '../physics/photoevaporation';
import { CosmosScene } from '../scenes/CosmosScene';
import { ConceptId, ElementId, PlanetSnapshot, PlanetZone, SaveData } from '../types';
import { RadiusValleyChart } from './RadiusValleyChart';

const SAVE_KEY = 'cotton_candy_cosmos_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  researchPoints: 0,
  discoveredConcepts: [],
  scannedElements: [],
  tutorialCompleted: false,
};

export class HudController {
  private scene: CosmosScene;
  private audio: AudioManager;
  private chart: RadiusValleyChart;

  public screen: 'title' | 'playing' | 'gameover' = 'title';
  public save: SaveData = structuredClone(DEFAULT_SAVE);

  private tutorialIndex = 0;
  private tutorialVisible = false;
  private modalOpen = false;
  private pulseClock = 0;
  private audioLoaded = false;
  private audioUnlocked = false;
  private stopAutoSave?: () => void;

  // Cached DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private hudRoot = document.getElementById('hud-root')!;
  private presetPills = document.getElementById('preset-pills')!;
  private rpBadge = document.getElementById('rp-badge')!;
  private guideCount = document.getElementById('guide-count')!;
  private btnFieldGuide = document.getElementById('btn-field-guide') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnToggleChart = document.getElementById('btn-toggle-chart') as HTMLButtonElement;
  private chartPanel = document.getElementById('chart-panel')!;

  private hudPlanetName = document.getElementById('hud-planet-name')!;
  private hudZoneChip = document.getElementById('hud-zone-chip')!;
  private hudDensity = document.getElementById('hud-density')!;
  private hudDensityCompare = document.getElementById('hud-density-compare')!;
  private hudRadius = document.getElementById('hud-radius')!;
  private hudTime = document.getElementById('hud-time')!;
  private hudEnv = document.getElementById('hud-env')!;

  private sliderUv = document.getElementById('slider-uv') as HTMLInputElement;
  private valUv = document.getElementById('val-uv')!;
  private sliderHaze = document.getElementById('slider-haze') as HTMLInputElement;
  private valHaze = document.getElementById('val-haze')!;
  private sliderTime = document.getElementById('slider-time') as HTMLInputElement;
  private valTime = document.getElementById('val-time')!;
  private btnPlayPause = document.getElementById('btn-play-pause') as HTMLButtonElement;
  private btnRewind = document.getElementById('btn-rewind') as HTMLButtonElement;
  private btnSpectro = document.getElementById('btn-spectro') as HTMLButtonElement;
  private spectroBar = document.getElementById('spectro-bar')!;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutStepTag = document.getElementById('tut-step-tag')!;
  private tutBody = document.getElementById('tut-body')!;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  private scienceModal = document.getElementById('science-modal')!;
  private modalCardContent = document.getElementById('modal-card-content')!;

  constructor(scene: CosmosScene) {
    this.scene = scene;
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'ccc_muted',
      defaultSfxMinGapMs: 70,
    });

    const chartCanvas = document.getElementById('valley-chart-canvas') as HTMLCanvasElement;
    this.chart = new RadiusValleyChart(chartCanvas, (timeMyr) => {
      this.scene.setParams({ timeMyr, playing: false });
      this.updatePlayButton();
    });

    this.buildPresetButtons();
    this.bindDomEvents();
    this.bindSceneEvents();
    this.hydrateSave();
    this.updateMuteIcon();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          researchPoints: Number.isFinite(loaded.researchPoints) ? loaded.researchPoints! : 0,
          discoveredConcepts: Array.isArray(loaded.discoveredConcepts) ? loaded.discoveredConcepts : [],
          scannedElements: Array.isArray(loaded.scannedElements) ? loaded.scannedElements : [],
          tutorialCompleted: Boolean(loaded.tutorialCompleted),
        };
      }
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }

    this.scene.syncScannedElements(this.save.scannedElements);
    this.refreshProgressBadges();
    this.refreshSpectroChips();

    this.stopAutoSave = registerAutoSave(() => ({ [SAVE_KEY]: this.save }), {
      intervalMs: 12000,
    });
  }

  private persistSave(): void {
    saveState(SAVE_KEY, this.save).catch(() => {});
  }

  private async unlockAndStartAudio(): Promise<void> {
    if (!this.audioUnlocked) {
      this.audioUnlocked = true;
      await this.audio.unlock();
    }
    if (!this.audioLoaded) {
      this.audioLoaded = true;
      await this.audio.load({
        bgm: 'assets/audio/cosmos_bgm.mp3',
        uv_swoosh: 'assets/audio/uv_swoosh.wav',
        planet_squeak: 'assets/audio/planet_squeak.wav',
        ui_click: 'assets/audio/ui_click.wav',
        scan_chime: 'assets/audio/scan_chime.wav',
        discovery: 'assets/audio/discovery.wav',
        scan_ping: 'assets/audio/scan_ping.wav',
      });
    }
    this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
  }

  private playClick(): void {
    if (this.audioLoaded) this.audio.playSfx('ui_click', { volume: 0.55, jitter: 0.08 });
  }

  private buildPresetButtons(): void {
    this.presetPills.innerHTML = '';
    for (const preset of WORLD_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pill-btn${preset.id === this.scene.params.presetId ? ' active' : ''}`;
      btn.textContent = `${preset.name}`;
      btn.title = `${preset.name} (${preset.nickname})`;
      btn.dataset.presetId = preset.id;
      btn.addEventListener('click', () => {
        this.playClick();
        this.scene.setParams({ presetId: preset.id, timeMyr: 0, playing: false });
        this.updatePresetActive();
        this.updatePlayButton();
      });
      this.presetPills.appendChild(btn);
    }
  }

  private updatePresetActive(): void {
    const btns = this.presetPills.querySelectorAll<HTMLButtonElement>('.pill-btn');
    btns.forEach((b) => {
      b.classList.toggle('active', b.dataset.presetId === this.scene.params.presetId);
    });
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');

    this.unlockAndStartAudio().then(() => {
      this.playClick();
    });

    // Begin friendly interactive onboarding tutorial on first session
    if (!this.save.tutorialCompleted) {
      this.tutorialIndex = 0;
      this.showTutorialStep(0);
    } else {
      this.unlockConcept('super_puff', false);
    }

    this.syncHudFromSnapshot(this.scene.snapshot);
  }

  private bindDomEvents(): void {
    // Allow clicking Start button or anywhere on title card to begin immediately
    this.btnStart.addEventListener('click', () => this.startGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) this.startGame();
    });

    this.sliderUv.addEventListener('input', () => {
      const uv = parseFloat(this.sliderUv.value);
      this.scene.setParams({ uvOutput: uv });
      this.valUv.textContent = `${uv.toFixed(1)}× UV`;
      if (uv >= 2.0) {
        this.unlockConcept('photoevaporation', true);
      }
      if (this.tutorialVisible && this.tutorialIndex === 1) {
        this.showTutorialStep(2);
      }
    });

    this.sliderHaze.addEventListener('input', () => {
      const pct = parseFloat(this.sliderHaze.value);
      this.scene.setParams({ hazeDensity: pct / 100 });
      this.valHaze.textContent = `${Math.round(pct)}%`;
      this.unlockConcept('photochemical_haze', true);
    });

    this.sliderTime.addEventListener('input', () => {
      const t = parseFloat(this.sliderTime.value);
      this.scene.setParams({ timeMyr: t, playing: false });
      this.updatePlayButton();
    });

    this.btnPlayPause.addEventListener('click', () => {
      this.playClick();
      const willPlay = !this.scene.params.playing;
      if (willPlay && this.scene.params.timeMyr >= 99.5) {
        this.scene.setParams({ timeMyr: 0, playing: true });
      } else {
        this.scene.setParams({ playing: willPlay });
      }
      this.updatePlayButton();
      if (willPlay) {
        this.unlockConcept('photoevaporation', false);
        if (this.tutorialVisible && this.tutorialIndex === 2) {
          this.showTutorialStep(3);
        }
      }
    });

    this.btnRewind.addEventListener('click', () => {
      this.playClick();
      this.scene.setParams({ timeMyr: 0, playing: false });
      this.updatePlayButton();
    });

    this.btnSpectro.addEventListener('click', () => {
      this.playClick();
      this.toggleSpectrometer();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteIcon();
    });

    this.btnFieldGuide.addEventListener('click', () => {
      this.playClick();
      this.openFieldGuideModal();
    });

    this.btnToggleChart.addEventListener('click', () => {
      this.playClick();
      this.chartPanel.classList.toggle('mobile-collapsed');
    });

    this.btnTutNext.addEventListener('click', () => {
      this.playClick();
      if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
        this.showTutorialStep(this.tutorialIndex + 1);
      } else {
        this.finishTutorial();
      }
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.playClick();
      this.finishTutorial();
    });
  }

  public toggleSpectrometer(force?: boolean): void {
    const next = force !== undefined ? force : !this.scene.spectroActive;
    this.scene.setSpectrometerActive(next);
    this.btnSpectro.classList.toggle('active', next);
    this.btnSpectro.textContent = next ? 'Exit Scan' : 'Scan Gas';
    this.spectroBar.classList.toggle('hidden', !next);

    if (next) {
      this.unlockConcept('spectrometer', true);
      if (this.tutorialVisible && this.tutorialIndex === 3) {
        this.finishTutorial();
      }
    }
  }

  private bindSceneEvents(): void {
    this.scene.bus.on('snapshot-updated', (snap: PlanetSnapshot, prevZone: PlanetZone) => {
      this.syncHudFromSnapshot(snap);
      if (this.screen === 'playing' && !this.tutorialVisible) {
        if (snap.zone === 'radius-valley' && prevZone !== 'radius-valley') {
          this.unlockConcept('radius_valley', true);
        } else if (snap.zone === 'super-earth' && prevZone !== 'super-earth') {
          this.unlockConcept('super_earth_core', true);
        }
      }
    });

    this.scene.bus.on('timeline-finished', () => {
      this.updatePlayButton();
    });

    this.scene.bus.on('planet-squeak', () => {
      if (this.audioLoaded) this.audio.playSfx('planet_squeak', { volume: 0.7, jitter: 0.14 });
      if (this.screen === 'playing') {
        this.unlockConcept('super_puff', !this.tutorialVisible);
      }
    });

    this.scene.bus.on('uv-swoosh', () => {
      if (this.audioLoaded) this.audio.playSfx('uv_swoosh', { volume: 0.52, jitter: 0.12 });
    });

    this.scene.bus.on('scan-ping', () => {
      if (this.audioLoaded) this.audio.playSfx('scan_ping', { volume: 0.42, jitter: 0.08 });
    });

    this.scene.bus.on('element-scanned', (elemId: ElementId) => {
      const info = SPECTRAL_ELEMENTS.find((e) => e.id === elemId);
      if (!info) return;
      if (this.audioLoaded) this.audio.playSfx('scan_chime', { volume: 0.78 });

      if (!this.save.scannedElements.includes(elemId)) {
        this.save.scannedElements.push(elemId);
        this.save.researchPoints += info.rewardRp;
        this.persistSave();
      }
      this.refreshProgressBadges();
      this.refreshSpectroChips();

      this.openSpectralDiscoveryModal(info.name, info.symbol, info.wavelengthNm, info.fact, info.rewardRp);
    });
  }

  private showTutorialStep(index: number): void {
    this.tutorialIndex = index;
    this.tutorialVisible = true;
    const step = TUTORIAL_STEPS[index];
    this.tutStepTag.textContent = `Lab Step ${step.stepNumber} of ${TUTORIAL_STEPS.length} · ${step.title}`;
    this.tutBody.textContent = step.body;
    this.btnTutNext.textContent = index === TUTORIAL_STEPS.length - 1 ? 'Got It! ✓' : 'Next →';
    this.tutorialBanner.classList.remove('hidden');
  }

  private finishTutorial(): void {
    this.tutorialVisible = false;
    this.tutorialBanner.classList.add('hidden');
    this.save.tutorialCompleted = true;
    this.unlockConcept('super_puff', false);
    this.persistSave();
  }

  private unlockConcept(id: ConceptId, showPopup: boolean): void {
    const isNew = !this.save.discoveredConcepts.includes(id);
    if (isNew) {
      this.save.discoveredConcepts.push(id);
      this.save.researchPoints += 15;
      this.persistSave();
      this.refreshProgressBadges();
      if (showPopup && !this.modalOpen) {
        if (this.audioLoaded) this.audio.playSfx('discovery', { volume: 0.65 });
        this.openConceptModal(id);
      }
    }
  }

  private openConceptModal(id: ConceptId): void {
    const c = SCIENCE_CONCEPTS[id];
    if (!c) return;
    this.modalOpen = true;
    this.modalCardContent.innerHTML = `
      <div class="modal-badge">${c.badge}</div>
      <h2 class="modal-title">${c.title}</h2>
      <p class="modal-text">${c.explanation}</p>
      <div class="modal-analogy"><strong>Everyday Comparison:</strong> ${c.everydayAnalogy}</div>
      <div class="modal-footer">
        <button id="btn-modal-close" class="mini-ctrl-btn" type="button">Awesome! (+15 RP)</button>
      </div>
    `;
    this.scienceModal.classList.remove('hidden');
    document.getElementById('btn-modal-close')?.addEventListener('click', () => {
      this.playClick();
      this.closeModal();
    });
  }

  private openSpectralDiscoveryModal(
    name: string,
    symbol: string,
    wavelength: string,
    fact: string,
    rp: number
  ): void {
    this.modalOpen = true;
    this.modalCardContent.innerHTML = `
      <div class="modal-badge">Spectrometer Match · ${wavelength}</div>
      <h2 class="modal-title">${symbol} — ${name} Detected!</h2>
      <p class="modal-text">${fact}</p>
      <div class="modal-analogy"><strong>Lab Reward:</strong> +${rp} Research Points logged to your Exoplanet Field Guide!</div>
      <div class="modal-footer">
        <button id="btn-modal-close" class="mini-ctrl-btn" type="button">Keep Scanning →</button>
      </div>
    `;
    this.scienceModal.classList.remove('hidden');
    document.getElementById('btn-modal-close')?.addEventListener('click', () => {
      this.playClick();
      this.closeModal();
    });
  }

  private openFieldGuideModal(): void {
    this.modalOpen = true;
    const allIds = Object.keys(SCIENCE_CONCEPTS) as ConceptId[];
    const itemsHtml = allIds
      .map((id) => {
        const c = SCIENCE_CONCEPTS[id];
        const unlocked = this.save.discoveredConcepts.includes(id);
        return `
          <div class="guide-item${unlocked ? '' : ' locked'}">
            <h4>${unlocked ? '★ ' : '🔒 '}${c.title}</h4>
            <p>${unlocked ? `${c.explanation} ${c.everydayAnalogy}` : 'Keep experimenting with UV wind, haze, the timeline, and the spectrometer to discover this concept!'}</p>
          </div>
        `;
      })
      .join('');

    this.modalCardContent.innerHTML = `
      <div class="modal-badge">K–12 Atmospheric Escape Field Guide</div>
      <h2 class="modal-title">Science Notebook (${this.save.discoveredConcepts.length}/${allIds.length})</h2>
      <div class="guide-list">${itemsHtml}</div>
      <div class="modal-footer">
        <button id="btn-restart-tut" class="mini-ctrl-btn secondary" type="button">Replay Tutorial</button>
        <button id="btn-modal-close" class="mini-ctrl-btn" type="button">Close Guide</button>
      </div>
    `;
    this.scienceModal.classList.remove('hidden');

    document.getElementById('btn-modal-close')?.addEventListener('click', () => {
      this.playClick();
      this.closeModal();
    });
    document.getElementById('btn-restart-tut')?.addEventListener('click', () => {
      this.playClick();
      this.closeModal();
      this.showTutorialStep(0);
    });
  }

  private closeModal(): void {
    this.modalOpen = false;
    this.scienceModal.classList.add('hidden');
  }

  private updatePlayButton(): void {
    this.btnPlayPause.textContent = this.scene.params.playing ? '❚❚ Pause' : '▶ Play';
  }

  private updateMuteIcon(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Muted' : 'Sound';
  }

  private refreshProgressBadges(): void {
    this.rpBadge.textContent = `★ ${this.save.researchPoints} RP`;
    this.guideCount.textContent = `${this.save.discoveredConcepts.length}/6`;
  }

  private refreshSpectroChips(): void {
    const chips = this.spectroBar.querySelectorAll<HTMLElement>('.elem-chip');
    chips.forEach((chip) => {
      const id = chip.dataset.elem as ElementId;
      const found = this.save.scannedElements.includes(id);
      chip.classList.toggle('found', found);
    });
  }

  public syncHudFromSnapshot(snap: PlanetSnapshot): void {
    const preset = getPresetById(this.scene.params.presetId);
    this.hudPlanetName.textContent = `${preset.name} · ${preset.nickname}`;
    this.hudZoneChip.textContent = snap.zoneLabel;
    this.hudZoneChip.className = `zone-chip zone-${snap.zone}`;

    this.hudDensity.textContent = snap.densityGcm3 < 1 ? snap.densityGcm3.toFixed(2) : snap.densityGcm3.toFixed(1);
    this.hudDensityCompare.textContent = snap.densityComparison;
    this.hudRadius.textContent = `${snap.radiusEarth.toFixed(2)} R⊕`;
    this.hudTime.textContent = `${snap.timeMyr.toFixed(0)} Myr`;
    this.hudEnv.textContent = `${Math.round(snap.envelopeFraction * 100)}%`;

    this.sliderUv.value = String(this.scene.params.uvOutput);
    this.valUv.textContent = `${this.scene.params.uvOutput.toFixed(1)}× UV`;
    this.sliderHaze.value = String(Math.round(this.scene.params.hazeDensity * 100));
    this.valHaze.textContent = `${Math.round(this.scene.params.hazeDensity * 100)}%`;
    this.sliderTime.value = String(snap.timeMyr);
    this.valTime.textContent = `${snap.timeMyr.toFixed(1)} / 100 Myr`;

    const trajectory = sampleTrajectory(preset, this.scene.params.uvOutput, this.scene.params.hazeDensity, 50);
    this.chart.render(trajectory, snap, this.pulseClock);
  }

  public tickVisuals(dt: number): void {
    this.pulseClock += dt;
    if (this.screen === 'playing') {
      const preset = getPresetById(this.scene.params.presetId);
      const trajectory = sampleTrajectory(preset, this.scene.params.uvOutput, this.scene.params.hazeDensity, 50);
      this.chart.render(trajectory, this.scene.snapshot, this.pulseClock);
    }
  }

  public dispose(): void {
    this.stopAutoSave?.();
    this.audio.dispose();
  }
}
