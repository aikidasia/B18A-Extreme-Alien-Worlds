import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'click'
  | 'chime'
  | 'orbitLock'
  | 'launch'
  | 'flare'
  | 'warn'
  | 'mastery';

export class OrreryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'alpha_centauri_surveyor_muted',
      defaultSfxMinGapMs: 65,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/orrery_bgm.mp3',
        click: 'assets/audio/sfx_click.wav',
        chime: 'assets/audio/sfx_chime.wav',
        orbitLock: 'assets/audio/sfx_orbit_lock.wav',
        launch: 'assets/audio/sfx_launch.wav',
        flare: 'assets/audio/sfx_flare.wav',
        warn: 'assets/audio/sfx_warn.wav',
        mastery: 'assets/audio/sfx_mastery.wav',
      });
    } catch {
      // Non-fatal if audio load is blocked in headless environment
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 700 });
    }
  }

  play(name: SfxName, volume = 0.7): void {
    this.audio.unlock();
    this.audio.playSfx(name, { volume, jitter: 0.03 });
  }

  toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
