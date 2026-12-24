import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/orion_ambient.mp3',
  click: 'assets/audio/ui_click.wav',
  ping: 'assets/audio/radar_ping.wav',
  lock: 'assets/audio/lock_complete.wav',
  static: 'assets/audio/dust_static.wav',
  success: 'assets/audio/analysis_success.wav',
  retry: 'assets/audio/analysis_retry.wav',
  anomaly: 'assets/audio/anomaly_chime.wav',
  publish: 'assets/audio/paper_publish.wav',
};

export class AudioSystem {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'rogue_world_radar_muted',
      defaultSfxMinGapMs: 80,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load(TRACKS);
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  playSfx(key: keyof typeof TRACKS, opts?: { volume?: number; rate?: number; minGapMs?: number }): void {
    if (key === 'bgm') return;
    this.manager.playSfx(key, opts);
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}
