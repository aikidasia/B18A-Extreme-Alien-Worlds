import Phaser from 'phaser';
import { BINARY_PAIRS, SECTORS } from '../data/astronomyData';
import type { AudioSystem } from '../systems/audio';
import { gameEvents } from '../systems/events';
import type { BinaryPairData, SaveState, SectorConfig, SectorId } from '../types';

interface PairEntity {
  data: BinaryPairData;
  cx: number;
  cy: number;
  angle: number;
  orbitSpeed: number;
  planetA: Phaser.GameObjects.Image;
  planetB: Phaser.GameObjects.Image;
  pulsePhase: number;
}

interface DustEntity {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  hitRadius: number;
}

interface StarDot {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  parallax: number;
}

export class RadarScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private starGfx!: Phaser.GameObjects.Graphics;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;
  private probe!: Phaser.GameObjects.Image;

  private pairs: PairEntity[] = [];
  private dustClouds: DustEntity[] = [];
  private stars: StarDot[] = [];

  private worldWidth = 1400;
  private worldHeight = 960;

  private probeVx = 0;
  private probeVy = 0;
  private probeAngle = -Math.PI / 2;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    Q: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
  };

  private pointerActive = false;
  private pointerWorldX = 0;
  private pointerWorldY = 0;

  private isPlaying = false;
  private isPaused = false;
  private elapsed = 0;
  private movedDistance = 0;

  private receiverWavelength = 2.5;
  private activeTarget: PairEntity | null = null;
  private lockProgress = 0;
  private inDust = false;
  private dustSoundCooldown = 0;
  private lastHudEmit = 0;

  private getSave!: () => SaveState;
  private audio!: AudioSystem;

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'RadarScene' });
  }

  configure(getSave: () => SaveState, audio: AudioSystem): void {
    this.getSave = getSave;
    this.audio = audio;
  }

  preload(): void {
    if (!this.textures.exists('nebula_bg')) {
      this.load.image('nebula_bg', 'assets/backgrounds/orion_nebula_bg.png');
    }
    if (!this.textures.exists('probe')) {
      this.load.image('probe', 'assets/sprites/probe_reticle.png');
    }
    if (!this.textures.exists('world_warm')) {
      this.load.image('world_warm', 'assets/sprites/rogue_world_warm.png');
    }
    if (!this.textures.exists('world_cool')) {
      this.load.image('world_cool', 'assets/sprites/rogue_world_cool.png');
    }
    if (!this.textures.exists('dust')) {
      this.load.image('dust', 'assets/sprites/dust_cloud.png');
    }
  }

  create(): void {
    this.isPlaying = false;
    this.isPaused = false;
    this.elapsed = 0;
    this.movedDistance = 0;
    this.lockProgress = 0;
    this.activeTarget = null;
    this.inDust = false;
    this.pointerActive = false;
    this.pointerWorldX = 0;
    this.pointerWorldY = 0;
    this.pairs = [];
    this.dustClouds = [];

    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.worldWidth, this.worldHeight);
    cam.setBackgroundColor('#140919');

    // Seamless repeating Orion Nebula TileSprite
    this.bgTile = this.add
      .tileSprite(0, 0, this.scale.width, this.scale.height, 'nebula_bg')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(0);

    // Subtle parallax stars & radar gridlines
    this.starGfx = this.add.graphics().setScrollFactor(0).setDepth(1);
    this.gridGfx = this.add.graphics().setDepth(2);
    this.overlayGfx = this.add.graphics().setDepth(5);

    this.initStars();

    // Infrared survey probe
    this.probe = this.add
      .image(this.worldWidth * 0.5, this.worldHeight * 0.5, 'probe')
      .setScale(0.27)
      .setDepth(8);

    cam.startFollow(this.probe, true, 0.1, 0.1);

    // Keyboard input
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        Q: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      };
    }

    // Direct mouse / touch drag steering on radar
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPlaying || this.isPaused) return;
      this.pointerActive = true;
      const wp = cam.getWorldPoint(pointer.x, pointer.y);
      this.pointerWorldX = wp.x;
      this.pointerWorldY = wp.y;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerActive || !this.isPlaying || this.isPaused) return;
      const wp = cam.getWorldPoint(pointer.x, pointer.y);
      this.pointerWorldX = wp.x;
      this.pointerWorldY = wp.y;
    });

    this.input.on('pointerup', () => {
      this.pointerActive = false;
    });

    this.input.on('pointerupoutside', () => {
      this.pointerActive = false;
    });

    // Responsive layout handler
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.handleResize(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);
    this.handleResize(this.scale.width, this.scale.height);

    // Load current sector entities
    const initialSector = this.getSave ? this.getSave().currentSector : 'trapezium_core';
    this.loadSector(initialSector);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.pointerActive = false;
    });
  }

  private initStars(): void {
    this.stars = [];
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: rand() * 1600,
        y: rand() * 1000,
        r: 0.9 + rand() * 1.9,
        alpha: 0.35 + rand() * 0.55,
        phase: rand() * Math.PI * 2,
        parallax: 0.15 + rand() * 0.25,
      });
    }
  }

  private handleResize(width: number, height: number): void {
    if (!this.bgTile) return;
    const cam = this.cameras.main;
    const minDim = Math.min(width, height);
    const zoom = minDim < 520 ? 0.78 : minDim < 720 ? 0.9 : 1.0;
    cam.setZoom(zoom);
    this.bgTile
      .setOrigin(0.5, 0.5)
      .setPosition(width * 0.5, height * 0.5)
      .setSize(Math.ceil(width / zoom) + 8, Math.ceil(height / zoom) + 8);
  }

  setPlaying(playing: boolean): void {
    this.isPlaying = playing;
    if (!playing) {
      this.pointerActive = false;
    }
  }

  setPaused(paused: boolean): void {
    this.isPaused = paused;
    if (paused) {
      this.pointerActive = false;
    }
  }

  setReceiverWavelength(val: number): void {
    this.receiverWavelength = Phaser.Math.Clamp(Math.round(val * 100) / 100, 1.0, 5.0);
  }

  getReceiverWavelength(): number {
    return this.receiverWavelength;
  }

  getProbePosition(): { x: number; y: number } {
    return {
      x: this.probe ? Math.round(this.probe.x) : 0,
      y: this.probe ? Math.round(this.probe.y) : 0,
    };
  }

  isInDust(): boolean {
    return this.inDust;
  }

  loadSector(sectorId: SectorId): void {
    // Clean up previous sector entities
    for (const p of this.pairs) {
      p.planetA.destroy();
      p.planetB.destroy();
    }
    for (const d of this.dustClouds) {
      d.sprite.destroy();
    }
    this.pairs = [];
    this.dustClouds = [];
    this.activeTarget = null;
    this.lockProgress = 0;
    this.inDust = false;

    const sectorCfg: SectorConfig =
      SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0];

    if (this.bgTile) {
      this.bgTile.setTint(sectorCfg.tintHex);
    }

    // Center probe cleanly in the sector
    if (this.probe) {
      this.probe.setPosition(this.worldWidth * 0.5, this.worldHeight * 0.5);
      this.probeVx = 0;
      this.probeVy = 0;
    }

    // Spawn binary pairs for this sector
    const sectorPairs = BINARY_PAIRS.filter((p) => p.sectorId === sectorId);
    for (let i = 0; i < sectorPairs.length; i++) {
      const data = sectorPairs[i];
      const cx = data.nx * this.worldWidth;
      const cy = data.ny * this.worldHeight;
      const scaleA = Phaser.Math.Clamp(0.12 + data.massPrimaryMj * 0.012, 0.14, 0.24);
      const scaleB = Phaser.Math.Clamp(0.11 + data.massSecondaryMj * 0.012, 0.12, 0.21);

      const planetA = this.add.image(cx, cy, 'world_warm').setScale(scaleA).setDepth(6);
      const planetB = this.add.image(cx, cy, 'world_cool').setScale(scaleB).setDepth(6);

      this.pairs.push({
        data,
        cx,
        cy,
        angle: i * 1.4,
        orbitSpeed: data.origin === 'scattering' ? 0.85 : 0.42,
        planetA,
        planetB,
        pulsePhase: i * 1.1,
      });
    }

    // Spawn drifting cosmic dust clouds (away from initial probe center)
    let seed = sectorId.length * 919 + 41;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < sectorCfg.dustCount; i++) {
      let dx = 120 + rand() * (this.worldWidth - 240);
      let dy = 120 + rand() * (this.worldHeight - 240);
      // Keep starting spawn zone clear
      if (Phaser.Math.Distance.Between(dx, dy, this.worldWidth * 0.5, this.worldHeight * 0.5) < 180) {
        dx = dx < this.worldWidth * 0.5 ? dx - 210 : dx + 210;
      }
      const scale = 0.28 + rand() * 0.18;
      const angle = rand() * Math.PI * 2;
      const speed = sectorCfg.dustSpeed * (0.75 + rand() * 0.5);
      const sprite = this.add
        .image(dx, dy, 'dust')
        .setScale(scale)
        .setAlpha(0.86)
        .setDepth(7);

      // Hit radius derived from dust_cloud.png body part (216px inside 512px canvas)
      const hitRadius = 104 * scale;

      this.dustClouds.push({
        sprite,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rotSpeed: (rand() - 0.5) * 0.22,
        hitRadius,
      });
    }

    this.drawRadarGrid();
  }

  private drawRadarGrid(): void {
    const g = this.gridGfx;
    g.clear();

    // Subtle rose-gold coordinate grid
    const step = 120;
    g.lineStyle(1, 0xf6c970, 0.11);
    for (let x = 0; x <= this.worldWidth; x += step) {
      g.lineBetween(x, 0, x, this.worldHeight);
    }
    for (let y = 0; y <= this.worldHeight; y += step) {
      g.lineBetween(0, y, this.worldWidth, y);
    }

    // Concentric observatory radar range rings around sector center
    const cx = this.worldWidth * 0.5;
    const cy = this.worldHeight * 0.5;
    g.lineStyle(1.2, 0xf274a8, 0.17);
    for (const radius of [180, 340, 500]) {
      g.strokeCircle(cx, cy, radius);
    }

    // Outer survey boundary frame
    g.lineStyle(2, 0xf6c970, 0.28);
    g.strokeRect(24, 24, this.worldWidth - 48, this.worldHeight - 48);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  /** Deterministic step usable by both update() and window.game.sim(seconds) */
  stepSimulation(dt: number): void {
    if (!this.probe || !this.bgTile) return;
    this.elapsed += dt;

    // Gentle nebula parallax scroll even on title screen
    const cam = this.cameras.main;
    if (!this.isPlaying) {
      this.bgTile.tilePositionX += dt * 10;
      this.bgTile.tilePositionY += dt * 4;
      this.updatePairs(dt);
      this.updateDust(dt);
      this.drawStars(cam);
      this.drawOverlays();
      return;
    }

    if (this.isPaused) {
      this.drawStars(cam);
      this.drawOverlays();
      return;
    }

    this.updateProbeMovement(dt);
    this.updatePairs(dt);
    this.updateDust(dt);
    this.updateCalibration(dt);

    // Sync nebula parallax with camera
    this.bgTile.tilePositionX = cam.scrollX * 0.42 + this.elapsed * 3;
    this.bgTile.tilePositionY = cam.scrollY * 0.42 + this.elapsed * 1.5;

    this.drawStars(cam);
    this.drawOverlays();
  }

  private updateProbeMovement(dt: number): void {
    let ix = 0;
    let iy = 0;

    if (this.cursors) {
      if (this.cursors.left.isDown || this.keys?.A.isDown) ix -= 1;
      if (this.cursors.right.isDown || this.keys?.D.isDown) ix += 1;
      if (this.cursors.up.isDown || this.keys?.W.isDown) iy -= 1;
      if (this.cursors.down.isDown || this.keys?.S.isDown) iy += 1;
    }

    // Wavelength fine-tune via Q / E
    if (this.keys?.Q.isDown) {
      this.setReceiverWavelength(this.receiverWavelength - dt * 1.35);
    }
    if (this.keys?.E.isDown) {
      this.setReceiverWavelength(this.receiverWavelength + dt * 1.35);
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      if (Math.abs(ax) > 0.18) ix += ax;
      if (Math.abs(ay) > 0.18) iy += ay;
      if (pad.buttons[4]?.pressed) {
        this.setReceiverWavelength(this.receiverWavelength - dt * 1.35);
      }
      if (pad.buttons[5]?.pressed) {
        this.setReceiverWavelength(this.receiverWavelength + dt * 1.35);
      }
    }

    // Direct touch / mouse pointer steering
    if (this.pointerActive && ix === 0 && iy === 0) {
      const dx = this.pointerWorldX - this.probe.x;
      const dy = this.pointerWorldY - this.probe.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        const strength = Math.min(1, dist / 95);
        ix = (dx / dist) * strength;
        iy = (dy / dist) * strength;
      }
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 1) {
      ix /= mag;
      iy /= mag;
    }

    const accel = 760;
    const maxSpeed = this.inDust ? 195 : 295;
    this.probeVx += ix * accel * dt;
    this.probeVy += iy * accel * dt;

    // Smooth space drag
    const damping = Math.exp(-3.4 * dt);
    this.probeVx *= damping;
    this.probeVy *= damping;

    const speed = Math.hypot(this.probeVx, this.probeVy);
    if (speed > maxSpeed) {
      this.probeVx = (this.probeVx / speed) * maxSpeed;
      this.probeVy = (this.probeVy / speed) * maxSpeed;
    }

    const prevX = this.probe.x;
    const prevY = this.probe.y;

    this.probe.x = Phaser.Math.Clamp(this.probe.x + this.probeVx * dt, 52, this.worldWidth - 52);
    this.probe.y = Phaser.Math.Clamp(this.probe.y + this.probeVy * dt, 52, this.worldHeight - 52);

    const stepDist = Math.hypot(this.probe.x - prevX, this.probe.y - prevY);
    this.movedDistance += stepDist;
    if (this.movedDistance > 90) {
      gameEvents.emit('tutorial:advance', 1);
    }

    if (speed > 18) {
      const targetAngle = Math.atan2(this.probeVy, this.probeVx) + Math.PI / 2;
      this.probeAngle = Phaser.Math.Angle.RotateTo(this.probeAngle, targetAngle, dt * 6.5);
      this.probe.setRotation(this.probeAngle);
    }
  }

  private updatePairs(dt: number): void {
    const save = this.getSave ? this.getSave() : null;
    const heatMapOn = Boolean(save?.activeInstruments.heat_map);

    for (const pair of this.pairs) {
      pair.angle += pair.orbitSpeed * dt;
      pair.pulsePhase += dt * 2.2;

      const eccFactor = 1 - pair.data.eccentricity * 0.45;
      const rx = pair.data.visualRadius;
      const ry = pair.data.visualRadius * eccFactor;
      const ox = Math.cos(pair.angle) * rx;
      const oy = Math.sin(pair.angle) * ry;

      pair.planetA.setPosition(pair.cx + ox, pair.cy + oy);
      pair.planetB.setPosition(pair.cx - ox * 0.9, pair.cy - oy * 0.9);
      pair.planetA.rotation += dt * 0.18;
      pair.planetB.rotation -= dt * 0.22;

      // Faint thermal pairs are dim until Heat Map is active or probe is close
      const dist = this.probe
        ? Phaser.Math.Distance.Between(this.probe.x, this.probe.y, pair.cx, pair.cy)
        : 999;
      const analyzed = Boolean(save?.analyzedPairIds.includes(pair.data.id));

      let alpha = 1.0;
      if (pair.data.isFaintThermal && !analyzed && !heatMapOn) {
        alpha = dist < 210 ? Phaser.Math.Clamp(1 - (dist - 90) / 140, 0.2, 1) : 0.16;
      }
      if (this.inDust && !save?.activeInstruments.spectroscopic_filter && !analyzed) {
        alpha *= 0.52;
      }

      pair.planetA.setAlpha(alpha);
      pair.planetB.setAlpha(alpha);
    }
  }

  private updateDust(dt: number): void {
    let touchingDust = false;
    for (const d of this.dustClouds) {
      d.sprite.x += d.vx * dt;
      d.sprite.y += d.vy * dt;
      d.sprite.rotation += d.rotSpeed * dt;

      if (d.sprite.x < -80) d.sprite.x = this.worldWidth + 80;
      if (d.sprite.x > this.worldWidth + 80) d.sprite.x = -80;
      if (d.sprite.y < -80) d.sprite.y = this.worldHeight + 80;
      if (d.sprite.y > this.worldHeight + 80) d.sprite.y = -80;

      if (this.probe) {
        const dist = Phaser.Math.Distance.Between(
          this.probe.x,
          this.probe.y,
          d.sprite.x,
          d.sprite.y,
        );
        if (dist < d.hitRadius + 24) {
          touchingDust = true;
        }
      }
    }

    const wasInDust = this.inDust;
    this.inDust = touchingDust;
    this.dustSoundCooldown = Math.max(0, this.dustSoundCooldown - dt);

    if (this.inDust && !wasInDust && this.isPlaying) {
      if (this.dustSoundCooldown <= 0) {
        this.audio?.playSfx('static', { volume: 0.45 });
        this.dustSoundCooldown = 1.2;
      }
      gameEvents.emit('popup:trigger', 'dust_distortion');
    }
  }

  private updateCalibration(dt: number): void {
    const save = this.getSave();
    const scanRadius = 155;
    let nearest: PairEntity | null = null;
    let bestDist = scanRadius;

    for (const pair of this.pairs) {
      if (save.analyzedPairIds.includes(pair.data.id)) continue;
      const dist = Phaser.Math.Distance.Between(this.probe.x, this.probe.y, pair.cx, pair.cy);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = pair;
      }
    }

    if (nearest !== this.activeTarget) {
      this.activeTarget = nearest;
      this.lockProgress = 0;
      if (nearest) {
        this.audio?.playSfx('ping', { volume: 0.5 });
        gameEvents.emit('tutorial:advance', 2);
      }
    }

    let alignmentQuality = 0;
    if (this.activeTarget) {
      const diff = Math.abs(this.receiverWavelength - this.activeTarget.data.targetWavelength);
      const tolerance = 0.28;
      alignmentQuality = Phaser.Math.Clamp(1 - diff / 0.75, 0, 1);

      const filterActive = Boolean(save.activeInstruments.spectroscopic_filter);
      if (diff <= tolerance) {
        const baseRate = 0.46;
        const dustPenalty = this.inDust ? (filterActive ? 0.75 : 0.24) : 1.0;
        const filterBoost = filterActive ? 1.25 : 1.0;
        this.lockProgress = Math.min(1, this.lockProgress + baseRate * dustPenalty * filterBoost * dt);
      } else {
        const decay = this.inDust && !filterActive ? 0.38 : 0.14;
        this.lockProgress = Math.max(0, this.lockProgress - decay * dt);
      }

      if (this.lockProgress >= 1) {
        const lockedPair = this.activeTarget.data;
        this.lockProgress = 0;
        this.activeTarget = null;
        this.audio?.playSfx('lock', { volume: 0.65 });
        gameEvents.emit('tutorial:advance', 3);
        gameEvents.emit('pair:locked', lockedPair);
      }
    } else {
      this.lockProgress = 0;
    }

    // Throttle UI sync to ~24 Hz for crisp, low-overhead DOM updates
    this.lastHudEmit += dt;
    if (this.lastHudEmit >= 0.04) {
      this.lastHudEmit = 0;
      gameEvents.emit('calibration:update', {
        pair: this.activeTarget ? this.activeTarget.data : null,
        receiverWavelength: this.receiverWavelength,
        lockProgress: this.lockProgress,
        inDust: this.inDust,
        alignmentQuality,
      });
    }
  }

  private drawStars(cam: Phaser.Cameras.Scene2D.Camera): void {
    const g = this.starGfx;
    g.clear();
    const w = this.scale.width;
    const h = this.scale.height;

    for (const s of this.stars) {
      const sx = ((s.x - cam.scrollX * s.parallax) % w + w) % w;
      const sy = ((s.y - cam.scrollY * s.parallax) % h + h) % h;
      const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 2.1 + s.phase);
      g.fillStyle(0xffe6ba, s.alpha * twinkle);
      g.fillCircle(sx, sy, s.r);
    }
  }

  private drawOverlays(): void {
    const g = this.overlayGfx;
    g.clear();
    const save = this.getSave ? this.getSave() : null;
    const heatMapOn = Boolean(save?.activeInstruments.heat_map);
    const tracerOn = Boolean(save?.activeInstruments.trajectory_tracer);

    // Draw probe scanner halo & directional beacon
    if (this.probe) {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.5);
      const ringColor = this.inDust ? 0xff6b7a : this.activeTarget ? 0x6de8d8 : 0xf6c970;
      g.lineStyle(1.8, ringColor, 0.35 + pulse * 0.25);
      g.strokeCircle(this.probe.x, this.probe.y, 44 + pulse * 6);
      g.lineStyle(1, ringColor, 0.14);
      g.strokeCircle(this.probe.x, this.probe.y, 155);
    }

    // Draw binary pair rings, heat maps, trajectories, and lock link
    for (const pair of this.pairs) {
      const analyzed = Boolean(save?.analyzedPairIds.includes(pair.data.id));
      const pulse = 0.5 + 0.5 * Math.sin(pair.pulsePhase);

      // Stellar Nursery Heat Map thermal bloom
      if (heatMapOn && !analyzed) {
        g.fillStyle(0xff6b9d, 0.11 + pulse * 0.06);
        g.fillCircle(pair.cx, pair.cy, 72 + pulse * 10);
        g.fillStyle(0xf6c970, 0.16);
        g.fillCircle(pair.cx, pair.cy, 44);
      }

      // Faint unrevealed pair hides signature ring unless close or Heat Map is on
      const dist = this.probe
        ? Phaser.Math.Distance.Between(this.probe.x, this.probe.y, pair.cx, pair.cy)
        : 999;
      const visibleSig =
        analyzed || heatMapOn || !pair.data.isFaintThermal || dist < 210;

      if (visibleSig) {
        const ringColor = analyzed
          ? 0x72e8a8
          : this.activeTarget === pair
            ? 0x6de8d8
            : 0xf274a8;
        const alpha = analyzed ? 0.45 : 0.38 + pulse * 0.34;
        g.lineStyle(analyzed ? 1.5 : 2, ringColor, alpha);
        g.strokeCircle(pair.cx, pair.cy, pair.data.visualRadius + 20 + (analyzed ? 0 : pulse * 5));

        // Rare volatile anomaly sparkle ring
        if (pair.data.anomalyName && !analyzed) {
          g.lineStyle(1.2, 0x6de8d8, 0.45 + pulse * 0.25);
          g.strokeCircle(pair.cx, pair.cy, pair.data.visualRadius + 30);
        }
      }

      // Orbital Trajectory Tracers (shows smooth wide circle vs tight eccentric oval + drift vector)
      if (tracerOn && visibleSig) {
        const eccFactor = 1 - pair.data.eccentricity * 0.45;
        const rx = pair.data.visualRadius;
        const ry = pair.data.visualRadius * eccFactor;
        const color = pair.data.origin === 'fragmentation' ? 0xf6c970 : 0xf274a8;
        g.lineStyle(1.4, color, 0.55);
        g.strokeEllipse(pair.cx, pair.cy, rx * 2, ry * 2);

        // Drift trajectory arrow
        const driftAngle = pair.data.origin === 'scattering' ? -0.55 : 0.35;
        const x1 = pair.cx - Math.cos(driftAngle) * 52;
        const y1 = pair.cy - Math.sin(driftAngle) * 52;
        const x2 = pair.cx + Math.cos(driftAngle) * 52;
        const y2 = pair.cy + Math.sin(driftAngle) * 52;
        g.lineStyle(1.5, color, 0.4);
        g.lineBetween(x1, y1, x2, y2);
      }

      // Active beam from probe to calibrating target
      if (this.activeTarget === pair && this.probe) {
        g.lineStyle(2.2, 0x6de8d8, 0.55 + this.lockProgress * 0.4);
        g.lineBetween(this.probe.x, this.probe.y, pair.cx, pair.cy);
      }
    }

    // Subtle static noise lines over probe when inside cosmic dust
    if (this.inDust && this.probe && !save?.activeInstruments.spectroscopic_filter) {
      g.lineStyle(1.5, 0xff8da6, 0.45);
      for (let i = 0; i < 6; i++) {
        const oy = ((this.elapsed * 180 + i * 29) % 120) - 60;
        g.lineBetween(this.probe.x - 42, this.probe.y + oy, this.probe.x + 42, this.probe.y + oy);
      }
    }
  }
}
