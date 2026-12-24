import Phaser from 'phaser';
import { SoundManager } from './audio/SoundManager';
import { CutawayScene } from './scenes/CutawayScene';
import { EnergeticsModel } from './sim/EnergeticsModel';
import { HudController } from './ui/HudController';
import { ZoneId } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if fonts check rejects
    }
  }

  const model = new EnergeticsModel();
  const sound = new SoundManager();
  void sound.preload();

  const hudRoot = document.getElementById('hud-root') as HTMLElement;
  const hud = new HudController(hudRoot, model, sound);

  const cutawayScene = new CutawayScene();
  cutawayScene.setModel(model);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#071222',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scene: [cutawayScene]
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      const s = model.state;
      return {
        screen: s.screen,
        score: s.score,
        lives: Math.max(0, Math.round(s.thermalStability)),
        player: {
          missionId: s.missionId,
          surfaceW: s.surfaceW,
          ventsW: s.ventsW,
          iceW: s.iceW,
          thermalStability: s.thermalStability,
          biosphereLabel: s.biosphereLabel
        },
        missionComplete: s.missionComplete,
        goalsCompleted: s.goalsCompleted,
        goalsTotal: s.goalsTotal,
        tutorialActive: hud.tutorialActive
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 30)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        cutawayScene.stepSimulation(dt);
      }
    },
    pause() {
      cutawayScene.setPaused(true);
    },
    resume() {
      cutawayScene.setPaused(false);
    },
    setZoneWattage(zone: ZoneId, watts: number) {
      model.setZoneWattage(zone, watts);
    },
    selectMission(index: number) {
      model.selectMission(index);
    },
    dismissModal() {
      hud.closeModal();
    }
  };
}

void boot();
