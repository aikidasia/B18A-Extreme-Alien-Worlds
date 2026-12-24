import Phaser from 'phaser';
import { MISSIONS, TUTORIAL_STEPS } from '../data/education';
import type { GameAudio } from '../systems/audio';
import {
  aimVectorFromAnglePower,
  computeTraceProgress,
  predictTrajectory,
  R_CAPTURE,
  R_HILLS_OUTER,
  R_HILLS_RING,
  R_HORIZON,
  R_TELEMETRY_EDGE,
  R_WORLD_BOUND,
  resolveHillsBreakup,
  stepGravity,
  type StarBody,
} from '../systems/physics';
import type { GameStorage } from '../systems/storage';
import type { UIController } from '../systems/ui';
import type {
  ConceptId,
  GameScreen,
  GameStateSnapshot,
  MissionConfig,
  SimPhase,
  TrajectoryPreview,
  Vec2,
} from '../types';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

interface TwinkleStar {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
}

export interface SceneServices {
  audio: GameAudio;
  storage: GameStorage;
  ui: UIController;
  onReady: () => void;
}

export class ObservatoryScene extends Phaser.Scene {
  private services!: SceneServices;

  // Game & mission state
  public screen: GameScreen = 'title';
  public phase: SimPhase = 'aiming';
  public missionIndex = 0;
  public tutorialStep = -1;
  private paused = false;

  // Aiming state
  public aimAngleDeg = -22;
  public aimPower = 0.64;
  private isDraggingAim = false;
  private dragStartWorld: Vec2 | null = null;
  private dragMoved = false;
  private preview: TrajectoryPreview | null = null;

  // Active simulation bodies
  private binaryCenter = { x: -300, y: 165, vx: 0, vy: 0 };
  private binaryOrbitAngle = 0;
  private binaryTrail: Vec2[] = [];
  private capturedStar: StarBody | null = null;
  private ejectedStar: StarBody | null = null;
  private breakupPoint: Vec2 | null = null;
  private ejectedEndPoint: Vec2 | null = null;

  // Telemetry & results
  public ejectionKmS = 0;
  private properMotionMasYr = 0;
  private originErrorPc = 0;
  public traceProgress = 0;
  private isDraggingTrace = false;
  private autoTracing = false;
  private phaseTimer = 0;
  private simTime = 0;
  private demoAngle = 0;

  // Pending concept popup queue
  private pendingConcept: ConceptId | null = null;
  private resetAfterConcept = false;

  // Display objects
  private bgSprite!: Phaser.GameObjects.Image;
  private sgrSprite!: Phaser.GameObjects.Image;
  private starWarmSprite!: Phaser.GameObjects.Image;
  private starCoolSprite!: Phaser.GameObjects.Image;
  private bgGraphics!: Phaser.GameObjects.Graphics;
  private ringGraphics!: Phaser.GameObjects.Graphics;
  private trailGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private labelSgr!: Phaser.GameObjects.Text;
  private labelHills!: Phaser.GameObjects.Text;
  private labelSpeedTag!: Phaser.GameObjects.Text;
  private labelOriginTag!: Phaser.GameObjects.Text;

  // Particles & ambient
  private sparks: SparkParticle[] = [];
  private shockwaves: Shockwave[] = [];
  private twinkleStars: TwinkleStar[] = [];

  // Keyboard cursors
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyEnter?: Phaser.Input.Keyboard.Key;
  private keyR?: Phaser.Input.Keyboard.Key;
  private keyT?: Phaser.Input.Keyboard.Key;
  private keyJ?: Phaser.Input.Keyboard.Key;
  private lastAimTickSound = 0;
  private gamepadPrevLaunch = false;

  constructor() {
    super({ key: 'ObservatoryScene' });
  }

  public attachServices(services: SceneServices): void {
    this.services = services;
  }

  public preload(): void {
    this.load.image('galactic_core', 'assets/backgrounds/galactic_core.png');
    this.load.image('sgr_a_star', 'assets/sprites/sgr_a_star.png');
    this.load.image('star_warm', 'assets/sprites/star_warm.png');
    this.load.image('star_cool', 'assets/sprites/star_cool.png');
  }

