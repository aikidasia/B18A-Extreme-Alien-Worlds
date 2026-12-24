import Phaser from 'phaser';
import { GameAudio } from './audio';
import { GameState } from './gameState';
import { WaspScene } from './scenes/WaspScene';
import { HudController } from './ui/HudController';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if font loading fails in headless environments
  }

  const gameState = new GameState();
  const audio = new GameAudio();
  void audio.init();

  new HudController(gameState, audio);

  const scene = new WaspScene();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#14070d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [],
  };

  const phaserGame = new Phaser.Game(config);
  phaserGame.scene.add('WaspScene', scene, true, { gameState });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return gameState.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        gameState.step(dt);
      }
    },
    pause() {
      gameState.paused = true;
      gameState.emit('stateChanged');
    },
    resume() {
      gameState.paused = false;
      gameState.emit('stateChanged');
    },
    startGame() {
      gameState.startNewGame(true);
    },
    triggerSolarFlare() {
      gameState.triggerSolarFlare(true);
    },
    triggerThermalSurge() {
      gameState.triggerThermalSurge(true);
    },
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void boot());
} else {
  void boot();
}
