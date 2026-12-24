import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.62,
      muteStorageKey: 'hot_jupiter_drift_muted',
      defaultSfxMinGapMs: 65
    });
  }

  public async unlockAndStart(): Promise<void> {
    this.audio.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.audio.load({
        bgm: 'assets/audio/bgm_orbital.mp3',
        click: 'assets/audio/sfx_click.wav',
        popup: 'assets/audio/sfx_popup.wav',
        scatter: 'assets/audio/sfx_scatter.wav',
        eject: 'assets/audio/sfx_eject.wav',
        halt: 'assets/audio/sfx_halt.wav'
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
      this.initMigrationHum();
    }
  }

  private initMigrationHum(): void {
    const ctx = this.audio.context;
    const dest = this.audio.sfxGain;
    if (!ctx || !dest || this.humOsc) return;
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 68;
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.value = 0.0;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start();
      this.humOsc = osc;
      this.humGain = gain;
    } catch {
      // Ignore if AudioContext is still suspended in headless environments
    }
  }

  public updateMigrationHum(migrationRate: number, active: boolean): void {
    if (!this.humGain || !this.humOsc || !this.audio.context) return;
    const now = this.audio.context.currentTime;
    const targetGain = active ? Math.min(0.08, migrationRate * 0.16) : 0;
    const targetFreq = 62 + Math.min(48, migrationRate * 75);
    this.humGain.gain.setTargetAtTime(targetGain, now, 0.18);
    this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.2);
  }

  public playClick(): void {
    if (!this.loaded) return;
    this.audio.playSfx('click', { volume: 0.45, jitter: 0.04 });
  }

  public playPopup(): void {
    if (!this.loaded) return;
    this.audio.playSfx('popup', { volume: 0.55 });
  }

  public playScatter(ejected: boolean): void {
    if (!this.loaded) return;
    this.audio.playSfx(ejected ? 'eject' : 'scatter', { volume: 0.65, jitter: 0.06 });
  }

  public playHalt(): void {
    if (!this.loaded) return;
    this.audio.playSfx('halt', { volume: 0.65 });
  }

  public toggleMute(): boolean {
    const next = this.audio.toggleMute();
    return next;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    try {
      this.humOsc?.stop();
    } catch {
      // ignore
    }
    this.humOsc = null;
    this.humGain = null;
    this.audio.dispose();
  }
}
