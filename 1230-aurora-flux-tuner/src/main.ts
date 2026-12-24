import Phaser from 'phaser';
import { SoundEngine } from './audio/SoundEngine';
import { SimulationScene } from './scenes/SimulationScene';
import { PhysicsEngine } from './sim/PhysicsEngine';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  // Ensure offline OFL fonts are ready before canvas text renders
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font loading reports an error
    }
  }

  const sound = new SoundEngine();
  void sound.preload();

  const physics = new PhysicsEngine();
  await physics.initPersistence();

  const simScene = new SimulationScene();
  simScene.bindEngine(physics);

  const hud = new HudController(physics, sound);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0B0D2A',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [simScene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss cleanly
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Animate oscilloscope canvas in sync with rAF
  let lastScopeTime = performance.now();
  const scopeLoop = (now: number) => {
    const dt = Math.min((now - lastScopeTime) / 1000, 0.05);
    lastScopeTime = now;
    hud.renderOscilloscope(dt);
    requestAnimationFrame(scopeLoop);
  };
  requestAnimationFrame(scopeLoop);

  // Keyboard shortcuts for accessibility & desktop tuning
  window.addEventListener('keydown', (e) => {
    if (physics.state.screen !== 'playing' || physics.state.paused) return;
    const st = physics.state;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      physics.setControls(st.orbitRadius - 0.2, st.dynamoStrength, st.receiverFreq);
      hud.syncSlidersFromState();
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      physics.setControls(st.orbitRadius + 0.2, st.dynamoStrength, st.receiverFreq);
      hud.syncSlidersFromState();
    } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
      physics.setControls(st.orbitRadius, st.dynamoStrength + 0.2, st.receiverFreq);
      hud.syncSlidersFromState();
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
      physics.setControls(st.orbitRadius, st.dynamoStrength - 0.2, st.receiverFreq);
      hud.syncSlidersFromState();
    } else if (e.key === 'q' || e.key === 'Q') {
      physics.setControls(st.orbitRadius, st.dynamoStrength, st.receiverFreq - 5);
      hud.syncSlidersFromState();
    } else if (e.key === 'e' || e.key === 'E') {
      physics.setControls(st.orbitRadius, st.dynamoStrength, st.receiverFreq + 5);
      hud.syncSlidersFromState();
    }
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      const st = physics.state;
      const sys = physics.getCurrentSystem();
      return {
        screen: st.screen,
        score: st.score,
        lives: 3,
        player: {
          systemId: sys.id,
          orbitRadius: st.orbitRadius,
          dynamoStrength: st.dynamoStrength,
          receiverFreq: st.receiverFreq,
          lockProgress: Math.round(st.lockProgress),
          insideAlfven: st.insideAlfven,
          fluxActive: st.fluxActive,
          signalMatch: Math.round(st.signalMatch * 100) / 100,
        },
        verifiedCount: st.verifiedCount,
        systemIndex: st.systemIndex,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        physics.step(dt);
      }
      hud.renderOscilloscope(seconds);
    },
    pause() {
      physics.setPaused(true);
    },
    resume() {
      physics.setPaused(false);
    },
    startGame() {
      hud.enterGameplay();
    },
    selectSystem(index: number) {
      physics.selectSystem(index);
      hud.syncSlidersFromState();
    },
    setControls(orbit: number, dynamo: number, freq: number) {
      physics.setControls(orbit, dynamo, freq);
      hud.syncSlidersFromState();
    },
  };
}

void bootstrap();
