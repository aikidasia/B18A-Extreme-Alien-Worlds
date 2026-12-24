import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LabScene } from './scenes/LabScene';
import { labBus } from './sim/bus';
import { HudController } from './ui/HudController';
import type { LabSnapshot, MilestoneProgress, PropulsionId } from './types';

interface SavedProgress {
  milestones: Partial<MilestoneProgress>;
  seenProps: PropulsionId[];
  tourDone: boolean;
}

const SAVE_KEY = 'super_earth_escape_lab_v1';

async function bootstrap(): Promise<void> {
  // Wait for curated offline blueprint fonts so canvas labels render crisply
  try {
    await document.fonts.ready;
  } catch {
    // Ignore if fonts API unavailable
  }

  const audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.65,
    muteStorageKey: 'super_earth_escape_muted',
    defaultSfxMinGapMs: 35,
  });

  let audioStarted = false;
  let audioLoaded = false;

  const ensureAudioStarted = () => {
    audio.unlock();
    if (!audioLoaded) {
      audioLoaded = true;
      void audio
        .load({
          bgm: 'assets/audio/bgm_blueprint_lab.mp3',
          click: 'assets/audio/sfx_click.wav',
          tick: 'assets/audio/sfx_tick.wav',
          popup: 'assets/audio/sfx_popup.wav',
          ignite: 'assets/audio/sfx_ignite.wav',
          stage: 'assets/audio/sfx_stage.wav',
          orbit_lock: 'assets/audio/sfx_orbit_lock.wav',
          crash: 'assets/audio/sfx_crash.wav',
          laser: 'assets/audio/sfx_laser.wav',
          tether_catch: 'assets/audio/sfx_tether_catch.wav',
        })
        .then(() => {
          if (!audioStarted) {
            audioStarted = true;
            audio.playBgm('bgm', { loop: true, fadeMs: 900 });
          }
        });
    } else if (!audioStarted) {
      audioStarted = true;
      audio.playBgm('bgm', { loop: true, fadeMs: 900 });
    }
  };

  labBus.on('sfx', (key) => {
    if (audioLoaded) {
      audio.playSfx(key, { jitter: key === 'tick' ? 0.04 : 0.02 });
    }
  });

  const labScene = new LabScene();

  const hud = new HudController({
    onFirstGesture: ensureAudioStarted,
    onToggleMute: () => audio.toggleMute(),
    onSaveProgress: (snap, seenProps, tourDone) => {
      void saveState<SavedProgress>(SAVE_KEY, {
        milestones: snap.milestones,
        seenProps,
        tourDone,
      });
    },
  });
  hud.setMutedIcon(audio.isMuted());

  // Hydrate saved educational progress asynchronously
  void loadState<SavedProgress>(SAVE_KEY, {
    milestones: {},
    seenProps: ['chemical'],
    tourDone: false,
  }).then((saved) => {
    if (saved) {
      labScene.setMilestones(saved.milestones || {});
      hud.hydrate(saved.seenProps || ['chemical'], Boolean(saved.tourDone));
    }
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#071324',
    antialias: true,
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [labScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Register deterministic window.game handle for playtesting & inspection
  window.game = {
    get state(): LabSnapshot {
      return labScene.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        labScene.stepSimulation(dt);
      }
    },
    pause() {
      labScene.setPaused(true);
    },
    resume() {
      labScene.setPaused(false);
    },
    startLab() {
      hud.enterLab(true);
    },
    launch() {
      hud.dismissAllModals();
      labScene.launch();
    },
    resetLaunch() {
      labScene.resetToLaunchpad(false);
    },
    setPlanet(massEarths: number, radiusEarths: number) {
      labScene.setPlanet({ massEarths, radiusEarths, preset: 'custom' });
    },
    setPropulsion(id: PropulsionId) {
      labScene.setPropulsion(id);
    },
    dismissModals() {
      hud.dismissAllModals();
    },
  };
}

void bootstrap();
