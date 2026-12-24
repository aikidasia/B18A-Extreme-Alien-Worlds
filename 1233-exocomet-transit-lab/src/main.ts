import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { OrbitalEngine } from './simulation/OrbitalEngine';
import { ObservatoryScene } from './scenes/ObservatoryScene';
import { ObservatoryUI } from './ui/ObservatoryUI';
import { observatoryAudio } from './audio';
import type { SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  totalLoggedLifetime: 0,
  tutorialCompleted: false,
};

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text renders crisply
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Continue even if fonts API is unavailable
  }

  // Load persisted lifetime records safely
  let saved = structuredClone(DEFAULT_SAVE);
  try {
    const loaded = await loadState<SaveData>('exocomet_lab_records', DEFAULT_SAVE);
    if (loaded && typeof loaded === 'object') {
      saved = {
        ...DEFAULT_SAVE,
        ...loaded,
        bestScore: Number.isFinite(loaded.bestScore) ? loaded.bestScore : 0,
        totalLoggedLifetime: Number.isFinite(loaded.totalLoggedLifetime)
          ? loaded.totalLoggedLifetime
          : 0,
      };
    }
  } catch {
    // Fallback to defaults
  }

  const engine = new OrbitalEngine();
  observatoryAudio.init().catch(() => {});

  const startLab = (): void => {
    observatoryAudio.unlockAndStartBgm();
    engine.startNewObservation(false);
    ui.showGameHUD();
  };

  const ui = new ObservatoryUI(engine, startLab);

  const phaserConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#040916',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [ObservatoryScene],
  };

  const phaserGame = new Phaser.Game(phaserConfig);
  phaserGame.scene.start('ObservatoryScene', {
    engine,
    onCometSelected: (cometId: string) => {
      engine.handleCometClick(cometId);
    },
    onShepherdClicked: () => {
      if (engine.triggerShepherdPulse()) {
        observatoryAudio.playShepherd();
      }
    },
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Render live HUD instruments synchronized with animation frames
  const renderLoop = (): void => {
    ui.renderInstruments();
    requestAnimationFrame(renderLoop);
  };
  requestAnimationFrame(renderLoop);

  // Persist lifetime records on discrete milestones + auto-save
  engine.on('comet-logged', () => {
    saved.totalLoggedLifetime += 1;
    saved.bestScore = Math.max(saved.bestScore, engine.score);
    saveState('exocomet_lab_records', saved).catch(() => {});
  });

  registerAutoSave(
    () => ({
      exocomet_lab_records: {
        ...saved,
        bestScore: Math.max(saved.bestScore, engine.score),
        tutorialCompleted: saved.tutorialCompleted || engine.tutorialCompleted,
      },
    }),
    { intervalMs: 12000 },
  );

  // Keyboard shortcuts for desktop accessibility
  window.addEventListener('keydown', (e) => {
    if (engine.screen !== 'playing') return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (engine.selectedDipId) {
        engine.matchSelectedDipDirect();
      } else {
        engine.selectFirstActiveDip();
      }
    } else if (e.key === 'p' || e.key === 'P') {
      engine.setPaused(!engine.paused);
    } else if (e.key === '1') {
      engine.setSpeed(1);
    } else if (e.key === '2') {
      engine.setSpeed(2);
    } else if (e.key === '3' || e.key === '5') {
      engine.setSpeed(5);
    } else if (e.key === 's' || e.key === 'S') {
      if (engine.triggerShepherdPulse()) {
        observatoryAudio.playShepherd();
      }
    } else if (e.key === 'g' || e.key === 'G') {
      ui.openGlossary();
    }
  });

  // Expose deterministic window.game handle for testing & inspection
  window.game = {
    get state() {
      return engine.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.016));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        engine.step(dt);
      }
      const scene = phaserGame.scene.getScene('ObservatoryScene') as ObservatoryScene | undefined;
      scene?.renderSystem();
      ui.renderInstruments();
    },
    pause() {
      engine.setPaused(true);
    },
    resume() {
      engine.setPaused(false);
    },
    startLab,
    triggerShepherd() {
      engine.triggerShepherdPulse();
    },
    selectFirstDip() {
      return engine.selectFirstActiveDip();
    },
    matchSelectedDip() {
      return engine.matchSelectedDipDirect();
    },
  };
}

bootstrap();
