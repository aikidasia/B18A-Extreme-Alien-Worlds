import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { sound } from './audio';
import {
  CONCEPT_POPUPS,
  GLOSSARY_TERMS,
  INSTRUMENT_META,
  STAR_TARGETS,
  TUTORIAL_STEPS,
  UPGRADES,
} from './data';
import { ObservatoryRenderer } from './renderer';
import { evaluateInstrument, isInstrumentRelevant, type SignalEvaluation } from './simulation';
import type {
  ImagingControls,
  InstrumentId,
  MentorMessage,
  MicrolensingControls,
  PlanetArchetype,
  RadialControls,
  SaveData,
  ScreenState,
  StarTarget,
  TransitControls,
  UpgradeId,
  ViewMode,
} from './types';

const SAVE_KEY = 'starlight_lab_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  grants: 0,
  score: 0,
  unlockedUpgrades: [],
  progress: {},
  seenConcepts: [],
  tutorialCompleted: false,
};

function archetypeSpritePath(arch: PlanetArchetype): string {
  switch (arch) {
    case 'hot_jupiter':
      return 'assets/sprites/planet_hot_jupiter.png';
    case 'rocky_earth':
      return 'assets/sprites/planet_rocky_earth.png';
    case 'wide_giant':
      return 'assets/sprites/planet_wide_giant.png';
    case 'rogue_world':
      return 'assets/sprites/planet_rogue_world.png';
    default:
      return 'assets/sprites/mentor_aria.png';
  }
}

class StarlightLabApp {
  private renderer: ObservatoryRenderer;
  private save: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: ScreenState = 'title';
  private viewMode: ViewMode = 'console';
  private instrument: InstrumentId = 'transit';
  private targetId: string = STAR_TARGETS[0].id;
  private hoveredTargetId: string | null = null;

  private transit: TransitControls = { denoise: 18, periodFold: 5.4 };
  private radial: RadialControls = { periodMatch: 4.0, amplitudeMatch: 140, phaseShift: 40 };
  private imaging: ImagingControls = {
    maskX: 0.26,
    maskY: -0.22,
    maskRadius: 0.16,
    exposure: 40,
    planetClicked: false,
  };
  private micro: MicrolensingControls = { timeWindow: 30, zoomSpan: 52, sensitivity: 30 };

  private lastEvaluation: SignalEvaluation;
  private wasLocked = false;
  private tutorialStep = 0; // 0 = not active, 1..3 = steps
  private simTime = 0;
  private paused = false;
  private lastRafMs = 0;
  private draggingMask = false;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private appShell = document.getElementById('app-shell')!;
  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutBadge = document.getElementById('tut-badge')!;
  private tutHeading = document.getElementById('tut-heading')!;
  private tutBody = document.getElementById('tut-body')!;
  private tutSkip = document.getElementById('tut-skip')!;
  private tutNext = document.getElementById('tut-next')!;
  private mainCanvas = document.getElementById('main-canvas') as HTMLCanvasElement;
  private bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
  private hudLogged = document.getElementById('hud-logged')!;
  private hudGrants = document.getElementById('hud-grants')!;
  private hudScore = document.getElementById('hud-score')!;
  private btnViewConsole = document.getElementById('btn-view-console')!;
  private btnViewMap = document.getElementById('btn-view-map')!;
  private btnMute = document.getElementById('btn-mute')!;
  private signalStatus = document.getElementById('signal-status')!;
  private signalPct = document.getElementById('signal-pct')!;
  private signalBarFill = document.getElementById('signal-bar-fill')!;
  private signalHint = document.getElementById('signal-hint')!;
  private targetCode = document.getElementById('target-code')!;
  private targetDist = document.getElementById('target-dist')!;
  private targetName = document.getElementById('target-name')!;
  private targetType = document.getElementById('target-type')!;
  private targetBrief = document.getElementById('target-brief')!;
  private crossValBadges = document.getElementById('cross-val-badges')!;
  private controlsContainer = document.getElementById('instrument-controls')!;
  private inlineTerms = document.getElementById('inline-terms')!;
  private btnConfirm = document.getElementById('btn-confirm') as HTMLButtonElement;
  private btnFlagFp = document.getElementById('btn-flag-fp') as HTMLButtonElement;
  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalTitle = document.getElementById('modal-title')!;
  private modalBody = document.getElementById('modal-body')!;
  private modalFooter = document.getElementById('modal-footer')!;

  constructor() {
    this.renderer = new ObservatoryRenderer(this.bgCanvas, this.mainCanvas);
    this.lastEvaluation = evaluateInstrument(
      this.getTarget(),
      this.instrument,
      this.transit,
      this.radial,
      this.imaging,
      this.micro,
      this.save.unlockedUpgrades,
    );

    this.bindEvents();
    this.registerWindowHandle();
    void this.initAsync();
  }

