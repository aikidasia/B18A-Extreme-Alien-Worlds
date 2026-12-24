import Phaser from 'phaser';
import { BINARY_PAIRS } from './data/astronomyData';
import { RadarScene } from './scenes/RadarScene';
import { AudioSystem } from './systems/audio';
import { bindSurveyAutoSave, loadSurveySave } from './systems/storage';
import { HudController } from './ui/HudController';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as {
    renderNodes?: { getNode?: (name: string) => Record<string, unknown> };
  })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions?: { wrapFrame: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run?: (...args: unknown[]) => void;
        frame?: {
          u0: number;
          v0: number;
          u1: number;
          v1: number;
          source?: { glTexture?: { wrapS: number; wrapT: number } };
        };
        uvMatrix?: { quad: number[] };
      }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  // Wait briefly for offline @font-face fonts to settle
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const audio = new AudioSystem();
  void audio.init();

  const { save, hasExistingProgress } = await loadSurveySave();
  const radarScene = new RadarScene();
  const hud = new HudController(save, hasExistingProgress, radarScene, audio);
  radarScene.configure(() => hud.getSave(), audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#140919',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [radarScene],
    callbacks: {
      postBoot: (bootedGame) => {
        enableTileSpriteHardwareRepeat(bootedGame);
        const canvas = bootedGame.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
  });

  bindSurveyAutoSave(() => hud.getSave());

  // Expose typed window.game handle for deterministic playtest inspection
  window.game = {
    get state() {
      const current = hud.getSave();
      return {
        screen: hud.isStarted() ? ('playing' as const) : ('title' as const),
        score: current.totalScore,
        researchData: current.researchData,
        sector: current.currentSector,
        analyzedCount: current.analyzedPairIds.length,
        totalPairs: BINARY_PAIRS.length,
        inDust: radarScene.isInDust(),
        activeModal: hud.getActiveModal(),
        player: radarScene.getProbePosition(),
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        radarScene.stepSimulation(dt);
      }
    },
    pause() {
      radarScene.setPaused(true);
    },
    resume() {
      radarScene.setPaused(false);
    },
    openSpectralForPair(pairId: string) {
      const pair = BINARY_PAIRS.find((p) => p.id === pairId);
      if (pair) {
        hud.openSpectralModal(pair);
      }
    },
  };

  // Prevent unused lint warning on game reference
  void game;
}

void boot();
