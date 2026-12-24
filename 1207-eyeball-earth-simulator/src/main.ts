import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundController } from './audio';
import { DEFAULT_SAVE, MISSIONS } from './content';
import { PlanetRenderer } from './renderer';
import { ClimateSimulation } from './simulation';
import { ClimateControls, SaveProgress, ScreenMode } from './types';
import { GameUI } from './ui';

const SAVE_KEY = 'eyeball_earth_progress_v1';

function hydrateSave(raw: unknown): SaveProgress {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SAVE);
  const r = raw as Partial<SaveProgress>;
  return {
    schemaVersion: 1,
    completedMissions: Array.isArray(r.completedMissions) ? [...r.completedMissions] : [],
    unlockedMedals: Array.isArray(r.unlockedMedals) ? [...r.unlockedMedals] : [],
    unlockedLogs: Array.isArray(r.unlockedLogs) ? [...r.unlockedLogs] : [],
    seenConcepts: Array.isArray(r.seenConcepts) ? [...r.seenConcepts] : [],
    bestHabitability: Number.isFinite(r.bestHabitability) ? Number(r.bestHabitability) : 0,
    flaresSurvived: Number.isFinite(r.flaresSurvived) ? Number(r.flaresSurvived) : 0,
    tutorialCompleted: Boolean(r.tutorialCompleted),
  };
}

class EyeballEarthApp {
  private renderer: PlanetRenderer;
  private sound = new SoundController();
  private save: SaveProgress = structuredClone(DEFAULT_SAVE);
  private sim: ClimateSimulation;
  private ui: GameUI;

  private screen: ScreenMode = 'title';
  private userPaused = false;
  private modalPaused = false;
  private conceptQueue: string[] = [];
  private activeConcept: string | null = null;
  private rafId = 0;
  private lastFrameMs = 0;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.renderer = new PlanetRenderer(canvas);

    this.sim = new ClimateSimulation(this.save, {
      onConceptTrigger: (id) => this.enqueueConcept(id),
      onFlareStart: () => this.sound.playFlare(),
      onWarningPulse: () => this.sound.playWarning(),
      onMedalUnlocked: () => {
        this.sound.playMedal();
        void this.persistSave();
      },
      onOutcome: (outcome) => {
        this.screen = outcome.type === 'collapse' ? 'gameover' : 'playing';
        this.modalPaused = true;
        if (outcome.type === 'victory') {
          this.sound.playMedal();
        } else {
          this.sound.playWarning();
        }
        void this.persistSave();
        this.ui.showOutcomeModal(outcome);
        this.syncWindowHandle();
      },
      onTutorialChanged: () => {
        this.ui?.syncTutorial(this.sim);
      },
    });

    this.ui = new GameUI({
      onStart: () => this.startGame(),
      onSliderChange: (partial, norm) => {
        void this.sound.initAndUnlock();
        this.sound.playSlider(norm);
        this.sim.setControls(partial);
        this.ui.updateHUD(this.sim, this.save);
        this.syncWindowHandle();
      },
      onTutorialNext: () => this.sim.advanceTutorial(),
      onTogglePause: () => {
        this.userPaused = !this.userPaused;
        this.ui.setPausedLabel(this.userPaused);
        this.syncWindowHandle();
      },
      onToggleMute: () => {
        const muted = this.sound.toggleMute();
        this.ui.setMutedLabel(muted);
      },
      onConceptDismiss: () => {
        this.activeConcept = null;
        this.showNextConceptOrResume();
      },
      onSelectMission: (missionId) => this.startMission(missionId),
      onRetryMission: () => this.startMission(this.sim.mission.id),
      onLogsOpen: (open) => {
        this.modalPaused = open || this.activeConcept !== null;
        this.syncWindowHandle();
      },
      onButtonClick: () => {
        void this.sound.initAndUnlock();
        this.sound.playButton();
      },
    });

    this.ui.setMutedLabel(this.sound.isMuted());
    this.ui.syncMissionControls(this.sim);
    this.ui.updateHUD(this.sim, this.save);

    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('keydown', (e) => this.onKeyDown(e));

    this.exposeWindowHandle();
    void this.hydrateAndRegisterSave();

