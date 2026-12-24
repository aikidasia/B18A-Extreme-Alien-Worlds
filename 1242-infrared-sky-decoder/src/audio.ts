import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'band'
  | 'match'
  | 'miss'
  | 'calibrate'
  | 'flare'
  | 'shield'
  | 'hint'
  | 'victory';

export class LabAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'infrared_sky_decoder_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/ambient_lab.mp3',
      band: 'assets/audio/sfx_band.wav',
      match: 'assets/audio/sfx_match.wav',
      miss: 'assets/audio/sfx_miss.wav',
      calibrate: 'assets/audio/sfx_calibrate.wav',
      flare: 'assets/audio/sfx_flare.wav',
      shield: 'assets/audio/sfx_shield.wav',
      hint: 'assets/audio/sfx_hint.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  play(key: SfxKey, rate = 1): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, { rate, jitter: 0.03 });
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