  public create(): void {
    // Reset per-run flags cleanly
    this.paused = false;
    this.isDraggingAim = false;
    this.isDraggingTrace = false;
    this.autoTracing = false;
    this.sparks = [];
    this.shockwaves = [];

    // Generate deterministic ambient twinkle stars
    this.twinkleStars = [];
    for (let i = 0; i < 90; i++) {
      const a = (i * 137.5 * Math.PI) / 180;
      const r = 90 + ((i * 73) % 520);
      this.twinkleStars.push({
        x: Math.cos(a) * r * 1.4,
        y: Math.sin(a) * r,
        size: 0.9 + (i % 3) * 0.65,
        phase: i * 0.8,
        speed: 1.2 + (i % 4) * 0.55,
      });
    }

    // Background
    this.bgSprite = this.add.image(0, 0, 'galactic_core').setOrigin(0.5, 0.5).setDepth(0);
    this.bgGraphics = this.add.graphics().setDepth(1);
    this.ringGraphics = this.add.graphics().setDepth(2);

    // Sagittarius A* sprite
    this.sgrSprite = this.add
      .image(0, 0, 'sgr_a_star')
      .setOrigin(0.5, 0.5)
      .setDisplaySize(220, 220)
      .setDepth(3);

    this.trailGraphics = this.add.graphics().setDepth(4);

    // Binary star sprites
    this.starWarmSprite = this.add
      .image(-300, 165, 'star_warm')
      .setOrigin(0.5, 0.5)
      .setDisplaySize(28, 28)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(6);

    this.starCoolSprite = this.add
      .image(-285, 165, 'star_cool')
      .setOrigin(0.5, 0.5)
      .setDisplaySize(30, 30)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(6);

    this.fxGraphics = this.add.graphics().setDepth(7);

    // World-space observatory labels
    const fontFamily = '"ChakraPetch", system-ui, sans-serif';
    this.labelSgr = this.add
      .text(0, R_HORIZON + 20, 'SAGITTARIUS A*', {
        fontFamily,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffcf86',
        stroke: '#090b1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false)
      .setDepth(8);

    this.labelHills = this.add
      .text(0, -R_HILLS_RING - 16, 'TIDAL BREAKUP RADIUS (HILLS ZONE)', {
        fontFamily,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#7ee8ff',
        stroke: '#090b1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false)
      .setDepth(8);

    this.labelSpeedTag = this.add
      .text(0, 0, '', {
        fontFamily,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#0e1738cc',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1.35)
      .setVisible(false)
      .setDepth(9);

    this.labelOriginTag = this.add
      .text(0, -R_HORIZON - 26, 'ORIGIN CONFIRMED: SGR A*', {
        fontFamily,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#5cf2b4',
        backgroundColor: '#091a24dd',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false)
      .setDepth(9);

    // Camera & responsive resize
    this.cameras.main.centerOn(0, 0);
    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);

    // Input handlers
    this.setupPointerInput();
    this.setupKeyboardInput();

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // Determine initial mission based on saved progress
    const completed = this.services?.storage?.data.completedMissions ?? [];
    const nextIdx = MISSIONS.findIndex((m) => !completed.includes(m.id));
    this.missionIndex = nextIdx >= 0 ? nextIdx : 0;
    this.loadMission(this.missionIndex, false);

    this.services?.onReady();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = Math.max(320, gameSize.width);
    const h = Math.max(320, gameSize.height);
    const cam = this.cameras.main;
    if (!cam) return;

    cam.centerOn(0, 0);

    // Fit world arena cleanly on both landscape (1280x720, 844x390) and portrait (390x844)
    const isPortrait = h > w * 1.1;
    const targetWorldW = isPortrait ? 760 : 940;
    const targetWorldH = isPortrait ? 900 : 660;
    const zoom = Math.max(0.42, Math.min(1.45, Math.min(w / targetWorldW, h / targetWorldH)));
    cam.setZoom(zoom);

    if (this.bgSprite) {
      const viewW = w / zoom;
      const viewH = h / zoom;
      const scale = Math.max(viewW / 2048, viewH / 1024) * 1.1;
      this.bgSprite.setScale(scale);
    }
  }

  private setupPointerInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused || this.services.ui.modalOpen) return;
      this.services.audio.unlockAndStartBgm();

      const world = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

      if (this.phase === 'aiming') {
        this.isDraggingAim = true;
        this.dragMoved = false;
        this.dragStartWorld = { x: world.x, y: world.y };
        this.updateAimFromPointer(world);
      } else if (this.phase === 'tracing' && this.ejectedEndPoint) {
        this.isDraggingTrace = true;
        this.applyTracePointer(world);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused || this.services.ui.modalOpen) return;
      if (!pointer.isDown) return;

      const world = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

      if (this.isDraggingAim && this.phase === 'aiming') {
        if (this.dragStartWorld && Math.hypot(world.x - this.dragStartWorld.x, world.y - this.dragStartWorld.y) > 8) {
          this.dragMoved = true;
        }
        this.updateAimFromPointer(world);
      } else if (this.isDraggingTrace && this.phase === 'tracing') {
        this.applyTracePointer(world);
      }
    });

    this.input.on('pointerup', () => {
      if (this.isDraggingAim && this.phase === 'aiming') {
        this.isDraggingAim = false;
        if (this.dragMoved) {
          this.launchBinary();
        }
      }
      this.isDraggingTrace = false;
    });
  }

  private setupKeyboardInput(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.cursors = kb.createCursorKeys();
    this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyS = kb.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEnter = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.keyR = kb.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    this.keyT = kb.addKey(Phaser.Input.Keyboard.KeyCodes.T);
    this.keyJ = kb.addKey(Phaser.Input.Keyboard.KeyCodes.J);

    kb.on('keydown-SPACE', () => {
      if (this.screen !== 'playing' || this.services.ui.modalOpen) return;
      this.services.audio.unlockAndStartBgm();
      if (this.phase === 'aiming') {
        this.launchBinary();
      } else if (this.phase === 'tracing') {
        this.startAutoTrace();
      }
    });

    kb.on('keydown-ENTER', () => {
      if (this.screen === 'title') {
        this.startInvestigation();
        return;
      }
      if (this.services.ui.modalOpen) return;
      if (this.phase === 'aiming') {
        this.launchBinary();
      } else if (this.phase === 'tracing') {
        this.startAutoTrace();
      }
    });

    kb.on('keydown-R', () => {
      if (this.screen === 'playing' && !this.services.ui.modalOpen) {
        this.resetShot();
      }
    });

    kb.on('keydown-T', () => {
      if (this.screen === 'playing' && !this.services.ui.modalOpen && this.phase === 'tracing') {
        this.startAutoTrace();
      }
    });

    kb.on('keydown-J', () => {
      if (this.screen === 'playing') {
        this.services.ui.toggleJournal();
      }
    });
  }

  public startInvestigation(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.labelSgr.setVisible(true);
    this.labelHills.setVisible(true);
    this.services.audio.unlockAndStartBgm();
    this.services.audio.play('ui_click');
    this.services.ui.showGameplay();

    if (!this.services.storage.data.tutorialDone) {
      this.tutorialStep = 0;
      this.services.ui.setTutorialStep(0);
    } else {
      this.tutorialStep = -1;
      this.services.ui.setTutorialStep(-1);
    }

    this.loadMission(this.missionIndex, false);
  }

  public advanceTutorial(): void {
    this.services.audio.play('ui_click');
    if (this.tutorialStep < 0) return;
    this.tutorialStep++;
    if (this.tutorialStep >= TUTORIAL_STEPS.length) {
      this.completeTutorial();
    } else {
      this.services.ui.setTutorialStep(this.tutorialStep);
    }
  }

  public completeTutorial(): void {
    this.tutorialStep = -1;
    this.services.storage.data.tutorialDone = true;
    this.services.ui.setTutorialStep(-1);
    void this.services.storage.persistNow();
  }

  public getCurrentMission(): MissionConfig {
    return MISSIONS[this.missionIndex % MISSIONS.length];
  }

  public loadMission(index: number, showToast = false): void {
    this.missionIndex = index % MISSIONS.length;
    const mission = this.getCurrentMission();
    this.aimAngleDeg = mission.defaultAimAngleDeg;
    this.aimPower = mission.defaultPower;
    this.resetShot();

    const allDone = this.services.storage.data.completedMissions.length >= MISSIONS.length;
    this.services.ui.updateMission(mission, this.missionIndex, allDone);
    if (showToast) {
      this.services.ui.showToast(`Next Experiment: ${mission.title}`);
    }
  }

  public resetShot(): void {
    const mission = this.getCurrentMission();
    this.phase = 'aiming';
    this.phaseTimer = 0;
    this.ejectionKmS = 0;
    this.traceProgress = 0;
    this.autoTracing = false;
    this.isDraggingAim = false;
    this.isDraggingTrace = false;
    this.binaryCenter = { x: mission.spawnPos.x, y: mission.spawnPos.y, vx: 0, vy: 0 };
    this.binaryTrail = [];
    this.capturedStar = null;
    this.ejectedStar = null;
    this.breakupPoint = null;
    this.ejectedEndPoint = null;
    this.labelSpeedTag.setVisible(false);
    this.labelOriginTag.setVisible(false);
    this.starWarmSprite.setVisible(true).setAlpha(1);
    this.starCoolSprite.setVisible(true).setAlpha(1);

    this.recomputePreview();
    this.services.ui.updateTraceBanner(false, 0, 0, 0);
    this.syncHudTelemetry();
  }

  private updateAimFromPointer(world: Vec2): void {
    const mission = this.getCurrentMission();
    const dx = world.x - mission.spawnPos.x;
    const dy = world.y - mission.spawnPos.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 16) return;

    this.aimAngleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    this.aimPower = Math.max(0.18, Math.min(1, (dist - 16) / 210));
    this.recomputePreview();

    if (this.simTime - this.lastAimTickSound > 0.14) {
      this.lastAimTickSound = this.simTime;
      this.services.audio.play('aim_tick', { volume: 0.25, rate: 0.9 + this.aimPower * 0.35 });
    }
  }

  private recomputePreview(): void {
    const mission = this.getCurrentMission();
    this.preview = predictTrajectory(mission.spawnPos, this.aimAngleDeg, this.aimPower, mission);
    this.services?.ui?.updateAimStatus(this.preview.outcome, this.preview.estimatedKmS, this.phase);
  }

  public launchAim(angleDeg: number, power: number): void {
    this.aimAngleDeg = angleDeg;
    this.aimPower = Math.max(0.15, Math.min(1, power));
    this.recomputePreview();
    this.launchBinary();
  }

  public launchBinary(): void {
    if (this.phase !== 'aiming') return;
    const mission = this.getCurrentMission();
    const vel = aimVectorFromAnglePower(this.aimAngleDeg, this.aimPower);
    this.binaryCenter = {
      x: mission.spawnPos.x,
      y: mission.spawnPos.y,
      vx: vel.x,
      vy: vel.y,
    };
    this.binaryTrail = [{ x: mission.spawnPos.x, y: mission.spawnPos.y }];
    this.phase = 'flying';
    this.phaseTimer = 0;

    if (this.tutorialStep === 2) {
      this.completeTutorial();
    }

    this.services.audio.play('launch_whoosh');
    this.services.ui.updateAimStatus('flyby', 0, this.phase);
    navigator.vibrate?.(12);
  }

  public startAutoTrace(): void {
    if (this.phase !== 'tracing') return;
    this.autoTracing = true;
    this.services.audio.play('ui_click');
  }

  public completeTrace(): void {
    if (this.phase !== 'tracing') return;
    this.traceProgress = 1;
    this.finishTraceLock();
  }

  private applyTracePointer(world: Vec2): void {
    if (!this.ejectedEndPoint) return;
    const prog = computeTraceProgress(world, this.ejectedEndPoint);
    if (prog !== null && prog > this.traceProgress) {
      this.traceProgress = prog;
      this.services.ui.updateTraceBanner(true, this.traceProgress, this.ejectionKmS, this.properMotionMasYr);
      if (this.traceProgress >= 0.93) {
        this.finishTraceLock();
      }
    }
  }

  private finishTraceLock(): void {
    if (this.phase !== 'tracing') return;
    this.phase = 'traced';
    this.autoTracing = false;
    this.traceProgress = 1;
    this.phaseTimer = 0;

    this.services.audio.play('telemetry_lock');
    navigator.vibrate?.(20);

    this.shockwaves.push({
      x: 0,
      y: 0,
      radius: R_HORIZON,
      maxRadius: R_HILLS_OUTER + 55,
      color: 0x5cf2b4,
      alpha: 0.95,
    });
    this.labelOriginTag.setVisible(true);
    this.services.ui.updateTraceBanner(false, 1, this.ejectionKmS, this.properMotionMasYr);

    const save = this.services.storage.data;
    const mission = this.getCurrentMission();
    save.bestVelocityKmS = Math.max(save.bestVelocityKmS, this.ejectionKmS);
    save.tracedCount += 1;
    save.score += Math.round(this.ejectionKmS);

    let unlockedTitle = '';
    const passedMission = this.ejectionKmS >= mission.targetKmS;
    if (passedMission) {
      if (!save.completedMissions.includes(mission.id)) {
        save.completedMissions.push(mission.id);
      }
      if (!save.unlockedLogs.includes(mission.logId)) {
        save.unlockedLogs.push(mission.logId);
        unlockedTitle = 'New Field Journal Log Unlocked!';
      }
    }

    this.syncHudTelemetry();
    void this.services.storage.persistNow();

    if (passedMission) {
      this.services.ui.showToast(
        `Origin Confirmed: Sgr A* (${this.ejectionKmS.toLocaleString()} km/s)! ${unlockedTitle}`,
        3400,
      );
      if (!this.maybeShowConcept('reverse_telemetry', false)) {
        // Advance mission smoothly after brief celebration
        this.time.delayedCall(2100, () => {
          if (this.phase === 'traced') {
            this.loadMission(this.missionIndex + 1, true);
          }
        });
      }
    } else {
      this.services.ui.showToast(
        `Origin Traced (${this.ejectionKmS.toLocaleString()} km/s) — Aim closer to the inner Tidal Zone for ${mission.targetKmS.toLocaleString()}+ km/s!`,
        3600,
      );
      this.time.delayedCall(2400, () => {
        if (this.phase === 'traced') {
          this.resetShot();
        }
      });
    }
  }

  public onConceptClosed(): void {
    this.paused = false;
    if (this.resetAfterConcept) {
      this.resetAfterConcept = false;
      this.resetShot();
    } else if (this.phase === 'traced') {
      const mission = this.getCurrentMission();
      if (this.ejectionKmS >= mission.targetKmS) {
        this.loadMission(this.missionIndex + 1, true);
      } else {
        this.resetShot();
      }
    }
  }

  private maybeShowConcept(id: ConceptId, resetOnClose: boolean): boolean {
    const save = this.services.storage.data;
    if (save.seenConcepts.includes(id)) return false;
    save.seenConcepts.push(id);
    void this.services.storage.persistNow();
    this.pendingConcept = id;
    this.resetAfterConcept = resetOnClose;
    this.paused = true;
    this.services.ui.showConcept(id);
    return true;
  }

  private syncHudTelemetry(): void {
    const save = this.services.storage.data;
    this.services.ui.updateTelemetry(
      this.ejectionKmS,
      save.completedMissions.length,
      save.unlockedLogs.length,
    );
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSim(dt);
  }

  /**
   * Deterministic simulation step (also callable via window.game.sim(seconds)).
   */
  public stepSim(dt: number): void {
    this.simTime += dt;
    this.sgrSprite.rotation += dt * 0.24;

    if (this.screen === 'title') {
      // Live animated galactic core demo on Title screen
      this.demoAngle += dt * 0.65;
      const orbitR = 235;
      const cx = Math.cos(this.demoAngle) * orbitR;
      const cy = Math.sin(this.demoAngle) * orbitR * 0.72;
      this.binaryOrbitAngle += dt * 4.5;
      const sep = 14;
      this.starWarmSprite.setPosition(
        cx + Math.cos(this.binaryOrbitAngle) * sep,
        cy + Math.sin(this.binaryOrbitAngle) * sep,
      );
      this.starCoolSprite.setPosition(
        cx - Math.cos(this.binaryOrbitAngle) * sep,
        cy - Math.sin(this.binaryOrbitAngle) * sep,
      );
      this.renderAll();
      return;
    }

    if (this.paused || this.services.ui.modalOpen) {
      this.renderAll();
      return;
    }

    this.pollKeyboardAndGamepad(dt);
    this.updatePhysics(dt);
    this.updateParticles(dt);
    this.renderAll();
  }

  private pollKeyboardAndGamepad(dt: number): void {
    if (this.phase === 'aiming') {
      let changed = false;
      const rotSpeed = 52 * dt;
      const powSpeed = 0.42 * dt;

      if (this.cursors?.left.isDown || this.keyA?.isDown) {
        this.aimAngleDeg -= rotSpeed;
        changed = true;
      }
      if (this.cursors?.right.isDown || this.keyD?.isDown) {
        this.aimAngleDeg += rotSpeed;
        changed = true;
      }
      if (this.cursors?.up.isDown || this.keyW?.isDown) {
        this.aimPower = Math.min(1, this.aimPower + powSpeed);
        changed = true;
      }
      if (this.cursors?.down.isDown || this.keyS?.isDown) {
        this.aimPower = Math.max(0.18, this.aimPower - powSpeed);
        changed = true;
      }

      // Hardware gamepad support
      const pads = navigator.getGamepads?.();
      const pad = pads?.[0];
      if (pad) {
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.hypot(ax, ay) > 0.25) {
          this.aimAngleDeg = (Math.atan2(ay, ax) * 180) / Math.PI;
          this.aimPower = Math.max(0.2, Math.min(1, Math.hypot(ax, ay)));
          changed = true;
        }
        const launchBtn = Boolean(pad.buttons[0]?.pressed);
        if (launchBtn && !this.gamepadPrevLaunch) {
          this.launchBinary();
        }
        this.gamepadPrevLaunch = launchBtn;
      }

      if (changed) {
        this.recomputePreview();
      }
    }
  }

