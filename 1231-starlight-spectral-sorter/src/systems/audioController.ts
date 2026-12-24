import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AudioController {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'starlight_spectral_sorter_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/observatory_bgm.mp3',
      correct: 'assets/audio/sfx_correct.wav',
      tip: 'assets/audio/sfx_tip.wav',
      click: 'assets/audio/sfx_click.wav',
      unlock: 'assets/audio/sfx_unlock.wav',
      scan: 'assets/audio/sfx_scan.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  public playCorrect(): void {
    this.manager.playSfx('correct', { volume: 0.8, jitter: 0.04 });
  }

  public playTip(): void {
    this.manager.playSfx('tip', { volume: 0.72 });
  }

  public playClick(): void {
    this.manager.playSfx('click', { volume: 0.65, jitter: 0.06 });
  }

  public playUnlock(): void {
    this.manager.playSfx('unlock', { volume: 0.82 });
  }

  public playScan(): void {
    this.manager.playSfx('scan', { volume: 0.55, jitter: 0.05 });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
