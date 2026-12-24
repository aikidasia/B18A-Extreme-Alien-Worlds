import { SoundController } from './audio/soundController';
import { OrbitalRenderer } from './render/orbitalRenderer';
import { OrbitalSimulation } from './sim/orbitalPhysics';
import type { ConceptId, PresetId, ScreenMode } from './types';
import { HudController } from './ui/hudController';

class HotJupiterApp {
  private sim: OrbitalSimulation;
  private renderer: OrbitalRenderer;
  private sound: SoundController;
  private hud: HudController;

  private screen: ScreenMode = 'title';
  private rafId = 0;
  private lastTimestamp = 0;
  private hudSyncTimer = 0;
  private hasSeenTutorial = false;
  private conceptQueue: ConceptId[] = [];
  private wasPausedBeforePopup = false;

  constructor() {
    const canvas = document.getElementById('orbital-canvas') as HTMLCanvasElement;
    this.sim = new OrbitalSimulation('gentle');
    this.renderer = new OrbitalRenderer(canvas);
    this.sound = new SoundController();

    this.hud = new HudController({
      onStart: () => this.startGame(),
      onPreset: (preset) => this.applyPreset(preset),
      onViscosity: (val) => {
        this.sim.setViscosity(val);
        this.syncHudNow();
      },
      onBinaryToggle: (enabled) => {
        this.sim.setBinary(enabled);
        this.syncHudNow();
      },
      onBinaryTilt: (deg) => {
        this.sim.setBinary(this.sim.params.binaryEnabled, deg);
        this.syncHudNow();
      },
      onPlayPause: () => {
        this.sim.params.paused = !this.sim.params.paused;
        this.syncHudNow();
      },
      onSpeed: (speed) => {
        this.sim.setSpeed(speed);
        this.syncHudNow();
      },
      onReset: () => {
        this.sim.reset(this.sim.params.preset, false);
        this.syncHudNow();
      },
      onMuteToggle: () => this.sound.toggleMute(),
      onTutorialDone: () => {
        this.sim.params.paused = false;
        this.syncHudNow();
      },
      onConceptClosed: () => {
        this.showNextQueuedConceptOrResume();
      },
      onClickSfx: () => this.sound.playClick()
    });

    this.hud.updateMuteButton(this.sound.isMuted());
    this.bindSimEvents();
    this.bindGlobalEvents();
    this.registerWindowHandle();
    this.syncHudNow();

    // Wait briefly for offline @font-face fonts, then start smooth 60fps loop
    document.fonts?.ready.finally(() => {
      this.renderer.resize();
    });
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private bindSimEvents(): void {
    this.sim.events.on('concept', (id) => {
      if (this.screen !== 'playing') return;
      if (!this.hud.isAutoExplainEnabled()) return;
      if (this.hud.tutorialActive || this.hud.activeConceptId) {
        if (!this.conceptQueue.includes(id)) {
          this.conceptQueue.push(id);
        }
        return;
      }
      this.presentConcept(id);
    });

    this.sim.events.on('scatter', (_planetName, ejected) => {
      if (this.screen === 'playing') {
        this.sound.playScatter(ejected);
        navigator.vibrate?.(ejected ? 22 : 12);
      }
    });

    this.sim.events.on('halt', () => {
      if (this.screen === 'playing') {
        this.sound.playHalt();
      }
    });
  }

  private presentConcept(id: ConceptId): void {
    this.wasPausedBeforePopup = this.sim.params.paused;
    this.sim.params.paused = true;
    this.sound.playPopup();
    this.hud.showConceptPopup(id);
    this.syncHudNow();
  }

  private showNextQueuedConceptOrResume(): void {
    const next = this.conceptQueue.shift();
    if (next) {
      this.presentConcept(next);
    } else {
      this.sim.params.paused = this.wasPausedBeforePopup;
      this.syncHudNow();
    }
  }

  private bindGlobalEvents(): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
    });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === 'playing') {
        if (e.code === 'Space' && !this.hud.activeConceptId && !this.hud.tutorialActive) {
          e.preventDefault();
          this.sim.params.paused = !this.sim.params.paused;
          this.sound.playClick();
          this.syncHudNow();
        } else if (e.code === 'KeyR' && !this.hud.activeConceptId) {
          this.sim.reset(this.sim.params.preset, false);
          this.sound.playClick();
          this.syncHudNow();
        } else if (e.code === 'KeyM') {
          const muted = this.sound.toggleMute();
          this.hud.updateMuteButton(muted);
        } else if (e.code === 'Escape') {
          if (this.hud.activeConceptId) {
            this.hud.closeConceptPopup();
          } else if (this.hud.tutorialActive) {
            this.hud.closeTutorial();
          }
        }
      }
    });
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.renderer.setTitleMode(false);
    void this.sound.unlockAndStart();
    this.sound.playClick();
    this.hud.showGameplay();
    this.sim.reset('gentle', false);

    if (!this.hasSeenTutorial) {
      this.hasSeenTutorial = true;
      this.sim.params.paused = true;
      this.hud.openTutorial();
    }
    this.syncHudNow();
  }

  public applyPreset(preset: PresetId): void {
    this.conceptQueue = [];
    this.sim.reset(preset, false);
    this.sim.params.paused = false;
    this.syncHudNow();
  }

  private syncHudNow(): void {
    const snap = this.sim.getSnapshot();
    this.hud.syncFromSnapshot(snap);
    this.updateWindowGameState(snap);
  }

  private updateWindowGameState(snap = this.sim.getSnapshot()): void {
    if (!window.game) return;
    const rockyAlive = snap.rocky.filter((p) => p.status !== 'ejected' && p.status !== 'engulfed').length;
    const rockyEjected = snap.rocky.filter((p) => p.status === 'ejected' || p.status === 'engulfed').length;
    window.game.state = {
      screen: this.screen,
      score: snap.discoveredCount * 100,
      lives: rockyAlive,
      timeMyr: Number(snap.timeMyr.toFixed(3)),
      preset: snap.params.preset,
      classification: snap.classification.label,
      giantA: Number(snap.giant.a.toFixed(3)),
      giantE: Number(snap.giant.e.toFixed(3)),
      rockyAlive,
      rockyEjected,
      discoveredConcepts: Array.from(this.sim.discoveredConcepts),
      tutorialActive: this.hud.tutorialActive,
      activeConceptPopup: this.hud.activeConceptId,
      paused: snap.params.paused,
      muted: this.sound.isMuted(),
      player: { x: Number(this.sim.giant.x.toFixed(3)), y: Number(this.sim.giant.y.toFixed(3)) }
    };
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: 'title',
        score: 0,
        lives: 3,
        timeMyr: 0,
        preset: 'gentle',
        classification: 'Protoplanetary Disk System',
        giantA: 4.65,
        giantE: 0.03,
        rockyAlive: 3,
        rockyEjected: 0,
        discoveredConcepts: [],
        tutorialActive: false,
        activeConceptPopup: null,
        paused: false,
        muted: false,
        player: { x: 0, y: 0 }
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.sim.step(dt, this.screen === 'title');
        }
        this.renderer.render(this.sim, 0);
        this.syncHudNow();
      },
      pause: () => {
        this.sim.params.paused = true;
        this.syncHudNow();
      },
      resume: () => {
        this.sim.params.paused = false;
        this.syncHudNow();
      },
      setPreset: (preset: PresetId) => {
        this.applyPreset(preset);
      },
      setViscosity: (val: number) => {
        this.sim.setViscosity(val);
        this.syncHudNow();
      },
      setBinary: (enabled: boolean, tiltDeg?: number) => {
        this.sim.setBinary(enabled, tiltDeg);
        this.syncHudNow();
      },
      reset: () => {
        this.sim.reset(this.sim.params.preset, false);
        this.syncHudNow();
      },
      startGame: () => {
        this.startGame();
      },
      dismissTutorial: () => {
        if (this.hud.tutorialActive) this.hud.closeTutorial();
      },
      dismissPopup: () => {
        if (this.hud.activeConceptId) this.hud.closeConceptPopup();
      }
    };
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTimestamp) / 1000));
    this.lastTimestamp = ts;

    // On title screen, run gentle ambient orbital rotation so the swirling amber disk is alive!
    this.sim.step(dt, this.screen === 'title');
    this.renderer.render(this.sim, dt);

    if (this.screen === 'playing') {
      this.sound.updateMigrationHum(
        this.sim.giant.migrationRate,
        !this.sim.params.paused && !this.sim.giant.haltedAtEdge
      );
    }

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.1) {
      this.hudSyncTimer = 0;
      this.syncHudNow();
    }

    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }
}

new HotJupiterApp();
