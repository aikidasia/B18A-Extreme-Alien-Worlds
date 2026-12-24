import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'select'
  | 'slew'
  | 'coronagraph'
  | 'exposure_done'
  | 'scan'
  | 'discovery'
  | 'confirm'
  | 'error'
  | 'popup';

export class ObservatoryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'solar_twin_surveyor_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_observatory.mp3',
      select: 'assets/audio/sfx_select.wav',
      slew: 'assets/audio/sfx_slew.wav',
      coronagraph: 'assets/audio/sfx_coronagraph.wav',
      exposure_done: 'assets/audio/sfx_exposure_done.wav',
      scan: 'assets/audio/sfx_scan.wav',
      discovery: 'assets/audio/sfx_discovery.wav',
      confirm: 'assets/audio/sfx_confirm.wav',
      error: 'assets/audio/sfx_error.wav',
      popup: 'assets/audio/sfx_popup.wav',
    });
  }

  public unlockAndStartBgm(): void {
    void this.audio.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 900 });
      }
    });
  }

  public playSfx(key: SfxKey, volume = 0.7): void {
    this.audio.playSfx(key, { volume, jitter: 0.025 });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
