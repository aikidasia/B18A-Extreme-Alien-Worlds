import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'stamp'
  | 'card_slide'
  | 'correct'
  | 'wrong'
  | 'page_flip'
  | 'shift_complete'
  | 'belt_tick';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_archive.mp3',
  stamp: 'assets/audio/sfx_stamp.wav',
  card_slide: 'assets/audio/sfx_card_slide.wav',
  correct: 'assets/audio/sfx_correct.wav',
  wrong: 'assets/audio/sfx_wrong.wav',
  page_flip: 'assets/audio/sfx_page_flip.wav',
  shift_complete: 'assets/audio/sfx_shift_complete.wav',
  belt_tick: 'assets/audio/sfx_belt_tick.wav',
};

class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'starlight_archive_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Non-fatal in headless environments without audio device
    }
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.75,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const soundManager = new SoundManager();
