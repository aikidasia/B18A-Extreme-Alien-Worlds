import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { horizonAudio } from './audio';
import { HorizonScene } from './scenes/HorizonScene';
import {
  createInitialClimateState,
  deployRadiator,
  recomputeThermalBalance,
  stepEpochForward,
  stepSimulation,
  toggleRadiatorOverdrive,
  triggerMagneticPulse,
  triggerResonantFlash,
  type SimCallbacks
} from './simulation';
import type { ClimateState, GameHandle, SaveData } from './types';
import { HorizonUI } from './ui';

const SAVE_KEY = 'golden_horizon_records_v1';
const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  bestOceanPct: 0,
  bestAgeGyr: 4.5,
  completedRuns: 0
};

/**
 * Phaser 4 TileSprite hardware-repeat mipmap safeguard so seamless scrolling
 * cosmic_horizon.png stays crisp without 1px UV derivative seams on WebGL.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

let climateState: ClimateState = createInitialClimateState(false);
let saveData: SaveData = { ...DEFAULT_SAVE };
let ui!: HorizonUI;
let horizonScene!: HorizonScene;
let uiSyncTimer = 0;

function persistRecords(): void {
  saveData.bestScore = Math.max(saveData.bestScore, climateState.score);
  saveData.bestAgeGyr = Math.max(saveData.bestAgeGyr, climateState.ageGyr);
  if (climateState.screen === 'victory') {
    saveData.bestOceanPct = Math.max(saveData.bestOceanPct, climateState.oceanPct);
    saveData.completedRuns += 1;
  }
  void saveState(SAVE_KEY, saveData);
}

const simCallbacks: SimCallbacks = {
  onConceptTriggered: (conceptId: string) => {
    if (climateState.screen === 'playing' && !ui.isModalOpen()) {
      horizonAudio.play('epoch', 0.55);
      ui.openConcept(conceptId);
    }
  },
  onMilestone: () => {
    horizonAudio.play('epoch', 0.65);
    persistRecords();
  },
  onCmeSpawn: () => {
    horizonAudio.play('warning', 0.6);
  },
  onCmeDeflected: (byResonant: boolean) => {
    horizonAudio.play('deflect', 0.72);
    horizonScene?.spawnDeflectionBurst(byResonant);
  },
  onCmeImpact: () => {
    horizonAudio.play('hit', 0.75);
    horizonScene?.spawnImpactBurst();
  },
  onGameEnd: (victory: boolean) => {
    horizonAudio.play(victory ? 'epoch' : 'hit', 0.8);
    persistRecords();
    ui.sync(climateState);
    ui.openEndReport(climateState, victory, saveData.bestScore);
  }
};

function startNewRun(showTutorial: boolean): void {
  horizonAudio.unlockAndStartBgm();
  horizonAudio.play('click', 0.55);
  climateState = createInitialClimateState(!showTutorial);
  climateState.screen = 'playing';
  ui.showPlaying();
  ui.sync(climateState);
  if (showTutorial) {
    ui.openTutorial(0);
  }
}

function syncWindowGameHandle(): void {
  const handle: GameHandle = {
    get state() {
      return {
        screen: climateState.screen,
        score: climateState.score,
        lives: Math.ceil(climateState.oceanPct / 20),
        ageGyr: Number(climateState.ageGyr.toFixed(3)),
        luminosity: Number(climateState.luminosity.toFixed(3)),
        oceanPct: Number(climateState.oceanPct.toFixed(2)),
        surfaceTempC: Number(climateState.surfaceTempC.toFixed(1)),
        radiators: climateState.radiators,
        cmesDeflected: climateState.cmesDeflected,
        paused: climateState.paused || climateState.modalPaused,
        player: {
          albedoPct: climateState.albedoPct,
          vaporRetentionPct: climateState.vaporRetentionPct,
          energy: Math.floor(climateState.energy),
          resonantCharge: Math.floor(climateState.resonantCharge)
        }
      };
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stepSimulation(climateState, dt, simCallbacks);
      }
      ui.sync(climateState);
    },
    pause(): void {
      climateState.paused = true;
      ui.sync(climateState);
    },
    resume(): void {
      climateState.paused = false;
      climateState.modalPaused = false;
      ui.sync(climateState);
    },
    triggerAction(action): void {
      switch (action) {
        case 'start':
          startNewRun(false);
          break;
        case 'step':
          stepEpochForward(climateState, simCallbacks);
          ui.sync(climateState);
          break;
        case 'radiator':
          deployRadiator(climateState);
          ui.sync(climateState);
          break;
        case 'overdrive':
          toggleRadiatorOverdrive(climateState);
          ui.sync(climateState);
          break;
        case 'magnetic':
          triggerMagneticPulse(climateState);
          ui.sync(climateState);
          break;
        case 'resonant':
          triggerResonantFlash(climateState, simCallbacks);
          ui.sync(climateState);
          break;
        case 'dismissModal':
          ui.closeModal();
          break;
      }
    }
  };
  window.game = handle;
}

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // fallback font is fine if fonts.ready rejects
  }

  // Hydrate persistent records defensively
  const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (loaded && typeof loaded === 'object') {
    saveData = {
      schemaVersion: 1,
      bestScore: Number.isFinite(loaded.bestScore) ? Number(loaded.bestScore) : 0,
      bestOceanPct: Number.isFinite(loaded.bestOceanPct) ? Number(loaded.bestOceanPct) : 0,
      bestAgeGyr: Number.isFinite(loaded.bestAgeGyr) ? Number(loaded.bestAgeGyr) : 4.5,
      completedRuns: Number.isFinite(loaded.completedRuns) ? Number(loaded.completedRuns) : 0
    };
  }

  void horizonAudio.init();

  ui = new HorizonUI({
    onStartGame: () => startNewRun(true),
    onRestartGame: () => startNewRun(false),
    onTogglePause: () => {
      horizonAudio.play('click', 0.45);
      climateState.paused = !climateState.paused;
      ui.sync(climateState);
    },
    onSetSpeed: (speed) => {
      horizonAudio.play('click', 0.45);
      climateState.paused = false;
      climateState.speedMultiplier = speed;
      ui.sync(climateState);
    },
    onStepEpoch: () => {
      horizonAudio.unlockAndStartBgm();
      horizonAudio.play('epoch', 0.5);
      stepEpochForward(climateState, simCallbacks);
      ui.sync(climateState);
    },
    onAlbedoChange: (val) => {
      climateState.albedoPct = Math.max(20, Math.min(75, val));
      recomputeThermalBalance(climateState);
      ui.sync(climateState);
    },
    onRetentionChange: (val) => {
      climateState.vaporRetentionPct = Math.max(20, Math.min(90, val));
      recomputeThermalBalance(climateState);
      ui.sync(climateState);
    },
    onDeployRadiator: () => {
      horizonAudio.unlockAndStartBgm();
      if (deployRadiator(climateState)) {
        horizonAudio.play('radiator', 0.72);
      }
      ui.sync(climateState);
    },
    onToggleOverdrive: () => {
      horizonAudio.unlockAndStartBgm();
      if (toggleRadiatorOverdrive(climateState)) {
        horizonAudio.play('click', 0.6);
      }
      ui.sync(climateState);
    },
    onMagneticPulse: () => {
      horizonAudio.unlockAndStartBgm();
      if (triggerMagneticPulse(climateState)) {
        horizonAudio.play('magnetic', 0.75);
      }
      ui.sync(climateState);
    },
    onResonantFlash: () => {
      horizonAudio.unlockAndStartBgm();
      if (triggerResonantFlash(climateState, simCallbacks)) {
        horizonAudio.play('resonant', 0.82);
      }
      ui.sync(climateState);
    },
    onToggleMute: () => horizonAudio.toggleMute(),
    onModalStateChange: (open) => {
      climateState.modalPaused = open;
      ui.sync(climateState);
    }
  });

  ui.setSavedRecord(saveData);
  ui.setMutedLabel(horizonAudio.isMuted());

  horizonScene = new HorizonScene(
    () => climateState,
    (dtSec) => {
      stepSimulation(climateState, dtSec, simCallbacks);
      uiSyncTimer += dtSec;
      if (uiSyncTimer >= 0.08) {
        uiSyncTimer = 0;
        ui.sync(climateState);
      }
    }
  );

  const phaserConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.CANVAS,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0b1024',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat
    },
    scene: [horizonScene]
  };

  const game = new Phaser.Game(phaserConfig);

  // Graceful WebGL context loss handler
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    climateState.paused = true;
  });

  // Keyboard shortcuts for desktop accessibility
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (climateState.screen === 'title') {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        startNewRun(true);
      }
      return;
    }

    if (ui.isModalOpen()) {
      if (e.code === 'Escape' || e.code === 'Enter') {
        e.preventDefault();
        ui.closeModal();
      }
      return;
    }

    if (climateState.screen !== 'playing') return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        horizonAudio.unlockAndStartBgm();
        if (triggerResonantFlash(climateState, simCallbacks)) {
          horizonAudio.play('resonant', 0.82);
        }
        ui.sync(climateState);
        break;
      case 'KeyM':
      case 'Digit1':
        horizonAudio.unlockAndStartBgm();
        if (triggerMagneticPulse(climateState)) {
          horizonAudio.play('magnetic', 0.75);
        }
        ui.sync(climateState);
        break;
      case 'KeyR':
        horizonAudio.unlockAndStartBgm();
        if (deployRadiator(climateState)) {
          horizonAudio.play('radiator', 0.72);
        }
        ui.sync(climateState);
        break;
      case 'KeyT':
        if (toggleRadiatorOverdrive(climateState)) {
          horizonAudio.play('click', 0.6);
        }
        ui.sync(climateState);
        break;
      case 'KeyE':
        horizonAudio.play('epoch', 0.5);
        stepEpochForward(climateState, simCallbacks);
        ui.sync(climateState);
        break;
      case 'KeyP':
        climateState.paused = !climateState.paused;
        ui.sync(climateState);
        break;
      case 'KeyG':
        ui.openGlossary();
        break;
      case 'ArrowRight':
      case 'KeyD':
        climateState.albedoPct = Math.min(75, climateState.albedoPct + 3);
        recomputeThermalBalance(climateState);
        ui.sync(climateState);
        break;
      case 'ArrowLeft':
      case 'KeyA':
        climateState.albedoPct = Math.max(20, climateState.albedoPct - 3);
        recomputeThermalBalance(climateState);
        ui.sync(climateState);
        break;
    }
  });

  // Periodic & tab-close auto-save of lifetime records
  registerAutoSave(
    () => {
      saveData.bestScore = Math.max(saveData.bestScore, climateState.score);
      saveData.bestAgeGyr = Math.max(saveData.bestAgeGyr, climateState.ageGyr);
      return { [SAVE_KEY]: saveData };
    },
    { intervalMs: 15000 }
  );

  syncWindowGameHandle();
}

void boot();
