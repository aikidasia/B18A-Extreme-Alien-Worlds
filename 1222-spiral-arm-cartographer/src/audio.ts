import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/ambient_space.mp3',
  scan_ping: 'assets/audio/scan_ping.wav',
  habitable_chime: 'assets/audio/habitable_chime.wav',
  hazard_alert: 'assets/audio/hazard_alert.wav',
  cosmic_burst: 'assets/audio/cosmic_burst.wav',
  nursery_discover: 'assets/audio/nursery_discover.wav',
  rogue_catch: 'assets/audio/rogue_catch.wav',
  badge_fanfare: 'assets/audio/badge_fanfare.wav',
  ui_click: 'assets/audio/ui_click.wav',
  upgrade_chime: 'assets/audio/upgrade_chime.wav',
};

class GameAudio {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'spiral_arm_cartographer_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public preload(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    if (this.loadingPromise) return this.loadingPromise;
    this.loadingPromise = this.manager
      .load(TRACKS)
      .then(() => {
        this.loaded = true;
        if (this.bgmStarted && !this.manager.isMuted()) {
          this.manager.playBgm('bgm', { loop: true, fadeMs: 900 });
        }
      })
      .catch(() => {
        // Ignore load errors in headless environments
      });
    return this.loadingPromise;
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    this.preload();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      if (this.loaded) {
        this.manager.playBgm('bgm', { loop: true, fadeMs: 900 });
      }
    }
  }

  public toggleMute(): boolean {
    const nextMuted = this.manager.toggleMute();
    if (!nextMuted && this.bgmStarted && this.loaded) {
      this.manager.playBgm('bgm', { loop: true, fadeMs: 400 });
    }
    return nextMuted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public playScanPing(): void {
    this.manager.playSfx('scan_ping', { volume: 0.65, jitter: 0.06 });
  }

  public playHabitableChime(): void {
    this.manager.playSfx('habitable_chime', { volume: 0.85, jitter: 0.03 });
  }

  public playHazardAlert(): void {
    this.manager.playSfx('hazard_alert', { volume: 0.65, jitter: 0.04 });
  }

  public playCosmicBurst(): void {
    this.manager.playSfx('cosmic_burst', { volume: 0.75 });
  }

  public playNurseryDiscover(): void {
    this.manager.playSfx('nursery_discover', { volume: 0.8 });
  }

  public playRogueCatch(): void {
    this.manager.playSfx('rogue_catch', { volume: 0.85 });
  }

  public playBadgeFanfare(): void {
    this.manager.playSfx('badge_fanfare', { volume: 0.85 });
  }

  public playUiClick(): void {
    this.manager.playSfx('ui_click', { volume: 0.55, jitter: 0.05 });
  }

  public playUpgradeChime(): void {
    this.manager.playSfx('upgrade_chime', { volume: 0.8 });
  }
}

export const gameAudio = new GameAudio();
