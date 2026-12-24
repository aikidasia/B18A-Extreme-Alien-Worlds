import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_wasp76b.mp3',
  chime: 'assets/audio/chime_resonance.wav',
  rain: 'assets/audio/iron_rain_spark.wav',
  prism: 'assets/audio/prism_calibrate.wav',
  flare: 'assets/audio/solar_flare.wav',
  surge: 'assets/audio/thermal_surge.wav',
  click: 'assets/audio/ui_click.wav',
  guide: 'assets/audio/vapor_guide.wav',
  error: 'assets/audio/error_buzz.wav',
};

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'wasp76b_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load(TRACKS);
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: keyof typeof TRACKS, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (key === 'bgm') return;
    this.audio.unlock();
    this.audio.playSfx(key, opts);
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
