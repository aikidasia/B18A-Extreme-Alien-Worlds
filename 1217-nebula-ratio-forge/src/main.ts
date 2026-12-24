import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { PlanetLabScene } from './scenes/PlanetLabScene';
import { LabUI } from './ui/LabUI';
import { LabAudio } from './audio';
import { CONCEPTS, MISSIONS, computePlanetRecipe } from './data/cosmochemistry';
import type { GameHandle, LayerId, RatioParams, SaveData, ScreenState, ZoneType } from './types';

const SAVE_KEY = 'nebula_ratio_forge_v1';

const DEFAULT_SAVE: SaveData = {
  score: 0,
  completedMissions: [],
  seenConcepts: [],
  tutorialDone: false,
  synthesizedCount: 0,
  unlockedSpectrum: false,
  unlockedPhase: false,
  lastParams: { co: 0.55, mgsi: 1.05, zone: 'habitable' },
};

class NebulaRatioForgeApp {
  private events = new EventEmitter();
  private audio = new LabAudio();
  private ui: LabUI;
  private phaserGame!: Phaser.Game;
  private scene: PlanetLabScene | null = null;

  private screen: ScreenState = 'title';
  private save: SaveData = { ...DEFAULT_SAVE, lastParams: { ...DEFAULT_SAVE.lastParams } };
  private params: RatioParams = { co: 0.55, mgsi: 1.05, zone: 'habitable' };
  private recipe = computePlanetRecipe(0.55, 1.05, 'habitable');
  private selectedLayer: LayerId = 'mantle';

  constructor() {
    this.ui = new LabUI(this.events, {
      onStartGame: () => this.startGame(),
      onParamsChange: (p) => this.updateParams(p, true),
      onSynthesize: () => this.synthesizePlanet(),
      onSelectLayer: (layer) => this.selectLayer(layer, true),
      onToggleMute: () => this.audio.toggleMute(),
      onTutorialComplete: () => {
        this.save.tutorialDone = true;
        this.persist();
        // Gently trigger first silicate concept if never seen
        this.maybeTriggerConcept('silicate_basics');
      },
      onSelectStarPreset: (co, mgsi, zone) => {
        this.updateParams({ co, mgsi, zone }, true);
      },
      onClickAudio: () => this.audio.playClick(),
    });

    this.events.on('scene:ready', () => {
      this.scene = this.phaserGame.scene.getScene('PlanetLabScene') as PlanetLabScene;
      this.ui.setReady();
      this.syncHandle();
    });

    this.events.on('canvas:layerClicked', (layer: LayerId) => {
      this.selectLayer(layer, true);
    });

    this.init();
  }

