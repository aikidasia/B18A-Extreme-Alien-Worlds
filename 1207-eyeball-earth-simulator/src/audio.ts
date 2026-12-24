import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'eyeball_earth_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async initAndUnlock(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load({
        bgm: 'assets/audio/bgm_eyeball_ambient.mp3',
        slider: 'assets/audio/sfx_slider.wav',
        button: 'assets/audio/sfx_button.wav',
        popup: 'assets/audio/sfx_popup.wav',
        flare: 'assets/audio/sfx_flare.wav',
        medal: 'assets/audio/sfx_medal.wav',
        warning: 'assets/audio/sfx_warning.wav',
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    const muted = this.mgr.toggleMute();
    if (!muted && this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
    return muted;
  }

  playSlider(valueNorm: number): void {
    const rate = 0.86 + valueNorm * 0.34;
    this.mgr.playSfx('slider', { volume: 0.42, rate, minGapMs: 75 });
  }

  playButton(): void {
    this.mgr.playSfx('button', { volume: 0.55, jitter: 0.04, minGapMs: 60 });
  }

  playPopup(): void {
    this.mgr.playSfx('popup', { volume: 0.62, minGapMs: 250 });
  }

  playFlare(): void {
    this.mgr.playSfx('flare', { volume: 0.72, minGapMs: 1200 });
  }

  playMedal(): void {
    this.mgr.playSfx('medal', { volume: 0.74, minGapMs: 500 });
  }

  playWarning(): void {
    this.mgr.playSfx('warning', { volume: 0.58, minGapMs: 3200 });
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
