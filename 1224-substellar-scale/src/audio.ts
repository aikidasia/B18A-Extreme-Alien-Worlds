import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'mass_add'
  | 'isotope_good'
  | 'isotope_bad'
  | 'fusion_ignite'
  | 'flare_warn'
  | 'shield_block'
  | 'flare_hit'
  | 'milestone'
  | 'ui_click';

const AUDIO_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/ambient_space.mp3',
  mass_add: 'assets/audio/mass_add.wav',
  isotope_good: 'assets/audio/isotope_good.wav',
  isotope_bad: 'assets/audio/isotope_bad.wav',
  fusion_ignite: 'assets/audio/fusion_ignite.wav',
  flare_warn: 'assets/audio/flare_warn.wav',
  shield_block: 'assets/audio/shield_block.wav',
  flare_hit: 'assets/audio/flare_hit.wav',
  milestone: 'assets/audio/milestone.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class GameAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.42,
      sfxVolume: 0.72,
      muteStorageKey: 'substellar_scale_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async unlockAndStart(): Promise<void> {
    try {
      await this.manager.unlock();
      if (!this.loaded) {
        await this.manager.load(AUDIO_TRACKS);
        this.loaded = true;
      }
      if (!this.bgmStarted) {
        this.manager.playBgm('bgm', { loop: true, volume: 0.42, fadeMs: 600 });
        this.bgmStarted = true;
      }
    } catch {
      // Non-fatal in headless or audio-restricted environments
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    if (!this.loaded) return;
    this.manager.playSfx(key, {
      volume: opts?.volume ?? 0.8,
      rate: opts?.rate ?? 1,
      jitter: opts?.jitter ?? 0.04,
    });
  }

  toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}
