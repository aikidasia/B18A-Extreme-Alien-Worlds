import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { LEVELS, UPGRADES } from './levels';
import { TOTAL_DAYS, evaluateSimulation } from './simulation';
import { LightCurveChart, ChartHighlight } from './lightCurveChart';
import { OrbitalScene } from './orbitalScene';
import { ObservatoryUI } from './ui';
import {
  DustStormState,
  PlayerModelState,
  SaveData,
  ScreenState,
  SimulationMetrics,
  UpgradeId
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 0,
  credits: 0,
  bestAccuracyByLevel: {},
  bestBadgeByLevel: {},
  upgrades: [],
  seenConcepts: [],
  tutorialCompleted: false
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const r = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    unlockedLevel:
      Number.isFinite(r.unlockedLevel) && (r.unlockedLevel as number) >= 0
        ? Math.min(LEVELS.length - 1, Math.floor(r.unlockedLevel as number))
        : 0,
    credits: Number.isFinite(r.credits) && (r.credits as number) >= 0 ? Math.floor(r.credits as number) : 0,
    bestAccuracyByLevel:
      r.bestAccuracyByLevel && typeof r.bestAccuracyByLevel === 'object'
        ? { ...r.bestAccuracyByLevel }
        : {},
    bestBadgeByLevel:
      r.bestBadgeByLevel && typeof r.bestBadgeByLevel === 'object'
        ? { ...r.bestBadgeByLevel }
        : {},
    upgrades: Array.isArray(r.upgrades) ? [...r.upgrades] : [],
    seenConcepts: Array.isArray(r.seenConcepts) ? [...r.seenConcepts] : [],
    tutorialCompleted: Boolean(r.tutorialCompleted)
  };
}

class RingDecoderApp {
  private phaserGame: Phaser.Game;
  private orbitalScene: OrbitalScene;
  private chart: LightCurveChart;
  private ui: ObservatoryUI;
  private audio = createAudio({
    bgmVolume: 0.36,
    sfxVolume: 0.65,
    muteStorageKey: 'super_saturn_muted',
    defaultSfxMinGapMs: 45
  });

  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private screen: ScreenState = 'title';
  private levelIndex = 0;
  private model: PlayerModelState = { densities: [0.25], gapWidths: [0.15] };
  private transitDay = 14;
  private paused = false;
  private tutorialStep = 0;
  private highlight: ChartHighlight | null = null;
  private autoPlotterCooldown = 0;
  private storm: DustStormState = {
    active: false,
    intensity: 0,
    timeRemaining: 0,
    cooldownRemaining: 12,
    filterCooldown: 0,
    seed: 1
  };
  private metrics: SimulationMetrics;
  private lastTickTime = performance.now();
  private audioLoaded = false;

