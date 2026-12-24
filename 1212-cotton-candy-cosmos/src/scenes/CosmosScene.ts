import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { SPECTRAL_ELEMENTS } from '../data/scienceData';
import { evaluatePlanetAt, getPresetById } from '../physics/photoevaporation';
import { ElementId, PlanetSnapshot, SimParams } from '../types';

interface UvStreak {
  x: number;
  y: number;
  vx: number;
  len: number;
  alpha: number;
  color: number;
  wavePhase: number;
  waveAmp: number;
}

interface GasPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  maxLife: number;
  life: number;
  color: number;
  rotSpeed: number;
  rot: number;
}

interface SpectralPacket {
  id: ElementId;
  symbol: string;
  colorHex: number;
  x: number;
  y: number;
  baseOffsetX: number;
  baseOffsetY: number;
  phase: number;
  scanProgress: number; // 0..1
  scanned: boolean;
  labelText?: Phaser.GameObjects.Text;
}

export class CosmosScene extends Phaser.Scene {
  public bus = new EventEmitter();

  public params: SimParams = {
    presetId: 'kepler-51b',
    uvOutput: 1.4,
    hazeDensity: 0.65,
    timeMyr: 0,
    playing: false,
    speedMyrPerSec: 6.5,
  };

  public snapshot: PlanetSnapshot = evaluatePlanetAt(
    getPresetById('kepler-51b'),
    1.4,
    0.65,
    0
  );

  public spectroActive = false;
  public scannedElements = new Set<ElementId>();

  // Scene display objects (recreated in create())
  private bgTile!: Phaser.GameObjects.TileSprite;
  private uvGraphics!: Phaser.GameObjects.Graphics;
  private gasGraphics!: Phaser.GameObjects.Graphics;
  private spectroGraphics!: Phaser.GameObjects.Graphics;

  private starGlowOuter!: Phaser.GameObjects.Arc;
  private starGlowInner!: Phaser.GameObjects.Arc;
  private starSprite!: Phaser.GameObjects.Image;

  private planetContainer!: Phaser.GameObjects.Container;
  private hazeHalo!: Phaser.GameObjects.Arc;
  private puffOuter!: Phaser.GameObjects.Image;
  private puffInner!: Phaser.GameObjects.Image;
  private coreSprite!: Phaser.GameObjects.Image;

  private probeSprite!: Phaser.GameObjects.Image;
  private probePos = { x: 640, y: 360 };
  private probeTarget = { x: 640, y: 360 };
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: Record<string, Phaser.Input.Keyboard.Key>;

  // Dynamic layout coordinates
  private viewW = 1280;
  private viewH = 720;
  private starX = 180;
  private starY = 360;
  private planetX = 560;
  private planetY = 360;
  private baseScale = 1;

  // VFX pools
  private uvStreaks: UvStreak[] = [];
  private gasPuffs: GasPuff[] = [];
  private packets: SpectralPacket[] = [];
  private elapsedSec = 0;
  private wobbleAmp = 0;
  private wobbleTime = 0;
  private gasSpawnAccum = 0;
  private lastPingSec = 0;
  private lastSwooshSec = 0;

