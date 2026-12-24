import Phaser from 'phaser';
import { CONCEPTS, evaluateSpectrum, MISSION_MAP, MISSIONS } from './data/science';
import { LabScene } from './scenes/LabScene';
import { LabAudio } from './systems/audio';
import { DEFAULT_SAVE, loadLabSave, saveLabState, setupLabAutoSave } from './systems/storage';
import { GameHandle, GameStateSnapshot, MissionConfig, PigmentCurve, SaveData, StarId } from './types';
import { LabUI } from './ui/LabUI';

class StarlightPigmentLabApp {
  private game!: Phaser.Game;
  private scene!: LabScene;
  private ui!: LabUI;
  private audio = new LabAudio();
  private save: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private missionId: StarId = 'G';
  private curve: PigmentCurve = { uvShield: 35, blue: 85, green: 20, red: 85, ir: 15 };

  // Growth Test runtime state
  private testing = false;
  private elapsedTest = 0;
  private biomass = 18;
  private health = 100;
  private totalScore = 0;
  private flarePhase: 'none' | 'warning' | 'active' = 'none';
  private activeFlareIntensity = 1.0;
  private lastFlareWarnIndex = -1;
  private shieldBoostTimer = 0;
  private shieldCooldown = 0;
  private scorchSfxTimer = 0;
  private pulseTime = 0;

