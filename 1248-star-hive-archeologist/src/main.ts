import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import {
  ageGyrToSlider,
  CLUSTERS,
  CONCEPT_WIZARDS,
  formatAgeGyr,
  generateClusterStars,
  getMilestoneForRp,
  sliderToAgeGyr,
  VOCAB_GLOSSARY,
} from './data';
import { HRCanvas } from './hrCanvas';
import { RadarCanvas } from './radarCanvas';
import type {
  ClusterData,
  ClusterPhase,
  GameScreen,
  LeftMode,
  SaveData,
  StarNode,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  researchPoints: 0,
  datedClusterIds: [],
  bestAccuracyByCluster: {},
  seenWizards: [],
  simExchangesWitnessed: 0,
  currentClusterId: CLUSTERS[0].id,
};

const SAVE_KEY = 'star_hive_save_v1';
const REQUIRED_PLOT_FRACTION = 0.55; // Plot ~55% of stars to unlock turnoff selection (or auto-sweep rest)

class StarHiveApp {
  private audio = createAudio({ bgmVolume: 0.36, sfxVolume: 0.72, muteStorageKey: 'star_hive_muted' });
  private audioLoaded = false;
  private audioUnlocked = false;

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private screen: GameScreen = 'title';
  private paused = false;

  private currentCluster: ClusterData = CLUSTERS[0];
  private stars: StarNode[] = [];
  private phase: ClusterPhase = 'scan';
  private leftMode: LeftMode = 'radar';
  private selectedTurnoffId: string | null = null;
  private showSapphireHint = true;
  private estimatedAgeGyr = 0.15;

  private radarCanvas!: RadarCanvas;
  private hrCanvas!: HRCanvas;
  private titleBgCanvas!: HTMLCanvasElement;
  private titleBgCtx!: CanvasRenderingContext2D;
  private titleStars: Array<{ x: number; y: number; r: number; speed: number; gold: boolean; phase: number }> = [];

  private rafId = 0;
  private lastTs = 0;
  private toastTimer = 0;
  private bgTime = 0;

  // DOM Elements
  private appEl!: HTMLElement;
  private titleScreenEl!: HTMLElement;
  private gameShellEl!: HTMLElement;
  private clusterSelectEl!: HTMLSelectElement;
  private typeBadgeEl!: HTMLElement;
  private hudScoreEl!: HTMLElement;
  private hudRankEl!: HTMLElement;
  private hudDatedEl!: HTMLElement;
  private btnMuteEl!: HTMLButtonElement;
  private objStepEl!: HTMLElement;
  private objMsgEl!: HTMLElement;
  private btnAutosweepEl!: HTMLButtonElement;
  private btnToggleSimEl!: HTMLButtonElement;
  private radarPanelTitleEl!: HTMLElement;
  private radarCoordsEl!: HTMLElement;
  private tabRadarEl!: HTMLButtonElement;
  private tabSimEl!: HTMLButtonElement;
  private radarOverlayHudEl!: HTMLElement;
  private scanProgressEl!: HTMLElement;
  private simControlsEl!: HTMLElement;
  private simPresetGlobEl!: HTMLButtonElement;
  private simPresetOpenEl!: HTMLButtonElement;
  private simEventBadgeEl!: HTMLElement;
  private hrStarReadoutEl!: HTMLElement;
  private btnPulseHintEl!: HTMLButtonElement;
  private ageSliderEl!: HTMLInputElement;
  private ageReadoutEl!: HTMLElement;
  private btnLockAgeEl!: HTMLButtonElement;

  // Modals
  private wizardModalEl!: HTMLElement;
  private wizardTagEl!: HTMLElement;
  private wizardTitleEl!: HTMLElement;
  private wizardBodyEl!: HTMLElement;
  private wizardFactEl!: HTMLElement;
  private btnWizardOkEl!: HTMLButtonElement;

  private resultModalEl!: HTMLElement;
  private resultTitleEl!: HTMLElement;
  private resultEstEl!: HTMLElement;
  private resultActualEl!: HTMLElement;
  private resultAccEl!: HTMLElement;
  private resultRpEl!: HTMLElement;
  private resultTakeawayEl!: HTMLElement;
  private resultMilestoneEl!: HTMLElement;
  private btnResultSimEl!: HTMLButtonElement;
  private btnResultNextEl!: HTMLButtonElement;

  private glossaryModalEl!: HTMLElement;
  private glossaryListEl!: HTMLElement;
  private vocabPopoverEl!: HTMLElement;
  private vocabPopTermEl!: HTMLElement;
  private vocabPopDefEl!: HTMLElement;
  private vocabPopAnalogyEl!: HTMLElement;
  private toastEl!: HTMLElement;

