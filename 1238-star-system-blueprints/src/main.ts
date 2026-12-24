import { createAudio } from '@pillowfort/web-kit/audio';
import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import {
  BUILDER_CONTRACTS,
  CONCEPTS,
  PLANET_PALETTE,
  TUTORIAL_STEPS,
} from './data/concepts';
import {
  getSystemById,
  PRACTICE_SYSTEM,
  REAL_SYSTEMS,
} from './data/systems';
import {
  BlueprintCanvasRenderer,
  BuilderSpark,
  normalizedToBuilderAU,
  RenderContextState,
} from './render/blueprintCanvas';
import { evaluateSystemStability } from './simulation/stability';
import type {
  ArchitectureClass,
  BuilderPlanet,
  ConceptEntry,
  GameMode,
  GameScreen,
  PlanetData,
  PlanetType,
  SaveData,
  ScaleMode,
  StarSystemData,
} from './types';
import { HudController } from './ui/hud';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  score: 0,
  tutorialCompleted: false,
  classifiedSystems: {},
  unlockedConcepts: ['mercury_orbit'],
  completedContracts: [],
  inspectedSystems: [],
};

const AUDIO_TRACKS = {
  bgm: 'assets/audio/bgm_blueprint.mp3',
  click: 'assets/audio/sfx_click.wav',
  snap: 'assets/audio/sfx_snap.wav',
  unlock: 'assets/audio/sfx_unlock.wav',
  place: 'assets/audio/sfx_place.wav',
  stable: 'assets/audio/sfx_stable.wav',
  warn: 'assets/audio/sfx_warn.wav',
  collide: 'assets/audio/sfx_collide.wav',
  toggle: 'assets/audio/sfx_toggle.wav',
};

function computeRank(score: number): string {
  if (score >= 1500) return 'Lead Exoplanet Architect';
  if (score >= 900) return 'Senior Orbital Analyst';
  if (score >= 450) return 'System Cartographer';
  if (score >= 150) return 'Observatory Fellow';
  return 'Junior Star Mapper';
}

class StarSystemBlueprintsGame {
  private canvas: HTMLCanvasElement;
  private renderer: BlueprintCanvasRenderer;
  private hud: HudController;
  private audio = createAudio({
    bgmVolume: 0.28,
    sfxVolume: 0.55,
    muteStorageKey: 'ssb_muted_v1',
  });
  private audioReady = false;
  private bgmStarted = false;

  // Core game state
  private screen: GameScreen = 'title';
  private mode: GameMode = 'tutorial';
  private scaleMode: ScaleMode = 'log';
  private logBlend = 1;
  private simTime = 0;
  private paused = false;

  // Saveable progress
  private save: SaveData = structuredClone(DEFAULT_SAVE);

  // Chart & Compare state
  private systemOrder: StarSystemData[] = [...REAL_SYSTEMS];
  private selectedSystemId = 'trappist-1';
  private selectedPlanet: PlanetData | null = null;
  private compareAId = 'trappist-1';
  private compareBId = 'solar-system';
  private scrollY = 0;
  private maxScrollY = 0;
  private classifyFeedback: { correct: boolean; message: string } | null = null;

  // Tutorial state
  private tutorialStep = 0;

  // Drag state (chart rows & builder planets)
  private pointerDownPos: { x: number; y: number } | null = null;
  private pointerDownRowIndex: number | null = null;
  private dragRowIndex: number | null = null;
  private dragPointerY = 0;
  private dragHoverIndex: number | null = null;
  private scrollDragStartY: number | null = null;
  private scrollStartOffset = 0;

  // Builder state
  private builderDiskMass = 120;
  private builderPaletteType: PlanetType = 'super-earth';
  private builderPlanets: BuilderPlanet[] = [];
  private builderSelectedPlanetId: string | null = null;
  private builderDraggingId: string | null = null;
  private builderHoverAU: number | null = null;
  private builderSimTestProgress = 0;
  private builderSimRunning = false;
  private builderSparks: BuilderSpark[] = [];
  private builderNextNum = 1;

  // Modals & Toasts
  private activeConcept: ConceptEntry | null = null;
  private glossaryOpen = false;
  private toastMessage: string | null = null;
  private toastTimer = 0;

