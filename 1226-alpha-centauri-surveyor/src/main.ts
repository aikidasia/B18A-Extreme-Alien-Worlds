import Phaser from 'phaser';
import { getMasteryRank } from './astronomyData';
import { OrreryAudio } from './audio';
import { OrreryScene } from './scenes/OrreryScene';
import { attachAutoSave, loadMasteryData } from './storage';
import { GameHandle } from './types';
import { HudController } from './ui/HudController';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })
    ?.renderNodes;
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
      // Proceed with fallback font if font load fails
    }
  }

  const audio = new OrreryAudio();
  void audio.init();
  const savedMastery = await loadMasteryData();

  const orreryScene = new OrreryScene();
  const hud = new HudController(orreryScene, audio, savedMastery);

  orreryScene.bindCallbacks({
    onTelemetryTick: () => hud.refreshUI(),
    onGlossaryTrigger: (key) => hud.triggerGlossary(key),
    onPlanetDeployed: (pl) => hud.handlePlanetDeployed(pl),
    onProbeStarVisited: (_probe, _star) => hud.addXp(15),
    onProbeCompleted: (probe) => hud.handleProbeCompleted(probe.route),
    onFlareTriggered: () => hud.refreshUI(),
    onFlareShielded: () => hud.handleFlareShielded(),
    onFlareHitProbe: () => hud.refreshUI(),
    onPlaySfx: (name) => audio.play(name),
  });

  attachAutoSave(() => hud.mastery);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0b0e1f',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (g) => {
        enableTileSpriteHardwareRepeat(g);
        g.canvas?.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      },
    },
    scene: [orreryScene],
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      const { rank } = getMasteryRank(hud.mastery.xp);
      const screen: 'playing' | 'title' = orreryScene.isPlaying ? 'playing' : 'title';
      return {
        screen,
        score: hud.mastery.xp,
        lives: 3,
        xp: hud.mastery.xp,
        rank,
        year: Number(orreryScene.year.toFixed(2)),
        viewScale: orreryScene.viewScale,
        timeScale: orreryScene.timeScale,
        planetsCount: orreryScene.planets.length,
        activeProbes: orreryScene.probes.filter((p) => !p.completed).length,
        activeFlares: orreryScene.flares.length,
        completedMissions: [...hud.mastery.completedMissions],
        player: {
          hostStar: orreryScene.draftHost,
          radiusAU: orreryScene.draftRadiusAU,
          eccentricity: orreryScene.draftEccentricity,
          stability: orreryScene.getDraftStability(),
          selectedTool: orreryScene.draftTool,
        },
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        orreryScene.stepSim(step);
      }
      hud.refreshUI();
    },
    pause() {
      orreryScene.paused = true;
    },
    resume() {
      orreryScene.paused = false;
    },
    startGame() {
      hud.startGame();
    },
    deployDraftPlanet() {
      return orreryScene.deployDraftPlanet() !== null;
    },
    launchCurrentProbe() {
      orreryScene.launchProbe();
      return true;
    },
    openSkyView() {
      hud.openSkyView();
    },
    triggerFlare() {
      orreryScene.triggerSolarFlare('P');
    },
  };

  window.game = handle;

  // Keep Phaser alive across resize without early refresh calls
  void game;
}

void boot();
