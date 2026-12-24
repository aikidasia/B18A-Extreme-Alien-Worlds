import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private lastSliderSfxMs = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'aurora_flux_tuner_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/ambient_space_bgm.mp3',
      });
    } catch {
      // Fallback gracefully if audio file fails to decode
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (!muted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  private getSfxBus(): { ctx: AudioContext; gain: GainNode } | null {
    if (this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const gain = this.audio.sfxGain;
    if (!ctx || !gain || ctx.state !== 'running') return null;
    return { ctx, gain };
  }

  public playSliderTick(normalizedValue: number): void {
    const nowMs = performance.now();
    if (nowMs - this.lastSliderSfxMs < 55) return;
    this.lastSliderSfxMs = nowMs;

    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    const baseFreq = 220 + normalizedValue * 420;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.06, t + 0.045);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

    osc.connect(env);
    env.connect(gain);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  public playAlfvenEnter(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    [392, 587.33].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.07);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t + idx * 0.07 + 0.24);
      env.gain.setValueAtTime(0.0001, t + idx * 0.07);
      env.gain.exponentialRampToValueAtTime(0.14, t + idx * 0.07 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.07 + 0.28);
      osc.connect(env);
      env.connect(gain);
      osc.start(t + idx * 0.07);
      osc.stop(t + idx * 0.07 + 0.3);
    });
  }

  public playFluxIgnite(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const notes = [261.63, 392.0, 523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      const start = t + idx * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(0.13, start + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
      osc.connect(env);
      env.connect(gain);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  public playRadioPing(matchQuality: number): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    const freq = 520 + matchQuality * 360;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.14);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.11, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

    osc.connect(env);
    env.connect(gain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  public playAnomalyAlert(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    [0, 0.16].forEach((offset) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, t + offset);

      osc.frequency.setValueAtTime(520, t + offset);
      osc.frequency.linearRampToValueAtTime(340, t + offset + 0.13);

      env.gain.setValueAtTime(0.0001, t + offset);
      env.gain.exponentialRampToValueAtTime(0.14, t + offset + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.14);

      osc.connect(filter);
      filter.connect(env);
      env.connect(gain);
      osc.start(t + offset);
      osc.stop(t + offset + 0.15);
    });
  }

  public playShieldVerified(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const fanfare = [392.0, 493.88, 587.33, 783.99, 987.77];
    fanfare.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.09;
      osc.frequency.setValueAtTime(freq, start);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(0.16, start + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(env);
      env.connect(gain);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  public playUiClick(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, gain } = bus;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, t);
    osc.frequency.exponentialRampToValueAtTime(860, t + 0.04);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.09, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(env);
    env.connect(gain);
    osc.start(t);
    osc.stop(t + 0.055);
  }
}