  private lastTimestamp = 0;
  private rafId = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
    const hudRoot = document.getElementById('hud-root') as HTMLElement | null;
    if (!canvas || !hudRoot) {
      throw new Error('Missing #game-canvas or #hud-root in index.html');
    }
    this.canvas = canvas;
    this.renderer = new BlueprintCanvasRenderer(canvas);
    this.hud = new HudController(hudRoot, {
      onStartMission: () => this.startMission(),
      onJumpBuilder: () => {
        this.unlockAudio();
        this.screen = 'playing';
        this.setMode('builder');
      },
      onSetMode: (m) => this.setMode(m),
      onToggleScale: () => this.toggleScale(),
      onToggleMute: () => this.toggleMute(),
      onOpenGlossary: () => {
        this.playSfx('click');
        this.activeConcept = null;
        this.glossaryOpen = true;
        this.syncHud();
      },
      onCloseModal: () => {
        this.playSfx('click');
        this.activeConcept = null;
        this.glossaryOpen = false;
        this.syncHud();
      },
      onTutorialNext: () => this.advanceTutorial(),
      onTutorialSkip: () => this.completeTutorial(),
      onCompareSelect: (slot, id) => {
        this.playSfx('snap');
        if (slot === 'A') this.compareAId = id;
        else this.compareBId = id;
        this.selectedPlanet = null;
        this.syncHud();
      },
      onPinToCompare: (id) => {
        this.playSfx('snap');
        this.compareAId = id === 'solar-system' ? 'trappist-1' : id;
        this.compareBId = 'solar-system';
        this.setMode('compare');
      },
      onClassifySystem: (id, guess) => this.handleClassifySystem(id, guess),
      onBuilderDiskMass: (mass) => {
        this.builderDiskMass = mass;
        if (mass >= 350) this.maybeTriggerConcept('outer_giant_shield');
        this.syncHud();
      },
      onBuilderSelectPalette: (type) => {
        this.playSfx('click');
        this.builderPaletteType = type;
        if (type === 'gas-giant' && this.builderDiskMass < 350) {
          this.showToast('Tip: Raise Early Disk Mass to ≥ 350 M⊕ to afford a Gas Giant!');
        }
        this.syncHud();
      },
      onBuilderRunTest: () => this.startBuilderStabilityTest(),
      onBuilderClear: () => {
        this.playSfx('click');
        this.builderPlanets = [];
        this.builderSelectedPlanetId = null;
        this.builderSimRunning = false;
        this.builderSimTestProgress = 0;
        this.syncHud();
      },
      onBuilderLoadPreset: (preset) => this.loadBuilderPreset(preset),
      onBuilderRemoveSelected: () => {
        if (!this.builderSelectedPlanetId) return;
        this.playSfx('click');
        this.builderPlanets = this.builderPlanets.filter(
          (p) => p.id !== this.builderSelectedPlanetId
        );
        this.builderSelectedPlanetId = null;
        this.syncHud();
      },
    });

    this.loadBuilderPreset('pod', true);
    this.bindInputs();
    this.registerGameHandle();
    this.handleResize();
    this.syncHud(true);

    void this.initAsync();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private async initAsync(): Promise<void> {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness errors
    }

    // Hydrate save data safely
    const raw = await loadState<Partial<SaveData>>('ssb_save_v1', DEFAULT_SAVE);
    if (raw && typeof raw === 'object') {
      this.save = {
        schemaVersion: 1,
        score: Number.isFinite(raw.score) ? Number(raw.score) : 0,
        tutorialCompleted: Boolean(raw.tutorialCompleted),
        classifiedSystems:
          raw.classifiedSystems && typeof raw.classifiedSystems === 'object'
            ? { ...raw.classifiedSystems }
            : {},
        unlockedConcepts: Array.isArray(raw.unlockedConcepts)
          ? Array.from(new Set([...DEFAULT_SAVE.unlockedConcepts, ...raw.unlockedConcepts]))
          : [...DEFAULT_SAVE.unlockedConcepts],
        completedContracts: Array.isArray(raw.completedContracts)
          ? [...raw.completedContracts]
          : [],
        inspectedSystems: Array.isArray(raw.inspectedSystems)
          ? [...raw.inspectedSystems]
          : [],
      };
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({ ssb_save_v1: this.save }),
      { intervalMs: 12000 }
    );

