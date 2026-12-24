import EventEmitter from 'eventemitter3';
import { EDU_POPUPS, TUTORIAL_STEPS } from './education';
import type { SfxKey } from './audio';
import type {
  EducationalPopup,
  GameScreen,
  IsotopeKind,
  IsotopeOrb,
  MilestoneState,
  RadiationFlare,
  ShieldArc,
  SimStateSnapshot,
  SpectralClass,
} from './types';

export interface SimEvents {
  state: (snap: SimStateSnapshot) => void;
  sfx: (payload: { key: SfxKey; rate?: number }) => void;
  vfx: (payload:
    | { type: 'massAdded'; amount: number }
    | { type: 'fusionIgnite'; stellar: boolean }
    | { type: 'isotopeSorted'; kind: IsotopeKind; fed: boolean; good: boolean; orbId: number }
    | { type: 'flareDeflect'; arc: ShieldArc }
    | { type: 'flareHit'; arc: ShieldArc }
    | { type: 'classChanged'; spectralClass: SpectralClass }
  ) => void;
  recordScore: (score: number, spectralClass: SpectralClass) => void;
}

const ARCS: ShieldArc[] = ['left', 'top', 'right'];

export class SubstellarSim extends EventEmitter<SimEvents> {
  screen: GameScreen = 'title';
  sandbox = false;
  paused = false;

  massMJ = 1.0;
  temperatureK = 260;
  deuteriumFuel = 0;
  equilibriumBalance = -0.22;
  stability = 100;
  score = 0;
  highScore = 0;
  spectralClass: SpectralClass = 'planet';
  shieldArc: ShieldArc = 'top';
  coolingActive = false;

  isotopes: IsotopeOrb[] = [];
  activeFlare: RadiationFlare | null = null;
  milestones: MilestoneState = this.createEmptyMilestones();

  tutorialStep = -1;
  activePopup: EducationalPopup | null = null;
  missionComplete = false;
  gameOverReason: string | null = null;

  private shownPopups = new Set<string>();
  private nextOrbId = 1;
  private nextFlareId = 1;
  private orbSpawnTimer = 1.2;
  private flareSpawnTimer = 7.5;
  private scoreAccum = 0;
  private uiEmitTimer = 0;

  private createEmptyMilestones(): MilestoneState {
    return {
      ignitedDeuterium: false,
      sortedDeuterium: 0,
      blockedFlares: 0,
      observedL: false,
      observedT: false,
      observedY: false,
      ignitedHydrogen: false,
    };
  }

  setHighScore(score: number): void {
    if (Number.isFinite(score) && score > this.highScore) {
      this.highScore = Math.floor(score);
    }
  }

  startNewRun(sandbox = false): void {
    this.screen = 'playing';
    this.sandbox = sandbox;
    this.paused = false;
    this.massMJ = 1.0;
    this.temperatureK = 260;
    this.deuteriumFuel = 0;
    this.equilibriumBalance = -0.22;
    this.stability = 100;
    this.score = 0;
    this.spectralClass = 'planet';
    this.shieldArc = 'top';
    this.coolingActive = false;
    this.isotopes = [];
    this.activeFlare = null;
    this.milestones = this.createEmptyMilestones();
    this.shownPopups.clear();
    this.tutorialStep = sandbox ? -1 : 0;
    this.activePopup = null;
    this.missionComplete = false;
    this.gameOverReason = null;
    this.orbSpawnTimer = 1.4;
    this.flareSpawnTimer = 7.5;
    this.scoreAccum = 0;
    this.emitState();
  }

  enterSandboxFromComplete(): void {
    this.sandbox = true;
    this.screen = 'playing';
    this.paused = false;
    this.stability = Math.max(this.stability, 80);
    this.gameOverReason = null;
    this.emitState();
  }

  advanceTutorial(): void {
    if (this.tutorialStep < 0) return;
    this.emit('sfx', { key: 'ui_click' });
    if (this.tutorialStep + 1 < TUTORIAL_STEPS.length) {
      this.tutorialStep += 1;
    } else {
      this.tutorialStep = -1;
    }
    this.emitState();
  }

  skipTutorial(): void {
    if (this.tutorialStep < 0) return;
    this.emit('sfx', { key: 'ui_click' });
    this.tutorialStep = -1;
    this.emitState();
  }

