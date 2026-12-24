import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { PlanetScene } from './scenes/PlanetScene';
import { SimulationEngine } from './simulation';
import { SaveData } from './types';
import { UIManager } from './ui';

const SAVE_KEY = 'kelt9b_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  highestStage: 1,
  seenConcepts: [],
  tutorialCompleted: false,
};

async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw?.highScore) ? Number(raw.highScore) : 0,
    highestStage: Number.isFinite(raw?.highestStage) ? Number(raw.highestStage) : 1,
    seenConcepts: Array.isArray(raw?.seenConcepts) ? raw.seenConcepts : [],
    tutorialCompleted: Boolean(raw?.tutorialCompleted),
  };
}

async function bootstrap(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Continue even if font readiness rejects
  }

  const saved = await hydrateSave();
  const sim = new SimulationEngine(saved.highScore);
  const audio = new GameAudio();
  void audio.preload();

  const buildSaveSnapshot = (): SaveData => ({
    schemaVersion: 1,
    highScore: Math.max(saved.highScore, Math.floor(sim.highScore)),
    highestStage: Math.max(saved.highestStage, sim.stageIndex + 1),
    seenConcepts: ui.getSeenConcepts(),
    tutorialCompleted: ui.isTutorialCompleted(),
  });

  const persistNow = () => {
    void saveState(SAVE_KEY, buildSaveSnapshot());
  };

  const ui = new UIManager(
    sim,
    audio,
    persistNow,
    saved.seenConcepts,
    saved.tutorialCompleted
  );

  registerAutoSave(() => buildSaveSnapshot(), { intervalMs: 12000, key: SAVE_KEY });

  const planetScene = new PlanetScene(sim, () => ui.markSceneReady());

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#040814',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [planetScene],
  };

  const game = new Phaser.Game(config);

  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        sim.paused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.paused = false;
      });
    }
  });

  // Keyboard shortcuts for desktop accessibility
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing' || sim.paused) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      sim.setWindSpeed(sim.windSpeedKms - 0.3);
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      sim.setWindSpeed(sim.windSpeedKms + 0.3);
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      sim.setThermalFlow(sim.thermalFlowPct - 3);
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      sim.setThermalFlow(sim.thermalFlowPct + 3);
    } else if (e.code === 'Space') {
      e.preventDefault();
      if (sim.fireMagneticDamper()) {
        audio.playDamperPulse();
      }
    } else if (e.code === 'KeyM') {
      audio.toggleMute();
    }
  });

  // Main 60 Hz simulation + UI sync loop driven by requestAnimationFrame
  let lastTs = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    sim.step(dt);
    ui.sync(sim.getSnapshot());
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Expose deterministic window.game handle for playtesting
  window.game = {
    get state() {
      const snap = sim.getSnapshot();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: Math.max(0, Math.ceil(snap.stability / 25)),
        stage: snap.stageIndex + 1,
        stability: snap.stability,
        daysideTempC: snap.daysideTempC,
        nightsideTempC: snap.nightsideTempC,
        tempSwingC: snap.tempSwingC,
        researchProgress: snap.researchProgress,
        turbulenceLevel: snap.turbulenceLevel,
        player: {
          windSpeedKms: snap.windSpeedKms,
          thermalFlowPct: snap.thermalFlowPct,
        },
      };
    },
    sim(seconds: number) {
      const stepSize = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / stepSize));
      for (let i = 0; i < steps; i++) {
        sim.step(stepSize);
      }
      ui.sync(sim.getSnapshot());
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    setControls(windSpeedKms: number, thermalFlowPct: number) {
      sim.setWindSpeed(windSpeedKms);
      sim.setThermalFlow(thermalFlowPct);
      ui.sync(sim.getSnapshot());
    },
    triggerTurbulence() {
      sim.spawnTurbulenceVortex(0.85);
      ui.sync(sim.getSnapshot());
    },
    fireDamper() {
      return sim.fireMagneticDamper();
    },
  };
}

void bootstrap();