  private async init(): Promise<void> {
    // Wait for local OFL fonts so Canvas/Phaser typography renders cleanly
    try {
      await document.fonts.ready;
    } catch {
      // ignore
    }

    // Hydrate saved progress safely
    try {
      const loaded = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
      if (loaded && typeof loaded.score === 'number') {
        this.save = {
          ...DEFAULT_SAVE,
          ...loaded,
          completedMissions: Array.isArray(loaded.completedMissions) ? loaded.completedMissions : [],
          seenConcepts: Array.isArray(loaded.seenConcepts) ? loaded.seenConcepts : [],
          lastParams: loaded.lastParams ?? { ...DEFAULT_SAVE.lastParams },
        };
        this.params = { ...this.save.lastParams };
        this.recipe = computePlanetRecipe(this.params.co, this.params.mgsi, this.params.zone);
      }
    } catch {
      // Fallback to default save
    }

    this.ui.updateMuteButton(this.audio.isMuted());
    this.ui.renderRecipe(this.recipe, this.selectedLayer);
    this.ui.renderProgress(this.save, this.getActiveMission());

    const container = document.getElementById('game-container')!;
    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#070b17',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [PlanetLabScene],
    });

    this.phaserGame.scene.start('PlanetLabScene', {
      events: this.events,
      recipe: this.recipe,
      titleMode: true,
    });

    // Handle WebGL context loss gracefully
    const canvas = this.phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }

    this.registerWindowHandle();
  }

  private getActiveMission() {
    return MISSIONS.find((m) => !this.save.completedMissions.includes(m.id)) ?? null;
  }

  public startGame(): void {
    this.audio.unlockAndStart();
    this.audio.playClick();
    this.screen = 'playing';
    this.ui.showGameplay();
    this.events.emit('mode:title', false);
    this.events.emit('recipe:updated', this.recipe);
    this.ui.renderRecipe(this.recipe, this.selectedLayer);
    this.ui.renderProgress(this.save, this.getActiveMission());

    if (!this.save.tutorialDone) {
      this.ui.startTutorial();
    }
    this.syncHandle();
  }

  public updateParams(next: RatioParams, fromUser = false): void {
    const prevRegime = this.recipe.regime;
    this.params = {
      co: Math.round(Math.max(0.3, Math.min(1.2, next.co)) * 100) / 100,
      mgsi: Math.round(Math.max(0.6, Math.min(1.6, next.mgsi)) * 100) / 100,
      zone: next.zone,
    };
    this.recipe = computePlanetRecipe(this.params.co, this.params.mgsi, this.params.zone);
    this.save.lastParams = { ...this.params };

    if (fromUser) {
      const pitch = 0.8 + ((this.params.co - 0.3) / 0.9) * 0.55;
      this.audio.playDial(pitch);
    }

    this.events.emit('recipe:updated', this.recipe);
    this.ui.renderRecipe(this.recipe, this.selectedLayer);

    // Auto-trigger educational pop-ups when crossing major scientific thresholds
    if (this.screen === 'playing') {
      if (this.recipe.regime === 'carbon' && prevRegime !== 'carbon') {
        this.maybeTriggerConcept('carbon_threshold');
      } else if (this.recipe.regime === 'transition' && prevRegime !== 'transition') {
        this.maybeTriggerConcept('transition_zone');
      } else if (this.params.mgsi >= 1.32 || this.params.mgsi <= 0.82) {
        this.maybeTriggerConcept('mgsi_balance');
      }
    }

    this.syncHandle();
  }

  public selectLayer(layer: LayerId, playSfx = false): void {
    this.selectedLayer = layer;
    if (playSfx) {
      const order: LayerId[] = ['core', 'mantle', 'crust', 'surface'];
      this.audio.playInspect(order.indexOf(layer));
    }
    this.events.emit('layer:selected', layer);
    this.ui.renderLayerCard(this.recipe, layer);
    this.syncHandle();
  }

  public synthesizePlanet(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStart();
    this.save.synthesizedCount += 1;

    const activeMission = this.getActiveMission();
    let missionWon = false;

    if (activeMission && activeMission.check(this.params, this.recipe)) {
      missionWon = true;
      this.save.completedMissions.push(activeMission.id);
      this.save.score += activeMission.rewardPoints;

      let unlockMsg = '';
      if (activeMission.unlockTool === 'spectrum') {
        this.save.unlockedSpectrum = true;
        unlockMsg = ' Unlocked Stellar Spectrum Analyzer!';
        this.maybeTriggerConcept('tool_spectrum');
      } else if (activeMission.unlockTool === 'phase') {
        this.save.unlockedPhase = true;
        unlockMsg = ' Unlocked Mineral Phase Diagram!';
        this.maybeTriggerConcept('tool_phase');
      }

      this.audio.playMissionComplete();
      this.ui.showToast(
        `★ Mission ${activeMission.number} Complete! +${activeMission.rewardPoints} pts.${unlockMsg}`,
        true
      );
    } else {
      // Award small discovery points for synthesizing new worlds
      this.save.score += 15;
      this.audio.playSynthesize();
      if (activeMission) {
        this.ui.showToast(
          `Synthesized ${this.recipe.planetClass}! (+15 pts) Tip: ${activeMission.hint}`
        );
      } else {
        this.ui.showToast(`Synthesized ${this.recipe.planetClass}! (+15 pts)`, true);
      }
    }

    this.events.emit('fx:synthesize', missionWon);
    this.ui.renderProgress(this.save, this.getActiveMission());
    this.persist();
    this.syncHandle();
  }

  private maybeTriggerConcept(conceptId: string): void {
    if (this.save.seenConcepts.includes(conceptId)) return;
    const def = CONCEPTS[conceptId];
    if (!def) return;
    // Wait until tutorial finishes before marking & showing popups
    if (this.ui.getTutorialStep() >= 0) return;

    this.save.seenConcepts.push(conceptId);
    this.save.score += 25;
    this.audio.playDiscovery();
    this.ui.showConceptPopup(def);
    this.ui.renderProgress(this.save, this.getActiveMission());
    this.persist();
  }

  private persist(): void {
    saveState(SAVE_KEY, this.save).catch(() => {
      // ignore storage errors
    });
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      state: {
        screen: this.screen,
        score: this.save.score,
        lives: 3,
        player: { x: 420, y: 360 },
        co: this.params.co,
        mgsi: this.params.mgsi,
        zone: this.params.zone,
        regime: this.recipe.regime,
        planetClass: this.recipe.planetClass,
        selectedLayer: this.selectedLayer,
        activeMissionIndex: this.save.completedMissions.length,
        completedMissions: this.save.completedMissions.length,
        tutorialStep: this.ui.getTutorialStep(),
        synthesizedCount: this.save.synthesizedCount,
      },
      sim: (seconds: number) => {
        if (this.scene) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene.stepSimulation(dt);
          }
        }
        this.syncHandle();
      },
      pause: () => {
        this.phaserGame?.scene.pause('PlanetLabScene');
      },
      resume: () => {
        this.phaserGame?.scene.resume('PlanetLabScene');
      },
      setRatios: (co: number, mgsi: number, zone?: ZoneType) => {
        this.updateParams({ co, mgsi, zone: zone ?? this.params.zone }, false);
      },
      synthesize: () => {
        this.synthesizePlanet();
      },
      selectLayer: (layer: LayerId) => {
        this.selectLayer(layer, false);
      },
      startGame: () => {
        this.startGame();
      },
    };
    window.game = handle;
  }

  private syncHandle(): void {
    if (!window.game) return;
    const center = this.scene?.getPlanetCenter() ?? { x: 420, y: 360 };
    window.game.state.screen = this.screen;
    window.game.state.score = this.save.score;
    window.game.state.player = center;
    window.game.state.co = this.params.co;
    window.game.state.mgsi = this.params.mgsi;
    window.game.state.zone = this.params.zone;
    window.game.state.regime = this.recipe.regime;
    window.game.state.planetClass = this.recipe.planetClass;
    window.game.state.selectedLayer = this.selectedLayer;
    window.game.state.activeMissionIndex = this.save.completedMissions.length;
    window.game.state.completedMissions = this.save.completedMissions.length;
    window.game.state.tutorialStep = this.ui.getTutorialStep();
    window.game.state.synthesizedCount = this.save.synthesizedCount;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new NebulaRatioForgeApp();
});