  dismissPopup(): void {
    if (!this.activePopup) return;
    this.emit('sfx', { key: 'ui_click' });
    this.activePopup = null;
    this.emitState();
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.emitState();
  }

  toggleCooling(): void {
    if (this.screen !== 'playing') return;
    this.coolingActive = !this.coolingActive;
    this.emit('sfx', { key: 'ui_click', rate: this.coolingActive ? 0.85 : 1.15 });
    this.emitState();
  }

  setShieldArc(arc: ShieldArc): void {
    if (this.screen !== 'playing') return;
    if (this.shieldArc !== arc) {
      this.shieldArc = arc;
      this.emit('sfx', { key: 'ui_click', rate: 1.2 });
      this.emitState();
    }
  }

  addMass(amountMJ: number): void {
    if (this.screen !== 'playing' || this.activePopup) return;
    const prevMass = this.massMJ;
    const nextMass = Math.min(100, Math.round((this.massMJ + amountMJ) * 10) / 10);
    const delta = nextMass - prevMass;
    if (delta <= 0) {
      this.emit('sfx', { key: 'ui_click', rate: 0.7 });
      return;
    }

    this.massMJ = nextMass;
    this.coolingActive = false;

    // Gravitational compression heating
    if (nextMass < 13) {
      this.temperatureK = Math.min(490, this.temperatureK + delta * 18);
    } else if (nextMass < 80) {
      this.temperatureK = Math.min(2400, this.temperatureK + delta * 24);
      this.deuteriumFuel = Math.min(100, this.deuteriumFuel + delta * 1.4);
    } else {
      this.temperatureK = Math.min(3450, Math.max(2800, this.temperatureK + delta * 28));
    }

    this.score += Math.round(delta * 12);
    this.emit('sfx', { key: 'mass_add', rate: 0.9 + (this.massMJ / 100) * 0.3 });
    this.emit('vfx', { type: 'massAdded', amount: delta });

    // Check 13 MJ Deuterium Ignition boundary
    if (prevMass < 13 && this.massMJ >= 13) {
      this.milestones.ignitedDeuterium = true;
      this.deuteriumFuel = Math.max(this.deuteriumFuel, 62);
      this.temperatureK = Math.max(this.temperatureK, 1480);
      this.score += 250;
      this.tutorialStep = -1;
      this.emit('sfx', { key: 'fusion_ignite' });
      this.emit('vfx', { type: 'fusionIgnite', stellar: false });
      this.triggerPopup('deuterium_13mj');
    }

    // Check 80 MJ True Star Hydrogen Ignition boundary
    if (prevMass < 80 && this.massMJ >= 80) {
      this.milestones.ignitedHydrogen = true;
      this.temperatureK = Math.max(this.temperatureK, 2920);
      this.score += 500;
      this.emit('sfx', { key: 'fusion_ignite', rate: 1.18 });
      this.emit('vfx', { type: 'fusionIgnite', stellar: true });
      this.triggerPopup('hydrogen_80mj');
    }

    this.updateSpectralClass();
    this.updateEquilibrium();
    this.checkHighScore();
    this.checkMissionComplete();
    this.emitState();
  }

  /** Sort a specific orb by ID (e.g., direct canvas tap/click) */
  interactOrb(orbId: number): void {
    if (this.screen !== 'playing' || this.activePopup) return;
    const idx = this.isotopes.findIndex((o) => o.id === orbId);
    if (idx === -1) return;
    const orb = this.isotopes[idx];
    const isStar = this.massMJ >= 80;
    // Direct tap on an orb performs the intuitive smart action:
    // Deuterium -> feed to core; Hydrogen -> divert on Brown Dwarf, feed on True Star!
    const feed = orb.kind === 'D' || isStar;
    this.resolveOrb(idx, feed);
  }

