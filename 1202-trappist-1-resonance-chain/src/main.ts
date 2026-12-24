import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { BADGES, PLANETS, TUTORIAL_STEPS } from './data/trappistData';
import { SoundEngine } from './audio/SoundEngine';
import { OrbitalScene } from './scenes/OrbitalScene';
import { UIManager } from './ui/UIManager';
import type {
  BadgeId,
  ConceptId,
  GameSaveState,
  GameScreen,
  HabitabilityClass,
  PlanetId,
  PlanetariumView,
  ToolMode,
} from './types';

const SAVE_KEY = 'trappist1_save_v1';

const DEFAULT_SAVE: GameSaveState = {
  schemaVersion: 1,
  score: 0,
  lockedIds: [],
  evaluatedIds: [],
  seenConcepts: [],
  unlockedBadges: [],
  tutorialDone: false,
  planetariumUnlocked: false,
};

function mergeSave(raw: unknown): GameSaveState {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SAVE);
  const obj = raw as Partial<GameSaveState>;
  return {
    schemaVersion: 1,
    score: Number.isFinite(obj.score) ? Number(obj.score) : 0,
    lockedIds: Array.isArray(obj.lockedIds) ? (obj.lockedIds as PlanetId[]) : [],
    evaluatedIds: Array.isArray(obj.evaluatedIds) ? (obj.evaluatedIds as PlanetId[]) : [],
    seenConcepts: Array.isArray(obj.seenConcepts) ? (obj.seenConcepts as ConceptId[]) : [],
    unlockedBadges: Array.isArray(obj.unlockedBadges) ? (obj.unlockedBadges as BadgeId[]) : [],
    tutorialDone: Boolean(obj.tutorialDone),
    planetariumUnlocked: Boolean(obj.planetariumUnlocked),
  };
}

class TrappistGameController {
  private sound = new SoundEngine();
  private ui = new UIManager();
  private scene!: OrbitalScene;
  private phaserGame!: Phaser.Game;

  private screen: GameScreen = 'title';
  private toolMode: ToolMode = 'drag';
  private planetariumView: PlanetariumView = 'orrery';
  private selectedPlanet: PlanetId | null = null;

  private score = 0;
  private seenConcepts = new Set<ConceptId>();
  private unlockedBadges = new Set<BadgeId>();
  private tutorialDone = false;
  private tutorialActive = false;
  private tutorialStep = 0;
  private planetariumUnlocked = false;
  private savedProgress: GameSaveState = structuredClone(DEFAULT_SAVE);
  private conceptQueue: ConceptId[] = [];
  private conceptOpen = false;
  private rafId = 0;
  private lastTickMs = performance.now();

