import Phaser from 'phaser';
import { OrbitalSimulation, STAR_RADIUS } from '../sim/orbitalPhysics';
import { MoonState, Vec2 } from '../types';

export interface SceneBridge {
  sim: OrbitalSimulation;
  onBurnApplied: (moon: MoonState, dvMag: number) => void;
  onDragBurn: (dvx: number, dvy: number) => void;
  onSelectMoon: (id: string) => void;
  onSceneReady: (scene: OrbitalScene) => void;
}

interface ExhaustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class OrbitalScene extends Phaser.Scene {
  private bridge!: SceneBridge;
  private bgTile!: Phaser.GameObjects.TileSprite;
  private gfxBack!: Phaser.GameObjects.Graphics;
  private gfxFront!: Phaser.GameObjects.Graphics;

  private starSprite!: Phaser.GameObjects.Image;
  private giantSprite!: Phaser.GameObjects.Image;
  private neighborSprite!: Phaser.GameObjects.Image;
  private moonSprites = new Map<string, Phaser.GameObjects.Image>();
  private moonLabels = new Map<string, Phaser.GameObjects.Text>();
  private debrisSprites = new Map<number, Phaser.GameObjects.Image>();

  private hillLabel!: Phaser.GameObjects.Text;
  private zoneLabel!: Phaser.GameObjects.Text;
  private neighborLabel!: Phaser.GameObjects.Text;
  private burnReadout!: Phaser.GameObjects.Text;

  private exhaustParticles: ExhaustParticle[] = [];

  // Drag-to-aim burn vector state
  private isDraggingBurn = false;
  private dragStartWorld: Vec2 = { x: 0, y: 0 };
  private dragCurrentWorld: Vec2 = { x: 0, y: 0 };
  private previewDv: Vec2 | null = null;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private worldScale = 1;

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  public init(data: { bridge: SceneBridge }): void {
    this.bridge = data.bridge;
    this.isDraggingBurn = false;
    this.previewDv = null;
    this.exhaustParticles = [];
    this.moonSprites.clear();
    this.moonLabels.clear();
    this.debrisSprites.clear();
  }

  public preload(): void {
    if (!this.textures.exists('deep_cosmos')) {
      this.load.image('deep_cosmos', 'assets/backgrounds/deep_cosmos.png');
      this.load.image('star_host', 'assets/sprites/star_host.png');
      this.load.image('hot_jupiter', 'assets/sprites/hot_jupiter.png');
      this.load.image('moon_ice', 'assets/sprites/moon_ice.png');
      this.load.image('moon_volcanic', 'assets/sprites/moon_volcanic.png');
      this.load.image('planet_shepherd', 'assets/sprites/planet_shepherd.png');
      this.load.image('debris_chunk', 'assets/sprites/debris_chunk.png');
    }
  }

  public create(): void {
    // Deep cosmos seamless tiled backdrop in world space centered on camera
    this.bgTile = this.add.tileSprite(0, 0, 2048, 2048, 'deep_cosmos');
    this.bgTile.setOrigin(0.5, 0.5);
    this.bgTile.setScrollFactor(1);
    this.bgTile.setDepth(-20);
    this.bgTile.setAlpha(0.95);

    // Back graphics: gravity contours, safe orbit band, Hill Sphere, trajectory predictions
    this.gfxBack = this.add.graphics();
    this.gfxBack.setDepth(1);

    // Celestial sprites (sized from parts.body ratios so silhouettes match physical radii cleanly)
    this.starSprite = this.add.image(0, 0, 'star_host').setDepth(5);
    this.starSprite.setDisplaySize(STAR_RADIUS * 2.95, STAR_RADIUS * 2.95);

    this.giantSprite = this.add.image(0, 0, 'hot_jupiter').setDepth(6);
    this.giantSprite.setDisplaySize(64, 64);

    this.neighborSprite = this.add.image(0, 0, 'planet_shepherd').setDepth(6);
    this.neighborSprite.setDisplaySize(54, 54);

    // Front graphics: velocity vectors, burn arrow, lock rings, flare pulse, exhaust particles
    this.gfxFront = this.add.graphics();
    this.gfxFront.setDepth(12);

    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#a5f3fc',
      stroke: '#040814',
      strokeThickness: 3
    };

    this.hillLabel = this.add.text(0, 0, 'HILL SPHERE', {
      ...labelStyle,
      color: '#7dd3fc',
      fontSize: '11px'
    }).setOrigin(0.5, 1).setDepth(14);

