import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const SFX_TRACKS = {
  bgm: 'assets/audio/bgm_space.mp3',
  click: 'assets/audio/sfx_click.wav',
  prism: 'assets/audio/sfx_prism.wav',
  alert: 'assets/audio/sfx_eclipse_alert.wav',
  capture: 'assets/audio/sfx_capture.wav',
  discovery: 'assets/audio/sfx_discovery.wav',
  error: 'assets/audio/sfx_error.wav',
};

export class ObservatoryAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'magma_ocean_analyst_muted',
      defaultSfxMinGapMs: 60,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(SFX_TRACKS);
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.55, jitter: 0.05 });
  }

  playPrism(): void {
    this.mgr.playSfx('prism', { volume: 0.7 });
  }

  playEclipseAlert(): void {
    this.mgr.playSfx('alert', { volume: 0.65, minGapMs: 1200 });
  }

  playCapture(): void {
    this.mgr.playSfx('capture', { volume: 0.75 });
  }

  playDiscovery(): void {
    this.mgr.playSfx('discovery', { volume: 0.85 });
  }

  playGentleError(): void {
    this.mgr.playSfx('error', { volume: 0.6 });
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
