import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { ClimateSimulation } from './climate';
import { BADGES } from './education';
import { ExoplanetRenderer } from './renderer';
import { BadgeId, ConceptId, ScreenState, SimParams } from './types';
import { LabUI } from './ui';

interface PersistedProgress {
  badges: BadgeId[];
  seenConcepts: ConceptId[];
  tutorialCompleted: boolean;
}

const STORAGE_KEY = 'exoplanet_tilt_lab_v1';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline @font-face fonts to be ready for crisp Canvas text
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((r) => window.setTimeout(r, 400)),
    ]);
  }

  const canvas = document.getElementById('sim-canvas') as HTMLCanvasElement;
  const uiRoot = document.getElementById('ui-root') as HTMLElement;

  const sim = new ClimateSimulation();
  const renderer = new ExoplanetRenderer(canvas);

  const audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.65,
    muteStorageKey: 'exoplanet_tilt_lab_mute',
    defaultSfxMinGapMs: 45,
  });

  // Load audio assets asynchronously (non-blocking)
  void audio.load({
    bgm: 'assets/audio/ambient_cosmos.mp3',
    tick: 'assets/audio/sfx_tick.wav',
    click: 'assets/audio/sfx_click.wav',
    badge: 'assets/audio/sfx_badge.wav',
    flare: 'assets/audio/sfx_flare.wav',
    storm: 'assets/audio/sfx_storm.wav',
    ring: 'assets/audio/sfx_ring.wav',
    wobble: 'assets/audio/sfx_wobble.wav',
  });

  let screen: ScreenState = 'title';
  let activeConcept: ConceptId | null = null;
  let audioStarted = false;
  let timeSec = 0;

  const unlockedBadges = new Set<BadgeId>();
  const seenConcepts = new Set<ConceptId>();
  let tutorialCompleted = false;

  // Hydrate saved progress safely
  try {
    const saved = await loadState<PersistedProgress>(STORAGE_KEY, {
      badges: [],
      seenConcepts: [],
      tutorialCompleted: false,
    });
    if (Array.isArray(saved.badges)) {
      saved.badges.forEach((b) => unlockedBadges.add(b));
    }
    if (Array.isArray(saved.seenConcepts)) {
      saved.seenConcepts.forEach((c) => seenConcepts.add(c));
    }
    tutorialCompleted = Boolean(saved.tutorialCompleted);
  } catch {
    // Fallback to clean state
  }

  const persist = () => {
    void saveState<PersistedProgress>(STORAGE_KEY, {
      badges: Array.from(unlockedBadges),
      seenConcepts: Array.from(seenConcepts),
      tutorialCompleted,
    });
  };

  const ensureAudioUnlocked = () => {
    audio.unlock();
    if (!audioStarted) {
      audioStarted = true;
      audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 700 });
    }
  };

  const maybeTriggerConcept = (id?: ConceptId) => {
    if (!id || screen !== 'playing' || activeConcept !== null || seenConcepts.has(id)) return;
    seenConcepts.add(id);
    activeConcept = id;
    ui.showConcept(id);
    persist();
  };

  const ui = new LabUI(uiRoot, {
    onStartLab: () => {
      ensureAudioUnlocked();
      if (!tutorialCompleted) {
        screen = 'tutorial';
        ui.tutorialStep = 0;
        ui.setScreen('tutorial');
      } else {
        screen = 'playing';
        ui.setScreen('playing');
      }
      syncGameHandle();
    },
    onFinishTutorial: () => {
      ensureAudioUnlocked();
      tutorialCompleted = true;
      screen = 'playing';
      ui.setScreen('playing');
      persist();
      syncGameHandle();
    },
    onParamChange: (partial: Partial<SimParams>, triggerConcept?: ConceptId) => {
      ensureAudioUnlocked();
      const prevRing = sim.params.ringDensity;
      Object.assign(sim.params, partial);
      ui.syncControls(sim.params);

      if (partial.ringDensity !== undefined && prevRing < 0.05 && partial.ringDensity >= 0.05) {
        audio.playSfx('ring', { volume: 0.55 });
      }
      if (triggerConcept) {
        maybeTriggerConcept(triggerConcept);
      }
      syncGameHandle();
    },
    onReset: () => {
      ensureAudioUnlocked();
      sim.reset();
      ui.syncControls(sim.params);
      ui.syncTelemetry(sim.snapshot);
      syncGameHandle();
    },
    onToggleMute: () => {
      ensureAudioUnlocked();
      const nextMuted = audio.toggleMute();
      ui.setMuted(nextMuted);
    },
    onDismissConcept: () => {
      activeConcept = null;
      ui.showConcept(null);
      syncGameHandle();
    },
    onOpenTutorial: () => {
      ensureAudioUnlocked();
      screen = 'tutorial';
      ui.setScreen('tutorial');
      syncGameHandle();
    },
    onClickSfx: () => {
      ensureAudioUnlocked();
      audio.playSfx('click', { volume: 0.55 });
    },
    onTickSfx: () => {
      ensureAudioUnlocked();
      audio.playSfx('tick', { volume: 0.35, minGapMs: 55 });
    },
  });

  ui.setScreen('title');
  ui.syncControls(sim.params);
  ui.syncTelemetry(sim.snapshot);
  ui.syncBadges(unlockedBadges);
  ui.setMuted(audio.isMuted());

  // Handle viewport resize cleanly
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);

  // Keyboard shortcuts (Space: Play/Pause or Launch, Enter: Launch, Escape: dismiss modal)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      if (screen === 'title') {
        e.preventDefault();
        ensureAudioUnlocked();
        screen = tutorialCompleted ? 'playing' : 'tutorial';
        ui.setScreen(screen);
        syncGameHandle();
        return;
      }
      if (e.code === 'Space' && screen === 'playing' && !activeConcept) {
        e.preventDefault();
        sim.params.paused = !sim.params.paused;
        ui.syncControls(sim.params);
        syncGameHandle();
      }
    } else if (e.code === 'Escape') {
      if (activeConcept) {
        activeConcept = null;
        ui.showConcept(null);
        syncGameHandle();
      } else if (screen === 'tutorial') {
        tutorialCompleted = true;
        screen = 'playing';
        ui.setScreen('playing');
        persist();
        syncGameHandle();
      }
    }
  });

  const stepSimulation = (dt: number) => {
    timeSec += dt;

    // Gentle live globe rotation on title screen; full physics during gameplay (paused while concept pop-up is open)
    const simDt = screen === 'playing' && activeConcept === null ? dt : screen === 'title' ? dt * 0.45 : 0;
    if (simDt > 0) {
      const events = sim.step(simDt);

      if (screen === 'playing') {
        if (events.flareStarted) {
          audio.playSfx('flare', { volume: 0.6 });
          maybeTriggerConcept('stellar_flare');
        }
        if (events.stormStarted) {
          audio.playSfx('storm', { volume: 0.5 });
          maybeTriggerConcept('super_storm');
        }
        if (events.wobbleStarted) {
          audio.playSfx('wobble', { volume: 0.55 });
          maybeTriggerConcept('chaotic_wobble');
        }

        let badgeChanged = false;
        for (const bId of events.unlockedBadges) {
          if (!unlockedBadges.has(bId)) {
            unlockedBadges.add(bId);
            badgeChanged = true;
            audio.playSfx('badge', { volume: 0.72 });
            ui.showBadgeToast(bId);
          }
        }
        if (badgeChanged) {
          ui.syncBadges(unlockedBadges);
          persist();
        }
      }
    }

    ui.syncTelemetry(sim.snapshot);
    renderer.render(sim.snapshot, sim.params, timeSec, screen === 'title');
    if (screen === 'tutorial') {
      ui.renderTutorialAnimation(timeSec);
    }
    syncGameHandle();
  };

  const syncGameHandle = () => {
    if (!window.game) return;
    const s = sim.snapshot;
    const p = sim.params;
    window.game.state = {
      screen,
      score: unlockedBadges.size * 100 + Math.round(s.stabilityScore),
      badgesUnlocked: unlockedBadges.size,
      totalBadges: BADGES.length,
      axialTilt: p.axialTilt,
      effectiveTilt: Number(s.effectiveTilt.toFixed(1)),
      eccentricity: p.eccentricity,
      oceanCapacity: p.oceanCapacity,
      ringDensity: p.ringDensity,
      hasMoon: p.hasMoon,
      northPoleTemp: Math.round(s.northPoleTemp),
      equatorTemp: Math.round(s.equatorTemp),
      southPoleTemp: Math.round(s.southPoleTemp),
      habitablePercent: Math.round(s.habitablePercent),
      stabilityScore: Math.round(s.stabilityScore),
      flarePhase: s.flarePhase,
      stormIntensity: Number(s.stormIntensity.toFixed(2)),
      paused: p.paused,
      tutorialStep: ui.tutorialStep,
      activeConcept,
    };
  };

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    state: {
      screen: 'title',
      score: 0,
      badgesUnlocked: 0,
      totalBadges: BADGES.length,
      axialTilt: sim.params.axialTilt,
      effectiveTilt: sim.snapshot.effectiveTilt,
      eccentricity: sim.params.eccentricity,
      oceanCapacity: sim.params.oceanCapacity,
      ringDensity: sim.params.ringDensity,
      hasMoon: sim.params.hasMoon,
      northPoleTemp: Math.round(sim.snapshot.northPoleTemp),
      equatorTemp: Math.round(sim.snapshot.equatorTemp),
      southPoleTemp: Math.round(sim.snapshot.southPoleTemp),
      habitablePercent: Math.round(sim.snapshot.habitablePercent),
      stabilityScore: Math.round(sim.snapshot.stabilityScore),
      flarePhase: sim.snapshot.flarePhase,
      stormIntensity: sim.snapshot.stormIntensity,
      paused: sim.params.paused,
      tutorialStep: 0,
      activeConcept: null,
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.04));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stepSimulation(dt);
      }
    },
    pause() {
      sim.params.paused = true;
      ui.syncControls(sim.params);
      syncGameHandle();
    },
    resume() {
      sim.params.paused = false;
      ui.syncControls(sim.params);
      syncGameHandle();
    },
    setParams(partial: Partial<SimParams>) {
      Object.assign(sim.params, partial);
      ui.syncControls(sim.params);
      syncGameHandle();
    },
    startLab() {
      screen = 'playing';
      tutorialCompleted = true;
      ui.setScreen('playing');
      syncGameHandle();
    },
    skipTutorial() {
      tutorialCompleted = true;
      screen = 'playing';
      ui.setScreen('playing');
      syncGameHandle();
    },
    triggerFlare() {
      sim.triggerFlareNow();
    },
  };
  syncGameHandle();

  // Main 60fps loop
  let lastTs = performance.now();
  const loop = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    stepSimulation(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

void bootstrap();
