import Phaser from 'phaser';
import { SoundController } from './audio';
import { getAstronomerRank } from './data/cases';
import { OrbitalScene } from './scenes/OrbitalScene';
import { bindAutoSave, hydrateProgress, persistProgress } from './storage';
import { HudController } from './ui/HudController';

async function bootstrap(): Promise<void> {
  // Wait for local offline OFL fonts before rendering canvas labels
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if font API fails
    }
  }

  const sound = new SoundController();
  void sound.init();

  const progress = await hydrateProgress();
  const orbitalScene = new OrbitalScene();
  let hud: HudController | null = null;

  const saveProgress = () => {
    void persistProgress(progress);
  };
  bindAutoSave(() => progress);

  const hostEl = document.getElementById('game-canvas-host')!;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: hostEl,
    backgroundColor: '#060913',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [orbitalScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  orbitalScene.setCallbacks({
    onReady: () => {
      if (!hud) {
        hud = new HudController(orbitalScene, sound, progress, saveProgress);
      }
    },
    onSnapshot: (snap) => {
      hud?.onOrbitalSnapshot(snap);
    },
    onTransitStart: () => {
      hud?.onTransitStart();
    },
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      const snap = hud?.getLastSnapshot();
      const activeCase = hud?.getActiveCase();
      const completedCount = progress.completedCaseIds.length;
      return {
        screen: hud?.getScreen() ?? 'title',
        score: progress.bestScore,
        lives: 3,
        caseIndex: hud?.getCaseIndex() ?? 0,
        caseId: activeCase?.id ?? 'pyro-1b',
        activeTab: hud?.getActiveTab() ?? 'lightcurve',
        orbitalPhase: snap?.phase ?? 0,
        fluxPct: snap?.fluxPct ?? 100,
        inTransit: snap?.inTransit ?? false,
        speedMultiplier: orbitalScene.getSpeed(),
        paused: orbitalScene.isPaused(),
        completedCases: completedCount,
        player: {
          x: snap?.planetX ?? 0,
          y: snap?.planetY ?? 0,
          rank: getAstronomerRank(completedCount),
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        orbitalScene.stepSimulation(dt);
      }
    },
    pause() {
      orbitalScene.setPaused(true);
    },
    resume() {
      orbitalScene.setPaused(false);
    },
    selectCase(index: number) {
      hud?.loadCase(index, false);
    },
    jumpToTransit() {
      orbitalScene.jumpToTransit();
    },
  };
}

void bootstrap();
