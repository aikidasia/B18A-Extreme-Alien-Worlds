import Phaser from 'phaser';
import { OrbitalScene } from './scenes/OrbitalScene';
import { SoundController } from './systems/audio';
import { ProximaSimulation } from './systems/simulation';
import { PresetName } from './types';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback system font if font loading fails
    }
  }

  const sim = new ProximaSimulation();
  const sound = new SoundController();
  void sound.preload();

  const hud = new HudController(sim, sound);

  const orbitalScene = new OrbitalScene();
  orbitalScene.setSimulation(sim);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#060914',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [orbitalScene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    sim.setPaused(true);
  });

  // Keyboard shortcuts for desktop accessibility
  window.addEventListener('keydown', (ev) => {
    const snap = sim.getSnapshot();
    if (ev.code === 'Space') {
      if (snap.screen === 'title') {
        ev.preventDefault();
        sound.unlockAndStartBgm();
        hud.beginFromTitle(false);
      } else if (snap.screen === 'playing') {
        ev.preventDefault();
        sim.togglePause();
      }
    } else if (ev.key === '1') {
      sim.setPreset('balanced');
    } else if (ev.key === '2') {
      sim.setPreset('magnet');
    } else if (ev.key === '3') {
      sim.setPreset('ozone');
    } else if (ev.key === '4') {
      sim.setPreset('flora');
    } else if (ev.key.toLowerCase() === 'm') {
      sound.toggleMute();
    } else if (ev.key.toLowerCase() === 'g') {
      hud.openGlossary();
    }
  });

  // Expose deterministic window.game handle for playtesting & debugging
  const buildState = () => {
    const snap = sim.getSnapshot();
    return {
      screen: snap.screen,
      score: snap.score,
      lives: snap.oceanRetention >= snap.criticalOcean ? 1 : 0,
      oceanRetention: Number(snap.oceanRetention.toFixed(1)),
      billionYears: Number(snap.billionYears.toFixed(2)),
      eraIndex: snap.era.index,
      flaresDeflected: snap.flaresDeflected,
      paused: snap.paused,
      player: {
        mag: snap.allocation.mag,
        ozone: snap.allocation.ozone,
        flora: snap.allocation.flora,
      },
    };
  };

  window.game = {
    get state() {
      return buildState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.1));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt, true);
      }
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    start(skipTutorial = true) {
      sound.unlockAndStartBgm();
      hud.beginFromTitle(skipTutorial);
    },
    setPreset(preset: PresetName) {
      sim.setPreset(preset);
    },
  };
}

void bootstrap();