  private async initAsync(): Promise<void> {
    await Promise.all([
      sound.preload(),
      document.fonts?.ready?.catch(() => undefined),
      this.hydrateSave(),
    ]);
    this.renderer.resize();
    this.renderUI();
    this.updateMuteButton();

    registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12000, key: SAVE_KEY });
    this.lastRafMs = performance.now();
    requestAnimationFrame((now) => this.loop(now));
  }

  private async hydrateSave(): Promise<void> {
    try {
      const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
      if (raw && typeof raw === 'object') {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...raw,
          grants: Number.isFinite(raw.grants) ? Number(raw.grants) : 0,
          score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
          unlockedUpgrades: Array.isArray(raw.unlockedUpgrades) ? raw.unlockedUpgrades : [],
          progress: raw.progress && typeof raw.progress === 'object' ? raw.progress : {},
          seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts : [],
          tutorialCompleted: Boolean(raw.tutorialCompleted),
        };
      }
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }
  }

  private persistSave(): void {
    void saveState(SAVE_KEY, this.save);
  }

  private getTarget(): StarTarget {
    return STAR_TARGETS.find((t) => t.id === this.targetId) || STAR_TARGETS[0];
  }

  private isSectorUnlocked(sector: 1 | 2 | 3): boolean {
    if (sector === 1) return true;
    if (sector === 2) return this.save.unlockedUpgrades.includes('sector_2');
    return this.save.unlockedUpgrades.includes('sector_3');
  }

  private getLoggedCount(): number {
    return STAR_TARGETS.filter((t) => {
      const p = this.save.progress[t.id];
      return Boolean(p?.fullyLogged || p?.flaggedFalsePositive);
    }).length;
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        viewMode: this.viewMode,
        instrument: this.instrument,
        targetId: this.targetId,
        score: this.save.score,
        grants: this.save.grants,
        discoveriesCount: this.getLoggedCount(),
        totalTargets: STAR_TARGETS.length,
        signalMatch: this.lastEvaluation.matchPct,
        tutorialStep: this.tutorialStep,
        lives: 3,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.simTime += dt;
        }
        this.syncHandleState();
        this.renderFrame();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      selectTarget: (id: string) => {
        this.selectTarget(id, true);
      },
      selectInstrument: (inst: InstrumentId) => {
        this.selectInstrument(inst);
      },
      autoTuneCurrent: () => {
        const t = this.getTarget();
        if (this.instrument === 'transit') {
          this.transit.denoise = 82;
          this.transit.periodFold = t.orbitalPeriodDays;
        } else if (this.instrument === 'radial') {
          this.radial.periodMatch = t.orbitalPeriodDays;
          this.radial.amplitudeMatch = t.rvAmplitudeMs;
          this.radial.phaseShift = t.rvPhaseDeg;
        } else if (this.instrument === 'imaging') {
          this.imaging.maskX = 0;
          this.imaging.maskY = 0;
          this.imaging.maskRadius = t.imagingOptimalMask;
          this.imaging.exposure = Math.round(t.imagingOptimalExposure * 100);
          this.imaging.planetClicked = true;
        } else {
          this.micro.timeWindow = t.isRogueLens ? t.lensPeakDay : t.lensAnomalyDay;
          this.micro.zoomSpan = t.isRogueLens ? 18 : 26;
          this.micro.sensitivity = 84;
        }
        this.renderUI();
      },
    };
  }

  private syncHandleState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.viewMode = this.viewMode;
    window.game.state.instrument = this.instrument;
    window.game.state.targetId = this.targetId;
    window.game.state.score = this.save.score;
    window.game.state.grants = this.save.grants;
    window.game.state.discoveriesCount = this.getLoggedCount();
    window.game.state.signalMatch = this.lastEvaluation.matchPct;
    window.game.state.tutorialStep = this.tutorialStep;
    if (this.instrument === 'transit') {
      window.game.state.player = { x: this.transit.periodFold, y: this.transit.denoise };
    } else if (this.instrument === 'radial') {
      window.game.state.player = { x: this.radial.periodMatch, y: this.radial.amplitudeMatch };
    } else if (this.instrument === 'imaging') {
      window.game.state.player = { x: Math.round(this.imaging.maskX * 100), y: this.imaging.exposure };
    } else {
      window.game.state.player = { x: this.micro.timeWindow, y: this.micro.sensitivity };
    }
  }

  private nudgeInstrument(dx: number, dy: number): void {
    if (this.viewMode !== 'console') return;
    if (this.instrument === 'transit') {
      this.transit.periodFold = Number(Math.max(1.2, Math.min(11.0, this.transit.periodFold + dx * 0.2)).toFixed(1));
      this.transit.denoise = Math.max(0, Math.min(100, this.transit.denoise + dy * 6));
    } else if (this.instrument === 'radial') {
      this.radial.periodMatch = Number(Math.max(1.2, Math.min(11.5, this.radial.periodMatch + dx * 0.2)).toFixed(1));
      this.radial.amplitudeMatch = Math.max(10, Math.min(250, this.radial.amplitudeMatch + dy * 10));
    } else if (this.instrument === 'imaging') {
      this.imaging.maskX = Math.max(-0.45, Math.min(0.45, this.imaging.maskX + dx * 0.04));
      this.imaging.maskY = Math.max(-0.45, Math.min(0.45, this.imaging.maskY - dy * 0.04));
    } else {
      this.micro.timeWindow = Math.max(15, Math.min(85, this.micro.timeWindow + dx * 2));
      this.micro.sensitivity = Math.max(10, Math.min(100, this.micro.sensitivity + dy * 5));
    }
    this.renderUI();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
      this.renderFrame();
    });

    // Start Observatory CTA
    document.getElementById('btn-start')!.addEventListener('click', () => {
      this.startObservatory();
    });

    // Inline tutorial banner buttons
    this.tutSkip.addEventListener('click', () => {
      sound.playSfx('click');
      this.tutorialStep = 0;
      this.save.tutorialCompleted = true;
      this.tutorialBanner.classList.add('hidden');
      this.persistSave();
      this.syncHandleState();
      this.renderer.resize();
    });
    this.tutNext.addEventListener('click', () => {
      sound.playSfx('click');
      if (this.tutorialStep > 0 && this.tutorialStep < TUTORIAL_STEPS.length) {
        this.showTutorialStep(this.tutorialStep + 1);
      } else {
        this.tutorialStep = 0;
        this.save.tutorialCompleted = true;
        this.tutorialBanner.classList.add('hidden');
        this.persistSave();
        this.syncHandleState();
        this.renderer.resize();
      }
    });

    // Keyboard shortcuts (1-4 instruments, M star map, Arrow/WASD tuning)
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startObservatory();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.key === 'Escape' && !this.modalBackdrop.classList.contains('hidden')) {
        this.closeModal();
        return;
      }
      if (!this.modalBackdrop.classList.contains('hidden')) return;
      if (e.key === '1') this.selectInstrument('transit');
      else if (e.key === '2') this.selectInstrument('radial');
      else if (e.key === '3') this.selectInstrument('imaging');
      else if (e.key === '4') this.selectInstrument('microlensing');
      else if (e.key.toLowerCase() === 'm') this.setViewMode(this.viewMode === 'starmap' ? 'console' : 'starmap');
      else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { e.preventDefault(); this.nudgeInstrument(1, 0); }
      else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { e.preventDefault(); this.nudgeInstrument(-1, 0); }
      else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') { e.preventDefault(); this.nudgeInstrument(0, 1); }
      else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') { e.preventDefault(); this.nudgeInstrument(0, -1); }
    });

    // Top nav buttons
    this.btnViewConsole.addEventListener('click', () => {
      sound.playSfx('click');
      this.setViewMode('console');
    });
    this.btnViewMap.addEventListener('click', () => {
      sound.playSfx('click');
      this.setViewMode('starmap');
    });
    document.getElementById('btn-catalog')!.addEventListener('click', () => {
      sound.playSfx('click');
      this.openCatalogModal();
    });
    document.getElementById('btn-grants')!.addEventListener('click', () => {
      sound.playSfx('click');
      this.openGrantsModal();
    });
    document.getElementById('btn-glossary')!.addEventListener('click', () => {
      sound.playSfx('click');
      this.openGlossaryModal();
    });
    this.btnMute.addEventListener('click', () => {
      sound.toggleMute();
      this.updateMuteButton();
    });

    // Instrument tabs
    document.querySelectorAll<HTMLButtonElement>('.inst-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inst = btn.dataset.inst as InstrumentId;
        this.selectInstrument(inst);
      });
    });

    // Action buttons
    this.btnConfirm.addEventListener('click', () => this.handleConfirm(false));
    this.btnFlagFp.addEventListener('click', () => this.handleConfirm(true));
    document.getElementById('btn-mentor-help')!.addEventListener('click', () => {
      sound.playSfx('click');
      this.openContextHelp();
    });

    // Modal close
    document.getElementById('modal-close')!.addEventListener('click', () => {
      sound.playSfx('click');
      this.closeModal();
    });
    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) {
        sound.playSfx('click');
        this.closeModal();
      }
    });

    // Main Canvas pointer events (Star Map clicks + Coronagraph Mask drag & Planet tap)
    const getCanvasPos = (e: PointerEvent) => {
      const rect = this.mainCanvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    this.mainCanvas.addEventListener('pointerdown', (e) => {
      sound.unlockAndStartBgm();
      const pos = getCanvasPos(e);

      if (this.viewMode === 'starmap') {
        for (const node of this.renderer.starNodePositions) {
          if (Math.hypot(pos.x - node.x, pos.y - node.y) <= node.r) {
            this.selectTarget(node.id);
            return;
          }
        }
        return;
      }

      if (this.instrument === 'imaging') {
        // Check if clicking the visible faint planet first!
        const p = this.renderer.imagingPlanetScreenPos;
        if (p.visible && Math.hypot(pos.x - p.x, pos.y - p.y) <= p.r) {
          this.imaging.planetClicked = true;
          sound.playSfx('lock');
          this.evaluateAndUpdateUI();
          return;
        }
        // Otherwise drag the coronagraph mask
        this.draggingMask = true;
        this.mainCanvas.setPointerCapture(e.pointerId);
        this.updateMaskFromPointer(pos.x, pos.y);
      }
    });

    this.mainCanvas.addEventListener('pointermove', (e) => {
      const pos = getCanvasPos(e);
      if (this.viewMode === 'starmap') {
        let hovered: string | null = null;
        for (const node of this.renderer.starNodePositions) {
          if (Math.hypot(pos.x - node.x, pos.y - node.y) <= node.r) {
            hovered = node.id;
            break;
          }
        }
        this.hoveredTargetId = hovered;
        this.mainCanvas.style.cursor = hovered ? 'pointer' : 'default';
        return;
      }

      if (this.instrument === 'imaging') {
        if (this.draggingMask) {
          this.updateMaskFromPointer(pos.x, pos.y);
        }
        const p = this.renderer.imagingPlanetScreenPos;
        if (p.visible && Math.hypot(pos.x - p.x, pos.y - p.y) <= p.r) {
          this.mainCanvas.style.cursor = 'pointer';
        } else {
          this.mainCanvas.style.cursor = this.draggingMask ? 'grabbing' : 'grab';
        }
      } else {
        this.mainCanvas.style.cursor = 'crosshair';
      }
    });

    const endDrag = () => {
      this.draggingMask = false;
    };
    this.mainCanvas.addEventListener('pointerup', endDrag);
    this.mainCanvas.addEventListener('pointercancel', endDrag);
  }

  private updateMaskFromPointer(x: number, y: number): void {
    const field = this.renderer.imagingFieldRect;
    if (field.radius <= 0) return;
    const nx = Math.max(-0.45, Math.min(0.45, (x - field.cx) / (field.radius * 2)));
    const ny = Math.max(-0.45, Math.min(0.45, (y - field.cy) / (field.radius * 2)));
    this.imaging.maskX = nx;
    this.imaging.maskY = ny;
    this.evaluateAndUpdateUI();
  }

  private startObservatory(): void {
    sound.unlockAndStartBgm();
    sound.playSfx('discover');
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.appShell.classList.remove('hidden');
    this.renderer.resize();
    this.renderUI();
    this.syncHandleState();

    if (!this.save.tutorialCompleted) {
      this.tutorialStep = 1;
      this.showTutorialStep(1);
    }
  }

  private updateMuteButton(): void {
    this.btnMute.textContent = sound.isMuted() ? '🔇' : '🔊';
  }

  private setViewMode(mode: ViewMode): void {
    this.viewMode = mode;
    this.btnViewConsole.classList.toggle('active', mode === 'console');
    this.btnViewMap.classList.toggle('active', mode === 'starmap');
    this.renderUI();
    this.syncHandleState();
  }

  private selectInstrument(inst: InstrumentId): void {
    if (this.instrument !== inst) {
      sound.playSfx('switch');
    }
    this.instrument = inst;
    this.viewMode = 'console';
    this.wasLocked = false;
    this.renderUI();
    this.syncHandleState();

    // Auto-trigger educational explanation the first time a player opens Radial, Imaging, or Microlensing
    if (inst !== 'transit' && !this.save.seenConcepts.includes(inst)) {
      this.save.seenConcepts.push(inst);
      this.persistSave();
      const msg = CONCEPT_POPUPS[inst];
      if (msg) this.showMentorModal(msg);
    }
  }

  private selectTarget(id: string, force = false): void {
    const target = STAR_TARGETS.find((t) => t.id === id);
    if (!target) return;
    if (!force && !this.isSectorUnlocked(target.sector)) {
      sound.playSfx('alert');
      this.showMentorModal({
        id: 'locked_sector',
        title: `Sector ${target.sector} Locked`,
        badge: 'RESEARCH GRANT REQUIRED',
        body: `${target.starName} lies in Sector ${target.sector}. Confirm exoplanets or flag False Positives in unlocked sectors to earn Grant Credits, then open the Grants panel to unlock this region!`,
        tip: 'Tip: Open the "Grants" button in the top bar to see available observatory permits and upgrades.',
        highlightTerms: ['transit', 'radial_velocity'],
        actionLabel: 'Open Grants',
      }, () => this.openGrantsModal());
      return;
    }

    sound.playSfx('scan');
    this.targetId = target.id;
    this.viewMode = 'console';
    this.wasLocked = false;

    // Reset instrument tuning to realistic starting offsets so each star is a fresh puzzle
    this.transit = { denoise: 20, periodFold: Number(Math.max(1.4, (target.orbitalPeriodDays + 2.1) % 10.5 + 1.2).toFixed(1)) };
    this.radial = {
      periodMatch: Number(Math.max(1.5, (target.orbitalPeriodDays + 2.4) % 10 + 1.4).toFixed(1)),
      amplitudeMatch: Math.max(30, Math.min(240, Math.round(target.rvAmplitudeMs * 0.55 + 40))),
      phaseShift: (target.rvPhaseDeg + 115) % 360,
    };
    this.imaging = {
      maskX: 0.25,
      maskY: -0.22,
      maskRadius: 0.16,
      exposure: 38,
      planetClicked: false,
    };
    this.micro = {
      timeWindow: target.lensPeakDay > 50 ? 28 : 74,
      zoomSpan: 54,
      sensitivity: 28,
    };

    // Keep current instrument if relevant, otherwise switch cleanly to primary instrument
    if (!isInstrumentRelevant(target, this.instrument)) {
      this.instrument = target.primaryInstrument;
    }

    this.renderUI();
    this.syncHandleState();

    // Auto-trigger concept explanations for new instruments, false positives, or cross-validation
    if (this.instrument !== 'transit' && !this.save.seenConcepts.includes(this.instrument)) {
      this.save.seenConcepts.push(this.instrument);
      this.persistSave();
      const msg = CONCEPT_POPUPS[this.instrument];
      if (msg) {
        this.showMentorModal(msg);
        return;
      }
    }
    if (target.isFalsePositive && !this.save.seenConcepts.includes('false_positive')) {
      this.save.seenConcepts.push('false_positive');
      this.persistSave();
      this.showMentorModal(CONCEPT_POPUPS.false_positive);
    } else if (target.secondaryInstrument && !this.save.seenConcepts.includes('cross_validation')) {
      this.save.seenConcepts.push('cross_validation');
      this.persistSave();
      this.showMentorModal(CONCEPT_POPUPS.cross_validation);
    }
  }

  private handleConfirm(asFalsePositive: boolean): void {
    const target = this.getTarget();
    const ev = this.lastEvaluation;
    if (!ev.locked) return;

    const prog = this.save.progress[target.id] || {
      primaryConfirmed: false,
      secondaryConfirmed: false,
      fullyLogged: false,
      flaggedFalsePositive: false,
    };

    // Check if player chose the right verdict (Real Planet vs False Positive)
    if (asFalsePositive !== target.isFalsePositive) {
      sound.playSfx('alert');
      this.showMentorModal({
        id: 'wrong_verdict',
        title: asFalsePositive ? 'Wait—That’s a Real Exoplanet!' : 'Careful—Check for a False Positive!',
        badge: 'PEER REVIEW ALERT',
        body: asFalsePositive
          ? `Look closely at the signal for ${target.starName}: it shows a genuine planetary signature, not an impostor! Try pressing "Confirm Exoplanet" instead.`
          : `Look closely at ${target.starName}’s light curve! Instead of a crisp, flat-bottomed U-shaped planet transit, this signal is a ${
              target.falsePositiveKind === 'starspot' ? 'rolling magnetic starspot wave' : 'sharp V-shaped eclipsing binary star'
            }. Press "Flag False Positive" to reject it!`,
        tip: 'Real astronomers always inspect the dip shape before publishing a discovery.',
        highlightTerms: ['false_positive', 'transit'],
        actionLabel: 'Got It',
      });
      return;
    }

    if (target.isFalsePositive) {
      const firstTime = !prog.flaggedFalsePositive;
      prog.flaggedFalsePositive = true;
      this.save.progress[target.id] = prog;
      if (firstTime) {
        this.save.grants += target.rewardGrants;
        this.save.score += target.rewardGrants * 10;
      }
      sound.playSfx('discover');
      this.persistSave();
      this.renderUI();
      this.showDiscoveryModal(target, firstTime);
      return;
    }

    // Real exoplanet confirmation (handle single-instrument and cross-validation)
    if (this.instrument === target.primaryInstrument) {
      prog.primaryConfirmed = true;
    }
    if (target.secondaryInstrument && this.instrument === target.secondaryInstrument) {
      prog.secondaryConfirmed = true;
    }

    const needsSecond = Boolean(target.secondaryInstrument) && !(prog.primaryConfirmed && prog.secondaryConfirmed);
    this.save.progress[target.id] = prog;

    if (needsSecond) {
      sound.playSfx('lock');
      this.persistSave();
      this.renderUI();
      const nextInst = prog.primaryConfirmed ? target.secondaryInstrument! : target.primaryInstrument;
      const nextName = INSTRUMENT_META[nextInst].name;
      this.showMentorModal(
        {
          id: 'cv_step_done',
          title: 'Step 1 of 2 Verified!',
          badge: 'CROSS-VALIDATION IN PROGRESS',
          body: `Awesome! You locked ${target.starName} on ${INSTRUMENT_META[this.instrument].name}. Now switch to ${nextName} to confirm the second independent measurement and publish the planet!`,
          tip: 'Combining two instruments confirms both size and mass—just like NASA’s TESS + ground spectrograph teams.',
          highlightTerms: ['cross_validation'],
          actionLabel: `Switch to ${INSTRUMENT_META[nextInst].shortName}`,
        },
        () => this.selectInstrument(nextInst),
      );
      return;
    }

    // Fully confirmed!
    const firstTime = !prog.fullyLogged;
    prog.fullyLogged = true;
    this.save.progress[target.id] = prog;
    if (firstTime) {
      this.save.grants += target.rewardGrants;
      this.save.score += target.rewardGrants * 12;
    }
    sound.playSfx('discover');
    this.persistSave();
    this.renderUI();
    this.showDiscoveryModal(target, firstTime);
  }

  private renderUI(): void {
    const target = this.getTarget();
    const prog = this.save.progress[target.id];

    // Header counters
    this.hudLogged.textContent = `${this.getLoggedCount()}/${STAR_TARGETS.length}`;
    this.hudGrants.textContent = `${this.save.grants} GC`;
    this.hudScore.textContent = String(this.save.score);

    this.btnViewConsole.classList.toggle('active', this.viewMode === 'console');
    this.btnViewMap.classList.toggle('active', this.viewMode === 'starmap');

    // Instrument tabs active + recommended star indicator
    document.querySelectorAll<HTMLButtonElement>('.inst-tab').forEach((btn) => {
      const inst = btn.dataset.inst as InstrumentId;
      btn.classList.toggle('active', this.viewMode === 'console' && this.instrument === inst);
      btn.classList.toggle('recommended', isInstrumentRelevant(target, inst));
    });

    // Target card
    this.targetCode.textContent = `${target.code} • SECTOR ${target.sector}`;
    this.targetDist.textContent = `${target.distanceLy.toLocaleString()} ly`;
    this.targetName.textContent = target.starName;
    this.targetType.textContent = target.starType;
    this.targetBrief.textContent = target.missionBrief;

    // Cross-validation / completion badges
    const badges: string[] = [];
    if (target.isFalsePositive) {
      badges.push(
        `<span class="cv-pill ${prog?.flaggedFalsePositive ? 'done' : ''}">${
          prog?.flaggedFalsePositive ? '✓ False Positive Logged' : 'Inspect Dip Shape'
        }</span>`,
      );
    } else if (target.secondaryInstrument) {
      const p1 = INSTRUMENT_META[target.primaryInstrument].shortName;
      const p2 = INSTRUMENT_META[target.secondaryInstrument].shortName;
      badges.push(`<span class="cv-pill ${prog?.primaryConfirmed ? 'done' : ''}">${prog?.primaryConfirmed ? '✓' : '○'} ${p1}</span>`);
      badges.push(`<span class="cv-pill ${prog?.secondaryConfirmed ? 'done' : ''}">${prog?.secondaryConfirmed ? '✓' : '○'} ${p2}</span>`);
    } else {
      badges.push(
        `<span class="cv-pill ${prog?.fullyLogged ? 'done' : ''}">${
          prog?.fullyLogged ? `✓ Logged: ${target.planetName}` : `Reward: +${target.rewardGrants} GC`
        }</span>`,
      );
    }
    this.crossValBadges.innerHTML = badges.join('');

    // Build instrument sliders
    this.renderInstrumentControls();

    // Inline clickable vocabulary chips relevant to current instrument
    const termIds =
      this.instrument === 'transit'
        ? ['transit', 'light_curve', 'period_folding', 'false_positive']
        : this.instrument === 'radial'
          ? ['radial_velocity', 'doppler_shift', 'cross_validation']
          : this.instrument === 'imaging'
            ? ['coronagraph', 'direct_imaging', 'hot_jupiter']
            : ['microlensing', 'einstein_ring', 'rogue_world'];

    this.inlineTerms.innerHTML = termIds
      .map((tid) => {
        const g = GLOSSARY_TERMS.find((t) => t.id === tid);
        return g ? `<button class="term-chip" data-term="${g.id}" type="button">${g.term} ?</button>` : '';
      })
      .join('');
    this.inlineTerms.querySelectorAll<HTMLButtonElement>('.term-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        sound.playSfx('click');
        this.openGlossaryModal(chip.dataset.term);
      });
    });

    this.evaluateAndUpdateUI();
  }

  private renderInstrumentControls(): void {
    const meta = INSTRUMENT_META[this.instrument];
    let html = `<div class="section-kicker"><span>${meta.name.toUpperCase()} CONTROLS</span></div>`;

    if (this.instrument === 'transit') {
      html += `
        <div class="slider-group">
          <div class="slider-label"><span>Noise Filter</span><span class="slider-val" id="val-denoise">${Math.round(this.transit.denoise)}%</span></div>
          <input id="sl-denoise" type="range" min="0" max="100" step="1" value="${this.transit.denoise}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Period Fold</span><span class="slider-val" id="val-period">${this.transit.periodFold.toFixed(1)} d</span></div>
          <input id="sl-period" type="range" min="1.2" max="11.0" step="0.1" value="${this.transit.periodFold}" />
        </div>
      `;
    } else if (this.instrument === 'radial') {
      html += `
        <div class="slider-group">
          <div class="slider-label"><span>Orbital Period</span><span class="slider-val" id="val-rv-period">${this.radial.periodMatch.toFixed(1)} d</span></div>
          <input id="sl-rv-period" type="range" min="1.2" max="11.5" step="0.1" value="${this.radial.periodMatch}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Wobble Speed (K)</span><span class="slider-val" id="val-rv-amp">${Math.round(this.radial.amplitudeMatch)} m/s</span></div>
          <input id="sl-rv-amp" type="range" min="10" max="250" step="5" value="${this.radial.amplitudeMatch}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Orbit Phase Shift</span><span class="slider-val" id="val-rv-phase">${Math.round(this.radial.phaseShift)}°</span></div>
          <input id="sl-rv-phase" type="range" min="0" max="355" step="5" value="${this.radial.phaseShift}" />
        </div>
      `;
    } else if (this.instrument === 'imaging') {
      html += `
        <div class="slider-group">
          <div class="slider-label"><span>Coronagraph Radius</span><span class="slider-val" id="val-img-rad">${Math.round(this.imaging.maskRadius * 100)}%</span></div>
          <input id="sl-img-rad" type="range" min="12" max="40" step="1" value="${Math.round(this.imaging.maskRadius * 100)}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Infrared Exposure</span><span class="slider-val" id="val-img-exp">${Math.round(this.imaging.exposure)}%</span></div>
          <input id="sl-img-exp" type="range" min="10" max="100" step="1" value="${this.imaging.exposure}" />
        </div>
        <button id="btn-center-mask" class="btn-secondary" style="width:100%;margin-top:4px" type="button">
          Auto-Center Mask on Star
        </button>
      `;
    } else {
      html += `
        <div class="slider-group">
          <div class="slider-label"><span>Time Window</span><span class="slider-val" id="val-ml-time">Day ${Math.round(this.micro.timeWindow)}</span></div>
          <input id="sl-ml-time" type="range" min="15" max="85" step="1" value="${this.micro.timeWindow}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Time Zoom Span</span><span class="slider-val" id="val-ml-zoom">${Math.round(this.micro.zoomSpan)} d</span></div>
          <input id="sl-ml-zoom" type="range" min="12" max="60" step="1" value="${this.micro.zoomSpan}" />
        </div>
        <div class="slider-group">
          <div class="slider-label"><span>Spike Sensitivity</span><span class="slider-val" id="val-ml-sens">${Math.round(this.micro.sensitivity)}%</span></div>
          <input id="sl-ml-sens" type="range" min="10" max="100" step="1" value="${this.micro.sensitivity}" />
        </div>
      `;
    }

    this.controlsContainer.innerHTML = html;

    // Bind slider listeners
    const bindRange = (id: string, cb: (val: number) => void) => {
      const el = document.getElementById(id) as HTMLInputElement | null;
      if (!el) return;
      el.addEventListener('input', () => {
        cb(Number(el.value));
        this.evaluateAndUpdateUI();
      });
    };

    bindRange('sl-denoise', (v) => {
      this.transit.denoise = v;
      const out = document.getElementById('val-denoise');
      if (out) out.textContent = `${Math.round(v)}%`;
    });
    bindRange('sl-period', (v) => {
      this.transit.periodFold = v;
      const out = document.getElementById('val-period');
      if (out) out.textContent = `${v.toFixed(1)} d`;
    });
    bindRange('sl-rv-period', (v) => {
      this.radial.periodMatch = v;
      const out = document.getElementById('val-rv-period');
      if (out) out.textContent = `${v.toFixed(1)} d`;
    });
    bindRange('sl-rv-amp', (v) => {
      this.radial.amplitudeMatch = v;
      const out = document.getElementById('val-rv-amp');
      if (out) out.textContent = `${Math.round(v)} m/s`;
    });
    bindRange('sl-rv-phase', (v) => {
      this.radial.phaseShift = v;
      const out = document.getElementById('val-rv-phase');
      if (out) out.textContent = `${Math.round(v)}°`;
    });
    bindRange('sl-img-rad', (v) => {
      this.imaging.maskRadius = v / 100;
      const out = document.getElementById('val-img-rad');
      if (out) out.textContent = `${Math.round(v)}%`;
    });
    bindRange('sl-img-exp', (v) => {
      this.imaging.exposure = v;
      const out = document.getElementById('val-img-exp');
      if (out) out.textContent = `${Math.round(v)}%`;
    });
    const centerBtn = document.getElementById('btn-center-mask');
    if (centerBtn) {
      centerBtn.addEventListener('click', () => {
        sound.playSfx('click');
        this.imaging.maskX = 0;
        this.imaging.maskY = 0;
        this.evaluateAndUpdateUI();
      });
    }
    bindRange('sl-ml-time', (v) => {
      this.micro.timeWindow = v;
      const out = document.getElementById('val-ml-time');
      if (out) out.textContent = `Day ${Math.round(v)}`;
    });
    bindRange('sl-ml-zoom', (v) => {
      this.micro.zoomSpan = v;
      const out = document.getElementById('val-ml-zoom');
      if (out) out.textContent = `${Math.round(v)} d`;
    });
    bindRange('sl-ml-sens', (v) => {
      this.micro.sensitivity = v;
      const out = document.getElementById('val-ml-sens');
      if (out) out.textContent = `${Math.round(v)}%`;
    });
  }

  private evaluateAndUpdateUI(): void {
    const target = this.getTarget();
    const ev = evaluateInstrument(
      target,
      this.instrument,
      this.transit,
      this.radial,
      this.imaging,
      this.micro,
      this.save.unlockedUpgrades,
    );
    this.lastEvaluation = ev;

    if (ev.locked && !this.wasLocked) {
      sound.playSfx('lock');
    }
    this.wasLocked = ev.locked;

    this.signalStatus.textContent = this.viewMode === 'starmap' ? 'SELECT A STAR NODE TO OBSERVE' : ev.statusText;
    this.signalPct.textContent = this.viewMode === 'starmap' ? `${this.getLoggedCount()}/${STAR_TARGETS.length}` : `${ev.matchPct}%`;
    this.signalBarFill.style.width = `${this.viewMode === 'starmap' ? Math.round((this.getLoggedCount() / STAR_TARGETS.length) * 100) : ev.matchPct}%`;
    this.signalBarFill.classList.toggle('locked', ev.locked && !target.isFalsePositive);
    this.signalBarFill.classList.toggle('warn', ev.locked && target.isFalsePositive);

    this.signalHint.textContent =
      this.viewMode === 'starmap'
        ? 'Tap any unlocked star on the Star Map to point your observatory telescopes at it.'
        : ev.hintText;

    this.btnConfirm.disabled = !ev.locked || this.viewMode === 'starmap';
    this.btnFlagFp.disabled = !ev.locked || this.viewMode === 'starmap';
    this.syncHandleState();
  }

  // ---- Modals ----

  private openModal(title: string, bodyHtml: string, footerHtml: string): void {
    this.modalTitle.textContent = title;
    this.modalBody.innerHTML = bodyHtml;
    this.modalFooter.innerHTML = footerHtml;
    this.modalBackdrop.classList.remove('hidden');

    this.modalBody.querySelectorAll<HTMLButtonElement>('.term-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        sound.playSfx('click');
        this.openGlossaryModal(chip.dataset.term);
      });
    });
  }

  private closeModal(): void {
    this.modalBackdrop.classList.add('hidden');
  }

  private showTutorialStep(stepIndex: number): void {
    const step = TUTORIAL_STEPS[stepIndex - 1];
    if (!step) {
      this.tutorialStep = 0;
      this.save.tutorialCompleted = true;
      this.tutorialBanner.classList.add('hidden');
      this.persistSave();
      this.syncHandleState();
      this.renderer.resize();
      return;
    }
    this.tutorialStep = stepIndex;
    this.tutBadge.textContent = step.badge;
    this.tutHeading.textContent = step.title;
    this.tutBody.textContent = `${step.body} ${step.tip}`;
    this.tutNext.textContent = step.actionLabel || 'Next';
    this.tutorialBanner.classList.remove('hidden');
    this.syncHandleState();
    this.renderer.resize();
  }

  private showMentorModal(msg: MentorMessage, onAction?: () => void): void {
    const chips = msg.highlightTerms
      .map((tid) => {
        const g = GLOSSARY_TERMS.find((t) => t.id === tid);
        return g ? `<button class="term-chip" data-term="${g.id}" type="button">${g.term} ?</button>` : '';
      })
      .join('');

    const body = `
      <div class="mentor-row">
        <img class="mentor-avatar" src="assets/sprites/mentor_aria.png" alt="Dr. Orion Vance" />
        <div>
          <div class="mentor-badge">${msg.badge}</div>
          <p class="mentor-text">${msg.body}</p>
          <div class="mentor-tip">${msg.tip}</div>
          <div style="margin-top:8px">${chips}</div>
        </div>
      </div>
    `;
    const footer = `<button id="mentor-ok" class="btn-primary" type="button">${msg.actionLabel || 'Understood'}</button>`;
    this.openModal(msg.title, body, footer);

    document.getElementById('mentor-ok')?.addEventListener('click', () => {
      sound.playSfx('click');
      this.closeModal();
      if (onAction) onAction();
    });
  }

  private openContextHelp(): void {
    const target = this.getTarget();
    const meta = INSTRUMENT_META[this.instrument];
    const hintMsg: MentorMessage = {
      id: 'ctx_help',
      title: `Dr. Orion’s Tip — ${target.starName}`,
      badge: meta.name.toUpperCase(),
      body: this.lastEvaluation.isWrongInstrument
        ? `${target.starName}’s hidden world is best detected with ${INSTRUMENT_META[target.primaryInstrument].name}. Notice the ★ icon on the instrument tabs above!`
        : `${target.missionBrief}`,
      tip: this.lastEvaluation.hintText,
      highlightTerms: [meta.glossaryId, 'light_curve', 'false_positive'],
      actionLabel: 'Back to Console',
    };
    this.showMentorModal(hintMsg);
  }

  private showDiscoveryModal(target: StarTarget, firstTime: boolean): void {
    const imgSrc = archetypeSpritePath(target.archetype);
    const statsHtml = target.isFalsePositive
      ? `<div style="font-family:var(--font-mono);font-size:12px;color:#fcd34d">VERDICT: FALSE POSITIVE (${target.falsePositiveKind === 'starspot' ? 'MAGNETIC STARSPOT' : 'ECLIPSING BINARY'})</div>`
      : `<div style="font-family:var(--font-mono);font-size:12px;color:#6ee7b7">
          RADIUS: ${target.planetRadiusEarth} R⊕ &nbsp;|&nbsp; MASS: ${target.planetMassEarth} M⊕ &nbsp;|&nbsp;
          ${target.orbitalPeriodDays > 0 ? `PERIOD: ${target.orbitalPeriodDays} DAYS` : 'FREE-FLOATING ORBIT'}
         </div>`;

    const body = `
      <div class="discovery-hero">
        <img src="${imgSrc}" alt="${target.planetName}" />
        <div>
          <div class="mentor-badge" style="color:#34d399;border-color:#34d399;background:rgba(16,185,129,0.16)">
            ${firstTime ? `+${target.rewardGrants} GRANT CREDITS EARNED!` : 'ALREADY LOGGED IN CATALOG'}
          </div>
          <h4 style="margin:4px 0;font-size:20px;color:#fff">${target.planetName}</h4>
          ${statsHtml}
        </div>
      </div>
      <p class="mentor-text">${target.discoverySummary}</p>
      <div class="mentor-tip"><strong>Real-World Astronomy:</strong> ${target.realWorldContext}</div>
    `;
    const footer = `
      <button id="disc-grants" class="btn-secondary" type="button">Spend Grants</button>
      <button id="disc-map" class="btn-primary" type="button">Next Star (Star Map)</button>
    `;
    this.openModal(target.isFalsePositive ? 'False Positive Verified!' : 'New Exoplanet Confirmed!', body, footer);

    document.getElementById('disc-grants')?.addEventListener('click', () => {
      sound.playSfx('click');
      this.openGrantsModal();
    });
    document.getElementById('disc-map')?.addEventListener('click', () => {
      sound.playSfx('click');
      this.closeModal();
      this.setViewMode('starmap');
    });
  }

  private openCatalogModal(): void {
    const cards = STAR_TARGETS.map((t) => {
      const p = this.save.progress[t.id];
      const done = Boolean(p?.fullyLogged || p?.flaggedFalsePositive);
      const img = done ? archetypeSpritePath(t.archetype) : 'assets/sprites/mentor_aria.png';
      return `
        <div class="info-card ${done ? 'unlocked' : ''}">
          <div class="planet-card-top">
            <img class="planet-thumb" src="${img}" alt="${done ? t.planetName : 'Undiscovered'}" style="${done ? '' : 'filter:brightness(0.25) contrast(1.4);opacity:0.5'}" />
            <div>
              <div style="font-family:var(--font-mono);font-size:11px;color:#38bdf8">${t.code} • SECTOR ${t.sector}</div>
              <div style="font-size:16px;font-weight:700;color:#fff">${done ? t.planetName : 'Unconfirmed Target'}</div>
              <div style="font-size:12px;color:#94a3b8">${t.starName} (${t.distanceLy} ly)</div>
            </div>
          </div>
          <div style="font-size:12px;color:#cbd5e1;line-height:1.4">
            ${done ? t.realWorldContext : `Use ${INSTRUMENT_META[t.primaryInstrument].name} to investigate this star.`}
          </div>
        </div>
      `;
    }).join('');

    this.openModal(
      `Exoplanet Discovery Catalog (${this.getLoggedCount()}/${STAR_TARGETS.length})`,
      `<div class="card-grid">${cards}</div>`,
      `<button id="cat-close" class="btn-primary" type="button">Close Catalog</button>`,
    );
    document.getElementById('cat-close')?.addEventListener('click', () => {
      sound.playSfx('click');
      this.closeModal();
    });
  }

  private openGrantsModal(): void {
    const cards = UPGRADES.map((u) => {
      const owned = this.save.unlockedUpgrades.includes(u.id);
      const reqMet = !u.requires || this.save.unlockedUpgrades.includes(u.requires);
      const canAfford = this.save.grants >= u.cost;
      return `
        <div class="info-card ${owned ? 'unlocked' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="font-size:15px;color:#fff">${u.icon} ${u.name}</strong>
            <span style="font-family:var(--font-mono);font-size:12px;color:${owned ? '#34d399' : '#f59e0b'}">
              ${owned ? 'OWNED' : `${u.cost} GC`}
            </span>
          </div>
          <div style="font-size:12px;color:#cbd5e1;line-height:1.4">${u.description}</div>
          <div style="font-family:var(--font-mono);font-size:11px;color:#38bdf8">${u.effectLabel}</div>
          ${
            owned
              ? ''
              : `<button class="btn-secondary btn-buy-upgrade" data-upg="${u.id}" type="button" ${
                  !canAfford || !reqMet ? 'disabled' : ''
                } style="margin-top:4px">${
                  !reqMet ? 'Requires Sector 2 Permit' : canAfford ? `Unlock (${u.cost} GC)` : `Need ${u.cost - this.save.grants} more GC`
                }</button>`
          }
        </div>
      `;
    }).join('');

    this.openModal(
      `Research Grants & Upgrades — Balance: ${this.save.grants} GC`,
      `<div class="card-grid">${cards}</div>`,
      `<button id="gr-close" class="btn-primary" type="button">Done</button>`,
    );

    this.modalBody.querySelectorAll<HTMLButtonElement>('.btn-buy-upgrade').forEach((btn) => {
      btn.addEventListener('click', () => {
        const upgId = btn.dataset.upg as UpgradeId;
        const def = UPGRADES.find((u) => u.id === upgId);
        if (!def || this.save.grants < def.cost || this.save.unlockedUpgrades.includes(upgId)) return;
        this.save.grants -= def.cost;
        this.save.unlockedUpgrades.push(upgId);
        sound.playSfx('grant');
        this.persistSave();
        this.renderUI();
        this.openGrantsModal();
      });
    });

    document.getElementById('gr-close')?.addEventListener('click', () => {
      sound.playSfx('click');
      this.closeModal();
    });
  }

  private openGlossaryModal(focusTermId?: string): void {
    const sorted = focusTermId
      ? [
          ...GLOSSARY_TERMS.filter((t) => t.id === focusTermId),
          ...GLOSSARY_TERMS.filter((t) => t.id !== focusTermId),
        ]
      : GLOSSARY_TERMS;

    const cards = sorted
      .map(
        (g) => `
      <div class="info-card ${g.id === focusTermId ? 'unlocked' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong style="font-size:15px;color:#38bdf8">${g.term}</strong>
          <span style="font-family:var(--font-mono);font-size:10px;color:#94a3b8;text-transform:uppercase">${g.category}</span>
        </div>
        <div style="font-size:13px;color:#f1f5f9;line-height:1.4">${g.shortDef}</div>
        <div style="font-size:12px;color:#fde68a;line-height:1.35">💡 <em>${g.kidFriendlyAnalogy}</em></div>
        <div style="font-size:11px;color:#94a3b8;line-height:1.35">🔭 ${g.realWorldNote}</div>
      </div>
    `,
      )
      .join('');

    this.openModal(
      'Astronomy Glossary (K–12 Plain Language)',
      `<div class="card-grid">${cards}</div>`,
      `<button id="gl-close" class="btn-primary" type="button">Back to Lab</button>`,
    );
    document.getElementById('gl-close')?.addEventListener('click', () => {
      sound.playSfx('click');
      this.closeModal();
    });
  }

  // ---- Main Render Loop ----

  private loop(nowMs: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastRafMs) / 1000));
    this.lastRafMs = nowMs;
    if (!this.paused) {
      this.simTime += dt;
    }
    this.renderFrame();
    requestAnimationFrame((t) => this.loop(t));
  }

  private renderFrame(): void {
    this.renderer.resize();
    this.renderer.renderBackground(this.simTime);
    this.renderer.renderMain({
      time: this.simTime,
      viewMode: this.viewMode,
      instrument: this.instrument,
      target: this.getTarget(),
      progress: this.save.progress,
      unlockedUpgrades: this.save.unlockedUpgrades,
      transit: this.transit,
      radial: this.radial,
      imaging: this.imaging,
      micro: this.micro,
      evaluation: this.lastEvaluation,
      hoveredTargetId: this.hoveredTargetId,
    });
  }
}

new StarlightLabApp();
