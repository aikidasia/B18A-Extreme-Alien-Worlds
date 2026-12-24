import * as THREE from 'three';
import EventEmitter from 'eventemitter3';
import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import {
  MAX_EPOCH_MYR,
  MIN_EPOCH_MYR,
  ROGUE_STARS,
  computeStarWorldPosition,
} from '../data/stars';
import {
  EDUCATIONAL_CONCEPTS,
  TUTORIAL_STEPS,
  UPGRADE_CONFIGS,
} from '../data/education';
import type {
  GameSnapshot,
  RogueStarRuntime,
  ScreenState,
  SlowMoHighlight,
  UpgradeId,
} from '../types';
import { SpaceScene } from '../scene/SpaceScene';

const BASE_SPEED_STEPS = [
  { myrPerSec: 0.04, label: '0.25x' },
  { myrPerSec: 0.14, label: '1x' },
  { myrPerSec: 0.36, label: '3x' },
  { myrPerSec: 0.72, label: '6x' },
  { myrPerSec: 1.2, label: '10x' },
  { myrPerSec: 1.9, label: '16x' },
];

export class GameController extends EventEmitter {
  public readonly spaceScene: SpaceScene;
  public readonly audio: AudioManager;
  public readonly stars: RogueStarRuntime[] = [];

  private readonly timer = new THREE.Timer();
  private rafId: number | null = null;
  private paused = false;
  private audioUnlocked = false;
  private audioLoaded = false;

  private screen: ScreenState = 'title';
  private ready = false;
  private epochMyr = -0.02; // Starts right near Present Day, with Scholz's Star just -0.07 Myr away!
  private isPlayingTime = false;
  private timeDirection: 1 | -1 = 1;
  private timeSpeedIndex = 1; // 1x default

  private stability = 100;
  private energy = 100;
  private researchPoints = 0;
  private score = 0;
  private selectedStarId = 'scholz';
  private sandboxMode = false;

  private upgrades: Record<UpgradeId, number> = {
    parallax: 0,
    dampener: 0,
    prediction: 0,
    timescrub: 0,
  };

  private tutorialActive = false;
  private tutorialStepIndex = 0;
  private activeConceptId: string | null = null;
  private discoveredConcepts = new Set<string>();
  private slowMo: SlowMoHighlight | null = null;
  private statusBanner: string | null = null;
  private statusBannerTimer = 0;
  private lastAlertSoundTime = 0;
  private lastScrubTickEpoch = 0;
  private upgradesPopupShown = false;

