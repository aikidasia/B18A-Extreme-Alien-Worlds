import Phaser from 'phaser';
import { ObservatoryScene } from './scenes/ObservatoryScene';
import { AudioController } from './systems/audioController';
import {
  DEFAULT_SAVE,
  bindAutoSave,
  hydrateProgress,
  persistProgress,
} from './systems/storageController';
import type { GameHandle, SaveProgress, SpectralClassId } from './types';
import { HudController } from './ui/hudController';

async function bootstrap(): Promise<void> {
  // Wait for offline ChakraPetch font faces so canvas text renders crisply
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback to system sans-serif if font readiness rejects
    }
  }

  const audio = new AudioController();
  void audio.preload();

  let progress: SaveProgress = { ...DEFAULT_SAVE, unlockedClasses: [], seenConcepts: [] };
  try {
    progress = await hydrateProgress();
  } catch {
    // Use default save
  }

  const scene = new ObservatoryScene();

  const hud = new HudController({
    onStartShift: () => scene.startShift(),
    onTogglePause: () => scene.toggleUserPause(),
    onToggleMute: () => audio.toggleMute(),
    onModalOpenChange: (isOpen) => scene.setModalPaused(isOpen),
    onClickSound: () => audio.playClick(),
  });

  scene.configure({
    hud,
    audio,
    progress,
    onSaveNeeded: (updated) => {
      void persistProgress(updated);
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#060918',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  bindAutoSave(() => scene.getProgressSnapshot());

  // Expose deterministic handle for automated testing & verification
  const handle: GameHandle = {
    get state() {
      return scene.getRuntimeState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.toggleUserPause();
    },
    resume() {
      if (scene.getRuntimeState().paused) {
        scene.toggleUserPause();
      }
    },
    startShift() {
      scene.startShift();
    },
    sortSelectedInto(gateClass: SpectralClassId) {
      return scene.sortSelectedInto(gateClass);
    },
    dismissModal() {
      hud.dismissAnyModal();
    },
  };

  window.game = handle;
}

void bootstrap();
