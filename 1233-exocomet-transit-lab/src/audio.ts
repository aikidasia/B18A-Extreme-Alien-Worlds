import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

class ObservatoryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: 'exocomet_transit_lab_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/ambient_space.mp3',
      click: 'assets/audio/ui_click.wav',
      dip: 'assets/audio/dip_alert.wav',
      detect: 'assets/audio/detect.wav',
      water: 'assets/audio/water_deliver.wav',
      shepherd: 'assets/audio/shepherd_pulse.wav',
      milestone: 'assets/audio/milestone.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, fadeMs: 1200 });
    }
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.04 });
  }

  playDipAlert(): void {
    this.audio.playSfx('dip', { volume: 0.45, jitter: 0.05, minGapMs: 800 });
  }

  playDetect(): void {
    this.audio.playSfx('detect', { volume: 0.72, jitter: 0.03 });
  }

  playWaterDeliver(): void {
    this.audio.playSfx('water', { volume: 0.68, jitter: 0.06 });
  }

  playShepherd(): void {
    this.audio.playSfx('shepherd', { volume: 0.75 });
  }

  playMilestone(): void {
    this.audio.playSfx('milestone', { volume: 0.8 });
  }

  toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const observatoryAudio = new ObservatoryAudio();
