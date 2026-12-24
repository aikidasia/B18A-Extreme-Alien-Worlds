import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { HudController } from './hud';
import { ObservatoryScene } from './scenes/ObservatoryScene';
import { SubstellarSim } from './simulation';
import type { ShieldArc } from './types';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font promise rejects
    }
  }

  const audio = new GameAudio();
  const sim = new SubstellarSim();

  // Hydrate lifetime best score from Pillowfort storage
  const savedHighScore = await loadState<number>('substellar_high_score', 0);
  sim.setHighScore(savedHighScore);

  sim.on('sfx', ({ key, rate }) => {
    audio.play(key, { rate });
  });

  sim.on('recordScore', (newHigh) => {
    void saveState('substellar_high_score', newHigh);
  });

  registerAutoSave(() => ({ substellar_high_score: sim.highScore }), { intervalMs: 15000 });

  // Bind HUD & educational overlays
  new HudController(sim, audio);

  // Boot Phaser 4 WebGL2/WebGL1 Observatory Scene
  const scene = new ObservatoryScene();
  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#090614',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  phaserGame.scene.start('ObservatoryScene', { sim });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    sim.setPaused(true);
  });
  phaserGame.canvas?.addEventListener('webglcontextrestored', () => {
    sim.setPaused(false);
  });

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      const snap = sim.getSnapshot();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: Math.max(0, Math.ceil(snap.stability / 25)),
        massMJ: snap.massMJ,
        temperatureK: snap.temperatureK,
        spectralClass: snap.spectralClass,
        stability: snap.stability,
        sandbox: snap.sandbox,
        player: {
          x: Math.round(window.innerWidth * 0.35),
          y: Math.round(window.innerHeight * 0.52),
          massMJ: snap.massMJ,
          shieldArc: snap.shieldArc,
        },
        milestones: snap.milestones,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      sim.emitState();
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    addMass(amount: number) {
      sim.addMass(amount);
    },
    setShield(arc: ShieldArc) {
      sim.setShieldArc(arc);
    },
    startGame(sandbox = false) {
      sim.startNewRun(sandbox);
    },
  };
}

void bootstrap();
