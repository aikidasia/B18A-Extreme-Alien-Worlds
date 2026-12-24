import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'lock'
  | 'einstein_ring'
  | 'confirm'
  | 'hint'
  | 'tick'
  | 'blip'
  | 'unlock';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'einstein_ring_hunter_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/cosmic_bgm.mp3',
      lock: 'assets/audio/sfx_lock.wav',
      einstein_ring: 'assets/audio/sfx_einstein_ring.wav',
      confirm: 'assets/audio/sfx_confirm.wav',
      hint: 'assets/audio/sfx_hint.wav',
      tick: 'assets/audio/sfx_tick.wav',
      blip: 'assets/audio/sfx_blip.wav',
      unlock: 'assets/audio/sfx_unlock.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, volume = 1.0): void {
    this.audio.unlock();
    this.audio.playSfx(key, { volume, jitter: 0.03 });
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
