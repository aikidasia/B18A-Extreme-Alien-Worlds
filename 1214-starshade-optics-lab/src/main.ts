import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { MISSIONS } from './data';
import {
  DEFAULT_SAVE,
  advanceToStage,
  applyMirrorGridNudge,
  autoAlignCurrentStage,
  clamp,
  createInitialState,
  dismissActiveWizard,
  loadMissionIntoState,
  recomputeOptics,
  stepSimulation,
  tagPlanet,
} from './optics';
import { OpticsRenderer } from './renderer';
import { SaveData, SimulationState, WavefrontModeKey } from './types';
import { LabUI, showDiscoveryToast } from './ui';

const SAVE_KEY = 'starshade_optics_lab_v1';

async function bootstrap(): Promise<void> {
  const rawSave = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  const hydratedSave: SaveData = {
    schemaVersion: 1,
    completedMissions: Array.isArray(rawSave?.completedMissions)
      ? rawSave.completedMissions
      : [],
    totalDiscoveries: Number.isFinite(rawSave?.totalDiscoveries)
      ? Number(rawSave.totalDiscoveries)
      : 0,
    bestContrastExp: Number.isFinite(rawSave?.bestContrastExp)
      ? Number(rawSave.bestContrastExp)
      : 4.0,
    tutorialsEnabled:
      typeof rawSave?.tutorialsEnabled === 'boolean' ? rawSave.tutorialsEnabled : true,
    muted: typeof rawSave?.muted === 'boolean' ? rawSave.muted : false,
  };

  const state: SimulationState = createInitialState(hydratedSave);

  const audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.62,
    muted: state.muted,
    muteStorageKey: 'starshade_optics_mute',
    defaultSfxMinGapMs: 45,
  });

  let audioLoaded = false;
  let audioStarted = false;

  const ensureAudioReady = () => {
    audio.unlock();
    if (!audioLoaded) {
      audioLoaded = true;
      void audio
        .load({
          bgm: 'assets/audio/ambient_lab.mp3',
          click: 'assets/audio/ui_click.wav',
          actuator: 'assets/audio/actuator.wav',
          thruster: 'assets/audio/thruster.wav',
          lock: 'assets/audio/lock_chime.wav',
          shutter: 'assets/audio/shutter.wav',
          discover: 'assets/audio/discover.wav',
          complete: 'assets/audio/complete.wav',
        })
        .then(() => {
          if (!audioStarted && !state.muted) {
            audioStarted = true;
            audio.playBgm('bgm', { loop: true, fadeMs: 1200 });
          }
        });
    } else if (!audioStarted && !state.muted) {
      audioStarted = true;
      audio.playBgm('bgm', { loop: true, fadeMs: 900 });
    }
  };

  const playSfx = (key: string, opts?: { volume?: number; rate?: number; jitter?: number }) => {
    if (state.muted) return;
    audio.playSfx(key, opts);
  };

  const buildSavePayload = (): SaveData => ({
    schemaVersion: 1,
    completedMissions: [...state.completedMissions],
    totalDiscoveries: state.totalDiscoveries,
    bestContrastExp: state.bestContrastExp,
    tutorialsEnabled: state.tutorialsEnabled,
    muted: state.muted,
  });

  const persistProgress = () => {
    void saveState(SAVE_KEY, buildSavePayload());
  };

  registerAutoSave(() => ({ [SAVE_KEY]: buildSavePayload() }), { intervalMs: 12000 });

  const mainCanvas = document.getElementById('optics-canvas') as HTMLCanvasElement;
  const oscCanvas = document.getElementById('oscilloscope-canvas') as HTMLCanvasElement;
  const mirrorCanvas = document.getElementById('mirror-canvas') as HTMLCanvasElement;

  const renderer = new OpticsRenderer(mainCanvas, oscCanvas, mirrorCanvas);
  renderer.resize();

  const keysHeld = new Set<string>();
  let buttonThruster = { x: 0, y: 0 };
  let draggingStarshade = false;
  let draggingMirror = false;
  let paused = false;

  const ui = new LabUI({
    onLaunchLab: () => {
      ensureAudioReady();
      playSfx('click');
      loadMissionIntoState(state, 0);
      ui.sync(state);
      renderer.resize();
    },
    onSelectMission: (idx) => {
      ensureAudioReady();
      playSfx('click');
      loadMissionIntoState(state, idx);
      ui.sync(state);
    },
    onModeSliderChange: (key: WavefrontModeKey, value: number) => {
      ensureAudioReady();
      state.mirrorModes[key] = clamp(value, -1, 1);
      const wasLocked = state.aoLocked;
      recomputeOptics(state);
      playSfx('actuator', { volume: 0.45, jitter: 0.08 });
      if (!wasLocked && state.aoLocked) {
        playSfx('lock', { volume: 0.75 });
      }
      ui.sync(state);
    },
    onAdvanceStage: (stage) => {
      ensureAudioReady();
      if (advanceToStage(state, stage)) {
        playSfx('lock', { volume: 0.8 });
        persistProgress();
        ui.sync(state);
      }
    },
    onToggleCoronagraph: () => {
      ensureAudioReady();
      state.coronagraphDeployed = !state.coronagraphDeployed;
      recomputeOptics(state);
      playSfx(state.coronagraphDeployed ? 'lock' : 'click', { volume: 0.65 });
      ui.sync(state);
    },
    onToggleStarshade: () => {
      ensureAudioReady();
      state.starshadeDeployed = !state.starshadeDeployed;
      recomputeOptics(state);
      playSfx(state.starshadeDeployed ? 'lock' : 'click', { volume: 0.65 });
      ui.sync(state);
    },
    onStarshadeSliderChange: (axis, value) => {
      ensureAudioReady();
      if (!state.starshadeDeployed) return;
      const wasLocked = state.starshadeLocked;
      if (axis === 'x') state.starshadeX = clamp(value, -110, 110);
      else state.starshadeY = clamp(value, -110, 110);
      recomputeOptics(state);
      playSfx('thruster', { volume: 0.35, jitter: 0.1 });
      if (!wasLocked && state.starshadeLocked) {
        playSfx('lock', { volume: 0.8 });
      }
      ui.sync(state);
    },
    onThrusterHold: (dx, dy) => {
      ensureAudioReady();
      buttonThruster = { x: dx, y: dy };
      if (dx !== 0 || dy !== 0) {
        playSfx('thruster', { volume: 0.45 });
      }
    },
    onStartExposure: () => {
      ensureAudioReady();
      if (state.stage === 3 && !state.isExposing && !state.exposureComplete) {
        state.isExposing = true;
        state.exposureProgress = 0;
        playSfx('shutter', { volume: 0.75 });
        ui.sync(state);
      }
    },
    onDismissWizard: () => {
      ensureAudioReady();
      playSfx('click');
      dismissActiveWizard(state);
      ui.sync(state);
    },
    onSkipTutorials: () => {
      ensureAudioReady();
      playSfx('click');
      state.tutorialsEnabled = false;
      state.activeWizard = null;
      persistProgress();
      ui.sync(state);
    },
    onToggleGlossary: () => {
      ensureAudioReady();
      playSfx('click');
      state.glossaryOpen = !state.glossaryOpen;
      ui.sync(state);
    },
    onToggleMute: () => {
      ensureAudioReady();
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      if (!state.muted && !audioStarted && audioLoaded) {
        audioStarted = true;
        audio.playBgm('bgm', { loop: true, fadeMs: 600 });
      }
      persistProgress();
      ui.sync(state);
    },
    onNextMission: () => {
      ensureAudioReady();
      playSfx('click');
      const nextIdx = (state.missionIndex + 1) % MISSIONS.length;
      loadMissionIntoState(state, nextIdx);
      ui.sync(state);
    },
    onReplayMission: () => {
      ensureAudioReady();
      playSfx('click');
      loadMissionIntoState(state, state.missionIndex);
      ui.sync(state);
    },
    onAutoHint: () => {
      ensureAudioReady();
      // Gentle educational assist: nudges mirror 45% closer to ideal wavefront
      const mission = MISSIONS[state.missionIndex];
      for (const key of mission.activeModes) {
        state.mirrorModes[key] += (state.targetModes[key] - state.mirrorModes[key]) * 0.45;
      }
      recomputeOptics(state);
      playSfx(state.aoLocked ? 'lock' : 'actuator', { volume: 0.6 });
      ui.sync(state);
    },
  });

  // Direct pointer interaction on main telescope canvas (drag Starshade in Stage 2, tap planets in Stage 3)
  mainCanvas.addEventListener('pointerdown', (e) => {
    ensureAudioReady();
    if (state.screen !== 'playing' || state.activeWizard || state.glossaryOpen) return;
    const rect = mainCanvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    // Stage 3: Click/tap revealed exoplanets
    if (state.stage === 3 && state.exposureComplete) {
      const hit = renderer.findPlanetAtPoint(state, px, py);
      if (hit) {
        const wasDiscovered = hit.discovered;
        tagPlanet(state, hit.id);
        if (!wasDiscovered) {
          playSfx('discover', { volume: 0.85 });
          showDiscoveryToast(hit);
          navigator.vibrate?.(18);
          persistProgress();
          if (state.discoveredCount >= state.planets.length) {
            window.setTimeout(() => {
              if (state.screen === 'playing' && state.discoveredCount >= state.planets.length) {
                state.screen = 'mission_complete';
                playSfx('complete', { volume: 0.85 });
                persistProgress();
                ui.sync(state);
              }
            }, 900);
          }
        } else {
          playSfx('click', { volume: 0.5 });
        }
        ui.sync(state);
        return;
      }
    }

    // Stage 2: Drag Starshade directly on the optical viewport
    if (state.stage === 2 && state.starshadeDeployed) {
      const shadePos = renderer.getStarshadeScreenPosition(state);
      const dist = Math.hypot(px - shadePos.x, py - shadePos.y);
      const m = renderer.getMetrics();
      if (dist < Math.max(58, m.fieldRadius * 0.35)) {
        draggingStarshade = true;
        mainCanvas.setPointerCapture(e.pointerId);
        playSfx('thruster', { volume: 0.35 });
      }
    }
  });

  mainCanvas.addEventListener('pointermove', (e) => {
    if (!draggingStarshade || state.stage !== 2 || !state.starshadeDeployed) return;
    const rect = mainCanvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const m = renderer.getMetrics();
    const wasLocked = state.starshadeLocked;
    state.starshadeX = clamp((px - m.cx) / m.metersToPx, -110, 110);
    state.starshadeY = clamp((py - m.cy) / m.metersToPx, -110, 110);
    state.starshadeVx = 0;
    state.starshadeVy = 0;
    recomputeOptics(state);
    if (!wasLocked && state.starshadeLocked) {
      playSfx('lock', { volume: 0.8 });
      navigator.vibrate?.(15);
    }
    ui.sync(state);
  });

  const endShadeDrag = () => {
    draggingStarshade = false;
  };
  mainCanvas.addEventListener('pointerup', endShadeDrag);
  mainCanvas.addEventListener('pointercancel', endShadeDrag);

  // Direct pointer interaction on the 5x5 Deformable Mirror Actuator Grid
  const handleMirrorPointer = (e: PointerEvent) => {
    if (state.screen !== 'playing' || state.stage !== 1) return;
    const rect = mirrorCanvas.getBoundingClientRect();
    const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    const wasLocked = state.aoLocked;
    applyMirrorGridNudge(state, nx, ny, 0.24);
    playSfx('actuator', { volume: 0.4, jitter: 0.1 });
    if (!wasLocked && state.aoLocked) {
      playSfx('lock', { volume: 0.8 });
      navigator.vibrate?.(15);
    }
    ui.sync(state);
  };

  mirrorCanvas.addEventListener('pointerdown', (e) => {
    ensureAudioReady();
    draggingMirror = true;
    mirrorCanvas.setPointerCapture(e.pointerId);
    handleMirrorPointer(e);
  });
  mirrorCanvas.addEventListener('pointermove', (e) => {
    if (draggingMirror) handleMirrorPointer(e);
  });
  mirrorCanvas.addEventListener('pointerup', () => {
    draggingMirror = false;
  });
  mirrorCanvas.addEventListener('pointercancel', () => {
    draggingMirror = false;
  });

  // Keyboard shortcuts & Starshade steering
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    keysHeld.add(code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code) && state.stage === 2) {
      e.preventDefault();
    }
    if ((code === 'Space' || code === 'Enter') && state.activeWizard) {
      e.preventDefault();
      ensureAudioReady();
      playSfx('click');
      dismissActiveWizard(state);
      ui.sync(state);
    } else if (code === 'KeyG' && state.screen === 'playing') {
      state.glossaryOpen = !state.glossaryOpen;
      ui.sync(state);
    } else if (code === 'KeyM') {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      ui.sync(state);
    }
  });

  window.addEventListener('keyup', (e) => {
    keysHeld.delete(e.code);
  });

  window.addEventListener('resize', () => {
    renderer.resize();
  });

  const getCombinedThrusterInput = (): { x: number; y: number } => {
    let x = buttonThruster.x;
    let y = buttonThruster.y;
    if (keysHeld.has('ArrowLeft') || keysHeld.has('KeyA')) x -= 1;
    if (keysHeld.has('ArrowRight') || keysHeld.has('KeyD')) x += 1;
    if (keysHeld.has('ArrowUp') || keysHeld.has('KeyW')) y -= 1;
    if (keysHeld.has('ArrowDown') || keysHeld.has('KeyS')) y += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0] || 0) > 0.18) x += pad.axes[0];
      if (Math.abs(pad.axes[1] || 0) > 0.18) y += pad.axes[1];
    }

    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  };

  // Expose deterministic window.game handle for playtesting & inspection
  const updateGameHandle = () => {
    window.game = {
      state: {
        screen: state.screen,
        score: state.score,
        lives: 3,
        missionIndex: state.missionIndex,
        stage: state.stage,
        wavefrontErrorNm: state.wavefrontErrorNm,
        strehlRatio: Math.round(state.strehlRatio * 100) / 100,
        contrastExp: state.contrastExp,
        alignmentOffsetM: state.alignmentOffsetM,
        exposureProgress: Math.round(state.exposureProgress * 100) / 100,
        discoveredCount: state.discoveredCount,
        totalPlanets: state.planets.length,
        activeWizardId: state.activeWizard?.id ?? null,
        player: {
          x: Math.round(state.starshadeX * 10) / 10,
          y: Math.round(state.starshadeY * 10) / 10,
        },
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          stepSimulation(state, dt, getCombinedThrusterInput());
        }
        ui.sync(state);
        renderer.render(state, getCombinedThrusterInput());
        updateGameHandle();
      },
      pause() {
        paused = true;
      },
      resume() {
        paused = false;
      },
      autoAlign() {
        autoAlignCurrentStage(state);
        ui.sync(state);
        renderer.render(state, { x: 0, y: 0 });
        updateGameHandle();
      },
      dismissWizard() {
        state.activeWizard = null;
        ui.sync(state);
        updateGameHandle();
      },
      startMission(index = 0) {
        loadMissionIntoState(state, index);
        renderer.resize();
        ui.sync(state);
        updateGameHandle();
      },
    };
  };

  updateGameHandle();
  ui.sync(state);

  // Wait for custom fonts softly, then re-render cleanly
  if (document.fonts && document.fonts.ready) {
    void document.fonts.ready.then(() => {
      renderer.resize();
    });
  }

  let lastTs = performance.now();
  let uiSyncAccum = 0;

  const loop = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;

    const thruster = getCombinedThrusterInput();
    if (!paused) {
      const res = stepSimulation(state, dt, thruster);
      if (res.exposureJustFinished) {
        playSfx('lock', { volume: 0.85 });
        ui.sync(state);
      }
    }

    renderer.render(state, thruster);

    uiSyncAccum += dt;
    if (uiSyncAccum >= 0.08) {
      uiSyncAccum = 0;
      ui.sync(state);
      updateGameHandle();
    }

    requestAnimationFrame(loop);
  };

  requestAnimationFrame(loop);
}

void bootstrap();
