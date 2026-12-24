import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { PhaseCurveRenderer, PlanetRenderer, SpectrometerRenderer } from './renderer';
import { DEFAULT_SAVE, MeteorologySim } from './simulation';
import type { SavedProgress } from './types';
import { ConsoleUI } from './ui';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts so canvas labels render with ChakraPetch/SpaceMono
  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]);
  }

  const audio = createAudio({
    bgmVolume: 0.32,
    sfxVolume: 0.65,
    muteStorageKey: 'cgt_muted',
    defaultSfxMinGapMs: 55,
  });

  let audioLoaded = false;
  let audioStarted = false;

  const loadAudioPromise = audio
    .load({
      bgm: 'assets/audio/bgm_orbital.mp3',
      click: 'assets/audio/sfx_click.wav',
      scan: 'assets/audio/sfx_scan.wav',
      lock: 'assets/audio/sfx_lock.wav',
      surge: 'assets/audio/sfx_surge.wav',
      clear: 'assets/audio/sfx_clear.wav',
      error: 'assets/audio/sfx_error.wav',
    })
    .then(() => {
      audioLoaded = true;
    })
    .catch(() => {
      // Keep running silently if audio fails in headless environment
    });

  const unlockAndStartBgm = () => {
    audio.unlock();
    if (!audioStarted) {
      audioStarted = true;
      const startMusic = () => {
        if (!audio.isMuted()) {
          audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
        }
      };
      if (audioLoaded) startMusic();
      else loadAudioPromise.then(startMusic);
    }
  };

  window.addEventListener('pointerdown', unlockAndStartBgm, { once: true });
  window.addEventListener('keydown', unlockAndStartBgm, { once: true });

  const planetCanvas = document.getElementById('planet-canvas') as HTMLCanvasElement;
  const phaseCanvas = document.getElementById('phase-canvas') as HTMLCanvasElement;
  const specCanvas = document.getElementById('spec-canvas') as HTMLCanvasElement;

  const planetRenderer = new PlanetRenderer(planetCanvas);
  const phaseRenderer = new PhaseCurveRenderer(phaseCanvas);
  const specRenderer = new SpectrometerRenderer(specCanvas);

  let ui!: ConsoleUI;

  const sim = new MeteorologySim({
    onStageChange: (stage) => {
      audio.playSfx('clear', { volume: 0.75 });
      ui.showLesson(stage.lesson);
      saveState('cobalt_progress', sim.buildSaveSnapshot()).catch(() => {});
      resizeAll();
    },
    onSurgeStart: () => {
      audio.playSfx('surge', { volume: 0.8 });
      ui.showFeedback('THERMAL SURGE! Supersonic hotspot shifted — recalibrate!', 'err');
      navigator.vibrate?.(25);
    },
    onSurgeStabilized: () => {
      audio.playSfx('clear', { volume: 0.7 });
      navigator.vibrate?.(15);
    },
    onSurgeMissed: () => {
      audio.playSfx('error', { volume: 0.75 });
      ui.showFeedback('Thermal Surge hit! Sensor Integrity damaged.', 'err');
    },
    onTaskLocked: () => {
      saveState('cobalt_progress', sim.buildSaveSnapshot()).catch(() => {});
    },
    onGameOver: (won) => {
      audio.playSfx(won ? 'clear' : 'error', { volume: 0.85 });
      ui.showGameOver(won);
      saveState('cobalt_progress', sim.buildSaveSnapshot()).catch(() => {});
    },
  });

  ui = new ConsoleUI(sim, {
    onStartClicked: () => {
      unlockAndStartBgm();
      sim.startNewExpedition(true);
      ui.openTutorial();
      ui.syncAll();
      resizeAll();
    },
    onRestartClicked: () => {
      unlockAndStartBgm();
      sim.startNewExpedition(false);
      ui.showLesson(sim.getCurrentStage().lesson);
      ui.syncAll();
      resizeAll();
    },
    onToggleMute: () => {
      unlockAndStartBgm();
      const muted = audio.toggleMute();
      if (!muted && audioLoaded) {
        audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 250 });
      }
      return muted;
    },
    onPlaySfx: (name) => {
      if (audioLoaded && !audio.isMuted()) {
        audio.playSfx(name, { volume: name === 'scan' ? 0.22 : 0.6, jitter: name === 'scan' ? 0.08 : 0.02 });
      }
    },
    onTabSwitched: () => {
      requestAnimationFrame(() => resizeAll());
    },
  });

  ui.setMuteIcon(audio.isMuted());

  // Hydrate persistent high score via platform storage
  try {
    const saved = await loadState<SavedProgress>('cobalt_progress', DEFAULT_SAVE);
    sim.hydrateSave(saved);
  } catch {
    // Use defaults
  }

  registerAutoSave(() => ({ cobalt_progress: sim.buildSaveSnapshot() }), {
    intervalMs: 12000,
  });

  // Direct pointer/touch aiming on the HD 189733b planet canvas
  let draggingPlanet = false;
  const applyPlanetAim = (clientX: number) => {
    if (sim.screen !== 'playing' || sim.isModalBlocking()) return;
    const lon = planetRenderer.screenXToLongitude(clientX);
    if (lon !== null && lon !== sim.playerLongitude) {
      sim.playerLongitude = lon;
      if (audioLoaded && !audio.isMuted()) {
        audio.playSfx('scan', { volume: 0.18, jitter: 0.06, minGapMs: 75 });
      }
      ui.syncAll();
    }
  };

  planetCanvas.addEventListener('pointerdown', (e) => {
    unlockAndStartBgm();
    if (sim.screen !== 'playing' || sim.isModalBlocking()) return;
    draggingPlanet = true;
    planetCanvas.setPointerCapture?.(e.pointerId);
    applyPlanetAim(e.clientX);
  });

  planetCanvas.addEventListener('pointermove', (e) => {
    if (!draggingPlanet) return;
    applyPlanetAim(e.clientX);
  });

  const endDrag = () => {
    draggingPlanet = false;
  };
  planetCanvas.addEventListener('pointerup', endDrag);
  planetCanvas.addEventListener('pointercancel', endDrag);

  // Keyboard shortcuts for desktop accessibility (Arrow keys tune longitude/wind, Space locks)
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing' || sim.isModalBlocking()) return;
    if (sim.activeTab === 'phase') {
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        sim.playerLongitude = Math.min(60, sim.playerLongitude + 2);
        ui.syncAll();
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        sim.playerLongitude = Math.max(0, sim.playerLongitude - 2);
        ui.syncAll();
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        sim.playerWindKmh = Math.min(10500, sim.playerWindKmh + 200);
        ui.syncAll();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        sim.playerWindKmh = Math.max(4000, sim.playerWindKmh - 200);
        ui.syncAll();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const res = sim.attemptLock('phase');
        ui.showFeedback(res.message, res.ok ? 'ok' : 'err');
        if (audioLoaded && !audio.isMuted()) audio.playSfx(res.ok ? 'lock' : 'error');
        ui.syncAll();
      }
    }
  });

  // Responsive resizing
  const resizeAll = () => {
    planetRenderer.resize();
    phaseRenderer.resize();
    specRenderer.resize();
  };
  window.addEventListener('resize', resizeAll);
  resizeAll();
  ui.syncAll();

  // Hardware gamepad polling (optional)
  const pollGamepad = (dt: number) => {
    if (sim.screen !== 'playing' || sim.isModalBlocking()) return;
    const pads = navigator.getGamepads?.();
    const gp = pads?.[0];
    if (!gp) return;
    const axX = gp.axes[0] ?? 0;
    const axY = gp.axes[1] ?? 0;
    if (Math.abs(axX) > 0.25 && sim.activeTab === 'phase') {
      sim.playerLongitude = Math.round(Math.max(0, Math.min(60, sim.playerLongitude + axX * 30 * dt)));
      ui.syncAll();
    }
    if (Math.abs(axY) > 0.25 && sim.activeTab === 'phase') {
      sim.playerWindKmh = Math.round(Math.max(4000, Math.min(10500, sim.playerWindKmh - axY * 2200 * dt)) / 100) * 100;
      ui.syncAll();
    }
  };

  // Expose deterministic window.game handle for playtesting & debugging
  const buildGameState = () => ({
    screen: sim.screen,
    score: sim.score,
    lives: Math.max(0, Math.ceil(sim.integrity / 34)),
    integrity: Math.round(sim.integrity),
    stage: sim.stageIndex + 1,
    taskIndex: sim.taskIndex,
    activeTab: sim.activeTab,
    surgeActive: sim.surge.active,
    surgesStabilized: sim.surgesStabilized,
    tutorialOpen: sim.tutorialOpen,
    lessonOpen: sim.lessonOpen,
    guideOpen: sim.guideOpen,
    player: {
      longitudeDeg: sim.playerLongitude,
      windKmh: sim.playerWindKmh,
      altitudeKm: sim.playerAltitudeKm,
      specBands: [...sim.playerSpec] as [number, number, number],
    },
  });

  window.game = {
    get state() {
      return buildGameState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      ui.syncAll();
      planetRenderer.render(sim);
      if (sim.screen !== 'title') {
        phaseRenderer.render(sim);
        if (sim.activeTab === 'spectrometer') specRenderer.render(sim);
      }
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startExpedition(skipTutorial = false) {
      sim.startNewExpedition(!skipTutorial);
      if (!skipTutorial) ui.openTutorial();
      ui.syncAll();
      resizeAll();
    },
    triggerSurgeNow() {
      sim.triggerThermalSurge();
      ui.syncAll();
    },
  };

  // Main 60fps loop
  let lastTime = performance.now();
  let uiSyncTimer = 0;
  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    pollGamepad(dt);
    sim.step(dt);

    // Sync HUD countdowns at ~10Hz during active play so timers stay crisp
    uiSyncTimer += dt;
    if (uiSyncTimer >= 0.1) {
      uiSyncTimer = 0;
      if (sim.screen === 'playing' && sim.surge.active) {
        ui.syncAll();
      }
    }

    planetRenderer.render(sim);
    if (sim.screen !== 'title') {
      phaseRenderer.render(sim);
      if (sim.activeTab === 'spectrometer') {
        specRenderer.render(sim);
      }
    }

    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

bootstrap();
