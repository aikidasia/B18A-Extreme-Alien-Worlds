import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName = 'click' | 'switch' | 'lock' | 'discover' | 'grant' | 'alert' | 'scan';

class ObservatoryAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.55,
      muteStorageKey: 'starlight_lab_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load({
        bgm: 'assets/audio/observatory_bgm.mp3',
        click: 'assets/audio/click.wav',
        switch: 'assets/audio/switch.wav',
        lock: 'assets/audio/lock.wav',
        discover: 'assets/audio/discover.wav',
        grant: 'assets/audio/grant.wav',
        alert: 'assets/audio/alert.wav',
        scan: 'assets/audio/scan.wav',
      });
    } catch {
      // Non-fatal in headless or audio-restricted contexts
    }
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  public playSfx(name: SfxName, rate = 1.0): void {
    this.mgr.unlock();
    this.mgr.playSfx(name, { rate, jitter: 0.03 });
  }

  public toggleMute(): boolean {
    this.mgr.unlock();
    return this.mgr.toggleMute();
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const sound = new ObservatoryAudio();
