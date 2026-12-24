import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'dust_tail_forensics_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/ambient_space.mp3',
      click: 'assets/audio/sfx_click.wav',
      chime: 'assets/audio/sfx_chime.wav',
      transit: 'assets/audio/sfx_transit.wav',
      scan: 'assets/audio/sfx_scan.wav',
      success: 'assets/audio/sfx_success.wav',
      error: 'assets/audio/sfx_error.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  play(key: 'click' | 'chime' | 'transit' | 'scan' | 'success' | 'error', volume = 0.6): void {
    this.audio.playSfx(key, { volume });
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