  private updatePhysics(dt: number): void {
    const mission = this.getCurrentMission();
    this.binaryOrbitAngle += dt * (4.2 + (16 - mission.binaryRadius) * 0.25);

    if (this.phase === 'aiming') {
      const sep = mission.binaryRadius;
      this.starWarmSprite.setPosition(
        this.binaryCenter.x + Math.cos(this.binaryOrbitAngle) * sep,
        this.binaryCenter.y + Math.sin(this.binaryOrbitAngle) * sep,
      );
      this.starCoolSprite.setPosition(
        this.binaryCenter.x - Math.cos(this.binaryOrbitAngle) * sep,
        this.binaryCenter.y - Math.sin(this.binaryOrbitAngle) * sep,
      );
      return;
    }

    if (this.phase === 'flying') {
      const substeps = 4;
      const subDt = dt / substeps;
      for (let i = 0; i < substeps; i++) {
        const prevDist = Math.hypot(this.binaryCenter.x, this.binaryCenter.y) || 1;
        const prevRdot =
          (this.binaryCenter.x * this.binaryCenter.vx + this.binaryCenter.y * this.binaryCenter.vy) /
          prevDist;

        stepGravity(this.binaryCenter, subDt);

        const dist = Math.hypot(this.binaryCenter.x, this.binaryCenter.y) || 1;
        const rdot =
          (this.binaryCenter.x * this.binaryCenter.vx + this.binaryCenter.y * this.binaryCenter.vy) /
          dist;

        if (dist <= R_CAPTURE) {
          this.triggerHorizonCapture();
          return;
        }

        if (prevRdot < 0 && rdot >= 0 && dist <= R_HILLS_OUTER) {
          this.triggerHillsBreakup();
          return;
        }

        if (dist > R_WORLD_BOUND + 25 && rdot > 0) {
          this.triggerIntactFlyby();
          return;
        }
      }

      this.binaryTrail.push({ x: this.binaryCenter.x, y: this.binaryCenter.y });
      if (this.binaryTrail.length > 140) this.binaryTrail.shift();

      const sep = mission.binaryRadius;
      this.starWarmSprite.setPosition(
        this.binaryCenter.x + Math.cos(this.binaryOrbitAngle) * sep,
        this.binaryCenter.y + Math.sin(this.binaryOrbitAngle) * sep,
      );
      this.starCoolSprite.setPosition(
        this.binaryCenter.x - Math.cos(this.binaryOrbitAngle) * sep,
        this.binaryCenter.y - Math.sin(this.binaryOrbitAngle) * sep,
      );
      return;
    }

    if (this.phase === 'breakup') {
      this.phaseTimer += dt;
      const substeps = 4;
      const subDt = dt / substeps;

      if (this.capturedStar) {
        for (let i = 0; i < substeps; i++) {
          stepGravity(this.capturedStar, subDt);
          // Clamp minimum distance slightly outside horizon for clean visual S-star orbit
          const d = Math.hypot(this.capturedStar.x, this.capturedStar.y);
          if (d < R_CAPTURE + 8) {
            const scale = (R_CAPTURE + 8) / (d || 1);
            this.capturedStar.x *= scale;
            this.capturedStar.y *= scale;
          }
        }
        this.capturedStar.trail.push({ x: this.capturedStar.x, y: this.capturedStar.y });
        if (this.capturedStar.trail.length > 180) this.capturedStar.trail.shift();
        this.starWarmSprite.setPosition(this.capturedStar.x, this.capturedStar.y);
      }

      if (this.ejectedStar) {
        for (let i = 0; i < substeps; i++) {
          // Hypervelocity star moves nearly straight on hyperbolic escape
          this.ejectedStar.x += this.ejectedStar.vx * subDt;
          this.ejectedStar.y += this.ejectedStar.vy * subDt;
        }
        this.ejectedStar.trail.push({ x: this.ejectedStar.x, y: this.ejectedStar.y });
        this.starCoolSprite.setPosition(this.ejectedStar.x, this.ejectedStar.y);
        const midX = this.breakupPoint
          ? (this.breakupPoint.x + this.ejectedStar.x) * 0.5
          : this.ejectedStar.x * 0.7;
        const midY = this.breakupPoint
          ? (this.breakupPoint.y + this.ejectedStar.y) * 0.5
          : this.ejectedStar.y * 0.7;
        this.labelSpeedTag
          .setPosition(midX, midY - 12)
          .setText(`${this.ejectionKmS.toLocaleString()} km/s`)
          .setVisible(true);

        // Emit blazing white hypervelocity sparks
        this.sparks.push({
          x: this.ejectedStar.x + (Math.random() - 0.5) * 6,
          y: this.ejectedStar.y + (Math.random() - 0.5) * 6,
          vx: -this.ejectedStar.vx * 0.12 + (Math.random() - 0.5) * 35,
          vy: -this.ejectedStar.vy * 0.12 + (Math.random() - 0.5) * 35,
          life: 0.48,
          maxLife: 0.48,
          size: 2.6 + Math.random() * 2.2,
          color: Math.random() > 0.35 ? 0xffffff : 0x7ee8ff,
        });

        const dist = Math.hypot(this.ejectedStar.x, this.ejectedStar.y);
        if (dist >= R_TELEMETRY_EDGE || this.phaseTimer > 1.75) {
          this.enterTracingPhase();
        }
      }
      return;
    }

    if (this.phase === 'tracing' || this.phase === 'traced') {
      // Keep the captured S-star gracefully orbiting Sgr A* during tracing!
      if (this.capturedStar) {
        const substeps = 3;
        const subDt = dt / substeps;
        for (let i = 0; i < substeps; i++) {
          stepGravity(this.capturedStar, subDt);
          const d = Math.hypot(this.capturedStar.x, this.capturedStar.y);
          if (d < R_CAPTURE + 8) {
            const scale = (R_CAPTURE + 8) / (d || 1);
            this.capturedStar.x *= scale;
            this.capturedStar.y *= scale;
          }
        }
        this.capturedStar.trail.push({ x: this.capturedStar.x, y: this.capturedStar.y });
        if (this.capturedStar.trail.length > 180) this.capturedStar.trail.shift();
        this.starWarmSprite.setPosition(this.capturedStar.x, this.capturedStar.y);
      }

      if (this.phase === 'tracing' && this.autoTracing) {
        this.traceProgress = Math.min(1, this.traceProgress + dt * 1.18);
        this.services.ui.updateTraceBanner(
          true,
          this.traceProgress,
          this.ejectionKmS,
          this.properMotionMasYr,
        );
        if (this.traceProgress >= 1) {
          this.finishTraceLock();
        }
      }
      return;
    }

    if (this.phase === 'captured' || this.phase === 'flyby') {
      this.phaseTimer += dt;
      if (this.phase === 'captured') {
        const shrink = Math.max(0, 1 - this.phaseTimer * 2.2);
        this.starWarmSprite.setAlpha(shrink);
        this.starCoolSprite.setAlpha(shrink);
      }
      if (this.phaseTimer > 1.35 && !this.services.ui.modalOpen) {
        this.resetShot();
      }
    }
  }

