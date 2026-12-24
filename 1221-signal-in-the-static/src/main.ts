import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { ObservatoryAudio } from './audio';
import { SetiSimulation } from './simulation';
import type { PersistentSave, SignalCategory } from './types';
import { ObservatoryUI } from './ui';
import { WaterfallRenderer } from './waterfall';

const SAVE_KEY = 'signal_in_the_static_save_v1';

const DEFAULT_SAVE: PersistentSave = {
  schemaVersion: 1,
  bestReputation: 0,
  highestSector: 0,
  totalPublished: 0,
  tutorialCompleted: false,
  seenPopups: [],
};

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text renders cleanly
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Continue even if font API is unavailable
  }

  const canvas = document.getElementById('waterfall-canvas') as HTMLCanvasElement;
  const audio = new ObservatoryAudio();
  void audio.preload();

  const waterfall = new WaterfallRenderer(canvas);
  let ui: ObservatoryUI | null = null;
  let lastLockedId: string | null = null;

  const sim = new SetiSimulation({
    onConceptPopup: (popup) => {
      audio.playLock();
      ui?.showConceptPopup(popup);
    },
    onStormStart: () => {
      audio.playStormAlert();
      ui?.showToast('Solar Static Storm detected! Enable Signal Averaging to clear static.', 'warn');
    },
    onTutorialAdvance: () => {
      audio.playLock();
    },
    onSignalLocked: (sig) => {
      if (sig.id !== lastLockedId) {
        lastLockedId = sig.id;
        audio.playLock();
      }
    },
    onFeedback: (msg, tone) => {
      ui?.showToast(msg, tone);
    },
    onStateChange: () => {
      ui?.refreshAll();
    },
  });

  // Load persistent progress safely
  try {
    const saved = await loadState<PersistentSave>(SAVE_KEY, DEFAULT_SAVE);
    sim.hydrateSave(saved);
  } catch {
    // Start fresh if storage unavailable
  }

  const persistNow = () => {
    void saveState(SAVE_KEY, sim.exportSave());
  };

  registerAutoSave(() => sim.exportSave(), { intervalMs: 12000, key: SAVE_KEY });

  ui = new ObservatoryUI(sim, audio, waterfall, persistNow);

  // Resize handling
  const handleResize = () => waterfall.resize();
  window.addEventListener('resize', handleResize);
  waterfall.resize();
  waterfall.prewarm(sim, 95);

  // Direct pointer/touch interaction on the Waterfall Spectrogram
  let dragging = false;
  const tuneFromPointer = (clientX: number) => {
    if (sim.screen !== 'playing') return;
    const norm = waterfall.clientXToNormFreq(clientX, sim);
    if (norm !== null) {
      sim.setReticleFreq(norm);
      ui?.refreshTelemetry();
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    audio.unlockAndStartBgm();
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
    tuneFromPointer(e.clientX);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    tuneFromPointer(e.clientX);
  });

  canvas.addEventListener('pointerup', (e) => {
    dragging = false;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  });

  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });

  // Keyboard shortcuts for desktop analysts
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing' || sim.activePopup) return;
    if (e.key === 'ArrowLeft') {
      sim.setReticleFreq(sim.reticleFreq - 0.015 / sim.zoom);
      audio.playTune();
      ui?.refreshTelemetry();
    } else if (e.key === 'ArrowRight') {
      sim.setReticleFreq(sim.reticleFreq + 0.015 / sim.zoom);
      audio.playTune();
      ui?.refreshTelemetry();
    } else if (e.key.toLowerCase() === 'a') {
      sim.toggleAveraging();
      audio.playAveraging();
      ui?.refreshAll();
    } else if (e.key.toLowerCase() === 'e') {
      sim.toggleEarthFilter();
      audio.playTune();
      ui?.refreshAll();
    } else if (e.key.toLowerCase() === 'm') {
      audio.toggleMute();
    } else if (e.key === '1') {
      document.getElementById('btn-class-earth')?.click();
    } else if (e.key === '2') {
      document.getElementById('btn-class-natural')?.click();
    } else if (e.key === '3') {
      document.getElementById('btn-class-techno')?.click();
    }
  });

  // Expose deterministic window.game handle for playtesting & debugging
  const gameHandle = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
        waterfall.render(sim, dt);
        ui?.tickToast(dt);
      }
      ui?.refreshAll();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame(skipTutorial = false) {
      ui?.startShift(skipTutorial);
    },
    selectSignalAt(normFreq: number) {
      sim.setReticleFreq(normFreq);
      ui?.refreshTelemetry();
    },
    classifySelected(category: SignalCategory) {
      const res = sim.classifySelected(category);
      ui?.refreshAll();
      return res;
    },
  };
  window.game = gameHandle;

  // Main 60 FPS loop
  let lastTime = performance.now();
  let hudAccum = 0;

  const frame = (now: number) => {
    const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    sim.step(dt);
    waterfall.render(sim, dt);
    ui?.tickToast(dt);

    hudAccum += dt;
    if (hudAccum >= 0.12) {
      hudAccum = 0;
      ui?.refreshTelemetry();
    }

    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);
}

void boot();
