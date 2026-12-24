import { createAudio } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'click'
  | 'gasOn'
  | 'gasOff'
  | 'scan'
  | 'popup'
  | 'gavel'
  | 'success'
  | 'error'
  | 'hwoUpgrade';

export class CourtAudio {
  private readonly manager = createAudio({
    bgmVolume: 0.32,
    sfxVolume: 0.65,
    muteStorageKey: 'spectrum_on_trial_muted',
  });
  private bgmLoaded = false;
  private bgmStarted = false;
  private loadingPromise: Promise<void> | null = null;

  public async unlockAndStartBgm(): Promise<void> {
    await this.manager.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.manager
        .load({ bgm: 'assets/audio/courtroom_bgm.mp3' })
        .then((res) => {
          this.bgmLoaded = res.loaded.includes('bgm');
        })
        .catch(() => {
          this.bgmLoaded = false;
        });
    }
    await this.loadingPromise;
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  public play(name: SfxName): void {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    switch (name) {
      case 'click':
        this.tone(ctx, out, 640, 480, 0.055, 'triangle', 0.16, now);
        break;
      case 'gasOn':
        this.tone(ctx, out, 520, 780, 0.09, 'sine', 0.18, now);
        this.tone(ctx, out, 1040, 1180, 0.08, 'triangle', 0.08, now + 0.02);
        break;
      case 'gasOff':
        this.tone(ctx, out, 560, 340, 0.08, 'sine', 0.14, now);
        break;
      case 'scan':
        this.tone(ctx, out, 220, 660, 0.28, 'sine', 0.14, now);
        this.tone(ctx, out, 330, 880, 0.28, 'triangle', 0.09, now + 0.04);
        this.tone(ctx, out, 880, 1120, 0.14, 'sine', 0.11, now + 0.26);
        break;
      case 'popup':
        this.tone(ctx, out, 523.25, 523.25, 0.12, 'sine', 0.15, now);
        this.tone(ctx, out, 659.25, 659.25, 0.14, 'sine', 0.15, now + 0.07);
        this.tone(ctx, out, 783.99, 783.99, 0.22, 'triangle', 0.14, now + 0.14);
        break;
      case 'hwoUpgrade':
        this.tone(ctx, out, 392.0, 523.25, 0.15, 'triangle', 0.16, now);
        this.tone(ctx, out, 523.25, 783.99, 0.18, 'sine', 0.18, now + 0.1);
        this.tone(ctx, out, 783.99, 1046.5, 0.34, 'sine', 0.18, now + 0.22);
        break;
      case 'gavel':
        // Crisp wooden impact thud + brass courtroom resonance
        this.tone(ctx, out, 165, 52, 0.18, 'sawtooth', 0.36, now);
        this.tone(ctx, out, 120, 44, 0.24, 'triangle', 0.32, now);
        this.noiseBurst(ctx, out, 0.09, 900, 0.32, now);
        this.tone(ctx, out, 880, 840, 0.22, 'sine', 0.08, now + 0.02);
        break;
      case 'success':
        this.tone(ctx, out, 523.25, 523.25, 0.14, 'triangle', 0.18, now + 0.06);
        this.tone(ctx, out, 659.25, 659.25, 0.14, 'triangle', 0.18, now + 0.17);
        this.tone(ctx, out, 783.99, 783.99, 0.16, 'triangle', 0.18, now + 0.28);
        this.tone(ctx, out, 1046.5, 1046.5, 0.36, 'sine', 0.2, now + 0.39);
        break;
      case 'error':
        this.tone(ctx, out, 280, 210, 0.18, 'sawtooth', 0.14, now + 0.05);
        this.tone(ctx, out, 210, 155, 0.28, 'sawtooth', 0.16, now + 0.2);
        break;
    }
  }

  private tone(
    ctx: AudioContext,
    out: GainNode,
    f0: number,
    f1: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    startTime: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, startTime);
    if (f1 !== f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), startTime + dur);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.012, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    osc.connect(gain);
    gain.connect(out);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  private noiseBurst(
    ctx: AudioContext,
    out: GainNode,
    dur: number,
    cutoffHz: number,
    vol: number,
    startTime: number,
  ): void {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / sampleCount) * 4.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, startTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(startTime);
    src.stop(startTime + dur + 0.02);
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
