import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class ObservatoryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.55,
      muteStorageKey: 'pulsar_timing_muted_v1',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/observatory_bgm.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      static: 'assets/audio/sfx_static.wav',
      tune: 'assets/audio/sfx_tune.wav',
      recalibrate: 'assets/audio/sfx_recalibrate.wav',
      discover: 'assets/audio/sfx_discover.wav',
      click: 'assets/audio/sfx_click.wav',
      warn: 'assets/audio/sfx_warn.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  playTick(pitchShift = 0): void {
    if (!this.bgmStarted) return;
    const rate = Math.max(0.85, Math.min(1.25, 1 + pitchShift * 0.14));
    this.audio.playSfx('tick', { volume: 0.22, rate, minGapMs: 220 });
  }

  playStatic(): void {
    if (!this.bgmStarted) return;
    this.audio.playSfx('static', { volume: 0.32, jitter: 0.08, minGapMs: 700 });
  }

  playTune(freqNorm: number): void {
    if (!this.bgmStarted) return;
    const rate = 0.78 + freqNorm * 0.55;
    this.audio.playSfx('tune', { volume: 0.22, rate, minGapMs: 90 });
  }

  playRecalibrate(): void {
    this.audio.unlock();
    this.audio.playSfx('recalibrate', { volume: 0.65, minGapMs: 200 });
  }

  playDiscover(): void {
    this.audio.unlock();
    this.audio.playSfx('discover', { volume: 0.75, minGapMs: 300 });
  }

  playClick(): void {
    this.audio.unlock();
    this.audio.playSfx('click', { volume: 0.45, minGapMs: 60 });
  }

  playWarn(): void {
    this.audio.unlock();
    this.audio.playSfx('warn', { volume: 0.5, minGapMs: 180 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
