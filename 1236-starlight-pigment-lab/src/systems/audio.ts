import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.55,
      muteStorageKey: 'starlight_pigment_lab_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/lab_bgm.mp3',
      slider: 'assets/audio/sfx_slider.wav',
      photon: 'assets/audio/sfx_photon.wav',
      test_start: 'assets/audio/sfx_test_start.wav',
      flare_warn: 'assets/audio/sfx_flare_warn.wav',
      shield: 'assets/audio/sfx_shield.wav',
      scorch: 'assets/audio/sfx_scorch.wav',
      success: 'assets/audio/sfx_success.wav',
      fail: 'assets/audio/sfx_fail.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  play(key: 'slider' | 'photon' | 'test_start' | 'flare_warn' | 'shield' | 'scorch' | 'success' | 'fail', opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }): void {
    this.mgr.playSfx(key, opts);
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
