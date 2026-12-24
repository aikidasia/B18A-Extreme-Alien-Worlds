import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'starlight_seafloor_muted',
      defaultSfxMinGapMs: 35
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_astrobiology.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      click: 'assets/audio/sfx_click.wav',
      chime: 'assets/audio/sfx_chime.wav',
      alert: 'assets/audio/sfx_alert.wav',
      complete: 'assets/audio/sfx_complete.wav'
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playTick(): void {
    this.audio.playSfx('tick', { volume: 0.42, jitter: 0.08, minGapMs: 40 });
  }

  public playClick(): void {
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.05, minGapMs: 50 });
  }

  public playChime(): void {
    this.audio.playSfx('chime', { volume: 0.65, minGapMs: 120 });
  }

  public playAlert(): void {
    this.audio.playSfx('alert', { volume: 0.65, minGapMs: 450 });
  }

  public playComplete(): void {
    this.audio.playSfx('complete', { volume: 0.72, minGapMs: 250 });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
