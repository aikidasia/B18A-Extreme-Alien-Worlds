import Phaser from 'phaser';
import { SoundEngine } from './audio/soundEngine';
import { PlanetScene } from './scenes/PlanetScene';
import { ThermostatSim } from './sim/thermostatSim';
import { ExperimentId, ScreenState } from './types';
import { HudController } from './ui/hudController';

async function boot(): Promise<void> {
  // Wait for local offline fonts before initializing Phaser text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if fonts API rejects
    }
  }

  const sound = new SoundEngine();
  void sound.preload();

  let hud!: HudController;

  const sim = new ThermostatSim({
    onEraEvent: (ev) => {
      hud?.showEraEvent(ev);
    },
    onCrisis: (type) => {
      hud?.showCrisis(type);
    },
    onVictory: () => {
      hud?.showVictory();
    },
    onWarningStateChange: (status) => {
      if (status === 'snowball' || status === 'cold-risk') {
        sound.playWarning(false);
      } else if (status === 'greenhouse' || status === 'hot-risk') {
        sound.playWarning(true);
      }
    },
  });

  // Start paused while on Title screen (still renders live Earth & Sun!)
  sim.setPaused(true);

  const planetScene = new PlanetScene();

  const container = document.getElementById('game-root') as HTMLElement;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050b18',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [planetScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  const syncStateHandle = (): void => {
    const snap = sim.getSnapshot();
    const screen: ScreenState = hud ? hud.getScreen() : 'title';
    if (window.game) {
      window.game.state = {
        screen,
        score: snap.score,
        lives: snap.crisisType === 'none' ? 1 : 0,
        player: {
          tempC: Number(snap.tempC.toFixed(2)),
          co2PAL: Number(snap.co2PAL.toFixed(2)),
          timeGyr: Number(snap.timeGyr.toFixed(3)),
          status: snap.status,
          autoFeedback: snap.autoFeedback,
        },
        sim: snap,
      };
    }
  };

  hud = new HudController(sim, sound, {
    onScreenChange: () => {
      syncStateHandle();
    },
  });

  // Enable title CTA once scene is booted
  const enableTitleCta = () => {
    const startBtn = document.getElementById('btn-start-sim') as HTMLButtonElement | null;
    const skipBtn = document.getElementById('btn-start-skip') as HTMLButtonElement | null;
    if (startBtn) startBtn.disabled = false;
    if (skipBtn) skipBtn.disabled = false;
    const snap = sim.getSnapshot();
    planetScene.setSnapshot(snap);
    hud.render(snap);
    syncStateHandle();
  };

  game.events.once('planet-scene-ready', enableTitleCta);

  // Main simulation loop synchronized to Phaser step
  game.events.on('step', (_time: number, delta: number) => {
    const dtSec = Math.min(delta / 1000, 0.1);
    sim.step(dtSec);
    const snap = sim.getSnapshot();
    planetScene.setSnapshot(snap);
    hud.render(snap);
    syncStateHandle();
  });

  // Keyboard shortcuts for desktop convenience
  window.addEventListener('keydown', (e) => {
    if (hud.getScreen() !== 'playing') return;
    if (e.code === 'Space') {
      e.preventDefault();
      sim.setPaused(!sim.isPaused());
      sound.playClick();
    } else if (e.key === '1') {
      sim.setTimeSpeed(1);
    } else if (e.key === '2') {
      sim.setTimeSpeed(2);
    } else if (e.key === '3' || e.key === '5') {
      sim.setTimeSpeed(5);
    }
  });

  // Expose deterministic debug & playtest handle on window.game
  const initialSnap = sim.getSnapshot();
  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 1,
      player: {
        tempC: initialSnap.tempC,
        co2PAL: initialSnap.co2PAL,
        timeGyr: initialSnap.timeGyr,
        status: initialSnap.status,
        autoFeedback: initialSnap.autoFeedback,
      },
      sim: initialSnap,
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      const snap = sim.getSnapshot();
      planetScene.setSnapshot(snap);
      hud.render(snap);
      syncStateHandle();
    },
    pause() {
      sim.setPaused(true);
      syncStateHandle();
    },
    resume() {
      sim.setPaused(false);
      syncStateHandle();
    },
    startGame() {
      hud.startFromTitle(true);
    },
    skipTutorial() {
      hud.skipTutorial();
    },
    triggerExperiment(id: ExperimentId) {
      sim.triggerExperiment(id);
      syncStateHandle();
    },
    setControls(opts) {
      if (typeof opts.volcanic === 'number') sim.setVolcanicSlider(opts.volcanic);
      if (typeof opts.weathering === 'number') sim.setWeatheringSlider(opts.weathering);
      if (typeof opts.autoFeedback === 'boolean') sim.setAutoFeedback(opts.autoFeedback);
      if (typeof opts.speed === 'number') sim.setTimeSpeed(opts.speed);
      const snap = sim.getSnapshot();
      planetScene.setSnapshot(snap);
      hud.render(snap);
      syncStateHandle();
    },
  };
}

void boot();
