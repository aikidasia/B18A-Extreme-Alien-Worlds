import Phaser from 'phaser';
import { SimulationSnapshot } from '../types';

interface StarDot {
  xFrac: number;
  yFrac: number;
  radius: number;
  phase: number;
  speed: number;
}

export class PlanetScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private sunGlowGfx!: Phaser.GameObjects.Graphics;
  private sunSprite!: Phaser.GameObjects.Image;
  private sunLabel!: Phaser.GameObjects.Text;

  private raysGfx!: Phaser.GameObjects.Graphics;
  private haloGfx!: Phaser.GameObjects.Graphics;
  private earthLush!: Phaser.GameObjects.Image;
  private earthSnow!: Phaser.GameObjects.Image;
  private earthHot!: Phaser.GameObjects.Image;

  private loopArrowsGfx!: Phaser.GameObjects.Graphics;
  private scaleGfx!: Phaser.GameObjects.Graphics;

  private volcanicBadgeText!: Phaser.GameObjects.Text;
  private weatheringBadgeText!: Phaser.GameObjects.Text;
  private leftPanText!: Phaser.GameObjects.Text;
  private rightPanText!: Phaser.GameObjects.Text;
  private scaleStatusText!: Phaser.GameObjects.Text;

  private stars: StarDot[] = [];
  private starGfx!: Phaser.GameObjects.Graphics;

  private latestSnapshot: SimulationSnapshot | null = null;
  private animTime = 0;
  private smoothTilt = 0;

  // Layout geometry computed from viewport
  private layout = {
    w: 1280,
    h: 720,
    sunX: 200,
    sunY: 190,
    sunBaseScale: 0.42,
    earthX: 640,
    earthY: 310,
    earthRadius: 118,
    scaleCenterX: 640,
    scaleCenterY: 505,
    scaleHalfBeam: 132,
    isPortrait: false,
    isCompact: false,
  };

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('PlanetScene');
  }

  public preload(): void {
    this.load.image('space-bg', 'assets/backgrounds/space_backdrop.png');
    this.load.image('sun-sprite', 'assets/sprites/sun.png');
    this.load.spritesheet('earth-states', 'assets/sprites/earth_states_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.animTime = 0;
    this.smoothTilt = 0;

    // Background
    this.bgImage = this.add.image(0, 0, 'space-bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle twinkling stars
    this.stars = [];
    for (let i = 0; i < 42; i++) {
      this.stars.push({
        xFrac: Math.random(),
        yFrac: Math.random(),
        radius: 0.8 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 1.0 + Math.random() * 2.2,
      });
    }
    this.starGfx = this.add.graphics().setDepth(1);

    // Solar rays & glow behind Sun
    this.raysGfx = this.add.graphics().setDepth(2);
    this.sunGlowGfx = this.add.graphics().setDepth(3);
    this.sunSprite = this.add.image(0, 0, 'sun-sprite').setOrigin(0.5, 0.5).setDepth(4);
    this.sunLabel = this.add
      .text(0, 0, 'SUN 70%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#fde68a',
        backgroundColor: 'rgba(8, 15, 32, 0.72)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5, 0)
      .setDepth(5);

    // Atmospheric CO2 halo
    this.haloGfx = this.add.graphics().setDepth(6);

    // Layered Earth globes for smooth climate crossfade
    this.earthLush = this.add.image(0, 0, 'earth-states', 0).setOrigin(0.5, 0.5).setDepth(7);
    this.earthSnow = this.add.image(0, 0, 'earth-states', 1).setOrigin(0.5, 0.5).setDepth(8).setAlpha(0);
    this.earthHot = this.add.image(0, 0, 'earth-states', 2).setOrigin(0.5, 0.5).setDepth(9).setAlpha(0);

    // Volcanic & Weathering feedback loop arrows
    this.loopArrowsGfx = this.add.graphics().setDepth(10);

    this.volcanicBadgeText = this.add
      .text(0, 0, 'VOLCANIC CO₂ ↑\n1.0×', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#fdba74',
        align: 'center',
        backgroundColor: 'rgba(15, 23, 42, 0.8)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);

    this.weatheringBadgeText = this.add
      .text(0, 0, 'RAIN WEATHERING ↓\n1.0×', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#67e8f9',
        align: 'center',
        backgroundColor: 'rgba(15, 23, 42, 0.8)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);

    // Balance Scale / Fulcrum graphics & labels
    this.scaleGfx = this.add.graphics().setDepth(12);

    this.leftPanText = this.add
      .text(0, 0, 'CO₂ IN\n1.0×', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#fed7aa',
        align: 'center',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(13);

    this.rightPanText = this.add
      .text(0, 0, 'CO₂ OUT\n1.0×', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#a5f3fc',
        align: 'center',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(13);

    this.scaleStatusText = this.add
      .text(0, 0, 'THERMOSTAT BALANCED ✓', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#6ee7b7',
        backgroundColor: 'rgba(8, 15, 32, 0.84)',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(13);

    // Responsive resize handling
    this.applyLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.game.events.emit('planet-scene-ready');
  }

  public setSnapshot(snapshot: SimulationSnapshot): void {
    this.latestSnapshot = snapshot;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animTime += dt;

    this.drawStars();
    if (!this.latestSnapshot) return;

    const s = this.latestSnapshot;

    // 1. Update Sun size, brightness, and rays
    const lumNorm = (s.solarLuminosity - 0.7) / 0.35; // 0 at 70%, 1 at 105%
    const pulse = 1 + Math.sin(this.animTime * 2.1) * 0.025;
    const sunScale = this.layout.sunBaseScale * (0.76 + lumNorm * 0.38) * pulse;
    this.sunSprite.setScale(sunScale);
    this.sunSprite.setRotation(this.animTime * 0.08);
    // Slightly warmer/dimmer tint at 70%, bright white-gold at 100%+
    const sunTint = Phaser.Display.Color.Interpolate.ColorWithColor(
      new Phaser.Display.Color(245, 165, 95),
      new Phaser.Display.Color(255, 252, 232),
      100,
      Math.round(Math.max(0, Math.min(1, lumNorm)) * 100)
    );
    this.sunSprite.setTint(Phaser.Display.Color.GetColor(sunTint.r, sunTint.g, sunTint.b));
    this.sunLabel.setText(`SUN ${s.solarLuminosityPct}%`);
    this.sunLabel.setPosition(
      this.layout.sunX,
      this.layout.sunY + (256 * sunScale) * 0.66 + 4
    );

    this.drawSunGlowAndRays(lumNorm, sunScale);

    // 2. Update Earth visual crossfade (Snowball vs Lush vs Greenhouse)
    const earthFloatY = this.layout.earthY + Math.sin(this.animTime * 1.4) * 3.5;
    const earthScale = (this.layout.earthRadius * 2) / 368; // core globe diameter in 512px cell is ~365px
    this.earthLush.setPosition(this.layout.earthX, earthFloatY).setScale(earthScale);
    this.earthSnow.setPosition(this.layout.earthX, earthFloatY).setScale(earthScale);
    this.earthHot.setPosition(this.layout.earthX, earthFloatY).setScale(earthScale);

    // Smooth crossfade weights
    const snowWeight = Phaser.Math.Clamp((10 - s.tempC) / 16, 0, 1);
    const hotWeight = Phaser.Math.Clamp((s.tempC - 32) / 24, 0, 1);
    this.earthSnow.setAlpha(snowWeight);
    this.earthHot.setAlpha(hotWeight);

    // 3. Draw Atmospheric CO2 Halo around Earth
    this.drawAtmosphereHalo(earthFloatY, s);

    // 4. Draw Animated Volcanic & Weathering Arrows
    this.drawFeedbackArrows(earthFloatY, s);

    // 5. Draw Balance Scale / Fulcrum below Earth
    this.smoothTilt += (s.balanceTilt - this.smoothTilt) * Math.min(1, dt * 6);
    this.drawBalanceScale(s);
  }

  private applyLayout(w: number, h: number): void {
    const isPortrait = h > w * 1.05;
    const isCompact = w < 900 || h < 520;

    // Cover background cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Reserve top HUD bar (~84px desktop, ~108px portrait) and bottom control dock (~152px desktop, ~195px portrait)
    const topSafe = isPortrait ? 116 : isCompact ? 74 : 88;
    const bottomSafe = isPortrait ? 236 : isCompact ? 132 : 162;
    const sideMargin = isPortrait ? 16 : isCompact ? 16 : 24;
    // On desktop wide screens, sparkline panel sits on the right (~230px), so shift stage slightly left of center
    const rightPanelW = !isPortrait && w >= 1020 ? 220 : 0;

    const stageLeft = sideMargin;
    const stageRight = w - sideMargin - rightPanelW;
    const stageCenterX = (stageLeft + stageRight) / 2;
    const stageW = Math.max(260, stageRight - stageLeft);
    const stageH = Math.max(200, h - topSafe - bottomSafe);

    const earthRadius = Math.max(
      44,
      Math.min(isPortrait ? 78 : 106, stageH * 0.25, stageW * 0.16)
    );
    const earthX = stageCenterX;
    const earthY = topSafe + stageH * (isPortrait ? 0.34 : 0.35);

    const sunX = isPortrait
      ? Math.max(54, stageLeft + 46)
      : Math.max(88, stageLeft + Math.min(115, stageW * 0.13));
    const sunY = isPortrait ? topSafe + 42 : topSafe + stageH * 0.22;
    const sunBaseScale = Math.max(0.22, Math.min(0.38, (earthRadius * 1.25) / 320));

    const scaleCenterX = earthX;
    const scaleCenterY = Math.min(h - bottomSafe - 54, earthY + earthRadius + (isCompact ? 54 : 74));
    const scaleHalfBeam = Math.max(76, Math.min(132, stageW * 0.23));

    this.layout = {
      w,
      h,
      sunX,
      sunY,
      sunBaseScale,
      earthX,
      earthY,
      earthRadius,
      scaleCenterX,
      scaleCenterY,
      scaleHalfBeam,
      isPortrait,
      isCompact,
    };

    this.sunSprite.setPosition(sunX, sunY);
    const badgeFontSize = isCompact ? '11px' : '12px';
    this.volcanicBadgeText.setFontSize(badgeFontSize);
    this.weatheringBadgeText.setFontSize(badgeFontSize);
    this.scaleStatusText.setFontSize(badgeFontSize);
    this.leftPanText.setFontSize(isCompact ? '10px' : '11px');
    this.rightPanText.setFontSize(isCompact ? '10px' : '11px');
  }

  private drawStars(): void {
    this.starGfx.clear();
    for (const st of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.animTime * st.speed + st.phase));
      this.starGfx.fillStyle(0xe2e8f0, alpha);
      this.starGfx.fillCircle(st.xFrac * this.layout.w, st.yFrac * this.layout.h, st.radius);
    }
  }

  private drawSunGlowAndRays(lumNorm: number, sunScale: number): void {
    this.sunGlowGfx.clear();
    this.raysGfx.clear();

    const { sunX, sunY, earthX, earthY, earthRadius } = this.layout;
    const glowR = 140 * sunScale * (1.2 + lumNorm * 0.5);

    this.sunGlowGfx.fillStyle(0xfbbf24, 0.1 + lumNorm * 0.08);
    this.sunGlowGfx.fillCircle(sunX, sunY, glowR * 1.45);
    this.sunGlowGfx.fillStyle(0xfde68a, 0.14 + lumNorm * 0.1);
    this.sunGlowGfx.fillCircle(sunX, sunY, glowR);

    // Subtle animated solar energy beams toward Earth
    const dx = earthX - sunX;
    const dy = earthY - sunY;
    const dist = Math.hypot(dx, dy);
    if (dist > 40) {
      const ux = dx / dist;
      const uy = dy / dist;
      const px = -uy;
      const py = ux;

      for (let i = -1; i <= 1; i++) {
        const offset = i * (earthRadius * 0.34);
        const startX = sunX + ux * (glowR * 0.65) + px * (offset * 0.3);
        const startY = sunY + uy * (glowR * 0.65) + py * (offset * 0.3);
        const endX = earthX - ux * (earthRadius * 1.15) + px * offset;
        const endY = earthY - uy * (earthRadius * 1.15) + py * offset;

        this.raysGfx.lineStyle(2, 0xfde047, 0.09 + lumNorm * 0.09);
        this.raysGfx.lineBetween(startX, startY, endX, endY);

        // Moving photon pulse along ray
        const t = (this.animTime * (0.45 + lumNorm * 0.25) + (i + 1) * 0.33) % 1;
        const dotX = Phaser.Math.Linear(startX, endX, t);
        const dotY = Phaser.Math.Linear(startY, endY, t);
        this.raysGfx.fillStyle(0xfef08a, 0.45 + lumNorm * 0.3);
        this.raysGfx.fillCircle(dotX, dotY, 2.5 + lumNorm * 1.2);
      }
    }
  }

  private drawAtmosphereHalo(earthY: number, s: SimulationSnapshot): void {
    this.haloGfx.clear();
    const { earthX, earthRadius } = this.layout;

    // Thickness scales with log(CO2) so thick early greenhouse blanket is visible
    const co2Norm = Phaser.Math.Clamp((Math.log(Math.max(0.05, s.co2PAL)) + 3) / 10, 0.1, 1);
    const haloThickness = 7 + co2Norm * 18;

    let haloColor = 0x38bdf8; // healthy sky blue
    if (s.tempC < 0) haloColor = 0xbae6fd;
    else if (s.tempC > 45) haloColor = 0xfb923c;
    else if (co2Norm > 0.72) haloColor = 0xfcd34d;

    this.haloGfx.fillStyle(haloColor, 0.13 + co2Norm * 0.12);
    this.haloGfx.fillCircle(earthX, earthY, earthRadius + haloThickness);
    this.haloGfx.lineStyle(2, haloColor, 0.42);
    this.haloGfx.strokeCircle(earthX, earthY, earthRadius + haloThickness * 0.65);
  }

  private drawFeedbackArrows(earthY: number, s: SimulationSnapshot): void {
    this.loopArrowsGfx.clear();
    const { earthX, earthRadius, isCompact } = this.layout;
    const arcRadius = earthRadius + (isCompact ? 34 : 46);

    // LEFT ARC: Volcanic CO2 Outgassing (amber, curving upward from bottom-left to top-left)
    const volcStrength = Phaser.Math.Clamp(s.outgasFlux / 2.2, 0.2, 1.3);
    const volcWidth = 2.5 + volcStrength * 3.8;
    const leftStartAngle = Phaser.Math.DegToRad(148);
    const leftEndAngle = Phaser.Math.DegToRad(218);

    this.loopArrowsGfx.lineStyle(volcWidth, 0xf97316, 0.78);
    this.loopArrowsGfx.beginPath();
    this.loopArrowsGfx.arc(earthX, earthY, arcRadius, leftStartAngle, leftEndAngle, false);
    this.loopArrowsGfx.strokePath();

    // Arrowhead at top of left arc
    this.drawArrowHead(
      earthX + Math.cos(leftEndAngle) * arcRadius,
      earthY + Math.sin(leftEndAngle) * arcRadius,
      leftEndAngle + Math.PI / 2,
      8 + volcStrength * 4,
      0xfb923c
    );

    // Animated rising CO2 bubbles along left arc
    const volcDots = 3 + Math.round(volcStrength * 3);
    for (let i = 0; i < volcDots; i++) {
      const progress = (this.animTime * (0.45 + volcStrength * 0.6) + i / volcDots) % 1;
      const angle = Phaser.Math.Linear(leftStartAngle, leftEndAngle, progress);
      const bx = earthX + Math.cos(angle) * (arcRadius + Math.sin(progress * Math.PI * 3) * 4);
      const by = earthY + Math.sin(angle) * (arcRadius + Math.sin(progress * Math.PI * 3) * 4);
      this.loopArrowsGfx.fillStyle(0xfdba74, 0.9);
      this.loopArrowsGfx.fillCircle(bx, by, 2.8 + volcStrength * 1.5);
    }

    // RIGHT ARC: Silicate Weathering / Rain Drawdown (cyan, curving downward from top-right to bottom-right)
    const weathStrength = Phaser.Math.Clamp(s.weatheringFlux / 2.2, 0.15, 1.3);
    const weathWidth = 2.5 + weathStrength * 3.8;
    const rightStartAngle = Phaser.Math.DegToRad(-38);
    const rightEndAngle = Phaser.Math.DegToRad(32);

    this.loopArrowsGfx.lineStyle(weathWidth, 0x06b6d4, 0.78);
    this.loopArrowsGfx.beginPath();
    this.loopArrowsGfx.arc(earthX, earthY, arcRadius, rightStartAngle, rightEndAngle, false);
    this.loopArrowsGfx.strokePath();

    // Arrowhead at bottom of right arc
    this.drawArrowHead(
      earthX + Math.cos(rightEndAngle) * arcRadius,
      earthY + Math.sin(rightEndAngle) * arcRadius,
      rightEndAngle + Math.PI / 2,
      8 + weathStrength * 4,
      0x22d3ee
    );

    // Animated falling rain/carbonate droplets along right arc
    const weathDots = 3 + Math.round(weathStrength * 3);
    for (let i = 0; i < weathDots; i++) {
      const progress = (this.animTime * (0.45 + weathStrength * 0.6) + i / weathDots) % 1;
      const angle = Phaser.Math.Linear(rightStartAngle, rightEndAngle, progress);
      const rx = earthX + Math.cos(angle) * arcRadius;
      const ry = earthY + Math.sin(angle) * arcRadius;
      this.loopArrowsGfx.fillStyle(0x67e8f9, 0.9);
      this.loopArrowsGfx.fillCircle(rx, ry, 2.8 + weathStrength * 1.5);
    }

    // Position flanking badges cleanly
    const badgeOffset = arcRadius + (isCompact ? 54 : 74);
    this.volcanicBadgeText
      .setPosition(Math.max(66, earthX - badgeOffset), earthY + 6)
      .setText(`VOLCANIC CO₂ ↑\n${s.outgasFlux.toFixed(2)}×`);

    this.weatheringBadgeText
      .setPosition(Math.min(this.layout.w - 66, earthX + badgeOffset), earthY + 6)
      .setText(`RAIN WEATHERING ↓\n${s.weatheringFlux.toFixed(2)}×`);
  }

  private drawArrowHead(x: number, y: number, angle: number, size: number, color: number): void {
    const p1x = x + Math.cos(angle) * size;
    const p1y = y + Math.sin(angle) * size;
    const p2x = x + Math.cos(angle + 2.45) * size;
    const p2y = y + Math.sin(angle + 2.45) * size;
    const p3x = x + Math.cos(angle - 2.45) * size;
    const p3y = y + Math.sin(angle - 2.45) * size;

    this.loopArrowsGfx.fillStyle(color, 0.95);
    this.loopArrowsGfx.fillTriangle(p1x, p1y, p2x, p2y, p3x, p3y);
  }

  private drawBalanceScale(s: SimulationSnapshot): void {
    this.scaleGfx.clear();
    const { scaleCenterX: cx, scaleCenterY: cy, scaleHalfBeam: halfW, isCompact } = this.layout;

    // Tilt angle: positive balanceTilt (Volcanic > Weathering) tips left side DOWN (heavier volcanic CO2 input)
    const maxAngle = Phaser.Math.DegToRad(15);
    const angle = -this.smoothTilt * maxAngle;

    const lx = cx - Math.cos(angle) * halfW;
    const ly = cy - Math.sin(angle) * halfW;
    const rx = cx + Math.cos(angle) * halfW;
    const ry = cy + Math.sin(angle) * halfW;

    // Fulcrum pedestal triangle
    const baseY = cy + (isCompact ? 24 : 30);
    this.scaleGfx.fillStyle(0x1e293b, 0.95);
    this.scaleGfx.lineStyle(2, 0x38bdf8, 0.75);
    this.scaleGfx.fillTriangle(cx, cy - 2, cx - 18, baseY, cx + 18, baseY);
    this.scaleGfx.strokeTriangle(cx, cy - 2, cx - 18, baseY, cx + 18, baseY);

    // Base plinth
    this.scaleGfx.fillStyle(0x334155, 0.9);
    this.scaleGfx.fillRoundedRect(cx - 34, baseY - 3, 68, 7, 3);

    // Balance beam
    this.scaleGfx.lineStyle(5, 0x94a3b8, 0.95);
    this.scaleGfx.lineBetween(lx, ly, rx, ry);

    // Center pivot glowing hub
    this.scaleGfx.fillStyle(0x0f172a, 1);
    this.scaleGfx.fillCircle(cx, cy, 8);
    this.scaleGfx.lineStyle(2.5, 0x38bdf8, 1);
    this.scaleGfx.strokeCircle(cx, cy, 8);

    // Left Pan (Volcanic CO2 Outgassing - Amber)
    const panDrop = isCompact ? 18 : 22;
    const panW = isCompact ? 62 : 76;
    this.scaleGfx.lineStyle(1.8, 0xfb923c, 0.85);
    this.scaleGfx.lineBetween(lx, ly, lx - panW * 0.32, ly + panDrop);
    this.scaleGfx.lineBetween(lx, ly, lx + panW * 0.32, ly + panDrop);
    this.scaleGfx.fillStyle(0x431407, 0.92);
    this.scaleGfx.fillRoundedRect(lx - panW / 2, ly + panDrop, panW, 30, 7);
    this.scaleGfx.lineStyle(2, 0xf97316, 0.95);
    this.scaleGfx.strokeRoundedRect(lx - panW / 2, ly + panDrop, panW, 30, 7);

    // Right Pan (Silicate Weathering - Cyan)
    this.scaleGfx.lineStyle(1.8, 0x22d3ee, 0.85);
    this.scaleGfx.lineBetween(rx, ry, rx - panW * 0.32, ry + panDrop);
    this.scaleGfx.lineBetween(rx, ry, rx + panW * 0.32, ry + panDrop);
    this.scaleGfx.fillStyle(0x083344, 0.92);
    this.scaleGfx.fillRoundedRect(rx - panW / 2, ry + panDrop, panW, 30, 7);
    this.scaleGfx.lineStyle(2, 0x06b6d4, 0.95);
    this.scaleGfx.strokeRoundedRect(rx - panW / 2, ry + panDrop, panW, 30, 7);

    this.leftPanText.setPosition(lx, ly + panDrop + 15).setText(`VOLCANO\n${s.outgasFlux.toFixed(2)}×`);
    this.rightPanText.setPosition(rx, ry + panDrop + 15).setText(`WEATHER\n${s.weatheringFlux.toFixed(2)}×`);

    // Scale status badge below fulcrum
    let statusStr = 'THERMOSTAT BALANCED ✓';
    let statusColor = '#6ee7b7';
    if (s.netCo2Flux > 0.16) {
      statusStr = 'CO₂ BUILDING UP ↑ (WARMING)';
      statusColor = '#fdba74';
    } else if (s.netCo2Flux < -0.16) {
      statusStr = 'CO₂ DRAINING ↓ (COOLING)';
      statusColor = '#67e8f9';
    }
    this.scaleStatusText
      .setPosition(cx, baseY + 18)
      .setText(statusStr)
      .setColor(statusColor);
  }
}
