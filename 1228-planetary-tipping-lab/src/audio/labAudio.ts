import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import type { ClimateSnapshot } from '../types';

/**
 * Manages ambient BGM, crisp UI SFX, and continuous pitch-shifting climate feedback
 * routed cleanly through @pillowfort/web-kit/audio's single AudioContext and gain buses.
 */
export class LabAudio {
  public readonly manager: AudioManager;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private started = false;
  private bgmLoaded = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'planetary_tipping_lab_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    const res = await this.manager.load({
      ambient_lab: 'assets/audio/ambient_lab.mp3',
    });
    this.bgmLoaded = res.loaded.includes('ambient_lab');
  }

  public unlockAndStart(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.started) {
      this.manager.playBgm('ambient_lab', { loop: true, volume: 0.36, fadeMs: 700 });
    }
    this.ensureDrone();
    this.started = true;
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  private ensureDrone(): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.droneOsc1) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;

    const gain = ctx.createGain();
    gain.gain.value = 0.0;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 220;

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 330;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc1.start();
    osc2.start();

    this.droneOsc1 = osc1;
    this.droneOsc2 = osc2;
    this.droneFilter = filter;
    this.droneGain = gain;
  }

  /**
   * Shifts pitch higher/tenser as temperature plunges toward Snowball Earth or spikes
   * toward Runaway Venus; settles to a warm calm harmonic fifth in the habitable ridge.
   */
  public updateClimateTone(snap: ClimateSnapshot, active: boolean): void {
    const ctx = this.manager.context;
    if (!ctx || !this.droneOsc1 || !this.droneOsc2 || !this.droneGain || !this.droneFilter) return;

    const now = ctx.currentTime;
    if (!active || this.manager.isMuted()) {
      this.droneGain.gain.setTargetAtTime(0, now, 0.15);
      return;
    }

    // Distance outside comfortable +15°C ridge
    const coldStress = Math.max(0, (5 - snap.tempC) / 80); // 0..1+
    const hotStress = Math.max(0, (snap.tempC - 35) / 110); // 0..1+
    const stress = Math.min(1, Math.max(coldStress, hotStress));

    let baseHz = 196; // Calm G3
    let ratio = 1.5; // Warm perfect fifth
    let cutoff = 520;
    let vol = 0.032;

    if (coldStress > 0.05) {
      // Crystalline high pitch shift as planet freezes
      baseHz = 220 + coldStress * 420;
      ratio = 1.498 + coldStress * 0.18;
      cutoff = 900 + coldStress * 1900;
      vol = 0.035 + coldStress * 0.065;
    } else if (hotStress > 0.05) {
      // Tense rising pitch shift as planet boils into Runaway Venus
      baseHz = 210 + hotStress * 490;
      ratio = 1.414 + hotStress * 0.12; // Tritone tension
      cutoff = 750 + hotStress * 2100;
      vol = 0.038 + hotStress * 0.075;
    } else {
      // Calm habitable shimmer
      baseHz = 196 + (snap.tempC - 15) * 0.6;
      vol = 0.028 + stress * 0.02;
    }

    this.droneOsc1.frequency.setTargetAtTime(baseHz, now, 0.12);
    this.droneOsc2.frequency.setTargetAtTime(baseHz * ratio, now, 0.12);
    this.droneFilter.frequency.setTargetAtTime(cutoff, now, 0.12);
    this.droneGain.gain.setTargetAtTime(vol, now, 0.14);
  }

  public playClick(pitch = 560): void {
    this.playTone(pitch, pitch * 1.12, 0.055, 'sine', 0.12);
  }

  public playSliderTick(normalized: number): void {
    const hz = 320 + normalized * 380;
    this.playTone(hz, hz * 1.03, 0.03, 'triangle', 0.06);
  }

  public playReset(): void {
    this.playTone(460, 260, 0.16, 'sine', 0.16);
    setTimeout(() => this.playTone(340, 520, 0.14, 'triangle', 0.14), 70);
  }

  public playLogData(): void {
    this.playTone(523.25, 659.25, 0.12, 'triangle', 0.18);
    setTimeout(() => this.playTone(659.25, 783.99, 0.16, 'sine', 0.18), 85);
  }

  public playBadgeUnlock(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 1.01, 0.22, 'triangle', 0.18), idx * 95);
    });
  }

  public playTippingAlert(kind: 'ice' | 'steam'): void {
    if (kind === 'ice') {
      this.playTone(740, 980, 0.24, 'sine', 0.15);
    } else {
      this.playTone(420, 680, 0.24, 'sawtooth', 0.11);
    }
  }

  private playTone(
    startHz: number,
    endHz: number,
    durationSec: number,
    type: OscillatorType,
    peakGain: number,
  ): void {
    const ctx = this.manager.context;
    const bus = this.manager.sfxGain;
    if (!ctx || !bus || this.manager.isMuted()) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), now + durationSec);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public dispose(): void {
    try {
      this.droneOsc1?.stop();
      this.droneOsc2?.stop();
    } catch {
      // ignore
    }
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.manager.dispose();
  }
}
