import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/observatory_bgm.mp3',
  tick: 'assets/audio/sfx_tick.wav',
  mark: 'assets/audio/sfx_mark.wav',
  filter: 'assets/audio/sfx_filter.wav',
  shoulder: 'assets/audio/sfx_shoulder.wav',
  confirm: 'assets/audio/sfx_confirm.wav',
  wrong: 'assets/audio/sfx_wrong.wav',
  popup: 'assets/audio/sfx_popup.wav'
};

export class ObservatoryAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.55,
      muted: initialMuted,
      muteStorageKey: 'exomoon_hunter_muted',
      defaultSfxMinGapMs: 45
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load(TRACKS);
    } catch {
      // Ignore audio preload failures in headless/restricted environments
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 900 });
    }
  }

  play(sfx: 'tick' | 'mark' | 'filter' | 'shoulder' | 'confirm' | 'wrong' | 'popup'): void {
    this.mgr.unlock();
    this.mgr.playSfx(sfx, { jitter: sfx === 'tick' ? 0.04 : 0.02 });
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  setMuted(muted: boolean): void {
    this.mgr.setMuted(muted);
  }
}
