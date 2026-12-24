import { ObservatoryAudio } from './audio';
import { ObservatoryRenderer } from './renderer';
import { PulsarSimulation } from './simulation';
import { ObservatoryUI } from './ui';
import type { GameHandle } from './types';

async function bootstrap(): Promise<void> {
  // Wait for offline OFL fonts so Canvas text renders with Chakra Petch & Space Mono
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const audio = new ObservatoryAudio();
  const sim = new PulsarSimulation();
  const renderer = new ObservatoryRenderer(canvas);
  const ui = new ObservatoryUI(sim, audio, renderer);

  void audio.init();
  void sim.hydrateSave();

  const handleResize = (): void => {
    renderer.resize(ui.getTopInset(), ui.getBottomInset());
    if (sim.tutorialStep !== 'done') {
      ui.updateTutorialUI(sim.tutorialStep);
    }
  };

  sim.on('stateChanged', () => {
    // Recompute canvas insets when top bar / control deck toggle visibility
    renderer.resize(ui.getTopInset(), ui.getBottomInset());
  });

  window.addEventListener('resize', handleResize);
  handleResize();

  // Keyboard & Gamepad input
  const keysHeld = new Set<string>();
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      keysHeld.add('left');
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      keysHeld.add('right');
    } else if (e.key === 'r' || e.key === 'R') {
      if (sim.screen === 'playing' && !sim.isModalOpen) {
        audio.unlockAndStartBgm();
        if (sim.recalibrate()) {
          audio.playRecalibrate();
          ui.showToast('Wave baseline stabilized!', 'success');
        }
      }
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (sim.screen === 'title') {
        e.preventDefault();
        audio.unlockAndStartBgm();
        audio.playClick();
        sim.startNewGame();
      } else if (sim.activeConcept) {
        e.preventDefault();
        audio.playClick();
        sim.dismissConcept();
      } else if (sim.pendingDiscovery) {
        e.preventDefault();
        audio.playClick();
        sim.continueAfterDiscovery();
      } else if (sim.screen === 'playing') {
        e.preventDefault();
        audio.unlockAndStartBgm();
        if (sim.tutorialStep === 'read_ticks') {
          audio.playClick();
          sim.advanceTutorialFromRead();
        } else {
          sim.tryLockSignal();
        }
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      keysHeld.delete('left');
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      keysHeld.delete('right');
    }
  });

  let prevGamepadRecal = false;
  let prevGamepadLock = false;
  let keyTuneAccum = 0;

  const pollInputs = (dt: number): void => {
    if (sim.screen !== 'playing' || sim.isModalOpen) return;

    let axis = 0;
    if (keysHeld.has('left')) axis -= 1;
    if (keysHeld.has('right')) axis += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0] || 0) > 0.25) {
        axis = pad.axes[0];
      } else if (pad.buttons[14]?.pressed) {
        axis = -1;
      } else if (pad.buttons[15]?.pressed) {
        axis = 1;
      }

      const recalPressed = Boolean(pad.buttons[2]?.pressed || pad.buttons[1]?.pressed);
      if (recalPressed && !prevGamepadRecal) {
        audio.unlockAndStartBgm();
        if (sim.recalibrate()) {
          audio.playRecalibrate();
          ui.showToast('Wave baseline stabilized!', 'success');
        }
      }
      prevGamepadRecal = recalPressed;

      const lockPressed = Boolean(pad.buttons[0]?.pressed);
      if (lockPressed && !prevGamepadLock) {
        audio.unlockAndStartBgm();
        sim.tryLockSignal();
      }
      prevGamepadLock = lockPressed;
    }

    if (axis !== 0) {
      keyTuneAccum += axis * dt * 42;
      if (Math.abs(keyTuneAccum) >= 1) {
        const step = Math.trunc(keyTuneAccum);
        keyTuneAccum -= step;
        sim.nudgeFilter(step);
        audio.playTune(sim.filterValue / 100);
      }
    } else {
      keyTuneAccum = 0;
    }
  };

  // Expose deterministic window.game handle for automated playtests
  const gameHandle: GameHandle = {
    get state() {
      return {
        screen: sim.screen,
        score: sim.score,
        lives: 3,
        player: {
          filterValue: sim.filterValue,
          signalClarity: sim.signalClarity,
          stageIndex: sim.stageIndex,
          discoveredCount: sim.discovered.length,
        },
        tutorialStep: sim.tutorialStep,
        discovered: [...sim.discovered],
        canLock: sim.signalClarity >= 72,
        activeConcept: sim.activeConcept,
        pendingDiscovery: sim.pendingDiscovery,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      ui.sync(sim.getSnapshot());
      renderer.render(sim);
    },
    pause() {
      sim.pause();
    },
    resume() {
      sim.resume();
    },
    debugTuneToTarget() {
      sim.setFilterValue(Math.round(sim.targetFreq));
    },
    debugRecalibrate() {
      sim.recalibrate();
    },
    debugLockSignal() {
      return sim.tryLockSignal();
    },
    debugDismissModals() {
      if (sim.activeConcept) sim.dismissConcept();
      if (sim.pendingDiscovery) sim.continueAfterDiscovery();
    },
  };
  window.game = gameHandle;

  // Main 60fps loop
  let lastTime = performance.now();
  let uiSyncTimer = 0;

  const frame = (now: number): void => {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    pollInputs(dt);
    sim.step(dt);

    // Sync HUD controls smoothly at ~12Hz for live clarity & cooldown readouts
    uiSyncTimer += dt;
    if (uiSyncTimer >= 0.08) {
      uiSyncTimer = 0;
      ui.sync(sim.getSnapshot());
    }

    renderer.render(sim);
    requestAnimationFrame(frame);
  };

  ui.sync(sim.getSnapshot());
  requestAnimationFrame(frame);
}

void bootstrap();
