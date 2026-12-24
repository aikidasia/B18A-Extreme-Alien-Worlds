import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private audio: AudioManager;
  private bgmStarted = false;
  private loaded = false;
  private lastTickAt = 0;
  private lastAlarmAt = 0;
  private lastEclipseAt = 0;

  constructor(initialMuted = false) {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muted: initialMuted,
      muteStorageKey: 'double_sunset_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/ambient_space.mp3',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 1200 });
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const next = this.audio.toggleMute();
    if (!next && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  setMuted(muted: boolean): void {
    this.audio.setMuted(muted);
  }

  private getSfxNodes(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state !== 'running') return null;
    return { ctx, out };
  }

  playUiClick(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.045);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playPlacePlanet(safe: boolean): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const freqs = safe ? [440, 659.25, 880] : [260, 210];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = safe ? 'sine' : 'sawtooth';
      const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t0);
      if (safe) {
        osc.frequency.exponentialRampToValueAtTime(f * 1.03, t0 + 0.25);
      } else {
        osc.frequency.exponentialRampToValueAtTime(f * 0.78, t0 + 0.22);
      }
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(safe ? 0.16 : 0.11, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.34);
    });
  }

  playEclipsePulse(): void {
    const perfNow = performance.now();
    if (perfNow - this.lastEclipseAt < 2500) return;
    this.lastEclipseAt = perfNow;

    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.55);
    osc2.frequency.setValueAtTime(330, now);
    osc2.frequency.exponentialRampToValueAtTime(247.5, now + 0.55);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.68);
    osc2.stop(now + 0.68);
  }

  playWarningAlarm(): void {
    const perfNow = performance.now();
    if (perfNow - this.lastAlarmAt < 900) return;
    this.lastAlarmAt = perfNow;

    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    for (let i = 0; i < 2; i++) {
      const t0 = now + i * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, t0);
      osc.frequency.linearRampToValueAtTime(380, t0 + 0.11);
      gain.gain.setValueAtTime(0.09, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.13);
    }
  }

  playEjectionWhoosh(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.48);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.48);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.52);
  }

  playResearchTick(): void {
    const perfNow = performance.now();
    if (perfNow - this.lastTickAt < 2200) return;
    this.lastTickAt = perfNow;

    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.06);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playUnlockFanfare(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const t0 = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.16, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.38);
    });
  }

  dispose(): void {
    this.audio.dispose();
  }
}
