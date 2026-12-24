import { GameController } from './game/GameController';
import { HudManager } from './ui/HudManager';

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById('space-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root');
  if (!canvas || !uiRoot) {
    throw new Error('Missing #space-canvas or #ui-root');
  }

  // Wait briefly for offline @font-face fonts to settle (non-blocking fallback)
  try {
    await Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // ignore
  }

  const controller = new GameController(canvas);
  const hud = new HudManager(controller, uiRoot);

  // Register deterministic window.game handle for playtesting & debugging
  const handle = {
    get state() {
      return controller.getSnapshot();
    },
    sim(seconds: number) {
      controller.sim(seconds);
    },
    pause() {
      controller.pause();
    },
    resume() {
      controller.resume();
    },
    startGame(skipTutorial = false) {
      controller.startGame(skipTutorial);
    },
    selectStar(starId: string) {
      controller.selectStar(starId, true);
    },
    jumpToStar(starId: string) {
      controller.jumpToStar(starId);
    },
    traceSelectedStar() {
      return controller.traceSelectedStar();
    },
    forecastSelectedStar() {
      return controller.forecastSelectedStar();
    },
    fireDampener() {
      return controller.fireDampener();
    },
    setEpoch(epochMyr: number) {
      controller.setEpoch(epochMyr);
    },
  };
  window.game = handle;

  // Responsive viewport resize
  const onResize = () => {
    controller.spaceScene.resize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  // Initial HUD render before warmup resolves
  hud.render(controller.getSnapshot());

  // Warm up WebGL2 shaders behind data-gate="loading" -> "ready"
  await controller.boot();
}

bootstrap().catch((err) => {
  console.error('Rogue Star Navigator boot error:', err);
});