  private boundResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'CosmosScene' });
  }

  public preload(): void {
    this.load.image('cosmos_bg', 'assets/backgrounds/cosmos_bg.png');
    this.load.image('young_star', 'assets/sprites/young_star.png');
    this.load.image('planet_core', 'assets/sprites/planet_core.png');
    this.load.image('cotton_puff_cloud', 'assets/sprites/cotton_puff_cloud.png');
    this.load.image('spectrometer_probe', 'assets/sprites/spectrometer_probe.png');
  }

  public create(): void {
    this.elapsedSec = 0;
    this.wobbleAmp = 0;
    this.uvStreaks = [];
    this.gasPuffs = [];

    // 1. Background nebula TileSprite
    this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'cosmos_bg').setOrigin(0, 0);
    this.bgTile.setDepth(0);

    // 2. UV Wind-Stream graphics layer
    this.uvGraphics = this.add.graphics().setDepth(2);

    // 3. Young Host Star
    this.starGlowOuter = this.add.circle(0, 0, 140, 0xc77dff, 0.16).setDepth(3);
    this.starGlowInner = this.add.circle(0, 0, 95, 0xffe08a, 0.25).setDepth(3);
    this.starSprite = this.add.image(0, 0, 'young_star').setDepth(4);

    // 4. Escaping Gas Cloud tail graphics
    this.gasGraphics = this.add.graphics().setDepth(5);

    // 5. Super-Puff Planet assembly
    this.planetContainer = this.add.container(0, 0).setDepth(6);
    this.hazeHalo = this.add.circle(0, 0, 100, 0xffb3e6, 0.18);
    this.puffOuter = this.add.image(0, 0, 'cotton_puff_cloud').setAlpha(0.76);
    this.puffInner = this.add.image(0, 0, 'cotton_puff_cloud').setAlpha(0.62);
    this.coreSprite = this.add.image(0, 0, 'planet_core');
    this.planetContainer.add([this.hazeHalo, this.puffOuter, this.puffInner, this.coreSprite]);

    // Make planet interactive: tap to squish & squeak!
    this.coreSprite.setInteractive({ useHandCursor: true });
    this.puffOuter.setInteractive({ useHandCursor: true });
    const onPlanetPoke = () => {
      if (this.spectroActive) return;
      this.triggerPlanetWobble(0.18);
      this.bus.emit('planet-squeak');
    };
    this.coreSprite.on('pointerdown', onPlanetPoke);
    this.puffOuter.on('pointerdown', onPlanetPoke);

    // 6. Spectrometer scan graphics & probe
    this.spectroGraphics = this.add.graphics().setDepth(10);
    this.probeSprite = this.add.image(0, 0, 'spectrometer_probe').setDepth(12).setVisible(false);

    // Create spectral gas packets
    this.initSpectralPackets();

    // Pointer input for aiming spectrometer probe
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.spectroActive) {
        this.probeTarget.x = p.x;
        this.probeTarget.y = p.y;
      }
    });
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.spectroActive) {
        this.probeTarget.x = p.x;
        this.probeTarget.y = p.y;
      }
    });

    // Optional keyboard movement for spectrometer probe
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }

    // Seed initial UV streaks
    for (let i = 0; i < 42; i++) {
      this.uvStreaks.push(this.createUvStreak(true));
    }

    // Initial responsive layout
    this.applyLayout(this.scale.width, this.scale.height);
    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);

    this.events.once('shutdown', () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
      this.packets.forEach((pk) => pk.labelText?.destroy());
      this.packets = [];
    });

    this.recomputeSnapshot();
    this.bus.emit('scene-ready');
  }

  private initSpectralPackets(): void {
    this.packets.forEach((pk) => pk.labelText?.destroy());
    const offsets = [
      { ox: 120, oy: -55 },
      { ox: 185, oy: 12 },
      { ox: 135, oy: 68 },
    ];
    this.packets = SPECTRAL_ELEMENTS.map((el, i) => {
      const label = this.add
        .text(0, 0, el.symbol, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: '18px',
          color: '#ffffff',
          stroke: '#1c1038',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(11)
        .setVisible(false);
      return {
        id: el.id,
        symbol: el.symbol,
        colorHex: el.colorHex,
        x: 0,
        y: 0,
        baseOffsetX: offsets[i].ox,
        baseOffsetY: offsets[i].oy,
        phase: i * 2.1,
        scanProgress: this.scannedElements.has(el.id) ? 1 : 0,
        scanned: this.scannedElements.has(el.id),
        labelText: label,
      };
    });
  }

  public applyLayout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(300, h);

    if (this.bgTile) {
      this.bgTile.setSize(this.viewW, this.viewH);
      const scaleY = this.viewH / 1024;
      this.bgTile.setTileScale(scaleY, scaleY);
    }

    const isPortrait = this.viewH > this.viewW * 1.08;
    this.baseScale = Math.max(0.55, Math.min(1.15, Math.min(this.viewW / 1100, this.viewH / 640)));

    if (isPortrait) {
      this.starX = this.viewW * 0.14;
      this.starY = this.viewH * 0.48;
      this.planetX = this.viewW * 0.56;
      this.planetY = this.viewH * 0.48;
    } else {
      // Leave comfortable room on the right for the Fulton Radius Valley chart on desktop
      const rightReserve = this.viewW > 720 ? 310 : 40;
      const playW = this.viewW - rightReserve;
      this.starX = Math.max(76, playW * 0.17);
      this.starY = this.viewH * 0.45;
      this.planetX = Math.max(this.starX + 165, playW * 0.57);
      this.planetY = this.viewH * 0.45;
    }

    if (this.starSprite) {
      this.starSprite.setPosition(this.starX, this.starY);
      this.starGlowOuter.setPosition(this.starX, this.starY);
      this.starGlowInner.setPosition(this.starX, this.starY);
    }
    if (this.planetContainer) {
      this.planetContainer.setPosition(this.planetX, this.planetY);
    }

    if (!this.spectroActive) {
      this.probePos.x = this.planetX + 145 * this.baseScale;
      this.probePos.y = this.planetY - 20;
      this.probeTarget.x = this.probePos.x;
      this.probeTarget.y = this.probePos.y;
    }
  }

  public setParams(partial: Partial<SimParams>): void {
    const prevUv = this.params.uvOutput;
    const prevPreset = this.params.presetId;
    Object.assign(this.params, partial);

    if (partial.uvOutput !== undefined && Math.abs(partial.uvOutput - prevUv) > 0.15) {
      this.triggerPlanetWobble(0.09);
      if (this.elapsedSec - this.lastSwooshSec > 0.45) {
        this.lastSwooshSec = this.elapsedSec;
        this.bus.emit('uv-swoosh');
      }
    }
    if (partial.presetId && partial.presetId !== prevPreset) {
      this.triggerPlanetWobble(0.16);
      this.bus.emit('planet-squeak');
    }

    this.recomputeSnapshot();
  }

  public setSpectrometerActive(active: boolean): void {
    this.spectroActive = active;
    if (this.probeSprite) {
      this.probeSprite.setVisible(active);
    }
    this.packets.forEach((pk) => pk.labelText?.setVisible(active));
    if (active) {
      this.probeTarget.x = this.planetX + 150 * this.baseScale;
      this.probeTarget.y = this.planetY;
      this.probePos.x = this.probeTarget.x;
      this.probePos.y = this.probeTarget.y;
    } else if (this.spectroGraphics) {
      this.spectroGraphics.clear();
    }
  }

  public syncScannedElements(ids: ElementId[]): void {
    this.scannedElements = new Set(ids);
    for (const pk of this.packets) {
      if (this.scannedElements.has(pk.id)) {
        pk.scanned = true;
        pk.scanProgress = 1;
      }
    }
  }

  public triggerPlanetWobble(intensity = 0.14): void {
    this.wobbleAmp = Math.min(0.24, Math.max(this.wobbleAmp, intensity));
  }

  public recomputeSnapshot(): void {
    const preset = getPresetById(this.params.presetId);
    const prevZone = this.snapshot.zone;
    this.snapshot = evaluatePlanetAt(
      preset,
      this.params.uvOutput,
      this.params.hazeDensity,
      this.params.timeMyr
    );
    this.bus.emit('snapshot-updated', this.snapshot, prevZone);
  }

  private createUvStreak(randomX: boolean): UvStreak {
    const colors = [0xd48bff, 0x8ce7ff, 0xffe08a, 0xffa6e2];
    const spreadY = Math.min(this.viewH * 0.42, 230 * this.baseScale);
    return {
      x: randomX ? this.starX + Math.random() * (this.viewW - this.starX) : this.starX + 36 * this.baseScale,
      y: this.starY + (Math.random() - 0.5) * 2 * spreadY,
      vx: 210 + Math.random() * 190,
      len: 28 + Math.random() * 52,
      alpha: 0.25 + Math.random() * 0.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      wavePhase: Math.random() * Math.PI * 2,
      waveAmp: 4 + Math.random() * 10,
    };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  /**
   * Deterministic simulation step (called by Phaser update and window.game.sim).
   */
  public stepSimulation(dt: number): void {
    this.elapsedSec += dt;

    // 1. Advance timeline when playing
    if (this.params.playing) {
      const nextT = this.params.timeMyr + this.params.speedMyrPerSec * dt;
      if (nextT >= 100) {
        this.params.timeMyr = 100;
        this.params.playing = false;
        this.recomputeSnapshot();
        this.bus.emit('timeline-finished');
      } else {
        this.params.timeMyr = nextT;
        this.recomputeSnapshot();
      }
    }

    // 2. Slow cosmic drift on nebula background
    if (this.bgTile) {
      this.bgTile.tilePositionX += (10 + this.params.uvOutput * 6) * dt;
    }

    // 3. Animate Young Host Star (pulses with UV output)
    const uvNorm = (this.params.uvOutput - 0.2) / 2.8; // 0..1
    const starPulse = 1 + Math.sin(this.elapsedSec * (2.6 + uvNorm * 3.5)) * (0.03 + uvNorm * 0.04);
    const starScale = (0.38 + uvNorm * 0.09) * this.baseScale * starPulse;
    if (this.starSprite) {
      this.starSprite.setScale(starScale);
      this.starSprite.setRotation(Math.sin(this.elapsedSec * 0.7) * 0.06);
      this.starGlowOuter.setScale((0.85 + uvNorm * 0.55) * this.baseScale * starPulse);
      this.starGlowOuter.setAlpha(0.12 + uvNorm * 0.16);
      this.starGlowInner.setScale((0.85 + uvNorm * 0.35) * this.baseScale * starPulse);
      this.starGlowInner.setAlpha(0.18 + uvNorm * 0.18);
    }

    // 4. Update & draw UV wind-stream ribbons
    this.updateUvStreaks(dt, uvNorm);

    // 5. Animate Super-Puff Planet (core + billowing cotton-candy envelope + haze)
    this.updatePlanetVisuals(dt, uvNorm);

    // 6. Update escaping cotton-candy gas cloud tail
    this.updateGasTail(dt);

    // 7. Update Spectrometer scan mini-game
    if (this.spectroActive) {
      this.updateSpectrometer(dt);
    }

    this.bus.emit('frame-tick', dt);
  }

  private updateUvStreaks(dt: number, uvNorm: number): void {
    const speedMult = 0.65 + uvNorm * 1.45;
    const activeCount = Math.floor(16 + uvNorm * 26);

    this.uvGraphics.clear();
    for (let i = 0; i < this.uvStreaks.length; i++) {
      const s = this.uvStreaks[i];
      if (i >= activeCount) continue;

      s.x += s.vx * speedMult * dt;
      s.wavePhase += 4.5 * dt;
      const drawY = s.y + Math.sin(s.wavePhase) * s.waveAmp;

      if (s.x - s.len > this.viewW + 40) {
        const fresh = this.createUvStreak(false);
        this.uvStreaks[i] = fresh;
        continue;
      }

      const lineW = (1.6 + uvNorm * 2.2) * this.baseScale;
      const alpha = Math.min(0.88, s.alpha * (0.55 + uvNorm * 0.75));
      this.uvGraphics.lineStyle(lineW, s.color, alpha);
      this.uvGraphics.beginPath();
      this.uvGraphics.moveTo(s.x - s.len * (0.7 + uvNorm * 0.6), drawY);
      this.uvGraphics.lineTo(s.x, drawY + Math.cos(s.wavePhase) * 2.5);
      this.uvGraphics.strokePath();

      // Tiny sparkling head
      this.uvGraphics.fillStyle(0xffffff, alpha * 0.8);
      this.uvGraphics.fillCircle(s.x, drawY, lineW * 0.75);
    }
  }

  private updatePlanetVisuals(dt: number, uvNorm: number): void {
    if (!this.planetContainer) return;

    this.wobbleTime += dt * 11;
    this.wobbleAmp = Math.max(0, this.wobbleAmp - dt * 0.32);

    const bobY = Math.sin(this.elapsedSec * 1.9) * 8 * this.baseScale;
    this.planetContainer.setPosition(this.planetX, this.planetY + bobY);

    const preset = getPresetById(this.params.presetId);
    const snap = this.snapshot;

    // Core size (rocky Super-Earth core stays constant ~52px diameter at baseScale=1)
    const coreScale = 0.115 * this.baseScale * (snap.coreRadiusEarth / 1.32);
    this.coreSprite.setScale(coreScale);
    this.coreSprite.setRotation(this.elapsedSec * 0.08);

    // Cotton-candy envelope visual radius scales smoothly from core up to huge super-puff!
    // Map radiusEarth (1.3 .. 11.5) to sprite scale (0.0 .. 0.56)
    const envFrac = Math.max(0, Math.min(1, (snap.radiusEarth - snap.coreRadiusEarth) / 8.8));
    const puffBaseScale = envFrac > 0.008 ? (0.13 + envFrac * 0.44) * this.baseScale : 0;

    // Bouncy wobble + gentle UV wind flutter
    const flutter = Math.sin(this.elapsedSec * (4.2 + uvNorm * 4)) * (0.014 + uvNorm * 0.012);
    const squash = Math.sin(this.wobbleTime) * this.wobbleAmp;
    const scaleX = puffBaseScale * (1 + squash + flutter);
    const scaleY = puffBaseScale * (1 - squash * 0.85 - flutter * 0.6);

    this.puffOuter.setVisible(puffBaseScale > 0.01);
    this.puffInner.setVisible(puffBaseScale > 0.01);
    this.hazeHalo.setVisible(puffBaseScale > 0.01);

    if (puffBaseScale > 0.01) {
      this.puffOuter.setScale(scaleX, scaleY);
      this.puffOuter.setRotation(this.elapsedSec * 0.16);
      this.puffOuter.setTint(preset.tintHex);
      this.puffOuter.setAlpha(Math.min(0.84, 0.34 + envFrac * 0.42 + this.params.hazeDensity * 0.14));

      this.puffInner.setScale(scaleX * 0.78, scaleY * 0.78);
      this.puffInner.setRotation(-this.elapsedSec * 0.24);
      this.puffInner.setAlpha(Math.min(0.7, 0.26 + envFrac * 0.36));

      const haloRadius = puffBaseScale * 265;
      this.hazeHalo.setRadius(haloRadius);
      this.hazeHalo.setFillStyle(
        this.params.hazeDensity > 0.5 ? 0xffb8e6 : 0xc9a7ff,
        0.08 + this.params.hazeDensity * 0.18 * envFrac
      );
    }
  }

  private updateGasTail(dt: number): void {
    const snap = this.snapshot;
    const preset = getPresetById(this.params.presetId);
    const puffVisualRadius = Math.max(26, (snap.radiusEarth / 9.5) * 115) * this.baseScale;

    // Spawn escaping gas cloud puffs proportional to massLossRate
    if (snap.massLossRate > 0.02) {
      const ratePerSec = 8 + snap.massLossRate * 26;
      this.gasSpawnAccum += ratePerSec * dt;
      while (this.gasSpawnAccum >= 1 && this.gasPuffs.length < 95) {
        this.gasSpawnAccum -= 1;
        const angle = (Math.random() - 0.5) * 1.7;
        const palette = [preset.tintHex, 0xffc6ea, 0xd8b8ff, 0x9cf7e2];
        this.gasPuffs.push({
          x: this.planetX + Math.cos(angle) * puffVisualRadius * 0.75,
          y: this.planetY + Math.sin(angle) * puffVisualRadius * 0.75,
          vx: (68 + snap.massLossRate * 115 + Math.random() * 45) * this.baseScale,
          vy: (Math.random() - 0.5) * 34 * this.baseScale + Math.sin(angle) * 22,
          scale: (9 + Math.random() * 18) * this.baseScale * (0.55 + snap.envelopeFraction * 0.6),
          maxLife: 1.5 + Math.random() * 1.4,
          life: 0,
          color: palette[Math.floor(Math.random() * palette.length)],
          rotSpeed: (Math.random() - 0.5) * 2,
          rot: Math.random() * Math.PI * 2,
        });
      }
    }

    this.gasGraphics.clear();
    for (let i = this.gasPuffs.length - 1; i >= 0; i--) {
      const p = this.gasPuffs[i];
      p.life += dt;
      if (p.life >= p.maxLife || p.x > this.viewW + 60) {
        this.gasPuffs.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt + Math.sin(this.elapsedSec * 3 + i) * 10 * dt;
      const t = p.life / p.maxLife;
      const alpha = Math.sin(Math.PI * t) * 0.45;
      const r = p.scale * (0.75 + t * 0.95);
      this.gasGraphics.fillStyle(p.color, alpha);
      this.gasGraphics.fillCircle(p.x, p.y, r);
      this.gasGraphics.fillStyle(0xffffff, alpha * 0.35);
      this.gasGraphics.fillCircle(p.x - r * 0.25, p.y - r * 0.25, r * 0.45);
    }
  }

  private updateSpectrometer(dt: number): void {
    // Support keyboard/gamepad movement in addition to pointer/touch
    const moveSpeed = 360 * dt;
    let dx = 0;
    let dy = 0;
    if (this.cursors?.left.isDown || this.wasd?.A.isDown) dx -= 1;
    if (this.cursors?.right.isDown || this.wasd?.D.isDown) dx += 1;
    if (this.cursors?.up.isDown || this.wasd?.W.isDown) dy -= 1;
    if (this.cursors?.down.isDown || this.wasd?.S.isDown) dy += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0] || 0) > 0.2) dx += pad.axes[0];
      if (Math.abs(pad.axes[1] || 0) > 0.2) dy += pad.axes[1];
    }

    if (dx !== 0 || dy !== 0) {
      this.probeTarget.x = Phaser.Math.Clamp(this.probeTarget.x + dx * moveSpeed, 40, this.viewW - 40);
      this.probeTarget.y = Phaser.Math.Clamp(this.probeTarget.y + dy * moveSpeed, 70, this.viewH - 90);
    }

    // Smoothly glide probe toward target
    const lerp = Math.min(1, dt * 11);
    this.probePos.x += (this.probeTarget.x - this.probePos.x) * lerp;
    this.probePos.y += (this.probeTarget.y - this.probePos.y) * lerp;

    const probeOffset = 46 * this.baseScale;
    this.probeSprite.setPosition(this.probePos.x + probeOffset, this.probePos.y);
    this.probeSprite.setScale(0.32 * this.baseScale);

    this.spectroGraphics.clear();

    // Draw scanning beam cone from probe lens to reticle center
    this.spectroGraphics.fillStyle(0x8ce7ff, 0.14);
    this.spectroGraphics.beginPath();
    this.spectroGraphics.moveTo(this.probePos.x + probeOffset - 22 * this.baseScale, this.probePos.y - 8 * this.baseScale);
    this.spectroGraphics.lineTo(this.probePos.x - 28 * this.baseScale, this.probePos.y - 28 * this.baseScale);
    this.spectroGraphics.lineTo(this.probePos.x - 28 * this.baseScale, this.probePos.y + 28 * this.baseScale);
    this.spectroGraphics.lineTo(this.probePos.x + probeOffset - 22 * this.baseScale, this.probePos.y + 8 * this.baseScale);
    this.spectroGraphics.closePath();
    this.spectroGraphics.fillPath();

    // Reticle ring at probePos
    const reticleR = 36 * this.baseScale;
    this.spectroGraphics.lineStyle(2.5, 0x8ce7ff, 0.9);
    this.spectroGraphics.strokeCircle(this.probePos.x, this.probePos.y, reticleR);
    this.spectroGraphics.lineStyle(1.5, 0xffffff, 0.6);
    this.spectroGraphics.strokeCircle(this.probePos.x, this.probePos.y, reticleR * 0.55);

    // Update & draw the 3 drifting spectral gas packets in the escaping tail
    for (const pk of this.packets) {
      pk.phase += dt * 1.45;
      pk.x = this.planetX + (pk.baseOffsetX + Math.sin(pk.phase * 0.9) * 26) * this.baseScale;
      pk.y = this.planetY + (pk.baseOffsetY + Math.cos(pk.phase * 1.2) * 20) * this.baseScale;

      const pkRadius = 28 * this.baseScale;
      const dist = Phaser.Math.Distance.Between(this.probePos.x, this.probePos.y, pk.x, pk.y);
      const inRange = dist < reticleR + pkRadius * 0.7;

      if (inRange && !pk.scanned) {
        pk.scanProgress = Math.min(1, pk.scanProgress + dt * 0.95);
        if (this.elapsedSec - this.lastPingSec > 0.24) {
          this.lastPingSec = this.elapsedSec;
          this.bus.emit('scan-ping');
        }
        if (pk.scanProgress >= 1) {
          pk.scanned = true;
          this.scannedElements.add(pk.id);
          this.bus.emit('element-scanned', pk.id);
        }
      } else if (!pk.scanned) {
        pk.scanProgress = Math.max(0, pk.scanProgress - dt * 0.45);
      }

      // Draw glowing gas packet
      const pulse = 1 + Math.sin(this.elapsedSec * 4 + pk.phase) * 0.1;
      this.spectroGraphics.fillStyle(pk.colorHex, pk.scanned ? 0.24 : 0.38);
      this.spectroGraphics.fillCircle(pk.x, pk.y, pkRadius * pulse);
      this.spectroGraphics.lineStyle(2.5, pk.scanned ? 0xffffff : pk.colorHex, pk.scanned ? 0.95 : 0.85);
      this.spectroGraphics.strokeCircle(pk.x, pk.y, pkRadius * 0.82);

      // Scan progress arc
      if (pk.scanProgress > 0 && !pk.scanned) {
        this.spectroGraphics.lineStyle(5, 0xffffff, 0.95);
        this.spectroGraphics.beginPath();
        this.spectroGraphics.arc(
          pk.x,
          pk.y,
          pkRadius * 1.08,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * pk.scanProgress,
          false
        );
        this.spectroGraphics.strokePath();
      }

      if (pk.labelText) {
        pk.labelText.setPosition(pk.x, pk.y);
        pk.labelText.setText(pk.scanned ? `✓ ${pk.symbol}` : pk.symbol);
      }
    }
  }

  public getProbePosition(): { x: number; y: number } {
    return { x: Math.round(this.probePos.x), y: Math.round(this.probePos.y) };
  }
}
