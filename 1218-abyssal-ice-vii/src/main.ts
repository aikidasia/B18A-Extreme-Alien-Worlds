import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { AbyssalAudio } from './audio';
import { SCENARIOS, TOOLS, TUTORIAL_STEPS } from './content';
import { computeBalanceState, getMaxDepthKm, sampleAtDepth } from './science';
import { OceanScene } from './scenes/OceanScene';
import {
  ConceptId,
  DepthSample,
  GameScreen,
  GameStateSnapshot,
  PlanetaryParams,
  SavedProgress,
  ToolId,
  WaterPhase,
} from './types';
import { UIController } from './ui';

const SAVE_KEY = 'abyssal_ice_vii_save_v1';

const DEFAULT_SAVE: SavedProgress = {
  schemaVersion: 1,
  highScore: 0,
  xp: 0,
  unlockedTools: ['pt_probe'],
  seenConcepts: [],
  samplesLogged: 0,
  plumesSampled: 0,
  phasesDiscovered: ['Liquid Water'],
  victoryAchieved: false,
};

class AbyssalGameController {
  private audio = new AbyssalAudio();
  private scene!: OceanScene;
  private ui!: UIController;
  private phaserGame!: Phaser.Game;

  private screen: GameScreen = 'title';
  private xp = 0;
  private highScore = 0;
  private samplesLogged = 0;
  private plumesSampled = 0;
  private unlockedTools: ToolId[] = ['pt_probe'];
  private seenConcepts: ConceptId[] = [];
  private phasesDiscovered: WaterPhase[] = ['Liquid Water'];
  private victoryAchieved = false;

  private params: PlanetaryParams = {
    waterMassPct: 10.0,
    heatFlux: 1.0,
    convectionActive: false,
  };
  private activeScenarioId = 'classic_water_world';

  private tutorialStep = -1; // -1 = inactive
  private activeConcept: ConceptId | null = null;
  private paused = false;
  private simTime = 0;
  private lastSample: DepthSample = sampleAtDepth(18, this.params);
  private probeX = 0;
  private probeY = 0;
  private lastBalancedState = false;
  private conceptQueue: ConceptId[] = [];
  private unsubscribeAutoSave?: () => void;