  private triggerHillsBreakup(): void {
    const mission = this.getCurrentMission();
    const result = resolveHillsBreakup(this.binaryCenter, mission);
    this.capturedStar = result.captured;
    this.ejectedStar = result.ejected;
    this.ejectionKmS = result.ejectionKmS;
    this.properMotionMasYr = result.properMotionMasYr;
    this.originErrorPc = result.originErrorPc;
    this.breakupPoint = { x: this.binaryCenter.x, y: this.binaryCenter.y };
    this.phase = 'breakup';
    this.phaseTimer = 0;

    this.services.audio.play('tidal_breakup');
    this.services.audio.play('hypervelocity_whoosh', { volume: 0.72 });
    this.cameras.main.shake(210, 0.006);
    navigator.vibrate?.(25);

    // Shockwave & burst sparks at breakup point
    this.shockwaves.push({
      x: this.breakupPoint.x,
      y: this.breakupPoint.y,
      radius: 10,
      maxRadius: 110,
      color: 0xffffff,
      alpha: 0.95,
    });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const spd = 65 + Math.random() * 140;
      this.sparks.push({
        x: this.breakupPoint.x,
        y: this.breakupPoint.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.65,
        maxLife: 0.65,
        size: 3 + Math.random() * 2,
        color: i % 2 === 0 ? 0xffffff : 0xffbe5c,
      });
    }