  public async init(): Promise<void> {
    this.cacheDom();
    this.buildTitleStarfield();
    this.populateClusterSelect();
    this.populateGlossary();

    this.radarCanvas = new RadarCanvas(
      document.getElementById('radar-canvas') as HTMLCanvasElement,
      {
        onPlotStar: (star) => this.handlePlotStar(star),
        onHoverStar: (star) => this.handleHoverStar(star, 'radar'),
        onSimEvent: (label, isExchange) => this.handleSimEvent(label, isExchange),
      }
    );

    this.hrCanvas = new HRCanvas(
      document.getElementById('hr-canvas') as HTMLCanvasElement,
      {
        onSelectStar: (star) => this.handleHRSelectStar(star),
        onHoverStar: (star) => this.handleHoverStar(star, 'hr'),
      }
    );

    this.bindUiEvents();
    this.registerWindowHandle();

    // Hydrate saved progress
    await this.hydrateSave();

    // Preload audio buffers
    this.preloadAudio();

    // Wait briefly for offline fonts before first canvas text draw
    if (document.fonts && document.fonts.ready) {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 350))]);
    }

    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    // Start main render loop
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private cacheDom(): void {
    const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
    this.appEl = $('app');
    this.titleScreenEl = $('title-screen');
    this.gameShellEl = $('game-shell');
    this.titleBgCanvas = $<HTMLCanvasElement>('bg-title-canvas');
    this.titleBgCtx = this.titleBgCanvas.getContext('2d')!;

    this.clusterSelectEl = $<HTMLSelectElement>('cluster-select');
    this.typeBadgeEl = $('cluster-type-badge');
    this.hudScoreEl = $('hud-score');
    this.hudRankEl = $('hud-rank');
    this.hudDatedEl = $('hud-dated');
    this.btnMuteEl = $<HTMLButtonElement>('btn-mute');

    this.objStepEl = $('objective-step');
    this.objMsgEl = $('objective-msg');
    this.btnAutosweepEl = $<HTMLButtonElement>('btn-autosweep');
    this.btnToggleSimEl = $<HTMLButtonElement>('btn-toggle-sim');

    this.radarPanelTitleEl = $('radar-panel-title');
    this.radarCoordsEl = $('radar-coords');
    this.tabRadarEl = $<HTMLButtonElement>('tab-radar');
    this.tabSimEl = $<HTMLButtonElement>('tab-sim');
    this.radarOverlayHudEl = $('radar-overlay-hud');
    this.scanProgressEl = $('scan-progress-text');

    this.simControlsEl = $('sim-controls');
    this.simPresetGlobEl = $<HTMLButtonElement>('sim-preset-globular');
    this.simPresetOpenEl = $<HTMLButtonElement>('sim-preset-open');
    this.simEventBadgeEl = $('sim-event-badge');

    this.hrStarReadoutEl = $('hr-star-readout');
    this.btnPulseHintEl = $<HTMLButtonElement>('btn-pulse-hint');
    this.ageSliderEl = $<HTMLInputElement>('age-slider');
    this.ageReadoutEl = $('age-readout');
    this.btnLockAgeEl = $<HTMLButtonElement>('btn-lock-age');

    this.wizardModalEl = $('wizard-modal');
    this.wizardTagEl = $('wizard-tag');
    this.wizardTitleEl = $('wizard-title');
    this.wizardBodyEl = $('wizard-body');
    this.wizardFactEl = $('wizard-fact');
    this.btnWizardOkEl = $<HTMLButtonElement>('btn-wizard-ok');

    this.resultModalEl = $('result-modal');
    this.resultTitleEl = $('result-title');
    this.resultEstEl = $('result-est');
    this.resultActualEl = $('result-actual');
    this.resultAccEl = $('result-acc');
    this.resultRpEl = $('result-rp');
    this.resultTakeawayEl = $('result-takeaway');
    this.resultMilestoneEl = $('result-milestone-banner');
    this.btnResultSimEl = $<HTMLButtonElement>('btn-result-sim');
    this.btnResultNextEl = $<HTMLButtonElement>('btn-result-next');

    this.glossaryModalEl = $('glossary-modal');
    this.glossaryListEl = $('glossary-list');
    this.vocabPopoverEl = $('vocab-popover');
    this.vocabPopTermEl = $('vocab-pop-term');
    this.vocabPopDefEl = $('vocab-pop-def');
    this.vocabPopAnalogyEl = $('vocab-pop-analogy');
    this.toastEl = $('toast');
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<SaveData>(SAVE_KEY, structuredClone(DEFAULT_SAVE));
      if (loaded && typeof loaded === 'object') {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          researchPoints: Number.isFinite(loaded.researchPoints) ? loaded.researchPoints : 0,
          datedClusterIds: Array.isArray(loaded.datedClusterIds) ? loaded.datedClusterIds : [],
          seenWizards: Array.isArray(loaded.seenWizards) ? loaded.seenWizards : [],
          simExchangesWitnessed: Number.isFinite(loaded.simExchangesWitnessed)
            ? loaded.simExchangesWitnessed
            : 0,
          bestAccuracyByCluster:
            loaded.bestAccuracyByCluster && typeof loaded.bestAccuracyByCluster === 'object'
              ? loaded.bestAccuracyByCluster
              : {},
        };
      }
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }

    const btnContinue = document.getElementById('btn-continue');
    if (btnContinue && (this.save.researchPoints > 0 || this.save.datedClusterIds.length > 0)) {
      btnContinue.classList.remove('hidden');
    }

    registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12000 });
  }

  private async preloadAudio(): Promise<void> {
    try {
      await this.audio.load({
        bgm: 'assets/audio/cosmic_ambient.mp3',
        ping: 'assets/audio/sfx_ping.wav',
        plot: 'assets/audio/sfx_plot.wav',
        turnoff: 'assets/audio/sfx_turnoff.wav',
        ok: 'assets/audio/sfx_calibrate_ok.wav',
        miss: 'assets/audio/sfx_calibrate_miss.wav',
        slingshot: 'assets/audio/sfx_slingshot.wav',
        click: 'assets/audio/sfx_click.wav',
        milestone: 'assets/audio/sfx_milestone.wav',
      });
      this.audioLoaded = true;
      if (this.audioUnlocked && !this.audio.isMuted()) {
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
      }
    } catch {
      // Audio loading failed silently in headless/offline edge cases
    }
  }

  private unlockAudioOnce(): void {
    if (this.audioUnlocked) return;
    this.audioUnlocked = true;
    try {
      this.audio.unlock();
      if (this.audioLoaded && !this.audio.isMuted()) {
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
      }
    } catch {
      // ignore
    }
    this.updateMuteButton();
  }

  private playSfx(key: string, rate = 1): void {
    if (!this.audioUnlocked || !this.audioLoaded) return;
    try {
      this.audio.playSfx(key, { rate, jitter: 0.04 });
    } catch {
      // ignore
    }
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.btnMuteEl.textContent = muted ? 'Audio: OFF' : 'Audio: ON';
    this.btnMuteEl.setAttribute('aria-pressed', String(muted));
  }

  private buildTitleStarfield(): void {
    this.titleStars = [];
    for (let i = 0; i < 160; i++) {
      this.titleStars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 2.1,
        speed: 0.005 + Math.random() * 0.014,
        gold: i % 2 === 0,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private populateClusterSelect(): void {
    this.clusterSelectEl.innerHTML = '';
    for (const c of CLUSTERS) {
      const opt = document.createElement('option');
      opt.value = c.id;
      const done = this.save.datedClusterIds.includes(c.id) ? '✓ ' : '';
      opt.textContent = `${done}${c.name}`;
      this.clusterSelectEl.appendChild(opt);
    }
  }

  private populateGlossary(): void {
    this.glossaryListEl.innerHTML = '';
    for (const item of VOCAB_GLOSSARY) {
      const card = document.createElement('div');
      card.className = 'glossary-item';
      card.innerHTML = `
        <div class="glossary-term">${item.term}</div>
        <p class="glossary-def">${item.definition}</p>
        <p class="glossary-analogy">💡 <strong>Think of it like:</strong> ${item.analogy}</p>
      `;
      this.glossaryListEl.appendChild(card);
    }
  }

  private bindUiEvents(): void {
    const btnStart = document.getElementById('btn-start')!;
    const btnContinue = document.getElementById('btn-continue')!;

    btnStart.addEventListener('click', () => {
      this.unlockAudioOnce();
      this.playSfx('ping');
      this.startExpedition(false);
    });

    btnContinue.addEventListener('click', () => {
      this.unlockAudioOnce();
      this.playSfx('ping');
      this.startExpedition(true);
    });

    this.clusterSelectEl.addEventListener('change', () => {
      this.playSfx('click');
      this.loadCluster(this.clusterSelectEl.value);
    });

    this.btnMuteEl.addEventListener('click', () => {
      this.unlockAudioOnce();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      this.playSfx('click');
      this.glossaryModalEl.classList.remove('hidden');
    });

    document.getElementById('btn-glossary-close')!.addEventListener('click', () => {
      this.playSfx('click');
      this.glossaryModalEl.classList.add('hidden');
    });

    document.getElementById('btn-guide')!.addEventListener('click', () => {
      this.playSfx('click');
      if (this.leftMode === 'sim') {
        this.showWizard('star_exchange', true);
      } else if (this.phase === 'scan') {
        this.showWizard(this.currentCluster.type === 'globular' ? 'globular_cluster' : 'open_cluster', true);
      } else if (this.phase === 'turnoff') {
        this.showWizard('hr_turnoff', true);
      } else {
        this.showWizard('isochrone_age', true);
      }
    });

    this.btnWizardOkEl.addEventListener('click', () => {
      this.playSfx('click');
      this.wizardModalEl.classList.add('hidden');
    });

    this.btnAutosweepEl.addEventListener('click', () => {
      this.playSfx('ping');
      this.plotAllStars();
    });

    this.btnToggleSimEl.addEventListener('click', () => {
      this.playSfx('click');
      this.setLeftMode(this.leftMode === 'radar' ? 'sim' : 'radar');
    });

    this.tabRadarEl.addEventListener('click', () => {
      this.playSfx('click');
      this.setLeftMode('radar');
    });

    this.tabSimEl.addEventListener('click', () => {
      this.playSfx('click');
      this.setLeftMode('sim');
    });

    this.simPresetGlobEl.addEventListener('click', () => {
      this.playSfx('click');
      this.setSimPreset('globular');
    });

    this.simPresetOpenEl.addEventListener('click', () => {
      this.playSfx('click');
      this.setSimPreset('open');
    });

    document.getElementById('sim-btn-intruder')!.addEventListener('click', () => {
      this.playSfx('slingshot');
      this.radarCanvas.launchIntruder();
      this.simEventBadgeEl.textContent = 'Intruder Incoming! Watch the binary pair...';
    });

    document.getElementById('sim-btn-reset')!.addEventListener('click', () => {
      this.playSfx('click');
      this.radarCanvas.resetSim(this.radarCanvas.getSimPreset());
      this.simEventBadgeEl.textContent =
        this.radarCanvas.getSimPreset() === 'globular'
          ? 'Dense Globular Core Reset · Binary Orbiting'
          : 'Loose Open Cluster Reset · Siblings Drifting';
    });

    this.btnPulseHintEl.addEventListener('click', () => {
      this.playSfx('click');
      this.showSapphireHint = !this.showSapphireHint;
      this.btnPulseHintEl.classList.toggle('active', this.showSapphireHint);
      this.syncHRState();
      this.showToast(this.showSapphireHint ? 'Sapphire Turnoff Hint ON' : 'Sapphire Turnoff Hint OFF');
    });

    this.ageSliderEl.addEventListener('input', () => {
      const val = parseFloat(this.ageSliderEl.value);
      this.estimatedAgeGyr = sliderToAgeGyr(val);
      this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
      this.syncHRState();
    });

    this.btnLockAgeEl.addEventListener('click', () => {
      this.lockAge();
    });

    this.btnResultNextEl.addEventListener('click', () => {
      this.playSfx('click');
      this.resultModalEl.classList.add('hidden');
      const idx = CLUSTERS.findIndex((c) => c.id === this.currentCluster.id);
      const next = CLUSTERS[(idx + 1) % CLUSTERS.length];
      this.loadCluster(next.id);
    });

    this.btnResultSimEl.addEventListener('click', () => {
      this.playSfx('click');
      this.resultModalEl.classList.add('hidden');
      this.setLeftMode('sim');
    });

    // Inline vocabulary pop-up delegation
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const vocabEl = target.closest('[data-vocab]') as HTMLElement | null;
      if (vocabEl) {
        e.stopPropagation();
        const key = vocabEl.getAttribute('data-vocab');
        if (key) this.openVocabPopover(key);
        return;
      }
      if (!target.closest('#vocab-popover')) {
        this.vocabPopoverEl.classList.add('hidden');
      }
    });

    document.getElementById('btn-vocab-close')!.addEventListener('click', () => {
      this.vocabPopoverEl.classList.add('hidden');
    });

    // Keyboard accessibility: Space/Enter scans next star or launches intruder; Left/Right tunes age slider
    window.addEventListener('keydown', (e) => {
      if (this.screen !== 'playing') return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (document.activeElement && ['BUTTON', 'SELECT', 'INPUT'].includes(document.activeElement.tagName)) {
          return;
        }
        e.preventDefault();
        this.unlockAudioOnce();
        if (this.leftMode === 'sim') {
          this.playSfx('slingshot');
          this.radarCanvas.launchIntruder();
          this.simEventBadgeEl.textContent = 'Intruder Incoming! Watch the binary pair...';
        } else if (this.phase === 'scan') {
          const nextUnplotted = this.stars.find((s) => !s.plotted);
          if (nextUnplotted) this.handlePlotStar(nextUnplotted);
        } else if (this.phase === 'turnoff') {
          this.pickTurnoffStar();
        } else if (this.phase === 'calibrate') {
          this.lockAge();
        }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        const nextVal = Math.min(100, parseFloat(this.ageSliderEl.value) + 3);
        this.ageSliderEl.value = String(nextVal);
        this.estimatedAgeGyr = sliderToAgeGyr(nextVal);
        this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
        this.syncHRState();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        const nextVal = Math.max(0, parseFloat(this.ageSliderEl.value) - 3);
        this.ageSliderEl.value = String(nextVal);
        this.estimatedAgeGyr = sliderToAgeGyr(nextVal);
        this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
        this.syncHRState();
      }
    });
  }

  private openVocabPopover(key: string): void {
    const entry = VOCAB_GLOSSARY.find((v) => v.key === key);
    if (!entry) return;
    this.playSfx('click');
    this.vocabPopTermEl.textContent = entry.term;
    this.vocabPopDefEl.textContent = entry.definition;
    this.vocabPopAnalogyEl.textContent = `💡 ${entry.analogy}`;
    this.vocabPopoverEl.classList.remove('hidden');
  }

  private startExpedition(continueSaved: boolean): void {
    this.screen = 'playing';
    this.titleScreenEl.classList.add('hidden');
    this.gameShellEl.classList.remove('hidden');

    if (!continueSaved) {
      // Fresh start on Cluster 1 (Pleiades) while keeping lifetime RP if any
      this.loadCluster(CLUSTERS[0].id);
    } else {
      const exists = CLUSTERS.some((c) => c.id === this.save.currentClusterId);
      this.loadCluster(exists ? this.save.currentClusterId : CLUSTERS[0].id);
    }

    this.handleResize();
  }

  public loadCluster(clusterId: string): void {
    const cluster = CLUSTERS.find((c) => c.id === clusterId) ?? CLUSTERS[0];
    this.currentCluster = cluster;
    this.save.currentClusterId = cluster.id;
    this.stars = generateClusterStars(cluster);
    this.phase = 'scan';
    this.selectedTurnoffId = null;
    this.leftMode = 'radar';

    // Enable sapphire pulse hint automatically on first cluster (tutorial)
    this.showSapphireHint = cluster.id === 'm45_pleiades' || this.save.datedClusterIds.length < 2;
    this.btnPulseHintEl.classList.toggle('active', this.showSapphireHint);

    // Start slider slightly away from truth so player actively calibrates
    this.estimatedAgeGyr = cluster.type === 'globular' ? 2.5 : 1.2;
    this.ageSliderEl.value = String(ageGyrToSlider(this.estimatedAgeGyr));
    this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
    this.btnLockAgeEl.disabled = true;

    // Theme shift: sapphire-Pleiades vs golden-globular-sphere
    const isGlob = cluster.type === 'globular';
    this.appEl.classList.toggle('theme-globular', isGlob);
    this.appEl.classList.toggle('theme-sapphire', !isGlob);

    this.typeBadgeEl.textContent = isGlob ? 'GLOBULAR CLUSTER' : 'OPEN CLUSTER';
    this.typeBadgeEl.className = `type-badge ${isGlob ? 'badge-globular' : 'badge-open'}`;
    this.radarCoordsEl.textContent = `${cluster.coordsLabel} · ${cluster.starCountLabel}`;

    this.populateClusterSelect();
    this.clusterSelectEl.value = cluster.id;

    this.radarCanvas.setMode('radar');
    this.radarCanvas.setCluster(cluster, this.stars);
    this.syncHRState();
    this.updateLeftModeUI();
    this.updateHudAndObjective();

    // Automatically trigger concept wizard if new concept
    if (cluster.id === 'm45_pleiades' && !this.save.seenWizards.includes('open_cluster')) {
      this.showWizard('open_cluster');
    } else if (isGlob && !this.save.seenWizards.includes('globular_cluster')) {
      this.showWizard('globular_cluster');
    }
  }

  private showWizard(id: string, force = false): void {
    const wiz = CONCEPT_WIZARDS[id];
    if (!wiz) return;
    if (!force && this.save.seenWizards.includes(id)) return;
    if (!this.save.seenWizards.includes(id)) {
      this.save.seenWizards.push(id);
      void saveState(SAVE_KEY, this.save);
    }
    this.wizardTagEl.textContent = wiz.tag;
    this.wizardTitleEl.textContent = wiz.title;
    this.wizardBodyEl.innerHTML = wiz.bodyHtml;
    this.wizardFactEl.textContent = wiz.fact;
    this.btnWizardOkEl.textContent = wiz.ctaLabel;
    this.wizardModalEl.classList.remove('hidden');
  }

  private handlePlotStar(star: StarNode): void {
    if (star.plotted) return;
    star.plotted = true;
    if (this.phase === 'scan' && !this.wizardModalEl.classList.contains('hidden')) {
      this.wizardModalEl.classList.add('hidden');
    }
    const plotted = this.stars.filter((s) => s.plotted).length;
    const pitch = 0.88 + (plotted / Math.max(1, this.stars.length)) * 0.35;
    this.playSfx('plot', pitch);
    navigator.vibrate?.(10);

    // Check if enough stars are plotted to move to Turnoff Selection
    const needed = Math.ceil(this.stars.length * REQUIRED_PLOT_FRACTION);
    const turnoffStar = this.stars.find((s) => s.role === 'turnoff');
    if (this.phase === 'scan' && plotted >= needed) {
      // Ensure turnoff star is also plotted so player can always find it cleanly
      if (turnoffStar && !turnoffStar.plotted) {
        turnoffStar.plotted = true;
      }
      this.phase = 'turnoff';
      this.showWizard('hr_turnoff');
    }

    this.syncHRState();
    this.updateHudAndObjective();
  }

  public plotAllStars(): void {
    for (const s of this.stars) {
      s.plotted = true;
    }
    if (this.phase === 'scan') {
      this.phase = 'turnoff';
      this.showWizard('hr_turnoff');
    }
    this.syncHRState();
    this.updateHudAndObjective();
  }

  private handleHoverStar(star: StarNode | null, source: 'radar' | 'hr'): void {
    const id = star ? star.id : null;
    if (source === 'radar') {
      this.hrCanvas.setHoveredStarId(id);
    } else {
      this.radarCanvas.setHoveredStarId(id);
    }

    if (star) {
      const lumStr = star.lum >= 10 ? Math.round(star.lum).toString() : star.lum.toFixed(2);
      this.hrStarReadoutEl.textContent = `${star.label} · ${Math.round(star.tempK)}K (Type ${star.spectral}) · ${lumStr} L☉`;
    } else {
      this.hrStarReadoutEl.textContent = 'Hover or tap any star';
    }
  }

  private handleHRSelectStar(star: StarNode): void {
    if (this.phase === 'scan') {
      this.showToast('Scan a few more stars on the Radar first!');
      return;
    }
    if (this.phase === 'dated') return;

    // Accept the true turnoff star OR a star immediately adjacent to the turnoff knee
    const to = this.stars.find((s) => s.role === 'turnoff')!;
    const tempRatio = Math.abs(star.tempK - to.tempK) / Math.max(1000, to.tempK);
    const lumRatio = Math.abs(Math.log10(star.lum) - Math.log10(to.lum));

    if (star.role === 'turnoff' || (tempRatio < 0.14 && lumRatio < 0.35)) {
      this.selectedTurnoffId = to.id;
      this.radarCanvas.setSelectedStarId(to.id);
      this.phase = 'calibrate';
      this.btnLockAgeEl.disabled = false;
      this.playSfx('turnoff');
      navigator.vibrate?.(18);
      this.showToast('Turnoff Point Locked! Now align the Isochrone Age Slider.');
      this.showWizard('isochrone_age');
      this.syncHRState();
      this.updateHudAndObjective();
    } else {
      this.playSfx('miss');
      if (star.role === 'red_giant') {
        this.showToast('That star is already a Red Giant! Look where the diagonal line bends off.');
      } else if (star.role === 'blue_straggler') {
        this.showToast('Ooh, a Blue Straggler! Formed by star collisions—look lower for the true Turnoff.');
      } else {
        this.showToast('Too low on the Main Sequence—look for the top bend (Turnoff Point)!');
      }
    }
  }

  public pickTurnoffStar(): void {
    const to = this.stars.find((s) => s.role === 'turnoff');
    if (to) {
      to.plotted = true;
      if (this.phase === 'scan') this.phase = 'turnoff';
      this.handleHRSelectStar(to);
    }
  }

  public setAgeGyr(ageGyr: number): void {
    this.estimatedAgeGyr = Math.max(0.1, Math.min(13.5, ageGyr));
    this.ageSliderEl.value = String(ageGyrToSlider(this.estimatedAgeGyr));
    this.ageReadoutEl.textContent = formatAgeGyr(this.estimatedAgeGyr);
    this.syncHRState();
  }

  public lockAge(): void {
    if (this.phase !== 'calibrate') return;

    const actual = this.currentCluster.ageGyr;
    const est = this.estimatedAgeGyr;
    // Log-space relative accuracy so both 115M yr and 13B yr feel fair and intuitive
    const logErr = Math.abs(Math.log10(est) - Math.log10(actual));
    const accuracy = Math.max(25, Math.min(100, Math.round((1 - logErr / 0.55) * 100)));

    if (accuracy < 62) {
      this.playSfx('miss');
      const dir = est < actual ? 'OLDER (slide right)' : 'YOUNGER (slide left)';
      this.showToast(`Isochrone knee doesn’t match yet! Try sliding ${dir}.`);
      return;
    }

    this.phase = 'dated';
    this.btnLockAgeEl.disabled = true;

    const prevRank = getMilestoneForRp(this.save.researchPoints).title;
    const firstTime = !this.save.datedClusterIds.includes(this.currentCluster.id);
    const earnedRp = firstTime ? Math.round(140 + accuracy * 1.4) : Math.round(accuracy * 0.4);
    this.save.researchPoints += earnedRp;
    if (firstTime) {
      this.save.datedClusterIds.push(this.currentCluster.id);
    }
    const prevBest = this.save.bestAccuracyByCluster[this.currentCluster.id] ?? 0;
    this.save.bestAccuracyByCluster[this.currentCluster.id] = Math.max(prevBest, accuracy);
    void saveState(SAVE_KEY, this.save);

    const newMilestone = getMilestoneForRp(this.save.researchPoints);
    const rankedUp = newMilestone.title !== prevRank;

    this.playSfx(rankedUp ? 'milestone' : 'ok');
    navigator.vibrate?.(25);

    this.resultTitleEl.textContent = this.currentCluster.name;
    this.resultEstEl.textContent = formatAgeGyr(est);
    this.resultActualEl.textContent = formatAgeGyr(actual);
    this.resultAccEl.textContent = `${accuracy}%`;
    this.resultRpEl.textContent = `+${earnedRp} RP`;
    this.resultTakeawayEl.textContent = this.currentCluster.takeaway;

    if (rankedUp) {
      this.resultMilestoneEl.textContent = `★ COSMIC MILESTONE UNLOCKED: ${newMilestone.title} — ${newMilestone.description}`;
      this.resultMilestoneEl.classList.remove('hidden');
    } else {
      this.resultMilestoneEl.classList.add('hidden');
    }

    // Show Core Sim button prominently on Globular Clusters
    this.btnResultSimEl.classList.toggle('hidden', this.currentCluster.type !== 'globular');
    this.resultModalEl.classList.remove('hidden');

    this.populateClusterSelect();
    this.clusterSelectEl.value = this.currentCluster.id;
    this.syncHRState();
    this.updateHudAndObjective();
  }

  public setLeftMode(mode: LeftMode): void {
    this.leftMode = mode;
    this.radarCanvas.setMode(mode);
    this.updateLeftModeUI();
    if (mode === 'sim') {
      this.showWizard('star_exchange');
    }
  }

  public setSimPreset(preset: 'globular' | 'open'): void {
    this.radarCanvas.resetSim(preset);
    this.simPresetGlobEl.classList.toggle('active', preset === 'globular');
    this.simPresetOpenEl.classList.toggle('active', preset === 'open');
    this.simEventBadgeEl.textContent =
      preset === 'globular'
        ? 'Dense Globular Core · Launch Intruder!'
        : 'Loose Open Cluster · Watch Siblings Disperse';
  }

  private handleSimEvent(label: string, isExchange: boolean): void {
    this.simEventBadgeEl.textContent = label;
    if (isExchange) {
      this.playSfx('slingshot', 1.15);
      this.save.simExchangesWitnessed += 1;
      if (this.save.simExchangesWitnessed <= 3) {
        this.save.researchPoints += 45;
        this.showToast('Star-Exchange Witnessed! +45 Research Points');
        void saveState(SAVE_KEY, this.save);
        this.updateHudAndObjective();
      }
    }
  }

  private updateLeftModeUI(): void {
    const isSim = this.leftMode === 'sim';
    this.tabRadarEl.classList.toggle('active', !isSim);
    this.tabSimEl.classList.toggle('active', isSim);
    this.radarOverlayHudEl.classList.toggle('hidden', isSim);
    this.simControlsEl.classList.toggle('hidden', !isSim);
    this.radarPanelTitleEl.textContent = isSim
      ? 'STAR-EXCHANGE CORE SIMULATOR'
      : 'COORDINATE RADAR PLOTTER';
    const preset = this.radarCanvas.getSimPreset();
    this.simPresetGlobEl.classList.toggle('active', preset === 'globular');
    this.simPresetOpenEl.classList.toggle('active', preset === 'open');
  }

  private syncHRState(): void {
    this.hrCanvas.setState({
      stars: this.stars,
      phase: this.phase,
      selectedTurnoffId: this.selectedTurnoffId,
      showSapphireHint: this.showSapphireHint,
      estimatedAgeGyr: this.estimatedAgeGyr,
    });
  }

  private updateHudAndObjective(): void {
    const plotted = this.stars.filter((s) => s.plotted).length;
    const total = this.stars.length;
    const milestone = getMilestoneForRp(this.save.researchPoints);

    this.hudScoreEl.textContent = String(this.save.researchPoints);
    this.hudRankEl.textContent = milestone.title;
    this.hudDatedEl.textContent = `${this.save.datedClusterIds.length}/${CLUSTERS.length}`;
    this.scanProgressEl.textContent = `Plotted: ${plotted} / ${total}`;

    // Show Auto-Sweep shortcut once player has plotted at least 3 stars manually
    this.btnAutosweepEl.classList.toggle('hidden', !(this.phase === 'scan' && plotted >= 3 && plotted < total));

    // Show Core Sim quick chip on Globular Clusters
    this.btnToggleSimEl.classList.toggle('hidden', this.currentCluster.type !== 'globular');
    this.btnToggleSimEl.textContent = this.leftMode === 'sim' ? 'Back to Radar' : 'Core Star-Exchange Sim';

    if (this.phase === 'scan') {
      this.objStepEl.textContent = 'STEP 1 OF 3 · RADAR SCAN';
      this.objMsgEl.textContent = `Tap or sweep glowing stars on the Radar (${plotted}/${total} plotted) to map ${this.currentCluster.name}.`;
    } else if (this.phase === 'turnoff') {
      this.objStepEl.textContent = 'STEP 2 OF 3 · MAIN-SEQUENCE TURNOFF';
      this.objMsgEl.textContent = this.showSapphireHint
        ? 'Follow the gentle sapphire pulse on the H-R Diagram and tap the Main-Sequence Turnoff star!'
        : 'Locate where the Main Sequence bends toward Red Giants and tap the Turnoff Point star.';
    } else if (this.phase === 'calibrate') {
      this.objStepEl.textContent = 'STEP 3 OF 3 · ISOCHRONE AGE CLOCK';
      this.objMsgEl.textContent = 'Slide the Age Clock to match the dashed Isochrone knee to your Turnoff star, then press LOCK CLUSTER AGE.';
    } else {
      this.objStepEl.textContent = 'CLUSTER ARCHIVED · COMPLETE';
      this.objMsgEl.textContent = `${this.currentCluster.name} dated! Choose the next star cluster above or test the Star-Exchange Simulator.`;
    }
  }

  private showToast(msg: string): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove('hidden');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 3200);
  }

  private handleResize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.titleBgCanvas.width = Math.round(window.innerWidth * dpr);
    this.titleBgCanvas.height = Math.round(window.innerHeight * dpr);
    this.radarCanvas.resize();
    this.hrCanvas.resize();
  }

  private stepSimulation(dt: number): void {
    this.bgTime += dt;
    if (this.screen === 'playing') {
      this.radarCanvas.update(dt);
      this.hrCanvas.update(dt);
    }
  }

  private renderTitleBackground(): void {
    const ctx = this.titleBgCtx;
    const w = this.titleBgCanvas.width;
    const h = this.titleBgCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Split sapphire-left / golden-right cosmic gradient
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#07142b');
    g.addColorStop(0.5, '#091022');
    g.addColorStop(1, '#1d1409');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (const s of this.titleStars) {
      const y = (s.y + this.bgTime * s.speed) % 1;
      const alpha = 0.4 + 0.55 * Math.sin(this.bgTime * 2 + s.phase);
      ctx.fillStyle = s.gold ? `rgba(255, 212, 128, ${alpha})` : `rgba(116, 214, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x * w, y * h, s.r * (window.devicePixelRatio || 1), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (!this.paused) {
      this.stepSimulation(dt);
    }

    if (this.screen === 'title') {
      this.renderTitleBackground();
    } else {
      this.radarCanvas.render();
      this.hrCanvas.render();
    }

    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.screen,
          score: self.save.researchPoints,
          lives: 3,
          player: {
            rank: getMilestoneForRp(self.save.researchPoints).title,
            datedCount: self.save.datedClusterIds.length,
            currentClusterId: self.currentCluster.id,
            phase: self.phase,
            leftMode: self.leftMode,
            plottedCount: self.stars.filter((s) => s.plotted).length,
            totalStars: self.stars.length,
            turnoffFound: self.selectedTurnoffId !== null,
            estimatedAgeGyr: Number(self.estimatedAgeGyr.toFixed(3)),
            simExchanges: self.save.simExchangesWitnessed,
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        if (self.screen === 'playing') {
          self.radarCanvas.render();
          self.hrCanvas.render();
        } else {
          self.renderTitleBackground();
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      selectCluster(clusterId: string) {
        self.loadCluster(clusterId);
      },
      plotAllStars() {
        self.plotAllStars();
      },
      pickTurnoffStar() {
        self.pickTurnoffStar();
      },
      setAgeGyr(ageGyr: number) {
        self.setAgeGyr(ageGyr);
      },
      lockAge() {
        self.lockAge();
      },
      openSimMode(preset?: 'globular' | 'open') {
        self.setLeftMode('sim');
        if (preset) self.setSimPreset(preset);
      },
      launchIntruder() {
        self.radarCanvas.launchIntruder();
      },
    };
  }
}

const app = new StarHiveApp();
void app.init();