  async boot(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => undefined);
    }

    const [loadedSave] = await Promise.all([
      loadState<GameSaveState | null>(SAVE_KEY, null),
      this.sound.init(),
    ]);

    this.savedProgress = mergeSave(loadedSave);
    const hasProgress =
      this.savedProgress.lockedIds.length > 0 || this.savedProgress.evaluatedIds.length > 0;

    this.scene = new OrbitalScene();
    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#09060e',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    });

    this.phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });

    this.wireSceneEvents();
    this.wireUiEvents();
    this.registerWindowHandle();

    this.scene.bus.once('ready', () => {
      this.ui.setTitleReady(hasProgress);
      this.syncHud();
    });

    registerAutoSave(() => this.buildSaveSnapshot(), {
      intervalMs: 12000,
      key: SAVE_KEY,
    });

    this.startUiLoop();
  }

  private startUiLoop(): void {
    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTickMs) / 1000));
      this.lastTickMs = now;
      this.ui.tick(dt);
      this.rafId = requestAnimationFrame(step);
    };
    this.lastTickMs = performance.now();
    this.rafId = requestAnimationFrame(step);
  }

  private buildSaveSnapshot(): GameSaveState {
    const lockedIds: PlanetId[] = [];
    const evaluatedIds: PlanetId[] = [];
    this.scene?.getPlanetStates().forEach((st, id) => {
      if (st.locked) lockedIds.push(id);
      if (st.evaluated) evaluatedIds.push(id);
    });
    return {
      schemaVersion: 1,
      score: this.score,
      lockedIds,
      evaluatedIds,
      seenConcepts: Array.from(this.seenConcepts),
      unlockedBadges: Array.from(this.unlockedBadges),
      tutorialDone: this.tutorialDone,
      planetariumUnlocked: this.planetariumUnlocked,
    };
  }

  private persistNow(): void {
    void saveState(SAVE_KEY, this.buildSaveSnapshot());
  }

  private wireSceneEvents(): void {
    this.scene.bus.on('planetLocked', (id, lockedCount) => {
      const p = PLANETS.find((x) => x.id === id);
      if (!p) return;
      this.sound.playOrbitLock(p.slotIndex);
      this.score += 100;
      this.ui.showToast(`◎ ${p.name} locked into ${p.adjacentRatio} resonance! (+100 pts)`);

      if (this.selectedPlanet === id) {
        const st = this.scene.getPlanetStates().get(id);
        if (st) this.ui.updateInspectorStatus(st);
      }

      if (lockedCount === 1) {
        this.unlockBadge('first_lock');
        this.triggerConceptOnce('laplace_resonance');
      }
      if (lockedCount === PLANETS.length) {
        this.unlockBadge('resonance_architect');
      }

      this.checkSystemMastery();
      this.syncHud();
      this.persistNow();
    });

    this.scene.bus.on('planetTension', (_id, _msg) => {
      this.sound.playGravityNudge();
      this.syncHud();
    });

    this.scene.bus.on('planetSelected', (id) => {
      this.selectedPlanet = id;
      const p = PLANETS.find((x) => x.id === id);
      const st = this.scene.getPlanetStates().get(id);
      if (!p || !st) return;

      this.sound.playJwstScan();
      this.ui.openInspector(p, st);

      this.triggerConceptOnce('infrared_spectroscopy');
      if (p.habClass === 'temperate_terminator') {
        this.triggerConceptOnce('terminator_zone');
      }
      if (id === 'e' || id === 'd' || id === 'f' || id === 'g') {
        this.triggerConceptOnce('habitable_zone');
      }

      this.syncHud();
    });

    this.scene.bus.on('resonancePulse', () => {
      this.sound.playResonancePulse();
    });

    this.scene.bus.on('stateChanged', () => {
      this.syncHud();
    });
  }

  private wireUiEvents(): void {
    this.ui.bus.on('startMission', (continueSaved) => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();

      if (continueSaved) {
        this.score = this.savedProgress.score;
        this.seenConcepts = new Set(this.savedProgress.seenConcepts);
        this.unlockedBadges = new Set(this.savedProgress.unlockedBadges);
        this.tutorialDone = this.savedProgress.tutorialDone;
        this.planetariumUnlocked = this.savedProgress.planetariumUnlocked;
        this.scene.resetPlanetStates();
        this.scene.hydrateFromSave(
          this.savedProgress.lockedIds,
          this.savedProgress.evaluatedIds,
        );
      } else {
        this.score = 0;
        this.seenConcepts.clear();
        this.unlockedBadges.clear();
        this.tutorialDone = false;
        this.planetariumUnlocked = false;
        this.scene.resetPlanetStates();
      }

      this.screen = 'playing';
      this.scene.setScreenMode('playing');
      this.ui.setScreen('playing');
      this.ui.updateBadgesModal(Array.from(this.unlockedBadges));

      if (!this.tutorialDone) {
        this.tutorialActive = true;
        this.tutorialStep = 0;
        this.ui.showTutorialStep(0);
      } else {
        this.tutorialActive = false;
        this.ui.hideTutorial();
      }

      this.syncHud();
    });

    this.ui.bus.on('setToolMode', (mode) => {
      this.toolMode = mode;
      this.scene.setToolMode(mode);
      this.syncHud();
    });

    this.ui.bus.on('closeInspector', () => {
      this.selectedPlanet = null;
      this.scene.setSelectedPlanet(null);
      this.ui.closeInspector();
      this.syncHud();
    });

    this.ui.bus.on('evaluatePlanet', (id, choice) => {
      this.handleEvaluatePlanet(id, choice);
    });

    this.ui.bus.on('toggleMute', () => {
      this.sound.toggleMute();
      this.syncHud();
    });

    this.ui.bus.on('openPlanetarium', () => {
      if (!this.planetariumUnlocked) return;
      this.enterPlanetarium('orrery');
    });

    this.ui.bus.on('exitPlanetarium', () => {
      this.screen = 'playing';
      this.scene.setScreenMode('playing');
      this.ui.setScreen('playing');
      this.syncHud();
    });

    this.ui.bus.on('setPlanetariumView', (view) => {
      this.planetariumView = view;
      this.ui.setPlanetariumView(view);
      this.syncHud();
    });

    this.ui.bus.on('setTimeScale', (scale) => {
      this.scene.setTimeScale(scale);
    });

    this.ui.bus.on('setMercuryCompare', (show) => {
      this.scene.setMercuryCompare(show);
    });

    this.ui.bus.on('tutorialNext', () => {
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep++;
        this.ui.showTutorialStep(this.tutorialStep);
      } else {
        this.finishTutorial();
      }
      this.syncHud();
    });

    this.ui.bus.on('tutorialSkip', () => {
      this.finishTutorial();
      this.syncHud();
    });

    this.ui.bus.on('tutorialReopen', () => {
      this.tutorialActive = true;
      this.tutorialStep = 0;
      this.ui.showTutorialStep(0);
      this.syncHud();
    });

    this.ui.bus.on('dismissConcept', () => {
      this.conceptOpen = false;
      this.flushConceptQueue();
    });

    this.ui.bus.on('uiClick', () => {
      this.sound.playUiClick();
    });
  }

  private finishTutorial(): void {
    this.tutorialActive = false;
    this.tutorialDone = true;
    this.ui.hideTutorial();
    this.triggerConceptOnce('red_dwarf');
    this.persistNow();
  }

  private handleEvaluatePlanet(id: PlanetId, choice: HabitabilityClass): boolean {
    const p = PLANETS.find((x) => x.id === id);
    const st = this.scene.getPlanetStates().get(id);
    if (!p || !st || st.evaluated) return false;

    if (choice === p.habClass) {
      this.sound.playEvalSuccess();
      this.scene.markEvaluated(id, choice);
      this.score += 150;
      this.ui.updateInspectorStatus(st);
      this.ui.showEvalFeedback(
        true,
        `✓ Correct! +150 pts — ${p.surfaceSummary}`,
      );
      this.ui.showToast(`∿ ${p.name} logged! (+150 Research Score)`);

      this.triggerConceptOnce('tidal_locking');

      const evalCount = this.scene.getEvaluatedCount();
      if (evalCount >= 3) {
        this.unlockBadge('jwst_analyst');
      }

      const tempIds: PlanetId[] = ['d', 'e', 'f', 'g'];
      const allTempDone = tempIds.every(
        (tid) => this.scene.getPlanetStates().get(tid)?.evaluated,
      );
      if (allTempDone) {
        this.unlockBadge('terminator_cartographer');
      }

      this.checkSystemMastery();
      this.syncHud();
      this.persistNow();
      return true;
    } else {
      this.sound.playEvalHint();
      this.ui.showEvalFeedback(false, `Not quite — ${p.hintIfWrong}`);
      return false;
    }
  }

  private unlockBadge(id: BadgeId): void {
    if (this.unlockedBadges.has(id)) return;
    this.unlockedBadges.add(id);
    const badge = BADGES.find((b) => b.id === id);
    if (badge) {
      this.score += badge.pointsBonus;
      this.sound.playBadgeUnlock();
      this.ui.showToast(`★ Badge Unlocked: ${badge.title} (+${badge.pointsBonus} pts)`);
    }
    this.ui.updateBadgesModal(Array.from(this.unlockedBadges));
  }

  private checkSystemMastery(): void {
    if (this.planetariumUnlocked) return;
    const locked = this.scene.getLockedCount();
    const evaluated = this.scene.getEvaluatedCount();
    if (locked === PLANETS.length && evaluated === PLANETS.length) {
      this.planetariumUnlocked = true;
      this.unlockBadge('system_master');
      this.triggerConceptOnce('system_mastery');
      this.persistNow();
    }
  }

  private enterPlanetarium(view: PlanetariumView): void {
    this.screen = 'planetarium';
    this.planetariumView = view;
    this.selectedPlanet = null;
    this.scene.setSelectedPlanet(null);
    this.scene.setScreenMode('planetarium');
    this.ui.setScreen('planetarium');
    this.ui.setPlanetariumView(view);
    this.syncHud();
  }

  private triggerConceptOnce(id: ConceptId): void {
    if (this.seenConcepts.has(id)) return;
    this.seenConcepts.add(id);
    this.conceptQueue.push(id);
    this.flushConceptQueue();
  }

  private flushConceptQueue(): void {
    if (this.conceptOpen || this.tutorialActive || this.conceptQueue.length === 0) return;
    const next = this.conceptQueue.shift();
    if (!next) return;
    this.conceptOpen = true;
    this.ui.showConceptPopup(next);
  }

  private syncHud(): void {
    const stability = this.scene ? this.scene.getResonanceStability() : 0;
    const lockedCount = this.scene ? this.scene.getLockedCount() : 0;
    const evaluatedCount = this.scene ? this.scene.getEvaluatedCount() : 0;

    this.ui.updateHud({
      score: this.score,
      stability,
      lockedCount,
      evaluatedCount,
      badgeCount: this.unlockedBadges.size,
      planetariumUnlocked: this.planetariumUnlocked,
      toolMode: this.toolMode,
      muted: this.sound.isMuted(),
    });

    if (window.game) {
      window.game.state = {
        screen: this.screen,
        score: this.score,
        lives: 7,
        resonanceStability: stability,
        lockedCount,
        evaluatedCount,
        selectedPlanet: this.selectedPlanet,
        toolMode: this.toolMode,
        planetariumUnlocked: this.planetariumUnlocked,
        planetariumView: this.planetariumView,
        tutorialStep: this.tutorialStep,
        tutorialActive: this.tutorialActive,
        player: this.scene ? this.scene.getCenter() : { x: 0, y: 0 },
      };
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: 0,
        lives: 7,
        resonanceStability: 0,
        lockedCount: 0,
        evaluatedCount: 0,
        selectedPlanet: null,
        toolMode: 'drag',
        planetariumUnlocked: false,
        planetariumView: 'orrery',
        tutorialStep: 0,
        tutorialActive: false,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene.stepSimulation(dt);
          this.ui.tick(dt);
        }
        this.syncHud();
      },
      pause: () => {
        this.scene.setPaused(true);
      },
      resume: () => {
        this.scene.setPaused(false);
      },
      lockPlanetForTest: (id: PlanetId) => {
        this.scene.lockPlanet(id);
      },
      selectPlanetForTest: (id: PlanetId) => {
        this.selectedPlanet = id;
        const p = PLANETS.find((x) => x.id === id);
        const st = this.scene.getPlanetStates().get(id);
        if (p && st) {
          this.scene.setSelectedPlanet(id);
          this.ui.openInspector(p, st);
          this.syncHud();
        }
      },
      evaluatePlanetForTest: (id: PlanetId, choice: HabitabilityClass) => {
        return this.handleEvaluatePlanet(id, choice);
      },
      openPlanetariumForTest: (view: PlanetariumView = 'orrery') => {
        this.planetariumUnlocked = true;
        this.enterPlanetarium(view);
      },
    };
  }
}

const controller = new TrappistGameController();
void controller.boot();
