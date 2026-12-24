import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'sonar'
  | 'click'
  | 'crystal'
  | 'collect'
  | 'balance'
  | 'tool'
  | 'alert';

export class AbyssalAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.65,
      muteStorageKey: 'abyssal_ice_vii_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/abyssal_bgm.mp3',
      sonar: 'assets/audio/sonar_ping.wav',
      click: 'assets/audio/ui_click.wav',
      crystal: 'assets/audio/crystal_chime.wav',
      collect: 'assets/audio/sample_collect.wav',
      balance: 'assets/audio/balance_chime.wav',
      tool: 'assets/audio/tool_deploy.wav',
      alert: 'assets/audio/alert_pressure.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  play(key: SfxKey, rate = 1.0): void {
    this.manager.playSfx(key, { rate, jitter: 0.04 });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
