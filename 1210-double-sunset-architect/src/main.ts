import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundController } from './audio';
import { OrbitalRenderer } from './renderer';
import { OrbitalSimulation } from './sim';
import {
  ConceptId,
  PlanetKind,
  PresetId,
  SaveData,
  ScreenState,
  ToolId,
} from './types';
import { GameUI } from './ui';

const SAVE_KEY = 'double_sunset_architect_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  researchPoints: 25,
  stellarData: 0,
  unlockedPresets: ['kepler16'],
  unlockedTools: [],
  discoveredConcepts: ['barycenter', 'kepler_16b'],
  tutorialCompleted: false,
  totalPlanetsPlaced: 0,
  totalEclipsesObserved: 0,
  totalEjections: 0,
  bestStableCount: 0,
  muted: false,
};

async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  return {
    ...structuredClone(DEFAULT_SAVE),
    ...raw,
    researchPoints: Number.isFinite(raw.researchPoints)
      ? Math.max(0, raw.researchPoints!)
      : DEFAULT_SAVE.researchPoints,
    stellarData: Number.isFinite(raw.stellarData)
      ? Math.max(0, raw.stellarData!)
      : DEFAULT_SAVE.stellarData,
    unlockedPresets: Array.isArray(raw.unlockedPresets)
      ? (raw.unlockedPresets as PresetId[])
      : [...DEFAULT_SAVE.unlockedPresets],
    unlockedTools: Array.isArray(raw.unlockedTools)
      ? (raw.unlockedTools as ToolId[])
      : [...DEFAULT_SAVE.unlockedTools],
    discoveredConcepts: Array.isArray(raw.discoveredConcepts)
      ? (raw.discoveredConcepts as ConceptId[])
      : [...DEFAULT_SAVE.discoveredConcepts],
    tutorialCompleted: Boolean(raw.tutorialCompleted),
    totalPlanetsPlaced: Number.isFinite(raw.totalPlanetsPlaced) ? raw.totalPlanetsPlaced! : 0,
    totalEclipsesObserved: Number.isFinite(raw.totalEclipsesObserved)
      ? raw.totalEclipsesObserved!
      : 0,
    totalEjections: Number.isFinite(raw.totalEjections) ? raw.totalEjections! : 0,
    bestStableCount: Number.isFinite(raw.bestStableCount) ? raw.bestStableCount! : 0,
    muted: Boolean(raw.muted),
  };
}

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas labels render cleanly
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 400)),
    ]);
  } catch {
    // Fallback gracefully
  }

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  if (!canvas) throw new Error('Missing #game-canvas');

  const saved = await hydrateSave();
  const sound = new SoundController(saved.muted);
  void sound.init();

  let screen: ScreenState = 'title';
  let draggingFromDock = false;
  let dragKind: PlanetKind = 'gas';
  let ui: GameUI;
  let persistCheckpoint = (): void => {};

  const sim = new OrbitalSimulation({
    onConceptTrigger: (concept) => {
      ui?.queueConceptPopup(concept);
      persistCheckpoint();
    },
    onEclipseStart: () => {
      if (screen === 'playing') {
        sound.playEclipsePulse();
      }
    },
    onChaoticWarning: () => {
      if (screen === 'playing') {
        sound.playWarningAlarm();
      }
    },
    onPlanetEjected: () => {
      if (screen === 'playing') {
        sound.playEjectionWhoosh();
      }
      persistCheckpoint();
    },
    onPlanetPlaced: (planet) => {
      if (screen === 'playing') {
        sound.playPlacePlanet(planet.zone !== 'chaotic');
        navigator.vibrate?.(planet.zone !== 'chaotic' ? 14 : [20, 35, 20]);
      }
      ui?.notifyPlanetPlacedForTutorial();
      persistCheckpoint();
    },
    onResearchTick: () => {
      if (screen === 'playing') {
        sound.playResearchTick();
      }
    },
  });

  // Apply hydrated save data
  sim.researchPoints = saved.researchPoints;
  sim.stellarData = saved.stellarData;
  sim.unlockedPresets = new Set<PresetId>(saved.unlockedPresets);
  sim.unlockedPresets.add('kepler16');
  sim.unlockedTools = new Set<ToolId>(saved.unlockedTools);
  sim.discoveredConcepts = new Set<ConceptId>(saved.discoveredConcepts);
  sim.totalPlanetsPlaced = saved.totalPlanetsPlaced;
  sim.totalEclipsesObserved = saved.totalEclipsesObserved;
  sim.totalEjections = saved.totalEjections;
  sim.bestStableCount = saved.bestStableCount;
  if (sim.unlockedTools.has('habitable_zone')) {
    sim.showHabitableZone = true;
  }

  // Place one scenic demo planet while on the title screen so the live backdrop shines
  const demoPlanet = sim.placePlanet(1.05, -0.35, 'gas');
  if (demoPlanet) {
    // Keep tutorial stats clean for the demo planet
    sim.totalPlanetsPlaced = saved.totalPlanetsPlaced;
  }

  const renderer = new OrbitalRenderer(canvas);

  const buildSaveSnapshot = (): SaveData => ({
    schemaVersion: 1,
    researchPoints: Math.round(sim.researchPoints * 10) / 10,
    stellarData: Math.round(sim.stellarData),
    unlockedPresets: Array.from(sim.unlockedPresets),
    unlockedTools: Array.from(sim.unlockedTools),
    discoveredConcepts: Array.from(sim.discoveredConcepts),
    tutorialCompleted: ui ? ui.tutorialCompleted : saved.tutorialCompleted,
    totalPlanetsPlaced: sim.totalPlanetsPlaced,
    totalEclipsesObserved: sim.totalEclipsesObserved,
    totalEjections: sim.totalEjections,
    bestStableCount: sim.bestStableCount,
    muted: sound.isMuted(),
  });

  persistCheckpoint = (): void => {
    void saveState(SAVE_KEY, buildSaveSnapshot());
  };

  registerAutoSave(() => ({ [SAVE_KEY]: buildSaveSnapshot() }), {
    intervalMs: 10000,
    key: SAVE_KEY,
  });

  const startMission = (): void => {
    sound.unlockAndStartBgm();
    sound.playUiClick();
    if (screen === 'title') {
      screen = 'playing';
      // Clear demo planet if player is starting fresh tutorial
      if (!saved.tutorialCompleted && sim.planets.length === 1) {
        sim.planets = [];
        sim.selectedPlanetId = null;
      }
      ui.showTitle(false);
      ui.startTutorialIfNeeded(saved.tutorialCompleted);
      ui.updateHud(sound.isMuted());
    }
  };

  ui = new GameUI(sim, {
    onStartMission: startMission,
    onSelectPlanetKind: (kind) => {
      dragKind = kind;
    },
    onTogglePause: () => {
      sim.paused = !sim.paused;
    },
    onSetSpeed: (speed) => {
      sim.paused = false;
      sim.speed = speed;
    },
    onSelectPreset: (id) => {
      if (sim.unlockedPresets.has(id)) {
        sim.setPreset(id);
        persistCheckpoint();
      }
    },
    onUnlockPreset: (id) => {
      if (sim.unlockPreset(id)) {
        sound.playUnlockFanfare();
        sim.setPreset(id);
        persistCheckpoint();
      }
    },
    onUnlockTool: (id) => {
      if (sim.unlockTool(id)) {
        sound.playUnlockFanfare();
        persistCheckpoint();
      }
    },
    onToggleZones: () => {
      sim.showStabilityZones = !sim.showStabilityZones;
    },
    onToggleHabitable: () => {
      sim.showHabitableZone = !sim.showHabitableZone;
    },
    onSeparationChange: (val) => {
      sim.setSeparationAU(val);
    },
    onRemoveSelectedPlanet: () => {
      if (sim.selectedPlanetId != null) {
        sim.removePlanet(sim.selectedPlanetId);
      }
    },
    onToggleMute: () => {
      sound.toggleMute();
      persistCheckpoint();
    },
    onClearSystem: () => {
      sim.planets = [];
      sim.selectedPlanetId = null;
    },
    onTutorialStepChange: (_step, completed) => {
      if (completed) {
        saved.tutorialCompleted = true;
        persistCheckpoint();
      }
    },
    onUiClick: () => {
      sound.unlockAndStartBgm();
      sound.playUiClick();
    },
  });

  ui.showTitle(true);

  // Resize handling
  const handleResize = (): void => {
    renderer.resize(window.innerWidth, window.innerHeight);
  };
  handleResize();
  window.addEventListener('resize', handleResize);

  // Canvas & Drag-and-Drop Pointer Interactions
  const getCanvasCoords = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    return renderer.screenToWorld(sim, clientX - rect.left, clientY - rect.top);
  };

  // Drag directly from planet cards onto the canvas
  document.querySelectorAll<HTMLButtonElement>('[data-planet-kind]').forEach((card) => {
    card.addEventListener('pointerdown', (e) => {
      if (screen !== 'playing') return;
      sound.unlockAndStartBgm();
      const kind = card.dataset.planetKind as PlanetKind;
      dragKind = kind;
      ui.setSelectedPlanetKind(kind);
      draggingFromDock = true;
      const world = getCanvasCoords(e.clientX, e.clientY);
      sim.updatePreview(true, world.x, world.y, dragKind);
    });
  });

  window.addEventListener('pointermove', (e) => {
    if (screen !== 'playing') return;
    if (draggingFromDock) {
      const world = getCanvasCoords(e.clientX, e.clientY);
      sim.updatePreview(true, world.x, world.y, dragKind);
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!draggingFromDock) return;
    draggingFromDock = false;
    sim.updatePreview(false, 0, 0, dragKind);

    if (screen !== 'playing') return;
    // Only place if released over the canvas (not still inside the bottom dock)
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (target === canvas) {
      const world = getCanvasCoords(e.clientX, e.clientY);
      sim.placePlanet(world.x, world.y, dragKind);
    }
  });

  // Direct hover preview & click-to-place or click-to-select on canvas
  canvas.addEventListener('pointermove', (e) => {
    if (screen !== 'playing' || draggingFromDock) return;
    if (e.pointerType === 'mouse') {
      const world = getCanvasCoords(e.clientX, e.clientY);
      sim.updatePreview(true, world.x, world.y, ui.selectedKind);
    }
  });

  canvas.addEventListener('pointerleave', () => {
    if (!draggingFromDock) {
      sim.updatePreview(false, 0, 0, ui.selectedKind);
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (screen !== 'playing') return;
    sound.unlockAndStartBgm();
    const world = getCanvasCoords(e.clientX, e.clientY);
    // First check if user clicked an existing planet to inspect its telemetry
    const hitRadiusAU = 24 / renderer.getScale(sim);
    const existing = sim.selectPlanetAt(world.x, world.y, hitRadiusAU);
    if (existing) {
      sound.playUiClick();
      return;
    }
    // Otherwise launch a new planet into orbit!
    sim.placePlanet(world.x, world.y, ui.selectedKind);
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startMission();
      return;
    }
    if (screen !== 'playing') return;
    if (e.key === ' ') {
      e.preventDefault();
      sim.paused = !sim.paused;
    } else if (e.key === '1') {
      sim.paused = false;
      sim.speed = 1;
    } else if (e.key === '2') {
      sim.paused = false;
      sim.speed = 2;
    } else if (e.key === '3' || e.key === '5') {
      sim.paused = false;
      sim.speed = 5;
    } else if (e.key === 'g' || e.key === 'G') {
      ui.openFieldGuide(true);
    } else if (e.key === 'Escape') {
      ui.openFieldGuide(false);
      ui.openLabModal(false);
    }
  });

  // Main animation loop
  let lastTime = performance.now();
  let hudAccum = 0;

  const tick = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    sim.step(dt);
    renderer.render(sim, dt);

    hudAccum += dt;
    if (hudAccum >= 0.08) {
      hudAccum = 0;
      if (screen === 'playing') {
        ui.updateHud(sound.isMuted());
      }
    }

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Expose deterministic window.game handle for pf-playtest & pf-inspect
  const buildState = () => {
    const stableCount = sim.planets.filter((p) => p.zone !== 'chaotic' && !p.ejected).length;
    const chaoticCount = sim.planets.filter((p) => p.zone === 'chaotic' && !p.ejected).length;
    return {
      screen,
      score: Math.floor(sim.stellarData),
      researchPoints: Math.floor(sim.researchPoints),
      stellarData: Math.floor(sim.stellarData),
      lives: 3,
      preset: sim.preset.id,
      speed: sim.speed,
      paused: sim.paused,
      planetCount: sim.planets.length,
      stableCount,
      chaoticCount,
      eclipseActive: sim.eclipseActive,
      tutorialStep: ui.tutorialStep,
      tutorialCompleted: ui.tutorialCompleted,
      player: {
        x: 0,
        y: 0,
        selectedPlanetId: sim.selectedPlanetId,
      },
    };
  };

  window.game = {
    get state() {
      return buildState();
    },
    sim(seconds: number) {
      const stepDt = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / stepDt));
      for (let i = 0; i < steps; i++) {
        sim.step(stepDt);
      }
      renderer.render(sim, stepDt);
      if (screen === 'playing') {
        ui.updateHud(sound.isMuted());
      }
    },
    pause() {
      sim.paused = true;
      ui.updateHud(sound.isMuted());
    },
    resume() {
      sim.paused = false;
      ui.updateHud(sound.isMuted());
    },
    startMission,
    placePlanetAt(xAU: number, yAU: number, kind?: PlanetKind) {
      const p = sim.placePlanet(xAU, yAU, kind ?? ui.selectedKind);
      ui.updateHud(sound.isMuted());
      return p ? p.id : null;
    },
    setPreset(id: PresetId) {
      sim.unlockedPresets.add(id);
      sim.setPreset(id);
      ui.updateHud(sound.isMuted());
    },
    setSpeed(speed: number) {
      sim.paused = false;
      sim.speed = speed;
      ui.updateHud(sound.isMuted());
    },
    openFieldGuide(open: boolean) {
      ui.openFieldGuide(open);
    },
    skipTutorial() {
      ui.completeTutorial();
    },
  };
}

void bootstrap();
