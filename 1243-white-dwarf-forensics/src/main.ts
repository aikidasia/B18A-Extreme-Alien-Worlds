import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { LabAudio } from './audio';
import { StarScene } from './scenes/StarScene';
import { GameStateSnapshot, PersistedProgress } from './types';
import { SpectroscopyLab } from './ui/SpectroscopyLab';

const DEFAULT_PROGRESS: PersistedProgress = {
  schemaVersion: 1,
  highScore: 0,
  casesCompleted: 0,
  completedIds: []
};

async function hydrateProgress(): Promise<PersistedProgress> {
  try {
    const raw = await loadState<Partial<PersistedProgress>>('wd_forensics_progress', DEFAULT_PROGRESS);
    if (!raw || typeof raw !== 'object') return { ...DEFAULT_PROGRESS };
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Number(raw.highScore) : 0,
      casesCompleted: Number.isFinite(raw.casesCompleted) ? Number(raw.casesCompleted) : 0,
      completedIds: Array.isArray(raw.completedIds) ? raw.completedIds.filter((s) => typeof s === 'string') : []
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

async function boot(): Promise<void> {
  // Wait for bundled offline OFL fonts so Canvas & DOM typography render crisply
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200))
      ]);
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const audio = new LabAudio();
  void audio.preload();

  let savedProgress = await hydrateProgress();

  const starScene = new StarScene();
  const canvasHost = document.getElementById('phaser-root')!;
  const uiRoot = document.getElementById('ui-root')!;

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: canvasHost,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050814',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    scene: [starScene]
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  let latestSnapshot: GameStateSnapshot;

  const lab = new SpectroscopyLab(uiRoot, audio, savedProgress, {
    onStateChange: (snapshot) => {
      latestSnapshot = snapshot;
      starScene.setMode(snapshot.screen === 'title');
      const windUrgency =
        snapshot.timeLimit > 0 ? Math.max(0, 1 - snapshot.timeRemaining / snapshot.timeLimit) : 0;
      starScene.syncLabState(
        snapshot.playerMix,
        snapshot.spectrumLocked,
        snapshot.flareIntensity,
        windUrgency
      );
      if (window.game) {
        window.game.state = snapshot;
      }
    },
    onSaveProgress: (nextProgress) => {
      savedProgress = nextProgress;
      void saveState('wd_forensics_progress', savedProgress);
    },
    getStarPosition: () => starScene.getStarPosition()
  });

  latestSnapshot = lab.getSnapshot();

  // Auto-save progress on tab close or periodic interval
  registerAutoSave(() => ({ wd_forensics_progress: savedProgress }), {
    intervalMs: 15000
  });

  // Fixed-timestep rAF loop driving the lab timer & flare decay cleanly
  let lastTime = performance.now();
  let paused = false;

  function tick(now: number): void {
    const dtSec = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (!paused) {
      lab.step(dtSec);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // Expose deterministic debug/playtest handle on window.game
  window.game = {
    state: latestSnapshot,
    sim(seconds: number): void {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        lab.step(dt);
        starScene.stepSimulation(dt);
      }
      window.game!.state = lab.getSnapshot();
    },
    pause(): void {
      paused = true;
      lab.setPaused(true);
    },
    resume(): void {
      paused = false;
      lab.setPaused(false);
    },
    triggerFlare(): void {
      lab.triggerSolarFlare();
    },
    solveSpectrum(): void {
      lab.solveSpectrumForDebug();
    }
  };
}

void boot();