    this.zoneLabel = this.add.text(0, 0, 'PLOONET SAFE ORBIT ZONE', {
      ...labelStyle,
      color: '#6ee7b7',
      fontSize: '11px'
    }).setOrigin(0.5, 0.5).setDepth(4);

    this.neighborLabel = this.add.text(0, 0, 'GRAVITY ASSIST', {
      ...labelStyle,
      color: '#38bdf8',
      fontSize: '11px'
    }).setOrigin(0.5, 1).setDepth(14);

    this.burnReadout = this.add.text(0, 0, '', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '12px',
      color: '#ffd166',
      backgroundColor: 'rgba(8,14,30,0.85)',
      padding: { x: 6, y: 3 }
    }).setOrigin(0.5, 1).setDepth(20).setVisible(false);

    this.rebuildDynamicSprites();
    this.updateCameraLayout(this.scale.width, this.scale.height);

    // Responsive camera layout on resize
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateCameraLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Pointer interaction for selecting moons and drag-to-aim thruster burns
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.bridge.sim.screen !== 'playing') return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

      // Check if clicking near any moon to select it first
      for (const m of this.bridge.sim.moons) {
        if (m.status === 'lost') continue;
        if (Math.hypot(worldPt.x - m.x, worldPt.y - m.y) < 34 / Math.max(this.worldScale, 0.5)) {
          this.bridge.onSelectMoon(m.id);
          break;
        }
      }

      const sel = this.bridge.sim.getSelectedMoon();
      if (!sel || sel.status === 'lost' || sel.status === 'ploonet') return;

      this.isDraggingBurn = true;
      this.dragStartWorld = { x: worldPt.x, y: worldPt.y };
      this.dragCurrentWorld = { x: worldPt.x, y: worldPt.y };
      this.previewDv = null;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingBurn) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.dragCurrentWorld = { x: worldPt.x, y: worldPt.y };
      const dx = this.dragCurrentWorld.x - this.dragStartWorld.x;
      const dy = this.dragCurrentWorld.y - this.dragStartWorld.y;
      const len = Math.hypot(dx, dy);
      if (len > 10) {
        const clamped = Math.min(len, 130);
        const dvScale = 0.28;
        this.previewDv = {
          x: (dx / len) * clamped * dvScale,
          y: (dy / len) * clamped * dvScale
        };
      } else {
        this.previewDv = null;
      }
    });

    const finishDrag = () => {
      if (!this.isDraggingBurn) return;
      this.isDraggingBurn = false;
      this.burnReadout.setVisible(false);
      if (this.previewDv) {
        const dv = this.previewDv;
        this.previewDv = null;
        this.bridge.onDragBurn(dv.x, dv.y);
      }
    };

    this.input.on('pointerup', finishDrag);
    this.input.on('pointerupoutside', finishDrag);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.bridge.onSceneReady(this);
  }

  public rebuildDynamicSprites(): void {
    for (const s of this.moonSprites.values()) s.destroy();
    for (const l of this.moonLabels.values()) l.destroy();
    for (const d of this.debrisSprites.values()) d.destroy();
    this.moonSprites.clear();
    this.moonLabels.clear();
    this.debrisSprites.clear();
    this.exhaustParticles = [];

    for (const m of this.bridge.sim.moons) {
      const sprite = this.add.image(m.x, m.y, m.textureKey).setDepth(8);
      sprite.setDisplaySize(24, 24);
      this.moonSprites.set(m.id, sprite);

      const lbl = this.add.text(m.x, m.y - 16, m.name, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e0f2fe',
        stroke: '#040814',
        strokeThickness: 3
      }).setOrigin(0.5, 1).setDepth(15);
      this.moonLabels.set(m.id, lbl);
    }

    this.neighborSprite.setVisible(this.bridge.sim.neighbor.enabled);
    this.neighborLabel.setVisible(this.bridge.sim.neighbor.enabled);
    if (this.bridge.sim.neighbor.enabled) {
      this.neighborLabel.setText(`${this.bridge.sim.neighbor.name} (FLYBY)`);
    }
  }

  public spawnBurnBurst(moon: MoonState, dvx: number, dvy: number): void {
    const mag = Math.hypot(dvx, dvy) || 1;
    const nx = -dvx / mag;
    const ny = -dvy / mag;
    for (let i = 0; i < 14; i++) {
      const spread = (Math.random() - 0.5) * 0.7;
      const cos = Math.cos(spread);
      const sin = Math.sin(spread);
      const rx = nx * cos - ny * sin;
      const ry = nx * sin + ny * cos;
      const spd = 45 + Math.random() * 85;
      this.exhaustParticles.push({
        x: moon.x + nx * 8,
        y: moon.y + ny * 8,
        vx: moon.vx * 0.2 + rx * spd,
        vy: moon.vy * 0.2 + ry * spd,
        life: 0.42 + Math.random() * 0.22,
        maxLife: 0.64,
        color: i % 2 === 0 ? 0x38d9ff : 0xffb84d,
        size: 2.2 + Math.random() * 2.4
      });
    }
  }

  public updateCameraLayout(width: number, height: number): void {
    if (!this.cameras?.main) return;

    // Reserve safe vertical margins for top & bottom HUD panels so the orbital arena is unobstructed
    const isPortrait = height > width;
    const usableW = Math.max(width - 40, 220);
    const usableH = Math.max(height - (isPortrait ? 270 : 195), 220);
    const worldDiameter = 790;
    const zoom = Math.min(usableW / worldDiameter, usableH / worldDiameter);
    this.worldScale = Phaser.Math.Clamp(zoom, 0.36, 1.35);

    const cam = this.cameras.main;
    cam.setZoom(this.worldScale);
    const yOffset = isPortrait ? 18 : -16;
    cam.centerOn(0, yOffset);

    if (this.bgTile) {
      this.bgTile.setPosition(0, yOffset);
      this.bgTile.setSize(
        Math.ceil(width / this.worldScale) + 256,
        Math.ceil(height / this.worldScale) + 256
      );
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    const sim = this.bridge.sim;

    sim.step(dt);

    // Subtle cosmic starfield drift
    if (this.bgTile) {
      this.bgTile.tilePositionX += dt * 4;
      this.bgTile.tilePositionY += dt * 2;
    }

    // Rotate celestial bodies gently
    this.starSprite.rotation += dt * 0.08;
    this.giantSprite.setPosition(sim.giant.x, sim.giant.y);
    this.giantSprite.rotation += dt * 0.16;

    if (sim.neighbor.enabled) {
      this.neighborSprite.setVisible(true);
      this.neighborSprite.setPosition(sim.neighbor.x, sim.neighbor.y);
      this.neighborSprite.rotation -= dt * 0.12;
      this.neighborLabel.setVisible(true);
      this.neighborLabel.setPosition(sim.neighbor.x, sim.neighbor.y - sim.neighbor.assistRadius - 6);
    } else {
      this.neighborSprite.setVisible(false);
      this.neighborLabel.setVisible(false);
    }

    // Sync moon sprites & labels
    for (const m of sim.moons) {
      const sprite = this.moonSprites.get(m.id);
      const lbl = this.moonLabels.get(m.id);
      if (!sprite || !lbl) continue;
      const alive = m.status !== 'lost';
      sprite.setVisible(alive);
      lbl.setVisible(alive);
      if (alive) {
        sprite.setPosition(m.x, m.y);
        sprite.rotation += dt * 0.35;
        lbl.setPosition(m.x, m.y - 16);
        const isSel = m.id === sim.selectedMoonId;
        lbl.setColor(m.status === 'ploonet' ? '#34f5a8' : isSel ? '#38d9ff' : '#cbd5e1');
      }
    }

    // Sync debris sprites
    const activeIds = new Set<number>();
    for (const d of sim.debris) {
      activeIds.add(d.id);
      let sp = this.debrisSprites.get(d.id);
      if (!sp) {
        sp = this.add.image(d.x, d.y, 'debris_chunk').setDepth(7);
        this.debrisSprites.set(d.id, sp);
      }
      sp.setPosition(d.x, d.y);
      sp.setDisplaySize(d.size * 2.4, d.size * 2.4);
      sp.rotation = d.rotation;
      sp.setAlpha(d.shepherded ? 0.95 : 0.78);
    }
    for (const [id, sp] of this.debrisSprites.entries()) {
      if (!activeIds.has(id)) {
        sp.destroy();
        this.debrisSprites.delete(id);
      }
    }

    // Update exhaust particles
    for (let i = this.exhaustParticles.length - 1; i >= 0; i--) {
      const p = this.exhaustParticles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) {
        this.exhaustParticles.splice(i, 1);
      }
    }

    this.drawOrbitalContours();
  }

  private drawOrbitalContours(): void {
    const sim = this.bridge.sim;
    const gBack = this.gfxBack;
    const gFront = this.gfxFront;
    gBack.clear();
    gFront.clear();

    // 1. Subtle stellar gravitational potential contour grid rings
    const contourRadii = [90, 150, 210, 270, 330, 390];
    for (let i = 0; i < contourRadii.length; i++) {
      gBack.lineStyle(1, 0x264b7a, 0.22 - i * 0.02);
      gBack.strokeCircle(0, 0, contourRadii[i]);
    }
    // Crosshair astronomical axes
    gBack.lineStyle(1, 0x1e3a5f, 0.2);
    gBack.lineBetween(-410, 0, 410, 0);
    gBack.lineBetween(0, -410, 0, 410);

    // 2. Target Ploonet Safe Orbit Zone (emerald luminous annulus)
    const rMin = sim.scenario.targetMinRadius;
    const rMax = sim.scenario.targetMaxRadius;
    const rMid = (rMin + rMax) * 0.5;
    gBack.lineStyle(rMax - rMin, 0x10b981, 0.09);
    gBack.strokeCircle(0, 0, rMid);

    gBack.lineStyle(1.6, 0x34f5a8, 0.55);
    gBack.strokeCircle(0, 0, rMin);
    gBack.strokeCircle(0, 0, rMax);

    this.zoneLabel.setPosition(0, rMid);

    // 3. Migrating Hot Jupiter current orbital path & inward spiral reference
    gBack.lineStyle(1.2, 0xf59e0b, 0.28);
    gBack.strokeCircle(0, 0, sim.giant.orbitRadius);

    // 4. Shrinking Hill Sphere contour around Hot Jupiter
    const hr = sim.giant.hillRadius;
    const pulse = 0.72 + Math.sin(sim.elapsed * 3.5) * 0.16;
    gBack.fillStyle(0x38d9ff, 0.06);
    gBack.fillCircle(sim.giant.x, sim.giant.y, hr);

    // Dashed glowing Hill Sphere perimeter
    const segments = 32;
    gBack.lineStyle(2, 0x38d9ff, pulse);
    for (let i = 0; i < segments; i += 2) {
      const a0 = (i / segments) * Math.PI * 2 + sim.elapsed * 0.18;
      const a1 = ((i + 1) / segments) * Math.PI * 2 + sim.elapsed * 0.18;
      gBack.beginPath();
      gBack.arc(sim.giant.x, sim.giant.y, hr, a0, a1, false);
      gBack.strokePath();
    }

    // Inner gravitational contour ring inside Hill Sphere + Roche Limit ring
    gBack.lineStyle(1, 0x38d9ff, 0.25);
    gBack.strokeCircle(sim.giant.x, sim.giant.y, hr * 0.65);

    if (sim.scenario.debrisEnabled) {
      gBack.lineStyle(1.3, 0xff9f43, 0.45);
      gBack.strokeCircle(sim.giant.x, sim.giant.y, sim.giant.rocheRadius);
      // Shimmering ring glow if fragments have been shepherded
      if (sim.ringsShepherded > 0) {
        gBack.lineStyle(10, 0x7dd3fc, Math.min(0.28, sim.ringsShepherded * 0.025));
        gBack.strokeCircle(sim.giant.x, sim.giant.y, 41);
      }
    }

    this.hillLabel.setPosition(sim.giant.x, sim.giant.y - hr - 6);
    this.hillLabel.setText(`HILL SPHERE (${Math.round(hr)}u)`);

    // 5. Neighbor planet Gravity Assist slingshot zone
    if (sim.neighbor.enabled) {
      gBack.lineStyle(1, 0x38bdf8, 0.22);
      gBack.strokeCircle(0, 0, sim.neighbor.orbitRadius);
      gBack.fillStyle(0x38bdf8, 0.06);
      gBack.fillCircle(sim.neighbor.x, sim.neighbor.y, sim.neighbor.assistRadius);
      gBack.lineStyle(1.5, 0x38bdf8, 0.52);
      gBack.strokeCircle(sim.neighbor.x, sim.neighbor.y, sim.neighbor.assistRadius);
    }

    // 6. Moon trails, trajectory prediction arcs, selection rings, and velocity vectors
    for (const moon of sim.moons) {
      if (moon.status === 'lost') continue;
      const isSelected = moon.id === sim.selectedMoonId;

      // Historical breadcrumb trail
      if (moon.trail.length > 1) {
        const trailColor = moon.status === 'ploonet' ? 0x34f5a8 : 0x38d9ff;
        for (let i = 1; i < moon.trail.length; i++) {
          const alpha = (i / moon.trail.length) * (isSelected ? 0.55 : 0.28);
          gBack.lineStyle(isSelected ? 2 : 1.3, trailColor, alpha);
          gBack.lineBetween(moon.trail[i - 1].x, moon.trail[i - 1].y, moon.trail[i].x, moon.trail[i].y);
        }
      }

      // Forward orbital trajectory prediction arc (hidden/flickering when solar flare knocks sensors offline!)
      const sensorsOk = !sim.flare.sensorsOffline;
      if (sensorsOk && (isSelected || moon.status === 'ploonet')) {
        const pts = sim.predictTrajectory(moon, undefined, 110, 0.09);
        const arcColor = moon.status === 'ploonet' ? 0x34f5a8 : 0x7dd3fc;
        for (let i = 1; i < pts.length; i++) {
          if (i % 2 === 1) continue;
          const alpha = (1 - i / pts.length) * 0.72;
          gBack.lineStyle(1.6, arcColor, alpha);
          gBack.lineBetween(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y);
        }

        // Live preview arc when dragging a custom burn vector!
        if (isSelected && this.previewDv) {
          const prevPts = sim.predictTrajectory(moon, this.previewDv, 120, 0.09);
          for (let i = 1; i < prevPts.length; i++) {
            const alpha = (1 - i / prevPts.length) * 0.92;
            gBack.lineStyle(2.2, 0xffb84d, alpha);
            gBack.lineBetween(prevPts[i - 1].x, prevPts[i - 1].y, prevPts[i].x, prevPts[i].y);
          }
        }
      } else if (!sensorsOk && isSelected) {
        // Static flicker ring around moon when sensors are offline
        gFront.lineStyle(1.5, 0xffb84d, 0.35 + Math.random() * 0.4);
        gFront.strokeCircle(moon.x, moon.y, 20 + Math.random() * 4);
      }

      // Selection reticle & Ploonet Lock Progress Arc
      if (isSelected) {
        gFront.lineStyle(1.8, 0x38d9ff, 0.85);
        gFront.strokeCircle(moon.x, moon.y, 17);

        // Velocity vector arrow
        const vMag = Math.hypot(moon.vx, moon.vy) || 1;
        const vLen = Math.min(34, vMag * 0.42);
        const vxEnd = moon.x + (moon.vx / vMag) * vLen;
        const vyEnd = moon.y + (moon.vy / vMag) * vLen;
        gFront.lineStyle(1.6, 0x67e8f9, 0.85);
        gFront.lineBetween(moon.x, moon.y, vxEnd, vyEnd);
      }

      if (moon.status === 'stabilizing' || moon.status === 'ploonet') {
        const pct = Math.min(1, moon.lockTimer / Math.max(moon.lockRequired, 0.1));
        gFront.lineStyle(3, 0x34f5a8, 0.95);
        gFront.beginPath();
        gFront.arc(moon.x, moon.y, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct, false);
        gFront.strokePath();
      }
    }

    // 7. Drag-to-aim burn vector arrow & Δv readout
    const sel = sim.getSelectedMoon();
    if (this.isDraggingBurn && this.previewDv && sel && sel.status !== 'lost') {
      const endX = sel.x + this.previewDv.x * 3.1;
      const endY = sel.y + this.previewDv.y * 3.1;
      gFront.lineStyle(3, 0xffb84d, 0.95);
      gFront.lineBetween(sel.x, sel.y, endX, endY);
      gFront.fillStyle(0xffb84d, 1);
      gFront.fillCircle(endX, endY, 4.5);

      const dvMag = Math.hypot(this.previewDv.x, this.previewDv.y);
      const cost = Math.round(dvMag * 0.42);
      this.burnReadout.setVisible(true);
      this.burnReadout.setPosition(endX, endY - 10);
      this.burnReadout.setText(`Δv ${dvMag.toFixed(0)} (-${cost} fuel)`);
    } else {
      this.burnReadout.setVisible(false);
    }

    // 8. Solar Flare warning halo & expanding coronal pulse wave
    if (sim.flare.warningTimer > 0) {
      const warnAlpha = 0.25 + Math.abs(Math.sin(sim.elapsed * 12)) * 0.55;
      gFront.lineStyle(4, 0xffb84d, warnAlpha);
      gFront.strokeCircle(0, 0, STAR_RADIUS + 18);
    }
    if (sim.flare.waveRadius > 0) {
      const waveAlpha = Math.max(0, 1 - sim.flare.waveRadius / sim.flare.maxWaveRadius);
      gFront.lineStyle(8, 0xffb84d, waveAlpha * 0.65);
      gFront.strokeCircle(0, 0, sim.flare.waveRadius);
      gFront.lineStyle(2, 0xfff3b0, waveAlpha * 0.9);
      gFront.strokeCircle(0, 0, sim.flare.waveRadius);
    }

    // 9. Thruster exhaust particles
    for (const p of this.exhaustParticles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      gFront.fillStyle(p.color, alpha);
      gFront.fillCircle(p.x, p.y, p.size * alpha);
    }
  }
}
