import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

// Musical frequencies mapped to the TRAPPIST-1 orbital resonance chain (higher inner, deeper outer)
const PLANET_FREQS = [587.33, 523.25, 440.0, 392.0, 329.63, 293.66, 220.0];

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.65,
      muteStorageKey: 'trappist1_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    try {
      const res = await this.audio.load({
        bgm: 'assets/audio/trappist_ambient.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 1200 });
    }
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const next = this.audio.toggleMute();
    if (!next && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 800 });
    }
    return next;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    this.audio.unlock();
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state === 'suspended') return null;
    return { ctx, out };
  }

  playOrbitLock(slotIndex: number): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;
    const base = PLANET_FREQS[Math.max(0, Math.min(PLANET_FREQS.length - 1, slotIndex))];

    // Two-note harmonic lock-in bell (fundamental + perfect fifth)
    [base, base * 1.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.24 : 0.14, now + idx * 0.055 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.85);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.9);
    });
  }

  playGravityNudge(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(112, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.34);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  playResonancePulse(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(293.66, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.45);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  playJwstScan(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    [660, 880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  playEvalSuccess(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.52);
    });
  }

  playEvalHint(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    [260, 220].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.13, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  playBadgeUnlock(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    [392.0, 493.88, 587.33, 783.99, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.075;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  playUiClick(): void {
    const nodes = this.getCtxAndOut();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  dispose(): void {
    this.audio.dispose();
  }
}
