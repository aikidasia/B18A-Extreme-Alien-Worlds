import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private lastTickTime = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.55,
      muteStorageKey: 'deep-time-thermostat-mute',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.audio.load({
        bgm: 'assets/audio/cosmic_thermostat_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    const nextMuted = this.audio.toggleMute();
    if (!nextMuted && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
    return nextMuted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public playTick(pitchFactor = 1.0): void {
    if (this.audio.isMuted()) return;
    const now = performance.now();
    if (now - this.lastTickTime < 45) return;
    this.lastTickTime = now;

    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 * pitchFactor, t);
    osc.frequency.exponentialRampToValueAtTime(760 * pitchFactor, t + 0.035);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  public playClick(): void {
    if (this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(640, t + 0.05);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.15, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  public playPopupChime(): void {
    if (this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out) return;

    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + idx * 0.06);
      gain.gain.setValueAtTime(0.001, t + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.13, t + idx * 0.06 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.32);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t + idx * 0.06);
      osc.stop(t + idx * 0.06 + 0.34);
    });
  }

  public playWarning(isHot: boolean): void {
    if (this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out) return;

    const t = ctx.currentTime;
    const base = isHot ? 330 : 260;
    for (let i = 0; i < 2; i++) {
      const start = t + i * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(base, start);
      osc.frequency.linearRampToValueAtTime(isHot ? base * 1.15 : base * 0.85, start + 0.1);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.13);
    }
  }

  public playMilestoneFanfare(): void {
    if (this.audio.isMuted()) return;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out) return;

    const t = ctx.currentTime;
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.52);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.55);
    });
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
