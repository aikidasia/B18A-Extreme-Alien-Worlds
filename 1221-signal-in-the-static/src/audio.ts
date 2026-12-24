import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/observatory_bgm.mp3',
  click: 'assets/audio/sfx_click.wav',
  tune: 'assets/audio/sfx_tune.wav',
  lock: 'assets/audio/sfx_lock.wav',
  publish_ok: 'assets/audio/sfx_publish_ok.wav',
  publish_err: 'assets/audio/sfx_publish_err.wav',
  storm_alert: 'assets/audio/sfx_storm_alert.wav',
  averaging: 'assets/audio/sfx_averaging.wav',
  beam_verify: 'assets/audio/sfx_beam_verify.wav',
  rank_up: 'assets/audio/sfx_rank_up.wav',
};

export class ObservatoryAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'signal_in_the_static_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Non-fatal in headless/offline environments
    }
  }

  unlockAndStartBgm(): void {
    try {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    } catch {
      // Ignore audio unlock errors in automated browsers
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const next = this.audio.toggleMute();
    if (!next) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  playClick(): void {
    this.audio.playSfx('click', { volume: 0.5, jitter: 0.04, minGapMs: 40 });
  }

  playTune(): void {
    this.audio.playSfx('tune', { volume: 0.38, jitter: 0.08, minGapMs: 70 });
  }

  playLock(): void {
    this.audio.playSfx('lock', { volume: 0.55, minGapMs: 120 });
  }

  playPublishOk(): void {
    this.audio.playSfx('publish_ok', { volume: 0.7 });
  }

  playPublishErr(): void {
    this.audio.playSfx('publish_err', { volume: 0.65 });
  }

  playStormAlert(): void {
    this.audio.playSfx('storm_alert', { volume: 0.6 });
  }

  playAveraging(): void {
    this.audio.playSfx('averaging', { volume: 0.55 });
  }

  playBeamVerify(): void {
    this.audio.playSfx('beam_verify', { volume: 0.6 });
  }

  playRankUp(): void {
    this.audio.playSfx('rank_up', { volume: 0.72 });
  }
}
