import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS = {
  bgm: 'assets/audio/ambient_space.mp3',
  click: 'assets/audio/sfx_click.wav',
  ping: 'assets/audio/sfx_ping.wav',
  warning: 'assets/audio/sfx_warning.wav',
  deflect: 'assets/audio/sfx_deflect.wav',
  impact: 'assets/audio/sfx_impact.wav',
  milestone: 'assets/audio/sfx_milestone.wav',
  victory: 'assets/audio/sfx_victory.wav',
  gameover: 'assets/audio/sfx_gameover.wav',
};

export type SfxKey = Exclude<keyof typeof TRACKS, 'bgm'>;

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'proxima_flare_balance_muted',
      defaultSfxMinGapMs: 70,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load(TRACKS);
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 700 });
    }
  }

  public play(key: SfxKey, volume = 0.65): void {
    this.audio.playSfx(key, { volume, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
