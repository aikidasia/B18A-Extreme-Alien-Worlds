import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/hycean_lab_bgm.mp3',
  tick: 'assets/audio/sfx_tick.wav',
  click: 'assets/audio/sfx_click.wav',
  calibrate: 'assets/audio/sfx_calibrate.wav',
  drift: 'assets/audio/sfx_drift.wav',
  lock: 'assets/audio/sfx_lock.wav',
  unlock: 'assets/audio/sfx_unlock.wav',
  error: 'assets/audio/sfx_error.wav',
};

class LabAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'hycean_k218b_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async unlockAndStart(): Promise<void> {
    try {
      await this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
      }
    } catch {
      // Ignore audio errors in headless environments
    }
  }

  public playTick(rate = 1.0): void {
    if (!this.loaded) return;
    this.mgr.playSfx('tick', { volume: 0.32, rate, jitter: 0.03, minGapMs: 38 });
  }

  public playClick(): void {
    if (!this.loaded) return;
    this.mgr.playSfx('click', { volume: 0.5, jitter: 0.04, minGapMs: 50 });
  }

  public playCalibrate(): void {
    if (!this.loaded) return;
    this.mgr.playSfx('calibrate', { volume: 0.65, minGapMs: 120 });
  }

  public playDrift(): void {
    if (!this.loaded) return;
    this.mgr.playSfx('drift', { volume: 0.52, minGapMs: 400 });
  }

  public playLock(): void {
    if (!this.loaded) return;
    this.mgr.playSfx('lock', { volume: 0.58, minGapMs: 120 });
  }

  public playUnlock(): void {
    if (!this.loaded) return;
    this.mgr.playSfx('unlock', { volume: 0.72, minGapMs: 250 });
  }

  public playError(): void {
    if (!this.loaded) return;
    this.mgr.playSfx('error', { volume: 0.52, minGapMs: 150 });
  }

  public toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const labAudio = new LabAudio();
