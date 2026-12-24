import Phaser from 'phaser';
import type { GameState } from '../gameState';

interface WindStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  color: number;
}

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

interface ResonanceRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

export class WaspScene extends Phaser.Scene {
  private gameState!: GameState;
  private bgImage!: Phaser.GameObjects.Image;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private probeSprite!: Phaser.GameObjects.Image;
  private cloudSprites = new Map<number, Phaser.GameObjects.Image>();

  private windStreaks: WindStreak[] = [];
  private sparks: SparkParticle[] = [];
  private rings: ResonanceRing[] = [];
  private flareFlash = 0;

  private keys!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
  };

  private isPointerDown = false;
  private resizeHandler?: () => void;
  private unbindEvents: Array<() => void> = [];

  constructor() {
    super({ key: 'WaspScene' });
  }

  init(data: { gameState: GameState }): void {
    this.gameState = data.gameState;
    this.cloudSprites.clear();
    this.windStreaks = [];
    this.sparks = [];
    this.rings = [];
    this.flareFlash = 0;
    this.isPointerDown = false;
  }

  preload(): void {
    this.load.image('bg_sky', 'assets/backgrounds/wasp76b_sky.png');
    this.load.image('probe', 'assets/sprites/spectro_probe.png');
    this.load.image('vapor_cloud', 'assets/sprites/iron_vapor_cloud.png');
    this.load.image('rain_cloud', 'assets/sprites/iron_rain_cloud.png');
  }

  create(): void {
    this.bgImage = this.add.image(0, 0, 'bg_sky').setOrigin(0.5, 0.5).setDepth(0);

    this.fxGraphics = this.add.graphics().setDepth(3);

    this.probeSprite = this.add.image(0, 0, 'probe').setOrigin(0.5, 0.5).setDepth(5);

    // Seed supersonic equatorial wind streaks
    for (let i = 0; i < 36; i++) {
      this.windStreaks.push({
        x: Math.random(),
        y: 0.08 + Math.random() * 0.78,
        len: 48 + Math.random() * 90,
        speed: 0.16 + Math.random() * 0.24,
        alpha: 0.14 + Math.random() * 0.25,
        color: i % 3 === 0 ? 0xffd27d : i % 3 === 1 ? 0xff8c42 : 0xff5a76,
      });
    }

    // Keyboard controls
    if (this.input.keyboard) {
      this.keys = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }

    // Direct touch & pointer steering in the sky
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.gameState.screen !== 'playing' || this.gameState.paused) return;
      this.isPointerDown = true;
      this.steerToPointer(pointer);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPointerDown) return;
      if (this.gameState.screen !== 'playing' || this.gameState.paused) return;
      this.steerToPointer(pointer);
    });

    this.input.on('pointerup', () => {
      this.isPointerDown = false;
    });

    // Listen to simulation VFX events
    const onSparks = (normX: number, normY: number, count: number) => {
      const { width, height } = this.scale;
      const sx = normX * width;
      const sy = normY * height;
      for (let i = 0; i < count; i++) {
        this.sparks.push({
          x: sx + (Math.random() - 0.5) * 44,
          y: sy + (Math.random() - 0.5) * 16,
          vx: 24 + Math.random() * 55,
          vy: 140 + Math.random() * 190,
          life: 0.55 + Math.random() * 0.55,
          maxLife: 1.1,
          size: 2.2 + Math.random() * 3.0,
          color: Math.random() < 0.45 ? 0xffe699 : Math.random() < 0.8 ? 0xff9333 : 0xff4b4b,
        });
      }
    };

    const onResonance = (normX: number, normY: number) => {
      const { width, height } = this.scale;
      this.rings.push(
        {
          x: normX * width,
          y: normY * height,
          radius: 16,
          maxRadius: Math.min(width, height) * 0.36,
          alpha: 0.95,
          color: 0x5ce8ff,
        },
        {
          x: normX * width,
          y: normY * height,
          radius: 8,
          maxRadius: Math.min(width, height) * 0.24,
          alpha: 0.9,
          color: 0xffe08a,
        }
      );
    };

    const onWindPulse = (normX: number, normY: number) => {
      const { width, height } = this.scale;
      this.rings.push({
        x: normX * width,
        y: normY * height,
        radius: 18,
        maxRadius: Math.min(width, height) * 0.22,
        alpha: 0.85,
        color: 0xffb347,
      });
    };

    const onSfx = (name: string) => {
      if (name === 'flare') {
        this.flareFlash = 1.0;
      }
    };

    this.gameState.on('rainSparks', onSparks);
    this.gameState.on('resonanceBurst', onResonance);
    this.gameState.on('windPulse', onWindPulse);
    this.gameState.on('sfx', onSfx);

    this.unbindEvents = [
      () => this.gameState.off('rainSparks', onSparks),
      () => this.gameState.off('resonanceBurst', onResonance),
      () => this.gameState.off('windPulse', onWindPulse),
      () => this.gameState.off('sfx', onSfx),
    ];

    this.resizeHandler = () => this.layout();
    this.scale.on('resize', this.resizeHandler);
    this.layout();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      for (const fn of this.unbindEvents) fn();
      this.unbindEvents = [];
    });
  }

  private steerToPointer(pointer: Phaser.Input.Pointer): void {
    const { width, height } = this.scale;
    if (width <= 0 || height <= 0) return;
    this.gameState.setProbeTarget(pointer.x / width, pointer.y / height);
  }

  private layout(): void {
    const { width, height } = this.scale;
    if (!this.bgImage || width <= 0 || height <= 0) return;

    // Cover-fit the 2048x1024 split-globe sky across both portrait and landscape viewports
    const scaleX = width / this.bgImage.width;
    const scaleY = height / this.bgImage.height;
    const coverScale = Math.max(scaleX, scaleY);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);

    // Responsive probe sizing
    const minDim = Math.min(width, height);
    const probeScale = Phaser.Math.Clamp((minDim * 0.2) / 256, 0.24, 0.44);
    this.probeSprite.setScale(probeScale);
  }

  private pollKeyboardAndGamepad(dt: number): void {
    if (this.gameState.screen !== 'playing' || this.gameState.paused) return;

    let dx = 0;
    let dy = 0;
    if (this.keys) {
      if (this.keys.left.isDown || this.keys.a.isDown) dx -= 1;
      if (this.keys.right.isDown || this.keys.d.isDown) dx += 1;
      if (this.keys.up.isDown || this.keys.w.isDown) dy -= 1;
      if (this.keys.down.isDown || this.keys.s.isDown) dy += 1;
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.abs(ax) > 0.2) dx += ax;
        if (Math.abs(ay) > 0.2) dy += ay;
        if (pad.buttons[0]?.pressed) this.gameState.triggerWindPulse();
        if (pad.buttons[2]?.pressed) this.gameState.activateThermalVent();
        break;
      }
    }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      const speed = 0.58 * dt;
      this.gameState.moveProbeBy((dx / len) * speed, (dy / len) * speed);
    }
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.pollKeyboardAndGamepad(dt);
    this.gameState.step(dt);

    const { width, height } = this.scale;
    if (width <= 0 || height <= 0) return;

    const minDim = Math.min(width, height);

    // Update Probe position + gentle hover bob
    const px = this.gameState.probe.x * width;
    const py = this.gameState.probe.y * height + Math.sin(_time * 0.004) * 5;
    this.probeSprite.setPosition(px, py);
    this.probeSprite.setVisible(this.gameState.screen !== 'title');

    // Sync Vapor & Iron Rain cloud sprites
    const activeIds = new Set<number>();
    const baseCloudScale = Phaser.Math.Clamp((minDim * 0.24) / 256, 0.28, 0.56);

    for (const cloud of this.gameState.clouds) {
      activeIds.add(cloud.id);
      let sp = this.cloudSprites.get(cloud.id);
      if (!sp) {
        sp = this.add
          .image(cloud.x * width, cloud.y * height, cloud.state === 'condensing' ? 'rain_cloud' : 'vapor_cloud')
          .setOrigin(0.5, 0.5)
          .setDepth(4);
        this.cloudSprites.set(cloud.id, sp);
      }

      const desiredTex = cloud.state === 'condensing' ? 'rain_cloud' : 'vapor_cloud';
      if (sp.texture.key !== desiredTex) {
        sp.setTexture(desiredTex);
      }

      sp.setPosition(cloud.x * width, cloud.y * height);
      sp.setScale(baseCloudScale * cloud.scale);
      if (cloud.guidedGlow > 0.05) {
        sp.setTint(0xfff1c2);
      } else if (cloud.state === 'evaporated') {
        sp.setTint(0xff7d52);
      } else {
        sp.clearTint();
      }
    }

    for (const [id, sp] of this.cloudSprites.entries()) {
      if (!activeIds.has(id)) {
        sp.destroy();
        this.cloudSprites.delete(id);
      }
    }

    // Draw dynamic atmospheric graphics: Terminator band, wind streaks, scanner beam, sparks, rings
    const g = this.fxGraphics;
    g.clear();

    // Glowing Evening Terminator vertical curtain (x = 0.50)
    const termX = width * 0.5;
    const surgeHeat = this.gameState.thermalSurgeActive ? 1 : 0;
    const termColor = surgeHeat ? 0xff5a2b : 0xffb347;
    g.fillStyle(termColor, surgeHeat ? 0.16 : 0.08);
    g.fillRect(termX - width * 0.045, 0, width * 0.09, height);
    g.lineStyle(2, surgeHeat ? 0xff7043 : 0xffe08a, 0.55);
    g.beginPath();
    g.moveTo(termX, 0);
    g.lineTo(termX, height);
    g.strokePath();

    // Supersonic wind stream streaks blowing left -> right
    const windSpeedMult = this.gameState.thermalSurgeActive ? 1.7 : 1.0;
    for (const w of this.windStreaks) {
      w.x += w.speed * windSpeedMult * dt;
      if (w.x > 1.15) {
        w.x = -0.12;
        w.y = 0.08 + Math.random() * 0.78;
      }
      g.lineStyle(2, w.color, w.alpha);
      g.beginPath();
      g.moveTo(w.x * width, w.y * height);
      g.lineTo(w.x * width + w.len, w.y * height);
      g.strokePath();
    }

    // Probe cyan spectrograph scanner beam
    if (this.gameState.screen === 'playing') {
      g.fillStyle(0x5ce8ff, 0.11);
      g.beginPath();
      g.moveTo(px + 12, py + 12);
      g.lineTo(px + 92, py + 110);
      g.lineTo(px - 28, py + 110);
      g.closePath();
      g.fillPath();
    }

    // Falling molten iron rain droplets & glowing sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const alpha = Math.min(1, s.life / (s.maxLife * 0.5));
      g.lineStyle(s.size, s.color, alpha);
      g.beginPath();
      g.moveTo(s.x, s.y);
      g.lineTo(s.x - s.vx * 0.055, s.y - s.vy * 0.055);
      g.strokePath();
      g.fillStyle(0xfff5cc, alpha);
      g.fillCircle(s.x, s.y, s.size * 0.55);
    }

    // Resonance Chime & Wind Pulse expanding rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 4.5) + 45 * dt;
      r.alpha -= dt * 1.15;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        this.rings.splice(i, 1);
        continue;
      }
      g.lineStyle(3, r.color, Math.max(0, r.alpha));
      g.strokeCircle(r.x, r.y, r.radius);
    }

    // Solar flare coronal flash overlay
    if (this.flareFlash > 0 || this.gameState.solarFlareActive) {
      if (this.flareFlash > 0) this.flareFlash = Math.max(0, this.flareFlash - dt * 1.4);
      const pulse = this.gameState.solarFlareActive
        ? 0.09 + 0.05 * Math.sin(_time * 0.012)
        : 0;
      g.fillStyle(0xffe08a, Math.min(0.45, this.flareFlash * 0.35 + pulse));
      g.fillRect(0, 0, width, height);
    }
  }
}
