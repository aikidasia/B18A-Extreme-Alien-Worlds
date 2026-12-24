import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { PROTOSTAR_HOTSPOTS } from './data/astronomyData';
import { gameEvents } from './events';
import { NebulaScene } from './scenes/NebulaScene';
import { ObservatoryUI } from './ui/ObservatoryUI';
import { GameScreen, WavelengthFilter } from './types';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.58,
    muteStorageKey: 'pillars_of_starlight_muted',
  });

  let audioLoaded = false;
  let bgmStarted = false;

  const ensureAudioUnlocked = async (): Promise<void> => {
    await audio.unlock();
    if (!audioLoaded) {
      audioLoaded = true;
      await audio.load({
        bgm: 'assets/audio/nebula_ambient.mp3',
        filter_switch: 'assets/audio/filter_switch.wav',
        probe_scan: 'assets/audio/probe_scan.wav',
        jet_chime: 'assets/audio/jet_chime.wav',
        ui_click: 'assets/audio/ui_click.wav',
        knot_reveal: 'assets/audio/knot_reveal.wav',
      });
    }
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm('bgm', { loop: true, fadeMs: 1200 });
    }
  };

  window.addEventListener(
    'pointerdown',
    () => {
      void ensureAudioUnlocked();
    },
    { once: true }
  );

  gameEvents.on('sfx:play', (key) => {
    if (!audioLoaded) {
      void ensureAudioUnlocked().then(() => {
        audio.playSfx(key, { jitter: 0.03 });
      });
      return;
    }
    audio.playSfx(key, { jitter: 0.03 });
  });

  const ui = new ObservatoryUI(() => {
    void ensureAudioUnlocked();
    return audio.toggleMute();
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#040711',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [NebulaScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
      });
    }
  });

  const getScene = (): NebulaScene | null => {
    return (game.scene.getScene('NebulaScene') as NebulaScene | null) ?? null;
  };

  // Expose typed window.game handle for deterministic playtest & inspection
  window.game = {
    get state() {
      const s = getScene();
      const discoveredCount = s ? s.discoveredIds.size : 0;
      let screen: GameScreen = 'title';
      if (s?.isPlaying) {
        screen = discoveredCount >= PROTOSTAR_HOTSPOTS.length ? 'gameover' : 'playing';
      }
      return {
        screen,
        score: s?.score ?? 0,
        lives: 1,
        filter: s?.activeFilter ?? 'hubble',
        yearsElapsed: s?.yearsElapsed ?? 0,
        timeLapsePlaying: s?.timeLapsePlaying ?? false,
        discoveredCount,
        totalProtostars: PROTOSTAR_HOTSPOTS.length,
        tutorialStep: s?.tutorialStep ?? 0,
        tutorialCompleted: s?.tutorialCompleted ?? false,
        player: { x: 0.5, y: 0.5 },
      };
    },
    sim(seconds: number) {
      const s = getScene();
      if (!s) return;
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        s.stepSim(dt);
      }
    },
    pause() {
      const s = getScene();
      if (s) s.isPaused = true;
    },
    resume() {
      const s = getScene();
      if (s) s.isPaused = false;
    },
    setFilter(filter: WavelengthFilter) {
      getScene()?.setFilter(filter);
    },
    setYears(years: number) {
      getScene()?.setYearsElapsed(years);
    },
    probeHotspot(id: string) {
      getScene()?.probeHotspotById(id);
    },
    startGame() {
      ui.dismissTitle();
    },
    restartGame() {
      ui.resetHUDForNewRun();
      gameEvents.emit('game:restart');
      window.setTimeout(() => {
        gameEvents.emit('game:start');
      }, 60);
    },
  };
}

void bootstrap();
