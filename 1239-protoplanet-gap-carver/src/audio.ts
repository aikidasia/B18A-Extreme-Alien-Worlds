import { createAudio } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'place'
  | 'mass'
  | 'gap_clear'
  | 'storm'
  | 'quiz_right'
  | 'quiz_wrong'
  | 'paper'
  | 'click';

export class ObservatoryAudio {
  private mgr = createAudio({
    bgmVolume: 0.36,
    sfxVolume: 0.72,
    muteStorageKey: 'protoplanet_gap_carver_muted',
    defaultSfxMinGapMs: 55,
  });

  private loaded = false;
  private bgmStarted = false;

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load({
        bgm: 'assets/audio/bgm_alma_ambient.mp3',
        place: 'assets/audio/sfx_place.wav',
        mass: 'assets/audio/sfx_mass_up.wav',
        gap_clear: 'assets/audio/sfx_gap_clear.wav',
        storm: 'assets/audio/sfx_storm.wav',
        quiz_right: 'assets/audio/sfx_quiz_right.wav',
        quiz_wrong: 'assets/audio/sfx_quiz_wrong.wav',
        paper: 'assets/audio/sfx_paper_unlock.wav',
        click: 'assets/audio/sfx_ui_click.wav',
      });
    } catch {
      // Non-fatal in headless environments without audio codecs
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 1200 });
    }
  }

  play(key: SfxKey, rate = 1): void {
    this.mgr.playSfx(key, { rate, jitter: 0.04 });
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