    this.syncHudTelemetry();
    if (!this.maybeShowConcept('tidal_breakup', false) && this.ejectionKmS >= 1000) {
      this.maybeShowConcept('hypervelocity_star', false);
    }
  }

  private enterTracingPhase(): void {
    if (!this.ejectedStar) return;
    this.phase = 'tracing';
    this.ejectedEndPoint = { x: this.ejectedStar.x, y: this.ejectedStar.y };
    this.traceProgress = 0;
    this.autoTracing = false;
    this.services.ui.updateTraceBanner(
      true,
      0,
      this.ejectionKmS,
      this.properMotionMasYr,
    );
  }

  private triggerHorizonCapture(): void {
    this.phase = 'captured';
    this.phaseTimer = 0;
    this.services.audio.play('horizon_capture');
    this.cameras.main.shake(260, 0.009);
    navigator.vibrate?.(35);

    this.shockwaves.push({
      x: 0,
      y: 0,
      radius: R_CAPTURE,
      maxRadius: 14,
      color: 0xff6b7a,
      alpha: 0.9,
    });

    const save = this.services.storage.data;
    if (!save.unlockedLogs.includes('log_event_horizon')) {
      save.unlockedLogs.push('log_event_horizon');
      this.syncHudTelemetry();
      void this.services.storage.persistNow();
    }

    if (!this.maybeShowConcept('horizon_capture', true)) {
      this.services.ui.showToast('Horizon Capture! Aim wider to skim the glowing Tidal Breakup Radius.');
    }
  }

  private triggerIntactFlyby(): void {
    this.phase = 'flyby';
    this.phaseTimer = 0;

    const save = this.services.storage.data;
    if (!save.unlockedLogs.includes('log_intact_flyby')) {
      save.unlockedLogs.push('log_intact_flyby');
      this.syncHudTelemetry();
      void this.services.storage.persistNow();
    }

    if (!this.maybeShowConcept('intact_flyby', true)) {
      this.services.ui.showToast('Intact Flyby! Aim closer inside the dashed Tidal Breakup Radius.');
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.radius += (s.maxRadius - s.radius) * Math.min(1, dt * 6.5);
      s.alpha -= dt * 1.45;
      if (s.alpha <= 0.02) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  private renderAll(): void {
    this.renderBackgroundStars();
    this.renderRingsAndGuides();
    this.renderTrailsAndTelemetry();
    this.renderEffects();
  }

  private renderBackgroundStars(): void {
    const g = this.bgGraphics;
    g.clear();
    for (const st of this.twinkleStars) {
      const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(this.simTime * st.speed + st.phase));
      g.fillStyle(0xdbeafe, alpha);
      g.fillCircle(st.x, st.y, st.size);
    }
  }

  private renderRingsAndGuides(): void {
    const g = this.ringGraphics;
    g.clear();

    // Subtle outer telemetry radar circle
    g.lineStyle(1, 0x3b4d8c, 0.28);
    g.strokeCircle(0, 0, R_TELEMETRY_EDGE);

    // Tidal Breakup Sweet-Spot translucent ring band (between R_CAPTURE and R_HILLS_OUTER)
    const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 2.4);
    const hillsHighlight =
      this.tutorialStep === 1 ? 0.22 + pulse * 0.12 : 0.07 + pulse * 0.04;
    g.lineStyle(R_HILLS_OUTER - R_CAPTURE, 0x38bdf8, hillsHighlight);
    g.strokeCircle(0, 0, (R_HILLS_OUTER + R_CAPTURE) * 0.5);

    // Dashed glowing Tidal Breakup Radius (Hills Radius)
    const dashCount = 44;
    const rotOffset = this.simTime * 0.12;
    const ringAlpha = this.tutorialStep === 1 ? 0.95 : 0.72;
    g.lineStyle(this.tutorialStep === 1 ? 3.2 : 2.2, 0x5ce1ff, ringAlpha);
    for (let i = 0; i < dashCount; i++) {
      const a0 = rotOffset + (i / dashCount) * Math.PI * 2;
      const a1 = a0 + (Math.PI * 2) / (dashCount * 1.85);
      g.beginPath();
      g.arc(0, 0, R_HILLS_RING, a0, a1, false);
      g.strokePath();
    }

    // Event Horizon core circle + photon ring
    g.fillStyle(0x03040a, 0.98);
    g.fillCircle(0, 0, R_HORIZON);
    g.lineStyle(this.tutorialStep === 0 ? 3.5 : 2, 0xffbe5c, 0.85);
    g.strokeCircle(0, 0, R_HORIZON + 1);

    // Tutorial highlight ring around binary if on step 2
    if (this.screen === 'playing' && this.phase === 'aiming') {
      const m = this.getCurrentMission();
      const ringColor = this.tutorialStep === 2 ? 0x5cf2b4 : 0x5ce1ff;
      g.lineStyle(1.6, ringColor, 0.45 + pulse * 0.3);
      g.strokeCircle(m.spawnPos.x, m.spawnPos.y, m.binaryRadius + 16 + pulse * 4);
      g.lineStyle(1, 0xffffff, 0.25);
      g.strokeCircle(m.spawnPos.x, m.spawnPos.y, m.binaryRadius);
    }
  }

  private renderTrailsAndTelemetry(): void {
    const g = this.trailGraphics;
    g.clear();

    // Aiming trajectory preview & vector arrow
    if (this.screen === 'playing' && this.phase === 'aiming' && this.preview) {
      const m = this.getCurrentMission();
      const color =
        this.preview.outcome === 'tidal'
          ? 0x5cf2b4
          : this.preview.outcome === 'horizon'
            ? 0xff6b7a
            : 0x7aa8ff;

      const pts = this.preview.points;
      for (let i = 0; i < pts.length - 1; i++) {
        if (i % 2 === 1) continue;
        const alpha = Math.max(0.15, 0.9 - (i / pts.length) * 0.7);
        g.lineStyle(2.6, color, alpha);
        g.beginPath();
        g.moveTo(pts[i].x, pts[i].y);
        g.lineTo(pts[i + 1].x, pts[i + 1].y);
        g.strokePath();
      }

      // Predicted breakup marker dot
      if (this.preview.outcome === 'tidal' && pts.length > 0) {
        const last = pts[pts.length - 1];
        g.fillStyle(0x5cf2b4, 0.92);
        g.fillCircle(last.x, last.y, 6);
        g.lineStyle(2, 0xffffff, 0.7);
        g.strokeCircle(last.x, last.y, 11);
      }

      // Aim vector arrow from binary center
      const rad = (this.aimAngleDeg * Math.PI) / 180;
      const arrowLen = 42 + this.aimPower * 76;
      const tipX = m.spawnPos.x + Math.cos(rad) * arrowLen;
      const tipY = m.spawnPos.y + Math.sin(rad) * arrowLen;
      g.lineStyle(3, 0xffffff, 0.85);
      g.beginPath();
      g.moveTo(m.spawnPos.x, m.spawnPos.y);
      g.lineTo(tipX, tipY);
      g.strokePath();

      // Arrowhead
      const headLen = 11;
      g.fillStyle(color, 0.95);
      g.fillTriangle(
        tipX,
        tipY,
        tipX - Math.cos(rad - 0.45) * headLen,
        tipY - Math.sin(rad - 0.45) * headLen,
        tipX - Math.cos(rad + 0.45) * headLen,
        tipY - Math.sin(rad + 0.45) * headLen,
      );
    }

    // Approach binary trail
    if (this.binaryTrail.length > 1) {
      g.lineStyle(2.2, 0x8cb8ff, 0.45);
      g.beginPath();
      g.moveTo(this.binaryTrail[0].x, this.binaryTrail[0].y);
      for (let i = 1; i < this.binaryTrail.length; i++) {
        g.lineTo(this.binaryTrail[i].x, this.binaryTrail[i].y);
      }
      g.strokePath();
    }

    // Captured S-star golden orbit trail
    if (this.capturedStar && this.capturedStar.trail.length > 1) {
      const tr = this.capturedStar.trail;
      for (let i = 1; i < tr.length; i++) {
        const alpha = (i / tr.length) * 0.78;
        g.lineStyle(2.6, 0xffbe5c, alpha);
        g.beginPath();
        g.moveTo(tr[i - 1].x, tr[i - 1].y);
        g.lineTo(tr[i].x, tr[i].y);
        g.strokePath();
      }
    }

    // Ejected hypervelocity star BLAZING WHITE STREAK
    if (this.ejectedStar && this.ejectedStar.trail.length > 1) {
      const tr = this.ejectedStar.trail;
      // Outer cyan-blue relativistic glow
      g.lineStyle(11, 0x5ce1ff, 0.24);
      g.beginPath();
      g.moveTo(tr[0].x, tr[0].y);
      for (let i = 1; i < tr.length; i++) g.lineTo(tr[i].x, tr[i].y);
      g.strokePath();

      // Mid blazing white halo
      g.lineStyle(5.5, 0xe0f7ff, 0.65);
      g.beginPath();
      g.moveTo(tr[0].x, tr[0].y);
      for (let i = 1; i < tr.length; i++) g.lineTo(tr[i].x, tr[i].y);
      g.strokePath();

      // Razor-sharp pure white core streak
      g.lineStyle(2.4, 0xffffff, 1.0);
      g.beginPath();
      g.moveTo(tr[0].x, tr[0].y);
      for (let i = 1; i < tr.length; i++) g.lineTo(tr[i].x, tr[i].y);
      g.strokePath();
    }

    // Reverse Telemetry back-trace beam & nodes
    if ((this.phase === 'tracing' || this.phase === 'traced') && this.ejectedEndPoint) {
      const sx = this.ejectedEndPoint.x;
      const sy = this.ejectedEndPoint.y;

      // Guide dashed vector from ejected star directly back to Sgr A* (0, 0)
      const nodes = 8;
      for (let i = 0; i <= nodes; i++) {
        const t = i / nodes;
        const nx = sx * (1 - t);
        const ny = sy * (1 - t);
        const locked = t <= this.traceProgress;
        g.fillStyle(locked ? 0x5cf2b4 : 0xffbe5c, locked ? 0.95 : 0.65);
        g.fillCircle(nx, ny, locked ? 5.5 : 4);
      }

      // Active traced reverse beam
      if (this.traceProgress > 0.01) {
        const curX = sx * (1 - this.traceProgress);
        const curY = sy * (1 - this.traceProgress);
        g.lineStyle(6, 0x5cf2b4, 0.35);
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(curX, curY);
        g.strokePath();

        g.lineStyle(2.8, 0x5cf2b4, 1);
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo(curX, curY);
        g.strokePath();
      }
    }
  }

  private renderEffects(): void {
    const g = this.fxGraphics;
    g.clear();

    for (const p of this.sparks) {
      const alpha = Math.max(0, p.life / p.maxLife);
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size * alpha);
    }

    for (const s of this.shockwaves) {
      g.lineStyle(3, s.color, Math.max(0, s.alpha));
      g.strokeCircle(s.x, s.y, s.radius);
    }
  }

  public getStateSnapshot(): GameStateSnapshot {
    const save = this.services?.storage?.data;
    return {
      screen: this.screen,
      phase: this.phase,
      score: save?.score ?? 0,
      lives: 3,
      missionIndex: this.missionIndex,
      ejectionKmS: this.ejectionKmS,
      bestVelocityKmS: save?.bestVelocityKmS ?? 0,
      tracedCount: save?.tracedCount ?? 0,
      unlockedLogsCount: save?.unlockedLogs.length ?? 0,
      traceProgress: this.traceProgress,
      tutorialStep: this.tutorialStep,
      player: {
        x: Math.round(this.binaryCenter.x),
        y: Math.round(this.binaryCenter.y),
        aimAngleDeg: Math.round(this.aimAngleDeg),
        power: Number(this.aimPower.toFixed(2)),
      },
    };
  }
}
