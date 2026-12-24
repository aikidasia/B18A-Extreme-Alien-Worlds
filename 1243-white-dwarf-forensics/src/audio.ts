import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'tick'
  | 'click'
  | 'lock'
  | 'flare'
  | 'success'
  | 'fail'
  | 'popup';

export class LabAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: 'wd_forensics_muted',
      defaultSfxMinGapMs: 45
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/space_lab_bgm.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      click: 'assets/audio/sfx_click.wav',
      lock: 'assets/audio/sfx_lock.wav',
      flare: 'assets/audio/sfx_flare.wav',
      success: 'assets/audio/sfx_success.wav',
      fail: 'assets/audio/sfx_fail.wav',
      popup: 'assets/audio/sfx_popup.wav'
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.38, fadeMs: 600 });
    }
  }

  playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
