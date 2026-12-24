import Phaser from 'phaser';
import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { SoundManager } from './audio/soundManager';
import { DEFAULT_SAVE, NEIGHBORHOODS } from './data/curriculum';
import { ObservatoryScene } from './scenes/ObservatoryScene';
import { LensClass, NeighborhoodId, SaveData, ToolId } from './types';
import { HudController } from './ui/hudController';

const SAVE_KEY = 'einstein_ring_hunter_save_v1';

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const r = raw as Partial<SaveData>;
  const unlockedNeighborhoods = Array.isArray(r.unlockedNeighborhoods)
    ? (r.unlockedNeighborhoods.filter((id): id is NeighborhoodId => id in NEIGHBORHOODS))
    : ['galactic_bulge' as NeighborhoodId];
  if (!unlockedNeighborhoods.includes('galactic_bulge')) {
    unlockedNeighborhoods.unshift('galactic_bulge');
  }
  const currentNeighborhood: NeighborhoodId =
    r.currentNeighborhood && unlockedNeighborhoods.includes(r.currentNeighborhood)
      ? r.currentNeighborhood
      : 'galactic_bulge';

  return {
    ...structuredClone(DEFAULT_SAVE),
    score: Number.isFinite(r.score) ? Math.max(0, r.score as number) : 0,
    discoveries: Number.isFinite(r.discoveries) ? Math.max(0, r.discoveries as number) : 0,
    tutorialCompleted: Boolean(r.tutorialCompleted),
    unlockedNeighborhoods,
    unlockedTools: Array.isArray(r.unlockedTools) ? (r.unlockedTools as ToolId[]) : [],
    seenConcepts: Array.isArray(r.seenConcepts) ? r.seenConcepts.map(String) : [],
    currentNeighborhood,
  };
}

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const rawSave = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
  const save = hydrateSave(rawSave);

  const sound = new SoundManager();
  sound.init().catch(() => {});

  const scene = new ObservatoryScene();

  const hud = new HudController({
    onStartGame: () => scene.startGame(),
    onSelectNeighborhood: (id) => scene.selectNeighborhood(id),
    onToggleMute: () => sound.toggleMute(),
    onReplayTutorial: () => scene.replayTutorial(),
    onSkipTutorial: () => scene.skipTutorial(),
    onAlignSliderChange: (val) => scene.setAlignFromSlider(val),
    onCaptureClick: () => scene.captureCurrentEvent(),
    onSubmitGuess: (cls) => scene.submitGuess(cls),
    onNextScan: () => scene.nextScan(),
  });

  const persist = (): void => {
    saveState(SAVE_KEY, save).catch(() => {});
  };

  scene.setDependencies({
    sound,
    hud,
    save,
    onSaveChanged: persist,
  });

  registerAutoSave(() => ({ [SAVE_KEY]: save }), { intervalMs: 12000 });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#060916',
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
  });

  window.game = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startGame() {
      scene.startGame();
    },
    lockActiveEvent() {
      return scene.lockActiveEvent();
    },
    captureCurrentEvent() {
      return scene.captureCurrentEvent();
    },
    submitGuess(lensClass: LensClass) {
      return scene.submitGuess(lensClass);
    },
    nextScan() {
      scene.nextScan();
    },
  };
}

bootstrap().catch((err) => {
  console.error('Failed to bootstrap Einstein Ring Hunter:', err);
});