    // Preload audio buffers
    await this.audio.load(AUDIO_TRACKS);
    this.audioReady = true;
    this.syncHud(true);
  }

  private persistSave(): void {
    void saveState('ssb_save_v1', this.save);
  }

  private unlockAudio(): void {
    this.audio.unlock();
    if (this.audioReady && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 1200 });
    } else if (!this.bgmStarted) {
      // Retry once audio finishes loading
      const check = () => {
        if (this.audioReady && !this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 1200 });
        } else if (!this.bgmStarted) {
          setTimeout(check, 250);
        }
      };
      setTimeout(check, 250);
    }
  }

  private playSfx(key: keyof typeof AUDIO_TRACKS): void {
    if (!this.audioReady) return;
    this.audio.playSfx(key, { volume: 0.55, jitter: 0.04 });
  }

  public startMission(): void {
    this.unlockAudio();
    this.playSfx('unlock');
    this.screen = 'playing';
    if (this.save.tutorialCompleted) {
      this.mode = 'chart';
    } else {
      this.mode = 'tutorial';
      this.tutorialStep = 0;
      this.selectedSystemId = PRACTICE_SYSTEM.id;
      this.selectedPlanet = null;
    }
    this.syncHud(true);
  }

  public setMode(mode: GameMode): void {
    this.unlockAudio();
    this.playSfx('click');
    this.mode = mode;
    this.classifyFeedback = null;
    this.selectedPlanet = null;
    this.scrollY = 0;
    this.dragRowIndex = null;
    this.dragHoverIndex = null;

    if (mode === 'tutorial') {
      this.tutorialStep = 0;
      this.selectedSystemId = PRACTICE_SYSTEM.id;
    } else if (mode === 'chart') {
      if (this.selectedSystemId === PRACTICE_SYSTEM.id) {
        this.selectedSystemId = 'trappist-1';
      }
      this.maybeTriggerConcept('peas_in_a_pod');
    } else if (mode === 'compare') {
      if (this.compareAId === this.compareBId) {
        this.compareAId = 'trappist-1';
        this.compareBId = 'solar-system';
      }
    } else if (mode === 'builder') {
      this.maybeTriggerConcept('disk_mass');
    }

    this.syncHud(true);
  }

  private toggleScale(): void {
    this.unlockAudio();
    this.playSfx('toggle');
    this.scaleMode = this.scaleMode === 'log' ? 'linear' : 'log';
    this.maybeTriggerConcept('log_scale');
    if (this.mode === 'tutorial' && this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.playSfx('snap');
    }
    this.syncHud();
  }

  private toggleMute(): void {
    this.unlockAudio();
    this.audio.toggleMute();
    this.syncHud();
  }

  private advanceTutorial(): void {
    this.unlockAudio();
    this.playSfx('click');
    if (this.tutorialStep === 2) {
      // Jump briefly into Compare or step 3
      this.tutorialStep = 3;
      this.compareAId = PRACTICE_SYSTEM.id;
      this.compareBId = 'solar-system';
      this.playSfx('snap');
      this.syncHud();
      return;
    }
    if (this.tutorialStep >= TUTORIAL_STEPS.length - 1) {
      this.completeTutorial();
      return;
    }
    this.tutorialStep++;
    const step = TUTORIAL_STEPS[this.tutorialStep];
    if (step?.conceptId) {
      this.unlockConceptSilently(step.conceptId);
    }
    this.syncHud();
  }

  private completeTutorial(): void {
    this.unlockAudio();
    this.playSfx('unlock');
    this.save.tutorialCompleted = true;
    this.save.score = Math.max(this.save.score, 50);
    this.persistSave();
    this.compareAId = 'trappist-1';
    this.compareBId = 'solar-system';
    this.mode = 'chart';
    this.selectedSystemId = 'trappist-1';
    this.showToast('Tutorial Complete! +50 PTS — Explore all 10 real exoplanet systems.');
    this.syncHud(true);
  }

  private handleClassifySystem(systemId: string, guess: ArchitectureClass): void {
    this.unlockAudio();
    const sys = getSystemById(systemId);
    if (sys.archetype === guess) {
      this.playSfx('unlock');
      if (!this.save.classifiedSystems[systemId]) {
        this.save.classifiedSystems[systemId] = true;
        this.save.score += 100;
        this.persistSave();
      }
      this.classifyFeedback = {
        correct: true,
        message: `Spot on! ${sys.name} is a ${sys.archetypeLabel}. (+100 PTS)`,
      };
      if (sys.conceptTrigger) {
        this.maybeTriggerConcept(sys.conceptTrigger);
      }
      navigator.vibrate?.(15);
    } else {
      this.playSfx('warn');
      const hint =
        sys.metrics.hasOuterGiant && sys.metrics.insideMercuryCount >= 2
          ? 'Hint: Look closely—it has BOTH inner compact planets AND gas giants!'
          : sys.metrics.hasOuterGiant
          ? 'Hint: Notice its wide orbits and massive outer giant(s)!'
          : 'Hint: Look at its high Mass Uniformity, even spacing, and lack of outer giants.';
      this.classifyFeedback = {
        correct: false,
        message: `Not quite! ${hint}`,
      };
    }
    this.syncHud();
  }

  private unlockConceptSilently(conceptId: string): void {
    if (!this.save.unlockedConcepts.includes(conceptId)) {
      this.save.unlockedConcepts.push(conceptId);
      this.persistSave();
    }
  }

  private maybeTriggerConcept(conceptId: string): void {
    const entry = CONCEPTS[conceptId];
    if (!entry) return;
    if (this.save.unlockedConcepts.includes(conceptId)) return;
    this.save.unlockedConcepts.push(conceptId);
    this.save.score += 25;
    this.persistSave();
    if (!this.activeConcept && !this.glossaryOpen) {
      this.activeConcept = entry;
      this.playSfx('unlock');
    }
    this.syncHud();
  }

  private showToast(msg: string): void {
    this.toastMessage = msg;
    this.toastTimer = 3.6;
    this.syncHud();
  }

  // ---- Builder Logic ----

  private loadBuilderPreset(preset: 'pod' | 'solar', silent = false): void {
    if (!silent) this.playSfx('snap');
    this.builderPlanets = [];
    this.builderSelectedPlanetId = null;
    this.builderSimRunning = false;
    this.builderSimTestProgress = 0;

    if (preset === 'pod') {
      this.builderDiskMass = 120;
      const distances = [0.06, 0.11, 0.19, 0.31];
      distances.forEach((au, i) => {
        this.builderPlanets.push(this.createBuilderPlanet('super-earth', au, i * 1.5 + 0.4));
      });
    } else {
      this.builderDiskMass = 550;
      this.builderPlanets.push(this.createBuilderPlanet('rocky', 0.42, 0.5));
      this.builderPlanets.push(this.createBuilderPlanet('rocky', 1.0, 2.2));
      this.builderPlanets.push(this.createBuilderPlanet('gas-giant', 5.2, 4.1));
    }
    if (!silent) this.syncHud();
  }

  private createBuilderPlanet(type: PlanetType, distanceAU: number, angle?: number): BuilderPlanet {
    const pal = PLANET_PALETTE.find((p) => p.type === type) ?? PLANET_PALETTE[1];
    const num = this.builderNextNum++;
    return {
      id: `bp-${num}`,
      name: `Planet ${num}`,
      distanceAU: Number(distanceAU.toFixed(3)),
      massEarth: pal.massEarth,
      radiusEarth: pal.radiusEarth,
      type,
      angle: angle ?? Math.random() * Math.PI * 2,
      angularSpeed: Math.min(2.8, 0.55 / Math.pow(Math.max(0.02, distanceAU), 0.48)),
      perturbation: 0,
      collided: false,
    };
  }

  private startBuilderStabilityTest(): void {
    this.unlockAudio();
    if (this.builderPlanets.length === 0) return;
    this.playSfx('toggle');
    this.builderSimRunning = true;
    this.builderSimTestProgress = 0.01;
    for (const p of this.builderPlanets) {
      p.perturbation = 0;
      p.collided = false;
    }
    this.syncHud();
  }

  private finishBuilderStabilityTest(): void {
    this.builderSimRunning = false;
    this.builderSimTestProgress = 0;
    const report = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);

    if (report.overall === 'unstable') {
      this.playSfx('collide');
      navigator.vibrate?.(35);
      // Spawn visual sparks on unstable pair
      const sorted = [...this.builderPlanets].sort((a, b) => a.distanceAU - b.distanceAU);
      const badPair = report.pairs.find((pr) => pr.status === 'unstable');
      if (badPair && sorted[badPair.innerIndex] && sorted[badPair.outerIndex]) {
        sorted[badPair.innerIndex].collided = true;
        sorted[badPair.outerIndex].collided = true;
        const hit = this.renderer.builderPlanetHits.find(
          (h) => h.id === sorted[badPair.innerIndex].id
        );
        if (hit) {
          this.spawnBuilderSparks(hit.x, hit.y, '#ff566e', 24);
        }
      }
      this.maybeTriggerConcept('hill_radius');
      this.showToast('Destabilized! Orbits crossed—spread planets wider or check Disk Mass.');
    } else if (report.overall === 'caution') {
      this.playSfx('warn');
      this.showToast('Borderline stability! Give neighboring planets slightly more breathing room.');
    } else {
      this.playSfx('stable');
      navigator.vibrate?.(20);
      // Check contracts!
      let newContract = false;
      for (const c of BUILDER_CONTRACTS) {
        if (!this.save.completedContracts.includes(c.id) && c.check(this.builderPlanets, report)) {
          this.save.completedContracts.push(c.id);
          this.save.score += c.reward;
          this.persistSave();
          newContract = true;
          this.showToast(`Contract Complete: ${c.title} (+${c.reward} PTS!)`);
        }
      }
      if (!newContract) {
        this.showToast('10-Million-Year Stability Test PASSED! Try completing an Architect Contract.');
      }
    }
    this.syncHud(true);
  }

  private spawnBuilderSparks(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 140;
      this.builderSparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.7 + Math.random() * 0.5,
        maxLife: 1.2,
        color,
      });
    }
  }

  // ---- Input Handling ----

  private bindInputs(): void {
    window.addEventListener('resize', () => this.handleResize());

    this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    this.canvas.addEventListener(
      'wheel',
      (e) => {
        if (this.screen === 'playing' && (this.mode === 'chart' || this.mode === 'tutorial')) {
          e.preventDefault();
          this.scrollY = Math.max(0, Math.min(this.maxScrollY, this.scrollY + e.deltaY * 0.7));
        }
      },
      { passive: false }
    );

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startMission();
        return;
      }
      if (e.code === 'Escape' && (this.activeConcept || this.glossaryOpen)) {
        this.activeConcept = null;
        this.glossaryOpen = false;
        this.syncHud();
        return;
      }
      if (this.screen !== 'playing') return;
      if (e.key === '1') this.setMode('chart');
      else if (e.key === '2') this.setMode('compare');
      else if (e.key === '3') this.setMode('builder');
      else if (e.key === 'l' || e.key === 'L') this.toggleScale();
      else if (e.key === 'm' || e.key === 'M') this.toggleMute();
    });
  }

  private getCanvasPos(e: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  private onPointerDown(e: PointerEvent): void {
    if (this.screen !== 'playing' || this.activeConcept || this.glossaryOpen) return;
    this.unlockAudio();
    const pos = this.getCanvasPos(e);
    this.pointerDownPos = pos;

    if (this.mode === 'builder') {
      this.handleBuilderPointerDown(pos.x, pos.y);
      return;
    }

    // Check planet hit first (Chart, Tutorial, Compare)
    for (const hit of this.renderer.planetHits) {
      const dist = Math.hypot(pos.x - hit.x, pos.y - hit.y);
      if (dist <= 18) {
        this.playSfx('click');
        this.selectedSystemId = hit.systemId;
        this.selectedPlanet = hit.planet;
        if (this.mode === 'tutorial' && this.tutorialStep === 0) {
          this.tutorialStep = 1;
          this.playSfx('snap');
        }
        const sys = getSystemById(hit.systemId);
        if (sys.conceptTrigger && !this.save.inspectedSystems.includes(sys.id)) {
          this.save.inspectedSystems.push(sys.id);
          this.maybeTriggerConcept(sys.conceptTrigger);
        }
        this.syncHud();
        return;
      }
    }

    // Check row hit in chart mode (prepare drag-to-compare or scroll)
    if (this.mode === 'chart' || this.mode === 'tutorial') {
      const row = this.renderer.chartRowRects.find(
        (r) => pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h
      );
      if (row) {
        // Left 200px or grip triggers row drag-to-compare; right side allows smooth vertical scroll on touch
        const isDragHandleArea = pos.x < row.x + 190 || e.pointerType === 'mouse';
        if (isDragHandleArea && this.mode === 'chart') {
          this.pointerDownRowIndex = row.index;
          this.dragPointerY = pos.y;
        } else {
          this.scrollDragStartY = pos.y;
          this.scrollStartOffset = this.scrollY;
        }
        this.selectedSystemId = row.systemId;
        this.selectedPlanet = null;
        this.classifyFeedback = null;
        this.playSfx('click');
        this.syncHud();
      }
    }
  }

  private onPointerMove(e: PointerEvent): void {
    if (this.screen !== 'playing') return;
    const pos = this.getCanvasPos(e);

    if (this.mode === 'builder') {
      const { x: cx, y: cy, maxRadius } = this.renderer.builderCenter;
      const dist = Math.hypot(pos.x - cx, pos.y - cy);
      if (this.builderDraggingId) {
        const p = this.builderPlanets.find((bp) => bp.id === this.builderDraggingId);
        if (p) {
          const norm = Math.max(0.03, Math.min(0.97, dist / maxRadius));
          p.distanceAU = Number(normalizedToBuilderAU(norm).toFixed(3));
          p.angle = Math.atan2(pos.y - cy, pos.x - cx);
          p.angularSpeed = Math.min(2.8, 0.55 / Math.pow(Math.max(0.02, p.distanceAU), 0.48));
          p.collided = false;
          this.syncHud();
        }
        return;
      }
      if (dist >= 16 && dist <= maxRadius * 1.02) {
        this.builderHoverAU = normalizedToBuilderAU(dist / maxRadius);
      } else {
        this.builderHoverAU = null;
      }
      return;
    }

    if (this.pointerDownRowIndex !== null && this.pointerDownPos) {
      if (Math.abs(pos.y - this.pointerDownPos.y) > 10) {
        this.dragRowIndex = this.pointerDownRowIndex;
      }
      if (this.dragRowIndex !== null) {
        this.dragPointerY = pos.y;
        const hover = this.renderer.chartRowRects.find(
          (r) => pos.y >= r.y && pos.y <= r.y + r.h
        );
        this.dragHoverIndex = hover ? hover.index : null;
      }
    } else if (this.scrollDragStartY !== null) {
      const dy = this.scrollDragStartY - pos.y;
      this.scrollY = Math.max(0, Math.min(this.maxScrollY, this.scrollStartOffset + dy));
    }
  }

  private onPointerUp(_e: PointerEvent): void {
    if (this.builderDraggingId) {
      this.playSfx('snap');
      this.builderDraggingId = null;
      this.syncHud();
    }

    if (
      this.dragRowIndex !== null &&
      this.dragHoverIndex !== null &&
      this.dragRowIndex !== this.dragHoverIndex
    ) {
      const sysA = this.systemOrder[this.dragRowIndex];
      const sysB = this.systemOrder[this.dragHoverIndex];
      if (sysA && sysB) {
        this.playSfx('snap');
        this.compareAId = sysA.id;
        this.compareBId = sysB.id;
        this.setMode('compare');
        this.showToast(`Comparing ${sysA.name} vs ${sysB.name} side-by-side!`);
      }
    }

    this.pointerDownPos = null;
    this.pointerDownRowIndex = null;
    this.dragRowIndex = null;
    this.dragHoverIndex = null;
    this.scrollDragStartY = null;
  }

  private handleBuilderPointerDown(x: number, y: number): void {
    // 1. Check if clicking an existing planet to select & drag
    for (const hit of this.renderer.builderPlanetHits) {
      if (Math.hypot(x - hit.x, y - hit.y) <= hit.r) {
        this.playSfx('click');
        this.builderSelectedPlanetId = hit.id;
        this.builderDraggingId = hit.id;
        this.syncHud();
        return;
      }
    }

    // 2. Otherwise place a new planet at clicked orbital ring
    const { x: cx, y: cy, maxRadius } = this.renderer.builderCenter;
    const dist = Math.hypot(x - cx, y - cy);
    if (dist < 18 || dist > maxRadius * 1.03) return;

    if (this.builderPlanets.length >= 9) {
      this.playSfx('warn');
      this.showToast('Max 9 planets in the builder! Remove one to add another.');
      return;
    }

    const au = normalizedToBuilderAU(dist / maxRadius);
    const angle = Math.atan2(y - cy, x - cx);
    const planet = this.createBuilderPlanet(this.builderPaletteType, au, angle);
    this.builderPlanets.push(planet);
    this.builderSelectedPlanetId = planet.id;
    this.playSfx('place');
    navigator.vibrate?.(12);

    const report = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
    if (report.overall === 'unstable') {
      this.playSfx('warn');
    }
    this.syncHud();
  }

  // ---- Layout & Loop ----

  private handleResize(): void {
    this.renderer.resize(window.innerWidth, window.innerHeight);
  }

  private getCanvasInsets(): {
    topInset: number;
    bottomInset: number;
    leftInset: number;
    rightInset: number;
  } {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (this.screen === 'title') {
      return { topInset: 20, bottomInset: 20, leftInset: 16, rightInset: 16 };
    }
    const topInset = w < 720 ? 96 : 62;
    if (this.mode === 'builder') {
      if (w >= 860) {
        return { topInset, bottomInset: 16, leftInset: 16, rightInset: 332 };
      }
      return { topInset, bottomInset: Math.min(270, h * 0.42), leftInset: 12, rightInset: 12 };
    }
    if (this.mode === 'tutorial') {
      return { topInset, bottomInset: w < 640 ? 215 : 175, leftInset: 16, rightInset: 16 };
    }
    if (this.mode === 'compare') {
      return { topInset, bottomInset: w < 640 ? 128 : 98, leftInset: 16, rightInset: 16 };
    }
    // Chart mode
    return { topInset, bottomInset: w < 640 ? 205 : 168, leftInset: 16, rightInset: 16 };
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    this.simTime += clampedDt;

    // Smoothly interpolate Log <-> Linear scale
    const targetBlend = this.scaleMode === 'log' ? 1 : 0;
    this.logBlend += (targetBlend - this.logBlend) * Math.min(1, clampedDt * 8);

    // Toast timer
    if (this.toastTimer > 0) {
      this.toastTimer -= clampedDt;
      if (this.toastTimer <= 0) {
        this.toastMessage = null;
        this.syncHud();
      }
    }

    // Builder orbital motion
    const speedMult = this.builderSimRunning ? 4.8 : 0.7;
    const report = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
    for (const p of this.builderPlanets) {
      if (p.id !== this.builderDraggingId) {
        p.angle += p.angularSpeed * clampedDt * speedMult;
      }
      if (this.builderSimRunning && report.overall === 'unstable') {
        p.perturbation = Math.min(1, p.perturbation + clampedDt * 0.9);
      } else {
        p.perturbation = Math.max(0, p.perturbation - clampedDt * 2.5);
      }
    }

    if (this.builderSimRunning) {
      this.builderSimTestProgress += clampedDt * 0.55;
      if (this.builderSimTestProgress >= 1) {
        this.finishBuilderStabilityTest();
      }
    }

    // Update collision sparks
    for (let i = this.builderSparks.length - 1; i >= 0; i--) {
      const sp = this.builderSparks[i];
      sp.x += sp.vx * clampedDt;
      sp.y += sp.vy * clampedDt;
      sp.life -= clampedDt;
      if (sp.life <= 0) this.builderSparks.splice(i, 1);
    }

    this.pollGamepad();
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;
    if (this.screen === 'title' && pad.buttons[0]?.pressed) {
      this.startMission();
    }
  }

  private renderFrame(): void {
    const activeSystems =
      this.screen === 'playing' && this.mode === 'tutorial'
        ? [PRACTICE_SYSTEM, getSystemById('solar-system')]
        : this.systemOrder;

    const insets = this.getCanvasInsets();
    const builderReport = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
    const step = TUTORIAL_STEPS[Math.min(this.tutorialStep, TUTORIAL_STEPS.length - 1)];

    const ctxState: RenderContextState = {
      screen: this.screen,
      mode: this.mode,
      scaleMode: this.scaleMode,
      logBlend: this.logBlend,
      simTime: this.simTime,
      systems: activeSystems,
      selectedSystemId: this.selectedSystemId,
      selectedPlanetId: this.selectedPlanet?.id ?? null,
      compareA: getSystemById(this.compareAId),
      compareB: getSystemById(this.compareBId),
      classifiedSystems: this.save.classifiedSystems,
      scrollY: this.scrollY,
      maxScrollY: this.maxScrollY,
      dragRowIndex: this.dragRowIndex,
      dragPointerY: this.dragPointerY,
      dragHoverIndex: this.dragHoverIndex,
      tutorialHighlight: this.mode === 'tutorial' ? step?.targetHighlight ?? null : null,
      builderPlanets: this.builderPlanets,
      builderDiskMass: this.builderDiskMass,
      builderReport,
      builderSelectedPlanetId: this.builderSelectedPlanetId,
      builderHoverAU: this.builderHoverAU,
      builderDraggingId: this.builderDraggingId,
      builderSimTestProgress: this.builderSimTestProgress,
      builderSparks: this.builderSparks,
      ...insets,
    };

    this.renderer.render(ctxState);
    this.maxScrollY = ctxState.maxScrollY;
  }

  private syncHud(force = false): void {
    const builderReport = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
    const classifiedCount = Object.values(this.save.classifiedSystems).filter(Boolean).length;

    this.hud.render(
      {
        screen: this.screen,
        mode: this.mode,
        scaleMode: this.scaleMode,
        muted: this.audio.isMuted(),
        score: this.save.score,
        rank: computeRank(this.save.score),
        classifiedCount,
        totalRealExoSystems: REAL_SYSTEMS.length - 1, // 10 real exoplanet systems
        selectedSystem: getSystemById(this.selectedSystemId),
        selectedPlanet: this.selectedPlanet,
        compareA: getSystemById(this.compareAId),
        compareB: getSystemById(this.compareBId),
        classifiedSystems: this.save.classifiedSystems,
        classifyFeedback: this.classifyFeedback,
        tutorialStep: this.tutorialStep,
        tutorialCompleted: this.save.tutorialCompleted,
        builderDiskMass: this.builderDiskMass,
        builderPaletteType: this.builderPaletteType,
        builderPlanets: this.builderPlanets,
        builderReport,
        builderSelectedPlanetId: this.builderSelectedPlanetId,
        builderSimRunning: this.builderSimRunning,
        completedContracts: this.save.completedContracts,
        activeConcept: this.activeConcept,
        glossaryOpen: this.glossaryOpen,
        unlockedConcepts: this.save.unlockedConcepts,
        toastMessage: this.toastMessage,
      },
      force
    );
    this.updateWindowGameState();
  }

  private updateWindowGameState(): void {
    if (!window.game) return;
    const builderReport = evaluateSystemStability(this.builderPlanets, this.builderDiskMass);
    const classifiedCount = Object.values(this.save.classifiedSystems).filter(Boolean).length;
    window.game.state = {
      screen: this.screen,
      mode: this.mode,
      score: this.save.score,
      lives: 3,
      player: {
        rank: computeRank(this.save.score),
        classifiedCount,
        contractsCompleted: this.save.completedContracts.length,
        conceptsUnlocked: this.save.unlockedConcepts.length,
      },
      scaleMode: this.scaleMode,
      compareA: this.compareAId,
      compareB: this.compareBId,
      tutorialStep: this.tutorialStep,
      builderDiskMass: this.builderDiskMass,
      builderPlanetCount: this.builderPlanets.length,
      builderStability: builderReport.overall,
      muted: this.audio.isMuted(),
      activeModal: this.activeConcept
        ? this.activeConcept.id
        : this.glossaryOpen
        ? 'glossary'
        : null,
    };
  }

  private registerGameHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        mode: this.mode,
        score: 0,
        lives: 3,
        player: {
          rank: computeRank(0),
          classifiedCount: 0,
          contractsCompleted: 0,
          conceptsUnlocked: 1,
        },
        scaleMode: this.scaleMode,
        compareA: this.compareAId,
        compareB: this.compareBId,
        tutorialStep: this.tutorialStep,
        builderDiskMass: this.builderDiskMass,
        builderPlanetCount: this.builderPlanets.length,
        builderStability: 'stable',
        muted: false,
        activeModal: null,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.renderFrame();
        this.updateWindowGameState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      setMode: (mode: GameMode) => {
        if (this.screen === 'title') this.screen = 'playing';
        this.setMode(mode);
      },
      startMission: () => this.startMission(),
    };
  }

  private loop(ts: number): void {
    const dt = this.lastTimestamp ? (ts - this.lastTimestamp) / 1000 : 1 / 60;
    this.lastTimestamp = ts;
    this.stepSimulation(dt);
    this.renderFrame();
    this.rafId = requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.audio.dispose();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new StarSystemBlueprintsGame();
});