  /** Quick action buttons: Feed D or Divert H */
  quickSort(action: 'feed_d' | 'divert_h'): void {
    if (this.screen !== 'playing' || this.activePopup) return;
    if (this.isotopes.length === 0) {
      this.emit('sfx', { key: 'ui_click', rate: 0.75 });
      return;
    }
    const wantedKind: IsotopeKind = action === 'feed_d' ? 'D' : 'H';
    // Pick the furthest-progressed matching orb, else frontmost orb
    let bestIdx = -1;
    let bestProg = -1;
    for (let i = 0; i < this.isotopes.length; i++) {
      if (this.isotopes[i].kind === wantedKind && this.isotopes[i].progress > bestProg) {
        bestProg = this.isotopes[i].progress;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) {
      // Fallback to frontmost orb
      bestIdx = 0;
      for (let i = 1; i < this.isotopes.length; i++) {
        if (this.isotopes[i].progress > this.isotopes[bestIdx].progress) {
          bestIdx = i;
        }
      }
    }
    this.resolveOrb(bestIdx, action === 'feed_d');
  }

  private resolveOrb(index: number, feed: boolean): void {
    const [orb] = this.isotopes.splice(index, 1);
    const isStar = this.massMJ >= 80;

    if (feed) {
      if (orb.kind === 'D' || isStar) {
        this.deuteriumFuel = Math.min(100, this.deuteriumFuel + 18);
        if (!isStar) {
          this.temperatureK = Math.min(2150, this.temperatureK + 145);
          this.milestones.sortedDeuterium += 1;
        } else {
          this.temperatureK = Math.min(3400, this.temperatureK + 70);
        }
        this.stability = Math.min(100, this.stability + 6);
        this.score += 100;
        this.emit('sfx', { key: 'isotope_good' });
        this.emit('vfx', { type: 'isotopeSorted', kind: orb.kind, fed: true, good: true, orbId: orb.id });
      } else {
        // Fed regular H into a sub-stellar brown dwarf
        this.temperatureK = Math.max(240, this.temperatureK - 70);
        this.stability = Math.max(0, this.stability - 4);
        this.emit('sfx', { key: 'isotope_bad' });
        this.emit('vfx', { type: 'isotopeSorted', kind: orb.kind, fed: true, good: false, orbId: orb.id });
      }
    } else {
      // Diverted away from core
      if (orb.kind === 'H' && !isStar) {
        this.score += 45;
        this.stability = Math.min(100, this.stability + 2);
        this.emit('sfx', { key: 'isotope_good', rate: 1.25 });
        this.emit('vfx', { type: 'isotopeSorted', kind: orb.kind, fed: false, good: true, orbId: orb.id });
      } else {
        // Accidentally diverted useful fuel
        this.emit('sfx', { key: 'isotope_bad', rate: 0.9 });
        this.emit('vfx', { type: 'isotopeSorted', kind: orb.kind, fed: false, good: false, orbId: orb.id });
      }
    }

    this.updateSpectralClass();
    this.updateEquilibrium();
    this.checkHighScore();
    this.checkMissionComplete();
    this.emitState();
  }

  step(dt: number): void {
    if (this.screen !== 'playing' || this.paused || this.activePopup) {
      return;
    }
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    if (clampedDt <= 0) return;

    // 1. Thermal & Deuterium Fusion Physics
    if (this.massMJ < 13) {
      // Calm Gas Giant cooling toward ambient equilibrium
      const targetTemp = 240 + this.massMJ * 16;
      this.temperatureK += (targetTemp - this.temperatureK) * clampedDt * 0.45;
      if (this.coolingActive) {
        this.temperatureK = Math.max(180, this.temperatureK - 90 * clampedDt);
      }
    } else if (this.massMJ < 80) {
      // Brown Dwarf: Deuterium burns if available, otherwise radiates & cools L -> T -> Y!
      if (this.coolingActive) {
        this.temperatureK = Math.max(260, this.temperatureK - 260 * clampedDt);
        this.deuteriumFuel = Math.max(0, this.deuteriumFuel - 4.0 * clampedDt);
      } else if (this.deuteriumFuel > 0) {
        this.deuteriumFuel = Math.max(0, this.deuteriumFuel - 2.2 * clampedDt);
        // Gentle fusion warmth vs natural radiative cooling
        const fusionTarget = 980 + (this.massMJ - 13) * 11 + this.deuteriumFuel * 5.2;
        this.temperatureK += (fusionTarget - this.temperatureK) * clampedDt * 0.25;
      } else {
        // Out of deuterium -> slowly cools through T into Y!
        this.temperatureK = Math.max(290, this.temperatureK - 65 * clampedDt);
      }
    } else {
      // True Star (>= 80 MJ): sustained Hydrogen fusion!
      const targetStarTemp = 2850 + (this.massMJ - 80) * 24;
      if (this.coolingActive) {
        this.temperatureK = Math.max(2450, this.temperatureK - 180 * clampedDt);
      } else {
        this.temperatureK += (targetStarTemp - this.temperatureK) * clampedDt * 0.4;
      }
      this.deuteriumFuel = 100;
    }

    // 2. Equilibrium & Stability
    this.updateEquilibrium();
    const absEq = Math.abs(this.equilibriumBalance);
    if (this.massMJ >= 13) {
      if (absEq <= 0.35) {
        // Balanced in the glowing fusion window!
        this.stability = Math.min(100, this.stability + 3.5 * clampedDt);
        this.scoreAccum += 8 * clampedDt;
      } else if (this.equilibriumBalance > 0.65) {
        // Overheating!
        if (!this.sandbox) {
          this.stability = Math.max(0, this.stability - 7.5 * clampedDt);
        }
      }
    }
    if (this.scoreAccum >= 1) {
      const add = Math.floor(this.scoreAccum);
      this.score += add;
      this.scoreAccum -= add;
    }

    // 3. Isotope Sorter Spawning & Drift (unlocked at 13 MJ)
    if (this.massMJ >= 13) {
      this.orbSpawnTimer -= clampedDt;
      if (this.orbSpawnTimer <= 0 && this.isotopes.length < 4) {
        const kind: IsotopeKind = Math.random() < 0.56 ? 'D' : 'H';
        this.isotopes.push({
          id: this.nextOrbId++,
          kind,
          progress: 0,
          lane: (Math.random() * 2 - 1) * 0.72,
          speed: 0.145 + Math.random() * 0.035,
        });
        this.orbSpawnTimer = 2.4 + Math.random() * 0.9;
      }

      for (let i = this.isotopes.length - 1; i >= 0; i--) {
        const orb = this.isotopes[i];
        orb.progress += orb.speed * clampedDt;
        if (orb.progress >= 1) {
          // Reached core unsorted
          this.isotopes.splice(i, 1);
          if (orb.kind === 'H' && this.massMJ < 80) {
            this.temperatureK = Math.max(260, this.temperatureK - 45);
          } else if (orb.kind === 'D' && this.massMJ < 80) {
            this.deuteriumFuel = Math.min(100, this.deuteriumFuel + 5);
          }
        }
      }
    }

    // 4. Stellar Radiation Flares (unlocked at 16 MJ, after tutorial)
    if (this.massMJ >= 16 && this.tutorialStep < 0) {
      if (this.activeFlare) {
        this.activeFlare.timeRemaining -= clampedDt;
        if (this.activeFlare.timeRemaining <= 0) {
          const flare = this.activeFlare;
          this.activeFlare = null;
          if (this.shieldArc === flare.arc) {
            this.milestones.blockedFlares += 1;
            this.score += 180;
            this.stability = Math.min(100, this.stability + 8);
            this.emit('sfx', { key: 'shield_block' });
            this.emit('vfx', { type: 'flareDeflect', arc: flare.arc });
          } else {
            this.temperatureK = Math.min(2550, this.temperatureK + 260);
            if (!this.sandbox) {
              this.stability = Math.max(0, this.stability - 22);
            }
            this.emit('sfx', { key: 'flare_hit' });
            this.emit('vfx', { type: 'flareHit', arc: flare.arc });
          }
          this.flareSpawnTimer = 11.5 + Math.random() * 3.5;
        }
      } else {
        this.flareSpawnTimer -= clampedDt;
        if (this.flareSpawnTimer <= 0) {
          const arc = ARCS[Math.floor(Math.random() * ARCS.length)];
          this.activeFlare = {
            id: this.nextFlareId++,
            arc,
            timeRemaining: 5.0,
            totalDuration: 5.0,
            intensity: 1,
          };
          this.emit('sfx', { key: 'flare_warn' });
          this.triggerPopup('radiation_flare');
        }
      }
    }

    // 5. Spectral Class Transitions & Checks
    this.updateSpectralClass();
    this.checkHighScore();
    this.checkMissionComplete();

    // 6. Core Overheat / Collapse Failure (only in non-sandbox)
    if (!this.sandbox && this.stability <= 0) {
      this.screen = 'gameover';
      this.gameOverReason =
        'Your core overheated from unshielded radiation flares and thermal imbalance. Cool the core and angle the Magnetic Shield to keep Equilibrium!';
      this.emit('sfx', { key: 'flare_hit', rate: 0.7 });
      this.emitState();
      return;
    }

    this.uiEmitTimer += clampedDt;
    if (this.uiEmitTimer >= 0.08) {
      this.uiEmitTimer = 0;
      this.emitState();
    }
  }

  private updateEquilibrium(): void {
    if (this.massMJ < 13) {
      this.equilibriumBalance = -0.25 + (this.massMJ / 13) * 0.18;
    } else if (this.massMJ < 80) {
      // Ideal brown dwarf fusion window centered around 1250 K
      const normalized = (this.temperatureK - 1250) / 1000;
      this.equilibriumBalance = Math.max(-1, Math.min(1, normalized));
    } else {
      const normalized = (this.temperatureK - 2950) / 700;
      this.equilibriumBalance = Math.max(-0.5, Math.min(0.85, normalized));
    }
  }

  private updateSpectralClass(): void {
    let nextClass: SpectralClass;
    if (this.massMJ < 13) {
      nextClass = 'planet';
    } else if (this.massMJ >= 80) {
      nextClass = 'M';
    } else if (this.temperatureK >= 1300) {
      nextClass = 'L';
    } else if (this.temperatureK >= 600) {
      nextClass = 'T';
    } else {
      nextClass = 'Y';
    }

    if (nextClass !== this.spectralClass) {
      this.spectralClass = nextClass;
      this.emit('vfx', { type: 'classChanged', spectralClass: nextClass });
    }

    if (nextClass === 'L' && !this.milestones.observedL) {
      this.milestones.observedL = true;
      this.score += 150;
      // Show L-class popup only if deuterium popup is not currently open
      if (!this.activePopup) {
        this.triggerPopup('class_l');
      }
    } else if (nextClass === 'T' && !this.milestones.observedT) {
      this.milestones.observedT = true;
      this.score += 150;
      this.emit('sfx', { key: 'milestone' });
      this.triggerPopup('class_t');
    } else if (nextClass === 'Y' && !this.milestones.observedY) {
      this.milestones.observedY = true;
      this.score += 200;
      this.emit('sfx', { key: 'milestone' });
      this.triggerPopup('class_y');
    }
  }

  private triggerPopup(key: string): void {
    if (this.sandbox || this.shownPopups.has(key)) return;
    const popup = EDU_POPUPS[key];
    if (!popup) return;
    this.shownPopups.add(key);
    this.activePopup = popup;
  }

  private checkHighScore(): void {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.emit('recordScore', this.highScore, this.spectralClass);
    }
  }

