import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxName =
  | 'tick'
  | 'toggle'
  | 'planet'
  | 'success'
  | 'close'
  | 'popup'
  | 'click';

export class StudioAudio {
  private audio: AudioManager;
  private unlocked = false;
  private loaded = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.58,
      muteStorageKey: 'alien_sky_sim_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/ambient_studio.mp3',
      tick: 'assets/audio/sfx_tick.wav',
      toggle: 'assets/audio/sfx_toggle.wav',
      planet: 'assets/audio/sfx_planet.wav',
      success: 'assets/audio/sfx_success.wav',
      close: 'assets/audio/sfx_close.wav',
      popup: 'assets/audio/sfx_popup.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    this.audio.unlock();
    void this.preload().then(() => {
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 1200 });
    });
  }

  public play(name: SfxName, opts?: { rate?: number; jitter?: number; minGapMs?: number }): void {
    if (!this.unlocked) return;
    const minGapMs = name === 'tick' ? 55 : opts?.minGapMs ?? 45;
    this.audio.playSfx(name, {
      volume: name === 'tick' ? 0.35 : 0.6,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? (name === 'tick' ? 0.04 : 0.02),
      minGapMs,
    });
  }

  public toggleMute(): boolean {
    this.unlockAndStartBgm();
    const muted = this.audio.toggleMute();
    if (!muted) {
      this.play('click');
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
