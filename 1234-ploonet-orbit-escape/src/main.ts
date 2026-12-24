import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundManager } from './audio/soundManager';
import { SCENARIOS } from './data/scenarios';
import { OrbitalScene, SceneBridge } from './scenes/OrbitalScene';
import { OrbitalSimulation } from './sim/orbitalPhysics';
import { SaveData } from './types';
import { HudController } from './ui/hudController';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  completedScenarios: [],
  seenConcepts: [],
  selectedScenario: 0
};

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SAVE, completedScenarios: [], seenConcepts: [] };
  const r = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(r.highScore) ? (r.highScore as number) : 0,
    completedScenarios: Array.isArray(r.completedScenarios)
      ? r.completedScenarios.filter((n) => Number.isInteger(n))
      : [],
    seenConcepts: Array.isArray(r.seenConcepts)
      ? r.seenConcepts.filter((s) => typeof s === 'string')
      : [],
    selectedScenario:
      Number.isInteger(r.selectedScenario) &&
      (r.selectedScenario as number) >= 0 &&
      (r.selectedScenario as number) < SCENARIOS.length
        ? (r.selectedScenario as number)
        : 0
  };
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const rawSave = await loadState<SaveData>('ploonet_save_v1', DEFAULT_SAVE);
  const save = hydrateSave(rawSave);

  const sound = new SoundManager();
  void sound.preload();

  const sim = new OrbitalSimulation(SCENARIOS[save.selectedScenario], save.selectedScenario);
  let activeScene: OrbitalScene | null = null;
  let preModalPaused = false;
  let modalPauseActive = false;

  const persistProgress = () => {
    save.highScore = Math.max(save.highScore, Math.round(sim.score));
    void saveState('ploonet_save_v1', save);
  };

  registerAutoSave(() => ({ ploonet_save_v1: save }), { intervalMs: 12000 });

  const startScenario = (index: number) => {
    const safeIdx = ((index % SCENARIOS.length) + SCENARIOS.length) % SCENARIOS.length;
    save.selectedScenario = safeIdx;
    modalPauseActive = false;
    preModalPaused = false;
    sim.reset(SCENARIOS[safeIdx], safeIdx, 'playing');
    activeScene?.rebuildDynamicSprites();
    hud.showGameplay();
    persistProgress();
  };

  const applyBurnAndFx = (dvx: number, dvy: number) => {
    sound.unlockAndStartBgm();
    const sel = sim.getSelectedMoon();
    if (!sel) return;
    if (sim.applyBurn(dvx, dvy)) {
      sound.play('thruster_burn', 0.62);
      activeScene?.spawnBurnBurst(sel, dvx, dvy);
      hud.triggerTutorial('burned');
      navigator.vibrate?.(12);
    } else if (sim.fuel <= 0.1) {
      hud.showToast('Out of Δv thruster fuel!', 'warn', 2000);
    }
  };

  const hud = new HudController(sim, sound, save, {
    onStartScenario: (idx) => startScenario(idx),
    onRetry: () => startScenario(sim.scenarioIndex),
    onReturnToMenu: () => {
      modalPauseActive = false;
      sim.reset(SCENARIOS[save.selectedScenario], save.selectedScenario, 'title');
      activeScene?.rebuildDynamicSprites();
      hud.showTitle();
    },
    onBurnDirection: (dir) => {
      sound.unlockAndStartBgm();
      const sel = sim.getSelectedMoon();
      if (!sel) return;
      const beforeVx = sel.vx;
      const beforeVy = sel.vy;
      if (sim.applyDirectionalBurn(dir, 16)) {
        sound.play('thruster_burn', 0.62);
        activeScene?.spawnBurnBurst(sel, sel.vx - beforeVx, sel.vy - beforeVy);
        hud.triggerTutorial('burned');
        navigator.vibrate?.(12);
      } else if (sim.fuel <= 0.1) {
        hud.showToast('Out of Δv thruster fuel!', 'warn', 2000);
      }
    },
    onShepherdRings: () => {
      sound.unlockAndStartBgm();
      const count = sim.shepherdRings();
      if (count > 0) {
        sound.play('ring_shepherd', 0.75);
        navigator.vibrate?.(18);
      }
    },
    onSwitchMoon: () => {
      const m = sim.selectNextMoon();
      if (m) hud.showToast(`Selected ${m.name}`, 'ok', 1400);
    },
    onSetWarp: (warp) => {
      if (warp === 0) {
        sim.paused = true;
      } else {
        sim.paused = false;
        sim.timeWarp = warp;
      }
    },
    onSolvePuzzle: () => {
      sim.solveDiagnosticPuzzle();
    },
    onPauseForModal: (paused) => {
      if (paused) {
        if (!modalPauseActive) {
          preModalPaused = sim.paused;
          modalPauseActive = true;
        }
        sim.paused = true;
      } else if (modalPauseActive) {
        modalPauseActive = false;
        sim.paused = preModalPaused;
      }
    },
    onConceptSeen: (conceptId) => {
      if (!save.seenConcepts.includes(conceptId)) {
        save.seenConcepts.push(conceptId);
        persistProgress();
      }
    }
  });

  // Wire simulation events to audio & educational HUD feedback
  sim.on('moon-escaped', (moon) => {
    sound.play('moon_escape', 0.72);
    hud.showToast(`${moon.name} escaped the Hill Sphere! +150 Science`, 'ok', 3200);
    hud.triggerTutorial('escaped');
    if (!save.seenConcepts.includes('ploonet')) {
      hud.showConceptPopup('ploonet');
    }
  });

  sim.on('moon-ploonet', (moon) => {
    sound.play('orbit_lock', 0.85);
    hud.showToast(`${moon.name} stabilized as an independent Ploonet! +500`, 'ok', 3500);
    navigator.vibrate?.(25);
  });

  sim.on('gravity-assist', (moon, planetName, bonusFuel) => {
    sound.play('gravity_assist', 0.8);
    hud.showToast(`Gravity Assist past ${planetName}! +${bonusFuel} Fuel & +250 Science`, 'ok', 3600);
  });

  sim.on('ring-shepherded', (count, pts) => {
    hud.showToast(`Shepherded ${count} fragments into planetary rings! +${pts} Science`, 'ok', 3000);
  });

  sim.on('flare-warning', () => {
    sound.play('flare_warning', 0.72);
    hud.showToast('Solar Flare Warning! Radiation wave incoming...', 'warn', 2600);
  });

  sim.on('flare-pulse', () => {
    sound.play('flare_pulse', 0.78);
    hud.showToast('Solar Flare hit! Orbit sensors offline—click Reboot Sensors!', 'danger', 3800);
  });

  sim.on('sensors-restored', (bonus) => {
    if (bonus > 0) {
      hud.showToast(`Sensors Restored! +${bonus} Science`, 'ok', 2800);
    } else {
      hud.showToast('Orbit sensors auto-recovered.', 'ok', 2200);
    }
  });

  sim.on('mission-victory', () => {
    sound.play('mission_clear', 0.85);
    if (!save.completedScenarios.includes(sim.scenario.id)) {
      save.completedScenarios.push(sim.scenario.id);
    }
    persistProgress();
    hud.showEndScreen(true);
  });

  sim.on('mission-gameover', (reason) => {
    sound.play('mission_fail', 0.78);
    persistProgress();
    hud.showEndScreen(false, reason);
  });

  // Keyboard shortcuts & hardware gamepad support
  window.addEventListener('keydown', (e) => {
    if (sim.screen !== 'playing' || hud.isModalOpen()) return;
    if (e.code === 'KeyW' || e.code === 'ArrowUp') {
      e.preventDefault();
      sound.unlockAndStartBgm();
      const sel = sim.getSelectedMoon();
      if (sel && sim.applyDirectionalBurn('prograde', 14)) {
        sound.play('thruster_burn', 0.58);
        hud.triggerTutorial('burned');
      }
    } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
      e.preventDefault();
      sound.unlockAndStartBgm();
      const sel = sim.getSelectedMoon();
      if (sel && sim.applyDirectionalBurn('retrograde', 14)) {
        sound.play('thruster_burn', 0.58);
        hud.triggerTutorial('burned');
      }
    } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
      e.preventDefault();
      sound.unlockAndStartBgm();
      const sel = sim.getSelectedMoon();
      if (sel && sim.applyDirectionalBurn('outward', 14)) {
        sound.play('thruster_burn', 0.58);
        hud.triggerTutorial('burned');
      }
    } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
      e.preventDefault();
      sound.unlockAndStartBgm();
      const sel = sim.getSelectedMoon();
      if (sel && sim.applyDirectionalBurn('inward', 14)) {
        sound.play('thruster_burn', 0.58);
        hud.triggerTutorial('burned');
      }
    } else if (e.code === 'KeyE') {
      e.preventDefault();
      const c = sim.shepherdRings();
      if (c > 0) sound.play('ring_shepherd', 0.75);
    } else if (e.code === 'Tab') {
      e.preventDefault();
      const m = sim.selectNextMoon();
      if (m) hud.showToast(`Selected ${m.name}`, 'ok', 1400);
    } else if (e.code === 'Space') {
      e.preventDefault();
      sim.paused = !sim.paused;
      hud.syncWarpButtons(sim.paused ? 0 : sim.timeWarp);
    }
  });

  // Periodic HUD sync + hardware gamepad polling
  let gamepadCooldown = 0;
  window.setInterval(() => {
    hud.sync();
    if (sim.screen === 'playing' && !hud.isModalOpen() && navigator.getGamepads) {
      gamepadCooldown = Math.max(0, gamepadCooldown - 1);
      const gp = navigator.getGamepads()[0];
      if (gp && gamepadCooldown === 0) {
        const ax = gp.axes[0] ?? 0;
        const ay = gp.axes[1] ?? 0;
        if (Math.hypot(ax, ay) > 0.45) {
          applyBurnAndFx(ax * 14, ay * 14);
          gamepadCooldown = 4;
        } else if (gp.buttons[0]?.pressed) {
          const c = sim.shepherdRings();
          if (c > 0) sound.play('ring_shepherd', 0.75);
          gamepadCooldown = 6;
        }
      }
    }
  }, 100);

  const bridge: SceneBridge = {
    sim,
    onBurnApplied: () => {},
    onDragBurn: (dvx, dvy) => applyBurnAndFx(dvx, dvy),
    onSelectMoon: (id) => {
      sim.selectMoonById(id);
      hud.sync();
    },
    onSceneReady: (scene) => {
      activeScene = scene;
      hud.showTitle();
    }
  };

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050814',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat
    },
    scene: []
  });

  game.scene.add('OrbitalScene', OrbitalScene, true, { bridge });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    sim.paused = true;
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      const wasPaused = sim.paused;
      sim.paused = false;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      sim.paused = wasPaused;
      hud.sync();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startScenario(index: number) {
      startScenario(index);
    },
    applyBurn(dvx: number, dvy: number) {
      applyBurnAndFx(dvx, dvy);
    },
    shepherdRings() {
      return sim.shepherdRings();
    },
    solveDiagnosticPuzzle() {
      sim.solveDiagnosticPuzzle();
    }
  };
}

void boot();
