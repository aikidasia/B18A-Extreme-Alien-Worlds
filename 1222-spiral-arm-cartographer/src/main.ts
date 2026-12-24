import Phaser from 'phaser';
import { GalaxyScene } from './scenes/GalaxyScene';
import { UIManager } from './uiManager';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const ui = new UIManager();
  const galaxyScene = new GalaxyScene();
  galaxyScene.bindUI(ui);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#050816',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [galaxyScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
        galaxyScene.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        galaxyScene.setPaused(false);
      });
    }
  });

  // Expose typed window.game handle for deterministic testing and inspection
  window.game = {
    get state() {
      return galaxyScene.getPublicState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        galaxyScene.stepSimulation(dt);
      }
    },
    pause() {
      galaxyScene.setPaused(true);
    },
    resume() {
      galaxyScene.setPaused(false);
    },
    startMission() {
      galaxyScene.startMission(false);
    },
    scanAtKly(radiusKly: number, angleRad = 0) {
      galaxyScene.scanAtKly(radiusKly, angleRad);
    },
  };
}

bootstrap();
