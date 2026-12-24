import Phaser from 'phaser';
import type { ClimateDials, ClimateRegime, GameHandle, LoggedDataPoint, PersistentLabSave, StarId } from './types';
import { STARS } from './data/stars';
import { CONCEPTS } from './data/concepts';
import { BADGES } from './data/badges';
import { ClimateSimulation } from './sim/climateModel';
import { LabScene } from './scenes/LabScene';
import { LabUi } from './ui/labUi';
import { LabAudio } from './audio/labAudio';
import { attachLabAutoSave, DEFAULT_LAB_SAVE, loadLabSave, persistLabSave } from './state/labStorage';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // ignore
  }

  const audio = new LabAudio();
  void audio.preload();

  let save: PersistentLabSave = structuredClone(DEFAULT_LAB_SAVE);
  let activeStarId: StarId = 'g_star';
  let dials: ClimateDials = { ...STARS.g_star.defaultDials };
  const sim = new ClimateSimulation(STARS.g_star, dials);

  let screen: 'title' | 'playing' | 'gameover' = 'title';
  let paused = false;
  let lastAlert: 'none' | 'ice' | 'steam' = 'none';
  let conceptCooldown = 0;

  const scene = new LabScene();

  const awardBadge = (badgeId: string): void => {
    if (save.earnedBadges.includes(badgeId)) return;
    save.earnedBadges.push(badgeId);
    const def = BADGES.find((b) => b.id === badgeId);
    audio.playBadgeUnlock();
    ui.showToast(`Badge Earned: ${def ? `${def.icon} ${def.title}` : badgeId}`);
    ui.renderStars(activeStarId, save);
    void persistLabSave(save);
  };

  const triggerConcept = (conceptId: string): void => {
    if (screen !== 'playing' || ui.isModalOpen() || ui.tutorialStep >= 0 || conceptCooldown > 0) return;
    if (save.seenConcepts.includes(conceptId)) return;
    const entry = CONCEPTS[conceptId];
    if (!entry) return;
    save.seenConcepts.push(conceptId);
    conceptCooldown = 4.0;
    ui.openConceptModal(entry);
    void persistLabSave(save);
  };

  const checkProgress = (): void => {
    const snap = sim.lastSnapshot;

    // Habitable streak badge + multi-star tracking
    if (snap.habitableStreakSec >= 8.0) {
      awardBadge('ridge_walker');
      if (!save.habitableStars.includes(activeStarId)) {
        save.habitableStars.push(activeStarId);
        void persistLabSave(save);
      }
      if (save.habitableStars.length >= 3) {
        awardBadge('multi_star');
      }
      triggerConcept('habitable_ridge');
    }

    // Runaway alerts & badges
    if (snap.runawayAlert !== lastAlert) {
      if (snap.runawayAlert === 'ice' || snap.runawayAlert === 'steam') {
        audio.playTippingAlert(snap.runawayAlert);
        triggerConcept('positive_feedback');
      }
      lastAlert = snap.runawayAlert;
    }

    if (snap.tempC <= -35 && snap.iceFraction >= 0.9) {
      awardBadge('snowball_explorer');
      triggerConcept('snowball_tipping');
    }

    if (snap.tempC >= 95 && snap.vaporFraction >= 0.85) {
      awardBadge('venus_explorer');
      triggerConcept('venus_tipping');
    }
  };

  const selectStar = (starId: StarId): void => {
    if (!(starId in STARS)) return;
    activeStarId = starId;
    save.activeStarId = starId;
    dials = { ...STARS[starId].defaultDials };
    sim.reset(STARS[starId], dials);
    lastAlert = 'none';
    ui.syncDials(dials);
    ui.renderStars(activeStarId, save);
    ui.updateTelemetry(sim.lastSnapshot);
    audio.playClick(620);
    ui.showToast(`Loaded ${STARS[starId].name} (${STARS[starId].spectralClass})`);
    void persistLabSave(save);
  };

  const resetPlanet = (): void => {
    dials = { ...STARS[activeStarId].defaultDials };
    sim.reset(STARS[activeStarId], dials);
    lastAlert = 'none';
    ui.syncDials(dials);
    ui.updateTelemetry(sim.lastSnapshot);
    audio.playReset();
    ui.showToast('Planet reset to Habitable Ridge');
  };

  const logPoint = (): void => {
    const snap = sim.lastSnapshot;
    const labelMap: Record<ClimateRegime, string> = {
      snowball: 'Snowball Freeze',
      freezing_cliff: 'Outer Freezing Cliff',
      habitable: 'Habitable Ridge',
      boiling_cliff: 'Inner Boiling Cliff',
      venus: 'Runaway Venus',
    };
    const pt: LoggedDataPoint = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      starId: activeStarId,
      insolationPct: Math.round(dials.insolationPct),
      iceAlbedoPct: Math.round(dials.iceAlbedoPct),
      vaporOpacityPct: Math.round(dials.vaporOpacityPct),
      tempC: Number(snap.tempC.toFixed(1)),
      regime: snap.regime,
      label: labelMap[snap.regime],
    };
    save.loggedPoints.push(pt);
    if (save.loggedPoints.length > 30) save.loggedPoints.shift();
    audio.playLogData();
    ui.showToast(`Logged: ${pt.label} (${pt.tempC >= 0 ? '+' : ''}${pt.tempC}°C)`);

    if (snap.tempC >= -10 && snap.tempC <= 4) {
      awardBadge('outer_cliff');
    }
    if (snap.tempC >= 36 && snap.tempC <= 62) {
      awardBadge('inner_cliff');
    }
    void persistLabSave(save);
  };

  const ui = new LabUi({
    onStartLab: () => {
      screen = 'playing';
      paused = false;
      audio.unlockAndStart();
      audio.playClick(580);
      if (!save.tutorialCompleted) {
        ui.startTutorial();
      }
    },
    onDialsChange: (nextDials, changedKey) => {
      audio.unlockAndStart();
      dials = nextDials;
      const norm =
        changedKey === 'insolationPct'
          ? (dials.insolationPct - 65) / 90
          : changedKey === 'iceAlbedoPct'
          ? (dials.iceAlbedoPct - 42) / 43
          : (dials.vaporOpacityPct - 25) / 65;
      audio.playSliderTick(norm);

      if (changedKey === 'iceAlbedoPct') {
        triggerConcept('albedo');
      } else if (changedKey === 'vaporOpacityPct') {
        triggerConcept('greenhouse');
      }
    },
    onReset: () => {
      audio.unlockAndStart();
      resetPlanet();
    },
    onLogPoint: () => {
      audio.unlockAndStart();
      logPoint();
    },
    onSelectStar: (id) => {
      audio.unlockAndStart();
      selectStar(id);
    },
    onToggleMute: () => {
      audio.unlockAndStart();
      return audio.toggleMute();
    },
    onPauseChange: (isPaused) => {
      paused = isPaused;
    },
    onTutorialComplete: () => {
      save.tutorialCompleted = true;
      void persistLabSave(save);
    },
  });

  const stepSimulation = (dtSec: number): void => {
    if (conceptCooldown > 0) conceptCooldown = Math.max(0, conceptCooldown - dtSec);
    if (screen === 'playing' && !paused) {
      sim.step(dtSec, STARS[activeStarId], dials);
      ui.updateTelemetry(sim.lastSnapshot);
      audio.updateClimateTone(sim.lastSnapshot, true);
      checkProgress();
    } else {
      audio.updateClimateTone(sim.lastSnapshot, false);
    }
    syncWindowHandle();
  };

  scene.bindCallbacks({
    onReady: () => {
      ui.syncDials(dials);
      ui.renderStars(activeStarId, save);
      ui.updateTelemetry(sim.lastSnapshot);
    },
    onTick: (dtSec) => {
      stepSimulation(dtSec);
    },
    getState: () => ({
      star: STARS[activeStarId],
      dials,
      snapshot: sim.lastSnapshot,
      loggedPoints: save.loggedPoints,
      isPlaying: screen === 'playing',
    }),
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#060b18',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Load persisted player progress asynchronously
  loadLabSave().then((loaded) => {
    save = loaded;
    const starCfg = STARS[save.activeStarId];
    if (starCfg && save.earnedBadges.length >= starCfg.unlockBadgesRequired) {
      activeStarId = save.activeStarId;
    } else {
      activeStarId = 'g_star';
    }
    dials = { ...STARS[activeStarId].defaultDials };
    sim.reset(STARS[activeStarId], dials);
    ui.syncDials(dials);
    ui.renderStars(activeStarId, save);
    ui.updateTelemetry(sim.lastSnapshot);
    ui.setMuteLabel(audio.isMuted());
    syncWindowHandle();
  });

  attachLabAutoSave(() => save);

  // Keyboard shortcuts for quick lab experimentation
  window.addEventListener('keydown', (e) => {
    if (screen !== 'playing') {
      if (e.code === 'Enter' || e.code === 'Space') {
        ui.hideTitle();
        screen = 'playing';
        audio.unlockAndStart();
        if (!save.tutorialCompleted) ui.startTutorial();
      }
      return;
    }
    if (e.code === 'KeyR') {
      resetPlanet();
    } else if (e.code === 'KeyL') {
      logPoint();
    } else if (e.code === 'Escape' && ui.isModalOpen()) {
      ui.closeModal();
    }
  });

  const handle: GameHandle = {
    state: {
      screen,
      score: 0,
      lives: 1,
      starId: activeStarId,
      tempC: sim.tempC,
      regime: sim.lastSnapshot.regime,
      badgesEarned: 0,
      loggedCount: 0,
      tutorialStep: ui.tutorialStep,
      paused,
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stepSimulation(dt);
      }
    },
    pause(): void {
      paused = true;
      syncWindowHandle();
    },
    resume(): void {
      paused = false;
      syncWindowHandle();
    },
    setDials(partial: Partial<ClimateDials>): void {
      dials = { ...dials, ...partial };
      ui.syncDials(dials);
      syncWindowHandle();
    },
    resetPlanet,
    selectStar,
    logPoint,
  };

  function syncWindowHandle(): void {
    handle.state.screen = screen;
    handle.state.score = save.earnedBadges.length * 100 + save.loggedPoints.length * 25;
    handle.state.starId = activeStarId;
    handle.state.tempC = Number(sim.tempC.toFixed(2));
    handle.state.regime = sim.lastSnapshot.regime;
    handle.state.badgesEarned = save.earnedBadges.length;
    handle.state.loggedCount = save.loggedPoints.length;
    handle.state.tutorialStep = ui.tutorialStep;
    handle.state.paused = paused;
  }

  window.game = handle;
}

void boot();