  constructor() {
    this.orbitalScene = new OrbitalScene();
    const lcCanvas = document.getElementById('light-curve-canvas') as HTMLCanvasElement;
    this.chart = new LightCurveChart(lcCanvas);

    this.ui = new ObservatoryUI({
      onStartMission: () => this.startMission(),
      onBandChange: (idx, val) => this.setBandDensity(idx, val),
      onGapChange: (idx, val) => this.setGapWidth(idx, val),
      onHighlightChange: (h) => {
        this.highlight = h;
      },
      onSubmitModel: () => this.submitAnalysis(),
      onStabilizeStorm: () => this.stabilizeStorm(),
      onAutoPlotter: () => this.useAutoPlotter(),
      onToggleAudio: () => this.toggleAudio(),
      onSelectLevel: (idx) => this.selectLevel(idx),
      onBuyUpgrade: (id) => this.buyUpgrade(id),
      onAdvanceTutorial: () => this.advanceTutorial(),
      onRetryLevel: () => {
        this.screen = 'playing';
      },
      onNextLevel: () => this.selectLevel(Math.min(LEVELS.length - 1, this.levelIndex + 1)),
      onConceptDismissed: () => {
        this.audio.playSfx('click');
      }
    });

    this.metrics = evaluateSimulation(
      LEVELS[0],
      this.model,
      this.storm,
      false
    );

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#040712',
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: '100%',
        height: '100%'
      },
      scene: [this.orbitalScene]
    });

    this.initAsync();
    this.registerWindowHandle();
    this.startLoop();
  }

  private async initAsync(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    const loaded = await loadState<SaveData>('super_saturn_save_v1', DEFAULT_SAVE);
    this.save = sanitizeSave(loaded);
    this.ui.setAudioMuted(this.audio.isMuted());

    registerAutoSave(() => this.save, {
      intervalMs: 12000,
      key: 'super_saturn_save_v1'
    });

    // Preload audio assets (playback starts only after user gesture)
    await this.audio.load({
      bgm: 'assets/audio/space_bgm.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      click: 'assets/audio/sfx_click.wav',
      lockin: 'assets/audio/sfx_lockin.wav',
      storm: 'assets/audio/sfx_storm.wav',
      stabilize: 'assets/audio/sfx_stabilize.wav',
      fanfare: 'assets/audio/sfx_fanfare.wav'
    });
    this.audioLoaded = true;

    this.loadLevelState(0, false);
    this.ui.showTitle();
  }

  private unlockAudioOnGesture(): void {
    this.audio.unlock();
    if (this.audioLoaded && !this.audio.isMuted()) {
      this.audio.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  public startMission(): void {
    this.unlockAudioOnGesture();
    this.audio.playSfx('click');
    this.screen = 'playing';
    this.ui.showGameplay();
    this.loadLevelState(this.levelIndex, true);
  }

  public selectLevel(idx: number): void {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, idx));
    this.unlockAudioOnGesture();
    this.audio.playSfx('click');
    this.levelIndex = clamped;
    this.screen = 'playing';
    this.ui.showGameplay();
    this.loadLevelState(clamped, true);
  }

  private loadLevelState(idx: number, triggerConcepts: boolean): void {
    this.levelIndex = idx;
    const level = LEVELS[idx];
    this.model = {
      densities: level.bands.map((b) => b.initialDensity),
      gapWidths: level.gaps.map((g) => g.initialWidth)
    };
    this.transitDay = 8;
    this.highlight = null;
    this.autoPlotterCooldown = 0;
    this.storm = {
      active: false,
      intensity: 0,
      timeRemaining: 0,
      cooldownRemaining: level.hasDustStorms ? level.stormIntervalSec * 0.65 : 999,
      filterCooldown: 0,
      seed: 1
    };

    this.ui.buildControlsForLevel(level, this.model);
    this.recomputeMetrics();

    if (triggerConcepts) {
      const unseen = level.introConceptIds.filter((id) => !this.save.seenConcepts.includes(id));
      if (unseen.length > 0) {
        this.save.seenConcepts.push(...unseen);
        this.ui.queueConcepts(unseen);
        void saveState('super_saturn_save_v1', this.save);
      }
    }
  }

  public setBandDensity(index: number, value: number): void {
    const level = LEVELS[this.levelIndex];
    if (!level.bands[index]) return;
    this.unlockAudioOnGesture();
    this.model.densities[index] = Math.max(0, Math.min(1, value));
    this.audio.playSfx('tick', { minGapMs: 55, jitter: 0.04 });
    this.recomputeMetrics();
    this.ui.syncSliderValues(this.model);

    // Interactive tutorial progression
    if (this.levelIndex === 0 && !this.save.tutorialCompleted && this.tutorialStep === 0) {
      if (this.metrics.bandErrors[0] < 0.12) {
        this.tutorialStep = 1;
        this.maybeShowConcept('exomoon_gap');
      }
    }
  }

  public setGapWidth(index: number, value: number): void {
    const level = LEVELS[this.levelIndex];
    if (!level.gaps[index]) return;
    this.unlockAudioOnGesture();
    this.model.gapWidths[index] = Math.max(0, Math.min(1, value));
    this.audio.playSfx('tick', { minGapMs: 55, jitter: 0.05 });
    this.recomputeMetrics();
    this.ui.syncSliderValues(this.model);

    if (this.levelIndex === 0 && !this.save.tutorialCompleted && this.tutorialStep === 1) {
      if (this.metrics.gapErrors[0] < 0.14) {
        this.tutorialStep = 2;
      }
    }
  }

  private maybeShowConcept(conceptId: string): void {
    if (!this.save.seenConcepts.includes(conceptId)) {
      this.save.seenConcepts.push(conceptId);
      this.ui.queueConcepts([conceptId]);
      void saveState('super_saturn_save_v1', this.save);
    }
  }

  private advanceTutorial(): void {
    this.audio.playSfx('click');
    if (this.tutorialStep === 0) {
      this.maybeShowConcept('optical_density');
    } else if (this.tutorialStep === 1) {
      this.maybeShowConcept('exomoon_gap');
    }
    this.tutorialStep++;
    if (this.tutorialStep >= 4) {
      this.save.tutorialCompleted = true;
      void saveState('super_saturn_save_v1', this.save);
    }
  }

  public triggerStorm(): void {
    const level = LEVELS[this.levelIndex];
    this.storm.active = true;
    this.storm.intensity = 1.0;
    this.storm.timeRemaining = Math.max(6, level.stormDurationSec || 7.5);
    this.storm.seed += 1.37;
    this.audio.playSfx('storm');
    this.recomputeMetrics();
  }

  public stabilizeStorm(): void {
    if (!this.storm.active || this.storm.filterCooldown > 0.1) return;
    this.unlockAudioOnGesture();
    this.audio.playSfx('stabilize');
    this.storm.active = false;
    this.storm.intensity = 0;
    this.storm.timeRemaining = 0;
    const hasFilter = this.save.upgrades.includes('dust_filter');
    this.storm.filterCooldown = hasFilter ? 4.5 : 9.0;
    this.storm.cooldownRemaining = LEVELS[this.levelIndex].stormIntervalSec;
    this.recomputeMetrics();
  }

  private useAutoPlotter(): void {
    if (!this.save.upgrades.includes('auto_plotter') || this.autoPlotterCooldown > 0.1) return;
    this.unlockAudioOnGesture();
    const level = LEVELS[this.levelIndex];

    // Find whichever band or gap has the largest error and nudge it 55% closer
    let bestType: 'band' | 'gap' = 'band';
    let bestIdx = 0;
    let maxErr = -1;

    this.metrics.bandErrors.forEach((e, i) => {
      if (e > maxErr) {
        maxErr = e;
        bestType = 'band';
        bestIdx = i;
      }
    });
    this.metrics.gapErrors.forEach((e, i) => {
      if (e > maxErr) {
        maxErr = e;
        bestType = 'gap';
        bestIdx = i;
      }
    });

    if (bestType === 'band') {
      const target = level.bands[bestIdx].targetDensity;
      const cur = this.model.densities[bestIdx];
      this.model.densities[bestIdx] = cur + (target - cur) * 0.6;
      this.highlight = { type: 'band', index: bestIdx };
    } else {
      const target = level.gaps[bestIdx].targetWidth;
      const cur = this.model.gapWidths[bestIdx];
      this.model.gapWidths[bestIdx] = cur + (target - cur) * 0.6;
      this.highlight = { type: 'gap', index: bestIdx };
    }

    this.autoPlotterCooldown = 5.0;
    this.audio.playSfx('stabilize');
    this.recomputeMetrics();
    this.ui.syncSliderValues(this.model);
  }

  private buyUpgrade(id: UpgradeId): void {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return;
    if (this.save.upgrades.includes(id) || this.save.credits < def.cost) return;
    this.save.credits -= def.cost;
    this.save.upgrades.push(id);
    this.audio.playSfx('lockin');
    void saveState('super_saturn_save_v1', this.save);
  }

  public submitAnalysis(): void {
    this.unlockAudioOnGesture();
    const level = LEVELS[this.levelIndex];
    this.recomputeMetrics();

    const passed = this.metrics.accuracy >= level.passThreshold;
    let creditsEarned = 0;

    if (passed) {
      this.screen = 'levelComplete';
      const prevBest = this.save.bestAccuracyByLevel[level.id] ?? 0;
      if (prevBest < level.passThreshold) {
        creditsEarned = level.creditReward;
      } else if (this.metrics.accuracy > prevBest + 2) {
        creditsEarned = Math.round(level.creditReward * 0.35);
      }

      if (this.metrics.accuracy > prevBest) {
        this.save.bestAccuracyByLevel[level.id] = this.metrics.accuracy;
        this.save.bestBadgeByLevel[level.id] = this.metrics.badgeTier;
      }

      this.save.credits += creditsEarned;
      if (this.levelIndex + 1 > this.save.unlockedLevel && this.levelIndex + 1 < LEVELS.length) {
        this.save.unlockedLevel = this.levelIndex + 1;
      }
      if (this.levelIndex === 0) {
        this.save.tutorialCompleted = true;
      }

      this.audio.playSfx('fanfare');
      void saveState('super_saturn_save_v1', this.save);
    } else {
      this.audio.playSfx('click');
    }

    this.ui.showLevelResult(
      level,
      this.metrics.accuracy,
      this.metrics.badgeTier,
      passed,
      creditsEarned,
      this.levelIndex + 1 < LEVELS.length
    );
  }

  private toggleAudio(): void {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    this.ui.setAudioMuted(muted);
    if (!muted && this.audioLoaded) {
      this.audio.playBgm('bgm', { loop: true, fadeMs: 300 });
    }
  }

  private recomputeMetrics(): void {
    const level = LEVELS[this.levelIndex];
    const hasFilter = this.save.upgrades.includes('dust_filter');
    this.metrics = evaluateSimulation(level, this.model, this.storm, hasFilter);
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;
    const level = LEVELS[this.levelIndex];

    // Advance orbital transit smoothly across the 56-day cycle (~16 seconds per full transit)
    this.transitDay = (this.transitDay + dt * 3.5) % TOTAL_DAYS;

    if (this.autoPlotterCooldown > 0) {
      this.autoPlotterCooldown = Math.max(0, this.autoPlotterCooldown - dt);
    }

    if (this.storm.filterCooldown > 0) {
      this.storm.filterCooldown = Math.max(0, this.storm.filterCooldown - dt);
    }

    if (this.screen === 'playing' && level.hasDustStorms) {
      if (this.storm.active) {
        this.storm.timeRemaining -= dt;
        this.storm.seed += dt * 4.5;
        if (this.storm.timeRemaining <= 0) {
          this.storm.active = false;
          this.storm.intensity = 0;
          this.storm.cooldownRemaining = level.stormIntervalSec;
        }
        this.recomputeMetrics();
      } else {
        this.storm.cooldownRemaining -= dt;
        if (this.storm.cooldownRemaining <= 0) {
          this.triggerStorm();
        }
      }
    }

    // Push state to Phaser orbital scene
    this.orbitalScene.setRenderState({
      level,
      model: this.model,
      transitDay: this.transitDay,
      accuracy: this.metrics.accuracy,
      badgeTier: this.metrics.badgeTier,
      storm: this.storm,
      highlightedBand: this.highlight?.type === 'band' ? this.highlight.index : null,
      highlightedGap: this.highlight?.type === 'gap' ? this.highlight.index : null,
      isTitle: this.screen === 'title'
    });

    // Update Light Curve canvas + Observatory HUD when playing
    if (this.screen !== 'title') {
      const showTracer =
        this.save.upgrades.includes('band_tracer') || this.levelIndex === 0;
      this.chart.render(
        level,
        this.metrics,
        this.transitDay,
        this.storm,
        this.highlight,
        showTracer
      );
      this.ui.updateHUD(
        level,
        this.levelIndex,
        this.metrics,
        this.transitDay,
        this.storm,
        this.save,
        this.tutorialStep,
        this.autoPlotterCooldown
      );
    }

    this.syncWindowState();
  }

  private startLoop(): void {
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastTickTime) / 1000, 0.05);
      this.lastTickTime = now;
      this.stepSimulation(dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state = {
      screen: this.screen,
      levelIndex: this.levelIndex,
      score: Math.round(this.metrics.accuracy * 10),
      accuracy: this.metrics.accuracy,
      credits: this.save.credits,
      badgeTier: this.metrics.badgeTier,
      transitDay: Math.round(this.transitDay * 10) / 10,
      stormActive: this.storm.active,
      tutorialStep: this.tutorialStep,
      player: this.orbitalScene.getPlanetScreenPos()
    };
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        levelIndex: this.levelIndex,
        score: 0,
        accuracy: 0,
        credits: 0,
        badgeTier: 'none',
        transitDay: this.transitDay,
        stormActive: false,
        tutorialStep: 0,
        player: { x: 0, y: 0 }
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startMission: () => this.startMission(),
      setBandDensity: (i: number, v: number) => this.setBandDensity(i, v),
      setGapWidth: (i: number, v: number) => this.setGapWidth(i, v),
      triggerStorm: () => this.triggerStorm(),
      stabilizeStorm: () => this.stabilizeStorm(),
      submitAnalysis: () => this.submitAnalysis(),
      selectLevel: (i: number) => this.selectLevel(i)
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new RingDecoderApp();
});
