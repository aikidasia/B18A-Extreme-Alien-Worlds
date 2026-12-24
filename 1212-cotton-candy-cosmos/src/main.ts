import Phaser from 'phaser';
import { CosmosScene } from './scenes/CosmosScene';
import { HudController } from './ui/HudController';
import { GameHandle } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })?.renderNodes;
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

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const cosmosScene = new CosmosScene();
  const hud = new HudController(cosmosScene);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#140f2d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [cosmosScene],
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Keep chart pulse animation running cleanly on scene step
  cosmosScene.bus.on('frame-tick', (dt: number) => {
    hud.tickVisuals(dt);
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      const snap = cosmosScene.snapshot;
      const probe = cosmosScene.getProbePosition();
      return {
        screen: hud.screen,
        score: hud.save.researchPoints,
        lives: 3,
        player: {
          x: probe.x,
          y: probe.y,
          spectroActive: cosmosScene.spectroActive,
        },
        presetId: cosmosScene.params.presetId,
        timeMyr: Math.round(snap.timeMyr * 10) / 10,
        uvOutput: cosmosScene.params.uvOutput,
        hazeDensity: cosmosScene.params.hazeDensity,
        radiusEarth: Math.round(snap.radiusEarth * 100) / 100,
        densityGcm3: Math.round(snap.densityGcm3 * 1000) / 1000,
        zone: snap.zone,
        discoveredCount: hud.save.discoveredConcepts.length,
        scannedCount: hud.save.scannedElements.length,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        cosmosScene.stepSimulation(dt);
        hud.tickVisuals(dt);
      }
    },
    pause() {
      cosmosScene.setParams({ playing: false });
      game.loop.sleep();
    },
    resume() {
      game.loop.wake();
    },
    startGame() {
      hud.startGame();
    },
    setUv(uv: number) {
      cosmosScene.setParams({ uvOutput: uv });
    },
    setHaze(haze: number) {
      cosmosScene.setParams({ hazeDensity: haze });
    },
    setTime(myr: number) {
      cosmosScene.setParams({ timeMyr: myr });
    },
    toggleSpectrometer(force?: boolean) {
      hud.toggleSpectrometer(force);
    },
  };

  window.game = handle;
}

boot();
