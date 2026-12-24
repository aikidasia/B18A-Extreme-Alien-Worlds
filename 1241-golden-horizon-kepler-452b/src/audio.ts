import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'magnetic'
  | 'resonant'
  | 'radiator'
  | 'warning'
  | 'deflect'
  | 'hit'
  | 'epoch'
  | 'click';

class HorizonAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'golden_horizon_muted',
      defaultSfxMinGapMs: 55
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_golden_horizon.mp3',
      magnetic: 'assets/audio/sfx_magnetic_pulse.wav',
      resonant: 'assets/audio/sfx_resonant_flash.wav',
      radiator: 'assets/audio/sfx_radiator_deploy.wav',
      warning: 'assets/audio/sfx_solar_warning.wav',
      deflect: 'assets/audio/sfx_solar_deflect.wav',
      hit: 'assets/audio/sfx_solar_hit.wav',
      epoch: 'assets/audio/sfx_epoch_chime.wav',
      click: 'assets/audio/sfx_ui_click.wav'
    });
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  play(key: SfxKey, volume = 0.7): void {
    this.manager.playSfx(key, { volume, jitter: 0.04 });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  dispose(): void {
    this.manager.dispose();
  }
}

export const horizonAudio = new HorizonAudio();