  async boot(): Promise<void> {
    await document.fonts.ready.catch(() => undefined);
    void this.audio.preload();

    const saved = await this.hydrateSave();
    this.applySavedProgress(saved);

    this.ui = new UIController({
      onStart: () => this.startExpedition(),
      onTutorialNext: () => this.advanceTutorial(),
      onTutorialSkip: () => this.skipTutorial(),
      onDismissConcept: () => this.dismissConcept(),
      onUseTool: (id) => this.useTool(id),
      onParamsChange: (patch) => this.updateParams(patch),
      onSelectScenario: (id) => this.selectScenario(id),
      onDiveHold: (dir) => {
        this.audio.unlockAndStartBgm();
        this.scene?.setExternalDiveInput(dir);
      },
      onToggleMute: () => this.audio.toggleMute(),
      onContinueSandbox: () => {
        this.audio.play('click');
        this.screen = 'playing';
        this.ui.setScreen('playing');
        this.scene.setPaused(false);
      },
      onNewExpedition: () => this.resetExpedition(),
    });

    this.ui.setStartReady(false);
    this.ui.updateMuteButton(this.audio.isMuted());
    this.ui.syncParams(this.params, this.activeScenarioId);
    this.ui.updateGlossary(this.seenConcepts);
    this.ui.setScreen('title');

    this.scene = new OceanScene();
    this.scene.setCallbacks({
      onTelemetry: (sample, px, py) => this.handleTelemetry(sample, px, py),
      onCollectPhosphorus: (depthKm) => this.handleCollectPhosphorus(depthKm),
      onPhaseChanged: (phase, depthKm) => this.handlePhaseChanged(phase, depthKm),
      onReady: () => {
        this.scene.setParams(this.params);
        this.scene.setPaused(true);
        this.ui.setStartReady(true);
      },
    });

    const container = document.getElementById('game-container') as HTMLElement;
    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#030d1e',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: '100%',
        height: '100%',
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    });

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Keyboard shortcuts for tools (1-4) & modal dismissal (Enter/Space)
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startExpedition();
        return;
      }
      if (this.screen !== 'playing') return;

      if (this.activeConcept && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
        e.preventDefault();
        this.dismissConcept();
        return;
      }
      if (this.tutorialStep >= 0 && e.key === 'Enter') {
        e.preventDefault();
        this.advanceTutorial();
        return;
      }
      if (e.key === '1') this.useTool('pt_probe');
      else if (e.key === '2') this.useTool('seismic_scanner');
      else if (e.key === '3') this.useTool('plume_sampler');
      else if (e.key === '4') this.useTool('convection_modeler');
    });

    this.unsubscribeAutoSave = registerAutoSave(() => this.buildSavePayload(), {
      intervalMs: 12000,
      key: SAVE_KEY,
    });

    window.addEventListener('beforeunload', () => {
      this.unsubscribeAutoSave?.();
    });

    this.exposeWindowHandle();
  }

  private async hydrateSave(): Promise<SavedProgress> {
    const raw = await loadState<Partial<SavedProgress> | null>(SAVE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      return structuredClone(DEFAULT_SAVE);
    }
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...raw,
      xp: Number.isFinite(raw.xp) ? Math.max(0, Number(raw.xp)) : 0,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      samplesLogged: Number.isFinite(raw.samplesLogged) ? Math.max(0, Number(raw.samplesLogged)) : 0,
      plumesSampled: Number.isFinite(raw.plumesSampled) ? Math.max(0, Number(raw.plumesSampled)) : 0,
      unlockedTools: Array.isArray(raw.unlockedTools) && raw.unlockedTools.length > 0
        ? (raw.unlockedTools as ToolId[])
        : ['pt_probe'],
      seenConcepts: Array.isArray(raw.seenConcepts) ? (raw.seenConcepts as ConceptId[]) : [],
      phasesDiscovered: Array.isArray(raw.phasesDiscovered) && raw.phasesDiscovered.length > 0
        ? (raw.phasesDiscovered as WaterPhase[])
        : ['Liquid Water'],
      victoryAchieved: Boolean(raw.victoryAchieved),
    };
  }

  private applySavedProgress(saved: SavedProgress): void {
    this.xp = saved.xp;
    this.highScore = saved.highScore;
    this.samplesLogged = saved.samplesLogged;
    this.plumesSampled = saved.plumesSampled;
    this.unlockedTools = [...saved.unlockedTools];
    this.seenConcepts = [...saved.seenConcepts];
    this.phasesDiscovered = [...saved.phasesDiscovered];
    this.victoryAchieved = saved.victoryAchieved;
    this.checkToolUnlocks(false);
  }

  private buildSavePayload(): SavedProgress {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.highScore, this.xp),
      xp: this.xp,
      unlockedTools: [...this.unlockedTools],
      seenConcepts: [...this.seenConcepts],
      samplesLogged: this.samplesLogged,
      plumesSampled: this.plumesSampled,
      phasesDiscovered: [...this.phasesDiscovered],
      victoryAchieved: this.victoryAchieved,
    };
  }

  private persistCheckpoint(): void {
    this.highScore = Math.max(this.highScore, this.xp);
    void saveState(SAVE_KEY, this.buildSavePayload());
  }

  startExpedition(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('sonar');
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.scene.setPaused(false);
    // Start interactive introductory tutorial on launch
    this.tutorialStep = 0;
    this.ui.showTutorialStep(0);
    this.refreshWindowState();
  }

  private resetExpedition(): void {
    this.audio.play('sonar');
    this.xp = 0;
    this.samplesLogged = 0;
    this.plumesSampled = 0;
    this.unlockedTools = ['pt_probe'];
    this.seenConcepts = [];
    this.phasesDiscovered = ['Liquid Water'];
    this.victoryAchieved = false;
    this.params = { waterMassPct: 10.0, heatFlux: 1.0, convectionActive: false };
    this.activeScenarioId = 'classic_water_world';
    this.scene.setParams(this.params);
    this.scene.setDepth(18);
    this.scene.resetCollectibles();
    this.ui.syncParams(this.params, this.activeScenarioId);
    this.ui.updateGlossary(this.seenConcepts);
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.scene.setPaused(false);
    this.tutorialStep = 0;
    this.ui.showTutorialStep(0);
    this.persistCheckpoint();
  }

  private advanceTutorial(): void {
    this.audio.play('click');
    this.tutorialStep += 1;
    if (this.tutorialStep >= TUTORIAL_STEPS.length) {
      this.tutorialStep = -1;
      this.ui.showTutorialStep(-1);
      this.triggerConcept('water_world');
    } else {
      this.ui.showTutorialStep(this.tutorialStep);
    }
    this.refreshWindowState();
  }

  private skipTutorial(): void {
    this.audio.play('click');
    this.tutorialStep = -1;
    this.ui.showTutorialStep(-1);
    this.refreshWindowState();
  }

  private triggerConcept(id: ConceptId): void {
    if (this.seenConcepts.includes(id)) return;
    this.seenConcepts.push(id);
    this.ui.updateGlossary(this.seenConcepts);
    this.persistCheckpoint();

    if (this.activeConcept || this.tutorialStep >= 0) {
      if (!this.conceptQueue.includes(id)) {
        this.conceptQueue.push(id);
      }
      return;
    }
    this.presentConcept(id);
  }

  private presentConcept(id: ConceptId): void {
    this.activeConcept = id;
    this.scene.setPaused(true);
    this.ui.showConcept(id);
    this.audio.play('crystal', 1.05);
    this.refreshWindowState();
  }

  private dismissConcept(): void {
    if (!this.activeConcept) return;
    this.audio.play('click');
    this.activeConcept = null;
    this.ui.showConcept(null);
    this.awardXp(15, 'Concept mastered (+15 XP)');

    const next = this.conceptQueue.shift();
    if (next) {
      this.presentConcept(next);
    } else {
      this.scene.setPaused(false);
    }
    this.refreshWindowState();
  }

  private awardXp(amount: number, toast?: string): void {
    this.xp += amount;
    if (toast) this.ui.showToast(toast);
    this.checkToolUnlocks(true);
    this.persistCheckpoint();
  }

  private checkToolUnlocks(announce: boolean): void {
    for (const tool of TOOLS) {
      if (this.xp >= tool.unlockXp && !this.unlockedTools.includes(tool.id)) {
        this.unlockedTools.push(tool.id);
        if (announce) {
          this.audio.play('balance', 1.1);
          this.ui.showToast(`Unlocked ${tool.name}!`);
        }
      }
    }
  }

  useTool(id: ToolId): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();

    if (!this.unlockedTools.includes(id)) {
      const def = TOOLS.find((t) => t.id === id);
      this.audio.play('alert');
      this.ui.showToast(`Needs ${def?.unlockXp ?? 0} XP to unlock!`);
      return;
    }

    this.scene.triggerToolEffect(id);

    if (id === 'pt_probe') {
      this.audio.play('tool');
      this.samplesLogged += 1;
      const s = this.lastSample;
      this.awardXp(
        20,
        `P-T Sample #${this.samplesLogged}: ${s.pressureGPa.toFixed(2)} GPa, ${s.tempK} K (${s.phase})`,
      );
      if (s.pressureGPa >= 0.9) this.triggerConcept('gigapascal');
    } else if (id === 'seismic_scanner') {
      this.audio.play('sonar');
      const bal = computeBalanceState(this.params, this.samplesLogged, this.plumesSampled);
      this.awardXp(
        25,
        bal.iceThicknessKm > 5
          ? `Seismic Scan: ${bal.iceThicknessKm} km Ice Barrier detected! Deep nodes revealed.`
          : 'Seismic Scan: No Ice VII seal! Liquid ocean touches rocky core directly.',
      );
      this.triggerConcept('phosphorus_cycle');
    } else if (id === 'plume_sampler') {
      this.audio.play('collect');
      this.plumesSampled += 1;
      this.awardXp(30, `Hydrothermal Plume #${this.plumesSampled} sampled! Phosphorus Supply boosted.`);
      this.triggerConcept('hydrothermal_plume');
    } else if (id === 'convection_modeler') {
      this.params.convectionActive = !this.params.convectionActive;
      this.scene.setParams(this.params);
      this.audio.play(this.params.convectionActive ? 'balance' : 'click');
      this.ui.showToast(
        this.params.convectionActive
          ? 'Ice Convection & Brine Channels ACTIVE! Nutrients breaching Ice VII!'
          : 'Ice Convection Modeler paused.',
      );
      if (this.params.convectionActive) {
        this.triggerConcept('ice_convection');
      }
    }

    this.checkVictoryCondition();
    this.refreshWindowState();
  }

  private updateParams(patch: Partial<PlanetaryParams>): void {
    this.audio.unlockAndStartBgm();
    this.params = { ...this.params, ...patch };
    this.scene.setParams(this.params);
    this.ui.syncParams(this.params);
    this.checkVictoryCondition();
    this.refreshWindowState();
  }

  selectScenario(id: string): void {
    const sc = SCENARIOS.find((s) => s.id === id);
    if (!sc) return;
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.activeScenarioId = sc.id;
    this.params = {
      ...this.params,
      waterMassPct: sc.waterMassPct,
      heatFlux: sc.heatFlux,
    };
    this.scene.setParams(this.params);
    this.ui.syncParams(this.params, sc.id);
    this.ui.showToast(`${sc.name}: ${sc.description}`);
    this.checkVictoryCondition();
    this.refreshWindowState();
  }

  private handleCollectPhosphorus(depthKm: number): void {
    this.audio.play('collect');
    this.samplesLogged += 1;
    this.awardXp(35, `Phosphorus Node collected at ${Math.round(depthKm)} km! (+35 XP)`);
    this.triggerConcept('phosphorus_cycle');
    this.checkVictoryCondition();
  }

  private handlePhaseChanged(phase: WaterPhase, _depthKm: number): void {
    if (!this.phasesDiscovered.includes(phase)) {
      this.phasesDiscovered.push(phase);
    }
    if (phase === 'Ice VI') {
      this.audio.play('crystal', 0.92);
      this.triggerConcept('ice_vi');
    } else if (phase === 'Ice VII') {
      this.audio.play('crystal', 1.12);
      this.triggerConcept('ice_vii');
    }
  }

  private handleTelemetry(sample: DepthSample, px: number, py: number): void {
    this.simTime += 1 / 60;
    this.lastSample = sample;
    this.probeX = px;
    this.probeY = py;

    if (sample.pressureGPa >= 1.0 && this.screen === 'playing') {
      this.triggerConcept('gigapascal');
    }

    const balance = computeBalanceState(this.params, this.samplesLogged, this.plumesSampled);
    const isBalanced = balance.status === 'BALANCED & HABITABLE';
    if (isBalanced && !this.lastBalancedState && this.screen === 'playing') {
      this.audio.play('balance');
    }
    this.lastBalancedState = isBalanced;

    this.ui.tickToast(1 / 60);
    this.ui.updateHUD(sample, balance, this.params, this.xp, this.unlockedTools, this.simTime);
    this.refreshWindowState();
  }

  private checkVictoryCondition(): void {
    if (this.victoryAchieved || this.screen !== 'playing') return;
    const balance = computeBalanceState(this.params, this.samplesLogged, this.plumesSampled);
    const exploredIceVII = this.phasesDiscovered.includes('Ice VII');
    const allTools = this.unlockedTools.length >= TOOLS.length;

    if (exploredIceVII && allTools && balance.status === 'BALANCED & HABITABLE') {
      this.victoryAchieved = true;
      this.audio.play('balance', 1.0);
      this.persistCheckpoint();
      this.screen = 'victory';
      this.scene.setPaused(true);
      this.ui.setScreen('victory');
    }
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const balance = computeBalanceState(this.params, this.samplesLogged, this.plumesSampled);
    return {
      screen: this.screen,
      score: this.xp,
      xp: this.xp,
      lives: 3,
      depthKm: Math.round(this.lastSample.depthKm),
      maxDepthKm: getMaxDepthKm(this.params.waterMassPct),
      pressureGPa: this.lastSample.pressureGPa,
      tempK: this.lastSample.tempK,
      phase: this.lastSample.phase,
      zoneName: this.lastSample.zoneName,
      samplesLogged: this.samplesLogged,
      plumesSampled: this.plumesSampled,
      unlockedTools: [...this.unlockedTools],
      phasesDiscovered: [...this.phasesDiscovered],
      balance,
      params: { ...this.params },
      tutorialStep: this.tutorialStep,
      activeConcept: this.activeConcept,
      player: {
        x: Math.round(this.probeX),
        y: Math.round(this.probeY),
        depthKm: Math.round(this.lastSample.depthKm),
      },
    };
  }

  private refreshWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene?.simStep(dt);
        }
        this.refreshWindowState();
      },
      pause: () => {
        this.paused = true;
        this.scene?.setPaused(true);
      },
      resume: () => {
        this.paused = false;
        this.scene?.setPaused(false);
      },
      startExpedition: () => this.startExpedition(),
      setDepth: (km: number) => {
        this.scene?.setDepth(km);
        this.scene?.simStep(1 / 60);
        this.refreshWindowState();
      },
      selectScenario: (id: string) => this.selectScenario(id),
      useTool: (id: ToolId) => this.useTool(id),
      dismissOverlay: () => {
        if (this.tutorialStep >= 0) this.skipTutorial();
        if (this.activeConcept) this.dismissConcept();
      },
    };
  }
}

const controller = new AbyssalGameController();
void controller.boot();
