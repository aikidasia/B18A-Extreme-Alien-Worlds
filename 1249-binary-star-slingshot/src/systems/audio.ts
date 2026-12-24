import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'ui_click'
  | 'aim_tick'
  | 'launch_whoosh'
  | 'tidal_breakup'
  | 'hypervelocity_whoosh'
  | 'telemetry_lock'
  | 'horizon_capture';

const AUDIO_MANIFEST: Record<string, string> = {
  bgm: 'assets/audio/cosmic_bgm.mp3',
  ui_click: 'assets/audio/ui_click.wav',
  aim_tick: 'assets/audio/aim_tick.wav',
  launch_whoosh: 'assets/audio/launch_whoosh.wav',
  tidal_breakup: 'assets/audio/tidal_breakup.wav',
  hypervelocity_whoosh: 'assets/audio/hypervelocity_whoosh.wav',
  telemetry_lock: 'assets/audio/telemetry_lock.wav',
  horizon_capture: 'assets/audio/horizon_capture.wav',
};

export class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'binary_slingshot_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load(AUDIO_MANIFEST);
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; minGapMs?: number }): void {
    this.manager.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public dispose(): void {
    this.manager.dispose();
  }
}
