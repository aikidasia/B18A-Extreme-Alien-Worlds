import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class LabAudio {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'nebula_ratio_forge_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public unlockAndStart(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load({
          bgm: 'assets/audio/cosmic_lab_bgm.mp3',
          dial: 'assets/audio/dial_tick.wav',
          click: 'assets/audio/ui_click.wav',
          inspect: 'assets/audio/layer_inspect.wav',
          discovery: 'assets/audio/discovery_pop.wav',
          synthesize: 'assets/audio/synthesize.wav',
          mission: 'assets/audio/mission_complete.wav',
        })
        .then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
          }
        })
        .catch(() => {
          // Audio load failure should never break gameplay
        });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playDial(pitch = 1.0): void {
    if (!this.loaded) return;
    this.audio.playSfx('dial', { volume: 0.35, rate: pitch, minGapMs: 55 });
  }

  public playClick(): void {
    if (!this.loaded) return;
    this.audio.playSfx('click', { volume: 0.45, jitter: 0.04, minGapMs: 40 });
  }

  public playInspect(layerIndex = 0): void {
    if (!this.loaded) return;
    const rates = [0.85, 1.0, 1.15, 1.32];
    this.audio.playSfx('inspect', { volume: 0.55, rate: rates[layerIndex % rates.length], minGapMs: 70 });
  }

  public playDiscovery(): void {
    if (!this.loaded) return;
    this.audio.playSfx('discovery', { volume: 0.62, minGapMs: 120 });
  }

  public playSynthesize(): void {
    if (!this.loaded) return;
    this.audio.playSfx('synthesize', { volume: 0.72, minGapMs: 200 });
  }

  public playMissionComplete(): void {
    if (!this.loaded) return;
    this.audio.playSfx('mission', { volume: 0.75, minGapMs: 250 });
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