    // Start live animated planetary backdrop immediately
    this.lastFrameMs = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private async hydrateAndRegisterSave(): Promise<void> {
    try {
      const loaded = await loadState<unknown>(SAVE_KEY, null);
      const hydrated = hydrateSave(loaded);
      Object.assign(this.save, hydrated);
      this.ui.updateHUD(this.sim, this.save);
    } catch {
      // Fallback to default save cleanly
    }

    registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12000 });
  }

  private async persistSave(): Promise<void> {
    try {
      await saveState(SAVE_KEY, this.save);
    } catch {
      // Non-fatal in restricted previews
    }
  }

  private startGame(): void {
    void this.sound.initAndUnlock();
    this.sound.playButton();
    this.screen = 'playing';
    this.userPaused = false;
    this.modalPaused = false;
    this.ui.setScreen('playing');
    this.ui.setPausedLabel(false);
    this.sim.loadMission(MISSIONS[0].id, !this.save.tutorialCompleted);
    this.ui.syncMissionControls(this.sim);
    this.ui.updateHUD(this.sim, this.save);
    this.syncWindowHandle();
  }

  private startMission(missionId: string): void {
    this.screen = 'playing';
    this.userPaused = false;
    this.modalPaused = false;
    this.conceptQueue = [];
    this.activeConcept = null;
    this.ui.hideConceptPopup();
    this.ui.hideOutcomeModal();
    this.ui.setScreen('playing');
    this.ui.setPausedLabel(false);
    this.sim.loadMission(missionId, missionId === 'aurelia' && !this.save.tutorialCompleted);
    this.ui.syncMissionControls(this.sim);
    this.ui.updateHUD(this.sim, this.save);
    this.syncWindowHandle();
  }

  private enqueueConcept(conceptId: string): void {
    if (this.save.seenConcepts.includes(conceptId)) return;
    if (this.activeConcept === conceptId || this.conceptQueue.includes(conceptId)) return;
    this.save.seenConcepts.push(conceptId);
    this.conceptQueue.push(conceptId);
    if (!this.activeConcept && this.screen === 'playing') {
      this.showNextConceptOrResume();
    }
  }

  private showNextConceptOrResume(): void {
    const next = this.conceptQueue.shift() ?? null;
    if (next) {
      this.activeConcept = next;
      this.modalPaused = true;
      this.sound.playPopup();
      this.ui.showConceptPopup(next);
    } else {
      this.modalPaused = this.ui.isAnyModalOpen();
    }
    this.syncWindowHandle();
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (e.code === 'Space' || e.code === 'Enter') {
      if (this.screen === 'title') {
        e.preventDefault();
        this.startGame();
      } else if (this.activeConcept) {
        e.preventDefault();
        this.ui.dismissActiveModal();
      }
    } else if (e.code === 'KeyP' && this.screen === 'playing' && !this.ui.isAnyModalOpen()) {
      this.userPaused = !this.userPaused;
      this.ui.setPausedLabel(this.userPaused);
    } else if (e.code === 'KeyM') {
      const muted = this.sound.toggleMute();
      this.ui.setMutedLabel(muted);
    }
  }

  private isSimPaused(): boolean {
    return this.screen !== 'playing' || this.userPaused || this.modalPaused;
  }

  private stepSimulation(dt: number): void {
    if (!this.isSimPaused()) {
      this.sim.step(dt, false);
      this.ui.updateHUD(this.sim, this.save);
    }
    this.syncWindowHandle();
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastFrameMs) / 1000));
    this.lastFrameMs = ts;

    this.stepSimulation(dt);
    this.renderer.render(
      dt,
      this.sim.controls,
      this.sim.telemetry,
      this.sim.flare,
      this.screen === 'title',
    );

    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.sim.score,
        lives: 1,
        missionId: this.sim.mission.id,
        habitability: Math.round(this.sim.telemetry.habitability),
        atmosphereStability: Math.round(this.sim.telemetry.atmosphereStability),
        stabilityProgress: Number(this.sim.stabilityTimer.toFixed(2)),
        paused: this.isSimPaused(),
        player: {
          oceanCurrents: this.sim.controls.oceanCurrents,
          cloudAlbedo: this.sim.controls.cloudAlbedo,
          greenhouse: this.sim.controls.greenhouse,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
          this.renderer.render(
            dt,
            this.sim.controls,
            this.sim.telemetry,
            this.sim.flare,
            this.screen === 'title',
          );
        }
      },
      pause: () => {
        this.userPaused = true;
        this.ui.setPausedLabel(true);
        this.syncWindowHandle();
      },
      resume: () => {
        this.userPaused = false;
        this.ui.setPausedLabel(false);
        this.syncWindowHandle();
      },
      setControls: (partial: Partial<ClimateControls>) => {
        this.sim.setControls(partial);
        this.ui.syncMissionControls(this.sim);
        this.ui.updateHUD(this.sim, this.save);
        this.syncWindowHandle();
      },
      triggerFlare: () => {
        this.sim.triggerSolarFlare();
        this.ui.updateHUD(this.sim, this.save);
      },
      startMission: (missionId: string) => this.startMission(missionId),
      dismissModal: () => this.ui.dismissActiveModal(),
    };
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.sim.score;
    window.game.state.lives = this.sim.telemetry.atmosphereStability > 0 ? 1 : 0;
    window.game.state.missionId = this.sim.mission.id;
    window.game.state.habitability = Math.round(this.sim.telemetry.habitability);
    window.game.state.atmosphereStability = Math.round(this.sim.telemetry.atmosphereStability);
    window.game.state.stabilityProgress = Number(this.sim.stabilityTimer.toFixed(2));
    window.game.state.paused = this.isSimPaused();
    window.game.state.player = {
      oceanCurrents: this.sim.controls.oceanCurrents,
      cloudAlbedo: this.sim.controls.cloudAlbedo,
      greenhouse: this.sim.controls.greenhouse,
    };
  }
}

document.fonts?.ready?.finally(() => {
  new EyeballEarthApp();
});