  constructor(canvas: HTMLCanvasElement) {
    super();

    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'rogue_star_nav_muted',
      defaultSfxMinGapMs: 45,
    });

    for (const cfg of ROGUE_STARS) {
      const p = computeStarWorldPosition(cfg, this.epochMyr);
      this.stars.push({
        config: cfg,
        traced: false,
        forecasted: false,
        dampened: false,
        slowMoTriggered: false,
        currentPosWorld: { x: p.x, y: p.y, z: p.z },
        currentDistanceAU: p.distanceAU,
        perturbationActive: false,
        perturbationProgress: 0,
        activeThreat: 0,
      });
    }

    this.spaceScene = new SpaceScene(canvas, (starId) => {
      if (this.screen === 'playing') {
        this.selectStar(starId, true);
      }
    });
    this.spaceScene.initRogueStars(this.stars);

    this.bindKeyboardAndVisibility();
    this.preloadAudio();
  }

  private async preloadAudio(): Promise<void> {
    try {
      await this.audio.load({
        bgm: 'assets/audio/space_ambient.mp3',
        scrub_tick: 'assets/audio/sfx_scrub_tick.wav',
        ui_click: 'assets/audio/sfx_ui_click.wav',
        vector_lock: 'assets/audio/sfx_vector_lock.wav',
        forecast_chime: 'assets/audio/sfx_forecast_chime.wav',
        closest_approach: 'assets/audio/sfx_closest_approach.wav',
        comet_alert: 'assets/audio/sfx_comet_alert.wav',
        dampener_pulse: 'assets/audio/sfx_dampener_pulse.wav',
        upgrade_unlock: 'assets/audio/sfx_upgrade_unlock.wav',
      });
      this.audioLoaded = true;
      if (this.audioUnlocked && this.screen !== 'title') {
        this.audio.playBgm('bgm', { loop: true, fadeMs: 900 });
      }
    } catch {
      // Non-fatal in headless environments without audio decoders
    }
  }

  public unlockAudioFromGesture(): void {
    if (!this.audioUnlocked) {
      this.audioUnlocked = true;
      this.audio.unlock();
      if (this.audioLoaded) {
        this.audio.playBgm('bgm', { loop: true, fadeMs: 900 });
      }
    }
  }

  public async boot(): Promise<void> {
    await this.spaceScene.warmup();
    this.ready = true;
    this.emitSnapshot();
    this.startLoop();
  }

  private startLoop(): void {
    if (this.rafId !== null) return;
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      this.timer.update(now);
      const rawDt = this.timer.getDelta();
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      if (!this.paused) {
        this.pollGamepad(dt);
        this.stepSimulation(dt);
      }

      this.spaceScene.update(
        dt,
        this.stars,
        this.selectedStarId,
        this.upgrades.parallax,
        this.screen === 'title'
      );
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
    this.emitSnapshot();
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  public startGame(skipTutorial = false): void {
    this.unlockAudioFromGesture();
    this.playSfx('ui_click');

    this.screen = 'playing';
    this.sandboxMode = false;
    this.epochMyr = -0.02;
    this.isPlayingTime = false;
    this.timeDirection = 1;
    this.timeSpeedIndex = 1;
    this.stability = 100;
    this.energy = 100;
    this.researchPoints = 0;
    this.score = 0;
    this.selectedStarId = 'scholz';
    this.slowMo = null;
    this.activeConceptId = null;
    this.upgradesPopupShown = false;
    this.upgrades = { parallax: 0, dampener: 0, prediction: 0, timescrub: 0 };

    for (const st of this.stars) {
      st.traced = false;
      st.forecasted = false;
      st.dampened = false;
      st.slowMoTriggered = false;
      st.perturbationActive = false;
      st.perturbationProgress = 0;
      st.activeThreat = 0;
    }

    this.updateStarPositions();
    this.spaceScene.resetOverviewCamera();

    this.tutorialActive = !skipTutorial;
    this.tutorialStepIndex = 0;
    this.discoveredConcepts.add('oort_cloud');
    this.discoveredConcepts.add('astronomical_unit');

    this.showBanner("Observatory online! Trace Scholz's Star (-70,000 yr) to begin.");
    this.emitSnapshot();
  }

  public enterSandboxMode(): void {
    this.playSfx('ui_click');
    this.screen = 'playing';
    this.sandboxMode = true;
    this.stability = 100;
    this.energy = 100;
    this.showBanner('Free-Explore Sandbox active — scrub freely across +/- 5 Myr!');
    this.emitSnapshot();
  }

  public getMaxSpeedIndex(): number {
    // Base unlocks 0.25x, 1x, 3x (indices 0..2); Time-Scrub Boost unlocks 6x, 10x, 16x (indices 3..5)
    return Math.min(BASE_SPEED_STEPS.length - 1, 2 + this.upgrades.timescrub);
  }

  public stepSimulation(dt: number): void {
    if (this.statusBannerTimer > 0) {
      this.statusBannerTimer -= dt;
      if (this.statusBannerTimer <= 0) {
        this.statusBanner = null;
        this.emitSnapshot();
      }
    }

    if (this.screen !== 'playing') {
      this.updateStarPositions();
      return;
    }

    // Slow-Mo Vector Zoom timer
    let timeScale = 1.0;
    if (this.slowMo) {
      timeScale = 0.16;
      this.slowMo.remainingRealSec -= dt;
      if (this.slowMo.remainingRealSec <= 0) {
        this.slowMo = null;
        this.emitSnapshot();
      }
    }

    // Advance timeline if playing and no blocking modal/concept is open
    const modalPaused = this.activeConceptId !== null;
    if (this.isPlayingTime && !modalPaused) {
      const speedCfg = BASE_SPEED_STEPS[this.timeSpeedIndex] || BASE_SPEED_STEPS[1];
      this.epochMyr += this.timeDirection * speedCfg.myrPerSec * dt * timeScale;
      if (this.epochMyr >= MAX_EPOCH_MYR) {
        this.epochMyr = MAX_EPOCH_MYR;
        this.isPlayingTime = false;
      } else if (this.epochMyr <= MIN_EPOCH_MYR) {
        this.epochMyr = MIN_EPOCH_MYR;
        this.isPlayingTime = false;
      }
    }

    this.updateStarPositions();

    // Energy regeneration (boosted by Time-Scrub upgrade)
    const energyRegen = (6.5 + this.upgrades.timescrub * 2.4) * dt;
    this.energy = Math.min(100, this.energy + energyRegen);

    // Evaluate Oort Cloud comet perturbations & closest-approach slow-mo highlights
    let totalDrainPerSec = 0;
    for (const st of this.stars) {
      const dtMyr = Math.abs(this.epochMyr - st.config.closestEpochMyr);
      const perturbationWindow = 0.22; // +/- 220,000 years around closest approach

      if (dtMyr <= perturbationWindow && !st.dampened) {
        st.perturbationActive = true;
        st.perturbationProgress = 1 - dtMyr / perturbationWindow;

        // Trigger dramatic Slow-Mo Vector Zoom Highlight on first close pass of a traced star!
        if (
          st.traced &&
          !st.slowMoTriggered &&
          dtMyr <= 0.055 &&
          this.isPlayingTime &&
          !this.tutorialActive
        ) {
          st.slowMoTriggered = true;
          this.slowMo = {
            starId: st.config.id,
            starName: st.config.name,
            distanceAU: st.config.closestDistanceAU,
            epochMyr: st.config.closestEpochMyr,
            remainingRealSec: 4.5,
          };
          this.selectedStarId = st.config.id;
          this.spaceScene.focusPosition(st.currentPosWorld, 24);
          this.playSfx('closest_approach');
          this.showBanner(`CLOSEST APPROACH: ${st.config.name} at ${st.config.closestDistanceAU.toLocaleString()} AU!`);
          if (st.config.conceptId) {
            this.maybeTriggerConcept(st.config.conceptId);
          }
        }

        // Forecasted stars reduce incoming perturbation damage by 55%!
        const mitigation = st.forecasted ? 0.45 : 1.0;
        const drain = st.config.perturbationStrength * 4.2 * mitigation * (0.4 + 0.6 * st.perturbationProgress);
        st.activeThreat = drain;
        totalDrainPerSec += drain;
      } else {
        st.perturbationActive = false;
        st.perturbationProgress = 0;
        st.activeThreat = 0;
      }
    }

    if (!this.sandboxMode && !this.tutorialActive && !modalPaused && totalDrainPerSec > 0) {
      this.stability = Math.max(0, this.stability - totalDrainPerSec * dt);
      const nowSec = performance.now() / 1000;
      if (nowSec - this.lastAlertSoundTime > 4.2) {
        this.lastAlertSoundTime = nowSec;
        this.playSfx('comet_alert');
      }
      if (this.stability <= 0) {
        this.stability = 0;
        this.isPlayingTime = false;
        this.screen = 'gameover';
        this.emitSnapshot();
        return;
      }
    } else if (totalDrainPerSec === 0 && this.stability < 100 && !modalPaused) {
      // Gentle natural recovery when Oort Cloud is calm
      this.stability = Math.min(100, this.stability + 0.9 * dt);
    }

    this.emitSnapshot();
  }

  private updateStarPositions(): void {
    for (const st of this.stars) {
      const p = computeStarWorldPosition(st.config, this.epochMyr);
      st.currentPosWorld.x = p.x;
      st.currentPosWorld.y = p.y;
      st.currentPosWorld.z = p.z;
      st.currentDistanceAU = p.distanceAU;
    }
  }

  public selectStar(starId: string, focusCamera = false): void {
    const found = this.stars.find((s) => s.config.id === starId);
    if (!found) return;
    this.unlockAudioFromGesture();
    this.selectedStarId = starId;
    this.playSfx('ui_click');
    if (focusCamera) {
      this.spaceScene.focusPosition(found.currentPosWorld, 30);
    }
    this.emitSnapshot();
  }

  public jumpToStar(starId: string): void {
    const found = this.stars.find((s) => s.config.id === starId);
    if (!found) return;
    this.unlockAudioFromGesture();
    this.selectedStarId = starId;
    // Jump slightly before closest approach so player sees the star approaching!
    this.epochMyr = Math.max(MIN_EPOCH_MYR, Math.min(MAX_EPOCH_MYR, found.config.closestEpochMyr - 0.14));
    this.updateStarPositions();
    this.spaceScene.focusPosition(found.currentPosWorld, 28);
    this.playSfx('scrub_tick');
    this.showBanner(`Jumped near ${found.config.name}'s flyby (${found.config.closestEpochMyr > 0 ? '+' : ''}${found.config.closestEpochMyr} Myr).`);
    this.emitSnapshot();
  }

  public getSelectedStar(): RogueStarRuntime {
    return this.stars.find((s) => s.config.id === this.selectedStarId) || this.stars[0];
  }

  public traceSelectedStar(): boolean {
    if (this.screen !== 'playing') return false;
    this.unlockAudioFromGesture();
    const st = this.getSelectedStar();
    if (st.traced) {
      this.spaceScene.focusPosition(st.currentPosWorld, 26);
      return false;
    }

    st.traced = true;
    const parallaxBonus = [1.0, 1.25, 1.5, 1.8][this.upgrades.parallax] ?? 1.0;
    const earned = Math.round(90 * parallaxBonus);
    this.researchPoints += earned;
    this.score += earned;
    this.playSfx('vector_lock');
    this.spaceScene.focusPosition(st.currentPosWorld, 28);
    this.showBanner(`Vector Locked: ${st.config.name} (+${earned} RP) — Closest: ${st.config.closestDistanceAU.toLocaleString()} AU!`);

    // Advance tutorial if on trace step
    if (this.tutorialActive && this.tutorialStepIndex === 2) {
      this.tutorialStepIndex = 3;
    } else if (st.config.conceptId) {
      this.maybeTriggerConcept(st.config.conceptId);
    } else {
      this.maybeTriggerConcept('proper_motion');
    }

    this.checkUpgradesHint();
    this.checkVictory();
    this.emitSnapshot();
    return true;
  }

  public forecastSelectedStar(): boolean {
    if (this.screen !== 'playing') return false;
    this.unlockAudioFromGesture();
    const st = this.getSelectedStar();
    if (!st.traced) {
      this.showBanner('Trace this star’s 3D vector first before forecasting its flyby!');
      this.playSfx('ui_click');
      return false;
    }
    if (st.forecasted) return false;

    // Forecast window widens with Vector Prediction Lens upgrade
    const windowScale = [1.0, 1.5, 2.2, 3.0][this.upgrades.prediction] ?? 1.0;
    const allowedWindow = 0.55 * windowScale;
    const dtMyr = Math.abs(this.epochMyr - st.config.closestEpochMyr);

    if (dtMyr > allowedWindow) {
      this.showBanner(
        `Scrub closer to ${st.config.closestEpochMyr > 0 ? '+' : ''}${st.config.closestEpochMyr} Myr (or click Jump) to forecast ${st.config.name}!`
      );
      this.playSfx('ui_click');
      return false;
    }

    st.forecasted = true;
    const bonusMult = [1.0, 1.3, 1.6, 2.0][this.upgrades.prediction] ?? 1.0;
    const earned = Math.round(135 * bonusMult);
    this.researchPoints += earned;
    this.score += earned;
    this.energy = Math.min(100, this.energy + 22);
    this.playSfx('forecast_chime');
    this.showBanner(`Forecast Verified: ${st.config.name} (+${earned} RP, +22 Energy)!`);

    this.maybeTriggerConcept('gravitational_perturbation');
    this.checkUpgradesHint();
    this.checkVictory();
    this.emitSnapshot();
    return true;
  }

  public fireDampener(): boolean {
    if (this.screen !== 'playing') return false;
    this.unlockAudioFromGesture();

    const cost = [28, 24, 20, 16][this.upgrades.dampener] ?? 28;
    if (this.energy < cost) {
      this.showBanner(`Need ${cost} Astrometry Energy to fire Perturbation Dampener!`);
      this.playSfx('ui_click');
      return false;
    }

    this.energy = Math.max(0, this.energy - cost);
    const heal = [10, 14, 22, 30][this.upgrades.dampener] ?? 10;
    this.stability = Math.min(100, this.stability + heal);
    this.spaceScene.triggerDampenerPulse();
    this.playSfx('dampener_pulse');

    let calmedCount = 0;
    for (const st of this.stars) {
      if (st.perturbationActive && !st.dampened) {
        st.dampened = true;
        st.perturbationActive = false;
        st.activeThreat = 0;
        calmedCount++;
      }
    }

    if (calmedCount > 0) {
      const rp = calmedCount * 75;
      this.researchPoints += rp;
      this.score += rp;
      this.showBanner(`Comet Perturbation Wave Stabilized! (+${heal}% Stability, +${rp} RP)`);
    } else {
      this.showBanner(`Harmonic Dampener Pulse deployed (+${heal}% Oort Stability).`);
    }

    this.checkUpgradesHint();
    this.emitSnapshot();
    return true;
  }

  public buyUpgrade(id: UpgradeId): boolean {
    const cfg = UPGRADE_CONFIGS.find((u) => u.id === id);
    if (!cfg) return false;
    const lvl = this.upgrades[id];
    if (lvl >= cfg.maxLevel) return false;
    const cost = cfg.costs[lvl];
    if (this.researchPoints < cost) return false;

    this.researchPoints -= cost;
    this.upgrades[id] = lvl + 1;
    this.playSfx('upgrade_unlock');
    this.showBanner(`Upgraded ${cfg.name} to Lv ${lvl + 1}!`);
    this.emitSnapshot();
    return true;
  }

  public setEpoch(epochMyr: number): void {
    this.unlockAudioFromGesture();
    const clamped = Math.max(MIN_EPOCH_MYR, Math.min(MAX_EPOCH_MYR, epochMyr));
    if (Math.abs(clamped - this.lastScrubTickEpoch) >= 0.18) {
      this.lastScrubTickEpoch = clamped;
      this.playSfx('scrub_tick');
    }
    this.epochMyr = clamped;
    this.updateStarPositions();
    this.emitSnapshot();
  }

  public togglePlayTime(): void {
    this.unlockAudioFromGesture();
    this.isPlayingTime = !this.isPlayingTime;
    this.playSfx('ui_click');
    this.emitSnapshot();
  }

  public setTimeDirection(dir: 1 | -1): void {
    this.unlockAudioFromGesture();
    this.timeDirection = dir;
    this.isPlayingTime = true;
    this.playSfx('ui_click');
    this.emitSnapshot();
  }

  public cycleSpeed(): void {
    this.unlockAudioFromGesture();
    const maxIdx = this.getMaxSpeedIndex();
    this.timeSpeedIndex = (this.timeSpeedIndex + 1) % (maxIdx + 1);
    this.playSfx('ui_click');
    this.emitSnapshot();
  }

  public dismissSlowMo(): void {
    this.slowMo = null;
    this.playSfx('ui_click');
    this.emitSnapshot();
  }

  public nextTutorialStep(): void {
    this.playSfx('ui_click');
    if (this.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
      this.tutorialStepIndex++;
    } else {
      this.tutorialActive = false;
      this.showBanner("Mission live! Trace Scholz's Star & scrub toward Gliese 710 (+1.29 Myr).");
    }
    this.emitSnapshot();
  }

  public skipTutorial(): void {
    this.playSfx('ui_click');
    this.tutorialActive = false;
    this.emitSnapshot();
  }

  public openConcept(conceptId: string): void {
    if (!EDUCATIONAL_CONCEPTS[conceptId]) return;
    this.discoveredConcepts.add(conceptId);
    this.activeConceptId = conceptId;
    this.playSfx('ui_click');
    this.emitSnapshot();
  }

  public closeConcept(): void {
    this.activeConceptId = null;
    this.playSfx('ui_click');
    this.emitSnapshot();
  }

  public toggleMute(): void {
    this.unlockAudioFromGesture();
    this.audio.toggleMute();
    this.emitSnapshot();
  }

  private maybeTriggerConcept(conceptId: string): void {
    if (this.tutorialActive) return;
    if (!this.discoveredConcepts.has(conceptId) && EDUCATIONAL_CONCEPTS[conceptId]) {
      this.discoveredConcepts.add(conceptId);
      this.activeConceptId = conceptId;
    }
  }

  private checkUpgradesHint(): void {
    if (!this.upgradesPopupShown && this.researchPoints >= 120) {
      this.upgradesPopupShown = true;
      this.maybeTriggerConcept('upgrades_unlocked');
    }
  }

  private checkVictory(): void {
    if (this.sandboxMode || this.screen !== 'playing') return;
    const allDone = this.stars.every((s) => s.traced && s.forecasted);
    if (allDone) {
      this.isPlayingTime = false;
      this.score += Math.round(this.stability * 5);
      this.screen = 'victory';
      this.playSfx('upgrade_unlock');
      this.emitSnapshot();
    }
  }

  private showBanner(msg: string): void {
    this.statusBanner = msg;
    this.statusBannerTimer = 4.2;
  }

  private playSfx(key: string): void {
    if (!this.audioUnlocked || !this.audioLoaded) return;
    this.audio.playSfx(key, { jitter: 0.04 });
  }

  private bindKeyboardAndVisibility(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen !== 'playing') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (this.activeConceptId) {
          this.closeConcept();
        } else {
          this.traceSelectedStar();
        }
      } else if (e.code === 'KeyF') {
        this.forecastSelectedStar();
      } else if (e.code === 'KeyD') {
        this.fireDampener();
      } else if (e.code === 'KeyP') {
        this.togglePlayTime();
      } else if (e.code === 'ArrowRight') {
        this.setEpoch(this.epochMyr + 0.08);
      } else if (e.code === 'ArrowLeft') {
        this.setEpoch(this.epochMyr - 0.08);
      } else if (e.code === 'KeyR') {
        this.spaceScene.resetOverviewCamera();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.paused = true;
        this.audio.context?.suspend?.().catch(() => {});
      } else {
        this.paused = false;
        if (this.audioUnlocked && !this.audio.isMuted()) {
          this.audio.context?.resume?.().catch(() => {});
        }
      }
    });
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;
    const lx = pad.axes[0] || 0;
    if (Math.abs(lx) > 0.25) {
      this.setEpoch(this.epochMyr + lx * 0.65 * dt);
    }
  }

  public getSnapshot(): GameSnapshot {
    const tracedCount = this.stars.filter((s) => s.traced).length;
    const forecastedCount = this.stars.filter((s) => s.forecasted).length;
    const dampenedCount = this.stars.filter((s) => s.dampened).length;
    const speedCfg = BASE_SPEED_STEPS[this.timeSpeedIndex] || BASE_SPEED_STEPS[1];

    return {
      screen: this.screen,
      ready: this.ready,
      epochMyr: this.epochMyr,
      isPlayingTime: this.isPlayingTime,
      timeDirection: this.timeDirection,
      timeSpeedIndex: this.timeSpeedIndex,
      timeSpeedLabel: speedCfg.label,
      stability: Math.round(this.stability),
      energy: Math.round(this.energy),
      researchPoints: this.researchPoints,
      score: this.score,
      lives: this.stability > 0 ? Math.max(1, Math.ceil(this.stability / 34)) : 0,
      selectedStarId: this.selectedStarId,
      tracedCount,
      forecastedCount,
      dampenedCount,
      totalStars: this.stars.length,
      upgrades: { ...this.upgrades },
      tutorialActive: this.tutorialActive,
      tutorialStepIndex: this.tutorialStepIndex,
      activeConceptId: this.activeConceptId,
      discoveredConcepts: Array.from(this.discoveredConcepts),
      slowMo: this.slowMo ? { ...this.slowMo } : null,
      muted: this.audio.isMuted(),
      sandboxMode: this.sandboxMode,
      statusBanner: this.statusBanner,
      player: {
        selectedStar: this.selectedStarId,
        epochMyr: Number(this.epochMyr.toFixed(3)),
        stability: Math.round(this.stability),
        energy: Math.round(this.energy),
      },
    };
  }

  private emitSnapshot(): void {
    this.emit('state', this.getSnapshot());
  }
}
