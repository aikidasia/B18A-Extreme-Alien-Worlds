import { ObservatoryAudio } from './audio';
import { BAND_ORDER } from './data/science';
import { type LoadedAssets, ObservatoryRenderer } from './renderer';
import { ObservatorySimulation } from './simulation';
import { bindAutoSave, loadProgress, persistProgress } from './storage';
import type { SavedProgress } from './types';
import { ObservatoryUI } from './ui';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img); // Fallback cleanly if offline/missing
    img.src = src;
  });
}

async function boot(): Promise<void> {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

  const [backdrop, star, planet, jwst, saved] = await Promise.all([
    loadImage('assets/backgrounds/space_backdrop.png'),
    loadImage('assets/sprites/star_55cnc.png'),
    loadImage('assets/sprites/planet_magma.png'),
    loadImage('assets/sprites/jwst_observatory.png'),
    loadProgress(),
    document.fonts?.ready.catch(() => undefined),
  ]);

  const assets: LoadedAssets = { backdrop, star, planet, jwst };
  const audio = new ObservatoryAudio();
  void audio.init();

  const sim = new ObservatorySimulation();
  // Hydrate permanent Science Archive & high score
  for (const id of saved.unlockedArchiveIds) sim.unlockedArchiveIds.add(id);
  for (const id of saved.completedMissionIds) sim.completedMissionIds.add(id);

  let bestScore = saved.highScore;
  const buildSnapshot = (): SavedProgress => {
    bestScore = Math.max(bestScore, sim.score);
    return {
      schemaVersion: 1,
      highScore: bestScore,
      unlockedArchiveIds: Array.from(sim.unlockedArchiveIds),
      completedMissionIds: Array.from(sim.completedMissionIds),
    };
  };

  const saveNow = () => {
    void persistProgress(buildSnapshot());
  };
  const unsubscribeAutoSave = bindAutoSave(buildSnapshot);

  const renderer = new ObservatoryRenderer(canvas, assets);
  const ui = new ObservatoryUI(sim, audio, saveNow);

  sim.onEclipseAlert = () => {
    audio.playEclipseAlert();
  };

  // Keyboard shortcuts for desktop accessibility
  const onKeyDown = (e: KeyboardEvent) => {
    if (sim.screen === 'title') {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        (document.getElementById('btn-start') as HTMLButtonElement)?.click();
      }
      return;
    }

    if (sim.wizardOpen) {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        (document.getElementById('btn-wizard-next') as HTMLButtonElement)?.click();
      }
      return;
    }

    if (e.code === 'Space') {
      e.preventDefault();
      ui.handleCapture();
    } else if (e.code === 'KeyP') {
      sim.setPrismEnabled(!sim.prismEnabled);
      audio.playPrism();
      ui.syncStaticHUD();
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      sim.nudgeFilter(-0.14);
      ui.syncStaticHUD();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      sim.nudgeFilter(0.14);
      ui.syncStaticHUD();
    } else if (e.key >= '1' && e.key <= '4') {
      const idx = Number(e.key) - 1;
      if (sim.currentMission.prismUnlocked && sim.prismEnabled) {
        sim.setSelectedBand(BAND_ORDER[idx]);
        audio.playPrism();
        ui.syncStaticHUD();
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);

  // Register deterministic window.game handle
  window.game = {
    get state() {
      return {
        screen: sim.screen,
        score: sim.score,
        lives: sim.lives,
        missionIndex: sim.missionIndex,
        missionId: sim.currentMission.id,
        orbitalHours: Number(sim.orbitalHours.toFixed(2)),
        eclipseActive: sim.eclipseActive,
        eclipseWarning: sim.eclipseWarning,
        prismEnabled: sim.prismEnabled,
        selectedBand: sim.selectedBand,
        signalStability: sim.signalStability,
        unlockedArchiveCount: sim.unlockedArchiveIds.size,
        wizardOpen: sim.wizardOpen,
        player: {
          x: Math.round(sim.phase * 1000),
          y: Math.round(sim.signalStability),
          filterTuning: Number(sim.filterTuning.toFixed(2)),
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      renderer.render(sim);
      ui.syncLiveFrame();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    jumpToEclipse() {
      sim.jumpToEclipse();
      renderer.render(sim);
      ui.syncLiveFrame();
    },
    startMission(index: number) {
      if (sim.screen === 'title') {
        document.getElementById('title-overlay')?.classList.add('hidden');
        document.getElementById('ui-layer')?.classList.remove('hidden-on-title');
        sim.screen = 'playing';
      }
      sim.loadMission(index);
      ui.closeWizard();
      ui.syncStaticHUD();
      renderer.render(sim);
    },
  };

  let lastTs = performance.now();
  const loop = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    sim.step(dt);
    renderer.render(sim);
    ui.syncLiveFrame();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  window.addEventListener('beforeunload', () => {
    unsubscribeAutoSave();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
  });
}

void boot();
