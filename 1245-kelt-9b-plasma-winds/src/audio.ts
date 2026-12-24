import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: 'kelt9b_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/cosmic_bgm.mp3',
      lightning: 'assets/audio/sfx_lightning.wav',
      unlock: 'assets/audio/sfx_unlock.wav',
      click: 'assets/audio/sfx_click.wav',
      pulse: 'assets/audio/sfx_pulse.wav',
      tick: 'assets/audio/sfx_tick.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    if (!this.audio.isMuted() && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return this.audio.isMuted();
  }

  public playClick(): void {
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.04 });
  }

  public playSliderTick(): void {
    this.audio.playSfx('tick', { volume: 0.28, jitter: 0.08, minGapMs: 75 });
  }

  public playUnlock(): void {
    this.audio.playSfx('unlock', { volume: 0.75 });
  }

  public playDamperPulse(): void {
    this.audio.playSfx('pulse', { volume: 0.72 });
  }

  public playLightningBurst(): void {
    this.audio.playSfx('lightning', { volume: 0.78, jitter: 0.08, minGapMs: 220 });
    this.playStaticCrackleSynth();
  }

  /** Layered WebAudio crackle on the shared sfxGain bus for extra electric punch */
  private playStaticCrackleSynth(): void {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus || this.audio.isMuted()) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch {
      // Ignore WebAudio state edge cases
    }
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
