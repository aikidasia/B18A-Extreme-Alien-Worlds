import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_cosmos.mp3',
  thruster_burn: 'assets/audio/thruster_burn.wav',
  orbit_lock: 'assets/audio/orbit_lock.wav',
  moon_escape: 'assets/audio/moon_escape.wav',
  gravity_assist: 'assets/audio/gravity_assist.wav',
  flare_warning: 'assets/audio/flare_warning.wav',
  flare_pulse: 'assets/audio/flare_pulse.wav',
  ring_shepherd: 'assets/audio/ring_shepherd.wav',
  ui_click: 'assets/audio/ui_click.wav',
  puzzle_ok: 'assets/audio/puzzle_ok.wav',
  puzzle_fail: 'assets/audio/puzzle_fail.wav',
  mission_clear: 'assets/audio/mission_clear.wav',
  mission_fail: 'assets/audio/mission_fail.wav'
};

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.68,
      muteStorageKey: 'ploonet_orbit_muted',
      defaultSfxMinGapMs: 55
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
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public play(sfx: keyof typeof TRACKS, volume = 0.7, rate = 1.0): void {
    if (sfx === 'bgm') return;
    this.audio.playSfx(sfx, { volume, rate, jitter: 0.04 });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
