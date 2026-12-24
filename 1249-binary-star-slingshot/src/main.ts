import Phaser from 'phaser';
import { ObservatoryScene } from './scenes/ObservatoryScene';
import { GameAudio } from './systems/audio';
import { GameStorage } from './systems/storage';
import { UIController } from './systems/ui';

async function bootstrap(): Promise<void> {
  // Ensure offline ChakraPetch font is loaded before canvas text renders
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback if fonts API rejects
    }
  }

  const audio = new GameAudio();
  const storage = new GameStorage();
  await storage.hydrate();
  storage.startAutoSave();
  void audio.preload();

  const scene = new ObservatoryScene();

  const ui = new UIController({
    onStart: () => scene.startInvestigation(),
    onReset: () => {
      audio.play('ui_click');
      scene.resetShot();
    },
    onToggleMute: () => audio.toggleMute(),
    onTutorialNext: () => scene.advanceTutorial(),
    onTutorialSkip: () => {
      audio.play('ui_click');
      scene.completeTutorial();
    },
    onAutoTrace: () => scene.startAutoTrace(),
    onConceptClosed: () => {
      audio.play('ui_click');
      scene.onConceptClosed();
    },
    onJournalToggled: (open: boolean) => {
      audio.play('ui_click');
      if (open) {
        ui.renderJournal(storage.data);
      }
      scene.setPaused(open);
    },
  });

  ui.setMutedLabel(audio.isMuted());
  ui.showTitle();

  scene.attachServices({
    audio,
    storage,
    ui,
    onReady: () => {
      ui.setReady();
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#090b1a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    scene.setPaused(true);
  });
  game.canvas?.addEventListener('webglcontextrestored', () => {
    scene.setPaused(false);
  });

  // Expose deterministic debug/playtest handle on window.game
  window.game = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      const clamped = Math.max(0, Math.min(30, Number(seconds) || 0));
      const step = 1 / 60;
      let remaining = clamped;
      while (remaining > 0.0001) {
        const dt = Math.min(step, remaining);
        scene.stepSim(dt);
        remaining -= dt;
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    launchAim(angleDeg: number, power: number) {
      scene.launchAim(angleDeg, power);
    },
    completeTrace() {
      scene.completeTrace();
    },
    resetShot() {
      scene.resetShot();
    },
  };
}

void bootstrap();