  async boot(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    this.save = await loadLabSave();
    this.totalScore = Object.values(this.save.bestScores).reduce((a, b) => a + b, 0);
    void this.audio.init();

    this.ui = new LabUI({
      onStartGame: () => this.startLab(),
      onSelectMission: (id) => this.selectMission(id),
      onPigmentChange: (key, val) => this.onPigmentChange(key, val),
      onApplyPreset: (curve) => this.applyPreset(curve),
      onToggleTest: () => this.toggleTest(),
      onShieldShift: () => this.triggerShieldShift(),
      onToggleMute: () => this.toggleMute(),
      onModalClosed: () => {
        this.paused = false;
      },
      onTutorialDone: () => {
        this.save.tutorialDone = true;
        saveLabState(this.save);
      },
    });

    this.ui.updateMuteLabel(this.audio.isMuted());
    this.ui.updateScore(this.totalScore);
    this.ui.showTitle();

    this.scene = new LabScene();
    this.scene.bindCallbacks({
      onReady: () => this.syncAllVisuals(),
      onStep: (dt) => this.step(dt),
      onPhotonAbsorbed: () => {
        this.audio.play('photon', { volume: 0.22, rate: 0.9 + Math.random() * 0.35, minGapMs: 140 });
      },
    });

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#060b16',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
        antialias: true,
      },
      scene: [this.scene],
    });

    // WebGL context loss guard
    const canvas = this.game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.paused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        this.paused = false;
      });
    }

    this.bindKeyboard();
    setupLabAutoSave(() => this.save);
    this.registerWindowHandle();
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        if (this.screen === 'title') {
          e.preventDefault();
          this.startLab();
        } else if (this.ui.isModalOpen()) {
          e.preventDefault();
          this.ui.closeModal();
        } else if (this.testing) {
          e.preventDefault();
          this.triggerShieldShift();
        }
      } else if (e.code === 'Enter') {
        if (this.screen === 'title') {
          e.preventDefault();
          this.startLab();
        } else if (this.ui.isModalOpen()) {
          e.preventDefault();
          this.ui.closeModal();
        }
      } else if (e.code === 'KeyM') {
        this.toggleMute();
      }
    });
  }

  private getMission(): MissionConfig {
    return MISSION_MAP[this.missionId];
  }

  public startLab(): void {
    this.audio.unlockAndStartBgm();
    this.screen = 'playing';
    this.ui.showLab();
    this.selectMission(this.missionId, true);

    if (!this.save.tutorialDone) {
      this.ui.startTutorial();
    } else {
      this.maybeShowConcept(this.getMission().introConceptId);
    }
  }

  public selectMission(id: StarId, silent = false): void {
    this.missionId = id;
    this.testing = false;
    this.elapsedTest = 0;
    this.biomass = 18;
    this.health = 100;
    this.flarePhase = 'none';
    this.activeFlareIntensity = 1.0;
    this.lastFlareWarnIndex = -1;
    this.shieldBoostTimer = 0;
    this.shieldCooldown = 0;

    const mission = this.getMission();
    this.ui.renderMissionTabs(this.missionId, this.save);
    this.ui.updateMissionHeader(mission);
    this.ui.syncSliders(this.curve);
    this.syncAllVisuals();

    if (!silent) {
      this.audio.play('slider', { volume: 0.45, rate: 1.1 });
      this.maybeShowConcept(mission.introConceptId);
    }
  }

  private maybeShowConcept(conceptId: string): void {
    if (this.save.seenConcepts.includes(conceptId)) return;
    const entry = CONCEPTS[conceptId];
    if (!entry) return;
    this.save.seenConcepts.push(conceptId);
    saveLabState(this.save);
    this.paused = true;
    this.ui.showConceptModal(entry);
  }

  private onPigmentChange(key: keyof PigmentCurve, val: number): void {
    this.audio.unlockAndStartBgm();
    this.curve[key] = Math.min(100, Math.max(0, val));
    this.ui.syncSliders(this.curve);
    this.audio.play('slider', { volume: 0.25, rate: 0.85 + (val / 100) * 0.4, minGapMs: 70 });
    this.ui.notifyTutorialAction('pigment_tuned');
    this.syncAllVisuals();
  }

  private applyPreset(curve: PigmentCurve): void {
    this.audio.unlockAndStartBgm();
    this.curve = { ...curve };
    this.ui.syncSliders(this.curve);
    this.audio.play('slider', { volume: 0.4, rate: 1.25 });
    this.ui.notifyTutorialAction('pigment_tuned');
    this.syncAllVisuals();
  }

  public toggleTest(): void {
    this.audio.unlockAndStartBgm();
    if (this.testing) {
      this.testing = false;
      this.flarePhase = 'none';
      this.shieldBoostTimer = 0;
      this.syncAllVisuals();
      return;
    }
    this.runTest();
  }

  public runTest(): void {
    this.audio.unlockAndStartBgm();
    this.testing = true;
    this.elapsedTest = 0;
    this.biomass = 10;
    this.health = 100;
    this.flarePhase = 'none';
    this.activeFlareIntensity = 1.0;
    this.lastFlareWarnIndex = -1;
    this.shieldBoostTimer = 0;
    this.shieldCooldown = 0;
    this.audio.play('test_start', { volume: 0.55 });
    this.ui.notifyTutorialAction('test_started');
    this.syncAllVisuals();
  }

  public triggerShieldShift(): void {
    if (!this.testing || this.shieldCooldown > 0) return;
    this.shieldBoostTimer = 3.8;
    this.shieldCooldown = 6.2;
    this.audio.play('shield', { volume: 0.65 });
    navigator.vibrate?.(18);
    this.syncAllVisuals();
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.ui.updateMuteLabel(muted);
  }

  public step(dt: number): void {
    this.pulseTime += dt;

    // Always render interactive spectrum graph smoothly
    const mission = this.getMission();
    this.ui.spectrumCanvas.render(
      mission,
      this.curve,
      this.flarePhase,
      this.shieldBoostTimer > 0,
      this.pulseTime
    );

    if (this.paused || this.screen !== 'playing') return;

    if (this.testing) {
      this.elapsedTest += dt;
      if (this.shieldBoostTimer > 0) {
        this.shieldBoostTimer = Math.max(0, this.shieldBoostTimer - dt);
      }
      if (this.shieldCooldown > 0) {
        this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
      }
      if (this.scorchSfxTimer > 0) {
        this.scorchSfxTimer = Math.max(0, this.scorchSfxTimer - dt);
      }

      // Check solar flare schedule
      let nextFlarePhase: 'none' | 'warning' | 'active' = 'none';
      let nextIntensity = 1.0;

      for (let i = 0; i < mission.flares.length; i++) {
        const f = mission.flares[i];
        if (this.elapsedTest >= f.time && this.elapsedTest < f.time + f.warnSec) {
          nextFlarePhase = 'warning';
          nextIntensity = 1.4;
          if (this.lastFlareWarnIndex !== i) {
            this.lastFlareWarnIndex = i;
            this.audio.play('flare_warn', { volume: 0.65 });
            navigator.vibrate?.([20, 40, 20]);
            this.maybeShowConcept('uv_flare');
          }
        } else if (
          this.elapsedTest >= f.time + f.warnSec &&
          this.elapsedTest < f.time + f.warnSec + f.activeSec
        ) {
          nextFlarePhase = 'active';
          nextIntensity = f.intensity;
        }
      }

      this.flarePhase = nextFlarePhase;
      this.activeFlareIntensity = nextIntensity;

      const evalRes = evaluateSpectrum(
        mission,
        this.curve,
        this.flarePhase === 'active',
        this.activeFlareIntensity,
        this.shieldBoostTimer > 0
      );

      // Update biomass & health
      this.biomass = Math.min(100, this.biomass + evalRes.netEnergyRate * dt);
      if (evalRes.uvDamageRate > 0.4) {
        this.health = Math.max(0, this.health - evalRes.uvDamageRate * dt);
        if (this.scorchSfxTimer <= 0) {
          this.scorchSfxTimer = 0.45;
          this.audio.play('scorch', { volume: 0.45 });
          this.scene.triggerScorchEffect();
        }
      } else {
        // Gentle leaf recovery when safe
        this.health = Math.min(100, this.health + 1.2 * dt);
      }

      // Finish conditions
      if (this.health <= 0) {
        this.finishTest(false, evalRes.leafColorName);
      } else if (this.biomass >= mission.targetBiomass) {
        this.finishTest(true, evalRes.leafColorName);
      } else if (this.elapsedTest >= mission.durationSec) {
        this.finishTest(this.biomass >= 78, evalRes.leafColorName);
      }
    }

    this.syncAllVisuals();
  }

  private finishTest(won: boolean, leafColorName: string): void {
    this.testing = false;
    this.flarePhase = 'none';
    this.shieldBoostTimer = 0;

    const mission = this.getMission();
    const timeBonus = Math.max(0, Math.round((mission.durationSec - this.elapsedTest) * 18));
    const healthBonus = Math.round(this.health * 5);
    const biomassScore = Math.round(this.biomass * 4);
    const scoreEarned = won ? biomassScore + healthBonus + timeBonus : Math.round(biomassScore * 0.4);

    let stars = 0;
    if (won) {
      stars = 1;
      if (this.health >= 72 && this.biomass >= 95) stars = 2;
      if (this.health >= 88 && this.biomass >= 100) stars = 3;

      this.save.bestStars[mission.id] = Math.max(this.save.bestStars[mission.id] || 0, stars);
      this.save.bestScores[mission.id] = Math.max(this.save.bestScores[mission.id] || 0, scoreEarned);
      this.save.unlockedIndex = Math.min(MISSIONS.length - 1, Math.max(this.save.unlockedIndex, mission.index + 1));
      this.totalScore = Object.values(this.save.bestScores).reduce((a, b) => a + b, 0);
      this.save.highScore = Math.max(this.save.highScore, this.totalScore);
      saveLabState(this.save);

      this.ui.updateScore(this.totalScore);
      this.ui.renderMissionTabs(this.missionId, this.save);
      this.audio.play('success', { volume: 0.65 });

      if (mission.id === 'G' && !this.save.seenConcepts.includes('green_leaves')) {
        this.save.seenConcepts.push('green_leaves');
        saveLabState(this.save);
      }
    } else {
      this.audio.play('fail', { volume: 0.55 });
    }

    const nextMission = MISSIONS[mission.index + 1] ?? null;
    this.paused = true;
    this.ui.showResultModal({
      won,
      mission,
      stars,
      scoreEarned,
      biomass: this.biomass,
      health: this.health,
      leafColorName,
      nextMissionId: nextMission ? nextMission.id : null,
      onNext: () => {
        if (nextMission) this.selectMission(nextMission.id);
      },
      onRetry: () => {
        this.biomass = 18;
        this.health = 100;
        this.syncAllVisuals();
      },
    });
  }

  private syncAllVisuals(): void {
    const mission = this.getMission();
    const evalRes = evaluateSpectrum(
      mission,
      this.curve,
      this.flarePhase === 'active',
      this.activeFlareIntensity,
      this.shieldBoostTimer > 0
    );

    const timeRemaining = Math.max(0, mission.durationSec - this.elapsedTest);

    this.ui.updateTelemetry({
      evalRes,
      testing: this.testing,
      biomass: this.biomass,
      health: this.health,
      timeRemaining,
      flarePhase: this.flarePhase,
      shieldBoostActive: this.shieldBoostTimer > 0,
      shieldCooldown: this.shieldCooldown,
    });

    if (this.scene) {
      this.scene.syncVisualState({
        mission,
        curve: this.curve,
        archetype: evalRes.archetype,
        isTesting: this.testing,
        biomassPct: this.biomass,
        healthPct: this.health,
        flarePhase: this.flarePhase,
        shieldBoostActive: this.shieldBoostTimer > 0,
      });
    }
  }

  private getSnapshot(): GameStateSnapshot {
    const mission = this.getMission();
    const evalRes = evaluateSpectrum(
      mission,
      this.curve,
      this.flarePhase === 'active',
      this.activeFlareIntensity,
      this.shieldBoostTimer > 0
    );
    return {
      screen: this.screen,
      missionId: this.missionId,
      testing: this.testing,
      score: this.totalScore,
      lives: Math.max(0, Math.ceil(this.health / 34)),
      biomass: Math.round(this.biomass),
      health: Math.round(this.health),
      timeRemaining: Math.max(0, Number((mission.durationSec - this.elapsedTest).toFixed(2))),
      flarePhase: this.flarePhase,
      shieldBoostActive: this.shieldBoostTimer > 0,
      archetype: evalRes.archetype,
      player: this.scene ? this.scene.getPlantAnchor() : { x: 300, y: 380 },
    };
  }

  private registerWindowHandle(): void {
    const app = this;
    const handle: GameHandle = {
      get state() {
        return app.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          app.step(dt);
          app.scene?.stepVisuals(dt);
        }
      },
      pause() {
        app.paused = true;
      },
      resume() {
        app.paused = false;
      },
      startLab() {
        app.startLab();
      },
      selectMission(id: StarId) {
        app.selectMission(id);
      },
      runTest() {
        app.runTest();
      },
      triggerShieldShift() {
        app.triggerShieldShift();
      },
      setPigment(partial: Partial<PigmentCurve>) {
        app.curve = { ...app.curve, ...partial };
        app.ui.syncSliders(app.curve);
        app.syncAllVisuals();
      },
    };
    window.game = handle;
  }
}

const app = new StarlightPigmentLabApp();
void app.boot();