  private checkMissionComplete(): void {
    if (this.sandbox || this.missionComplete || this.activePopup) return;
    const spectralTourDone =
      this.milestones.observedL && this.milestones.observedT && this.milestones.observedY;
    const coreGoalsDone =
      this.milestones.ignitedDeuterium &&
      this.milestones.sortedDeuterium >= 3 &&
      (this.milestones.ignitedHydrogen || spectralTourDone);

    if (coreGoalsDone) {
      this.missionComplete = true;
      this.screen = 'gameover';
      this.score += 400;
      this.checkHighScore();
      this.emit('sfx', { key: 'milestone', rate: 1.05 });
      this.emitState();
    }
  }

  getSnapshot(): SimStateSnapshot {
    return {
      screen: this.screen,
      sandbox: this.sandbox,
      paused: this.paused,
      massMJ: this.massMJ,
      temperatureK: Math.round(this.temperatureK),
      deuteriumFuel: Math.round(this.deuteriumFuel),
      equilibriumBalance: this.equilibriumBalance,
      stability: Math.round(this.stability),
      score: Math.floor(this.score),
      highScore: Math.floor(this.highScore),
      spectralClass: this.spectralClass,
      shieldArc: this.shieldArc,
      coolingActive: this.coolingActive,
      isotopes: this.isotopes.map((o) => ({ ...o })),
      activeFlare: this.activeFlare ? { ...this.activeFlare } : null,
      milestones: { ...this.milestones },
      tutorialStep: this.tutorialStep,
      activePopup: this.activePopup,
      missionComplete: this.missionComplete,
      gameOverReason: this.gameOverReason,
    };
  }

  emitState(): void {
    this.emit('state', this.getSnapshot());
  }
}
