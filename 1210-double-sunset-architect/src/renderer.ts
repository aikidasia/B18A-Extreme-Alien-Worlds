import { PLANET_TEMPLATES } from './education';
import { OrbitalSimulation } from './sim';
import { Planet } from './types';

interface BgStar {
  nx: number; // 0..1
  ny: number; // 0..1
  size: number;
  alpha: number;
  twinklePhase: number;
  tint: string;
}

export class OrbitalRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private centerX = 0;
  private centerY = 0;
  private bgStars: BgStar[] = [];
  private animTime = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this.ctx = ctx;
    this.initStarfield();
  }

  private initStarfield(): void {
    const tints = ['#ffffff', '#ffe5c2', '#ccf4ff', '#d4d9ff'];
    // Deterministic pseudo-random starfield
    let seed = 16122011;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    this.bgStars = [];
    for (let i = 0; i < 140; i++) {
      this.bgStars.push({
        nx: rand(),
        ny: rand(),
        size: 0.7 + rand() * 1.5,
        alpha: 0.22 + rand() * 0.65,
        twinklePhase: rand() * Math.PI * 2,
        tint: tints[Math.floor(rand() * tints.length)],
      });
    }
  }

  resize(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    // Slight horizontal offset on wide desktops so the right telemetry panel doesn't crowd the orbit
    const wideDesktop = this.width >= 960;
    this.centerX = wideDesktop ? this.width * 0.44 : this.width * 0.5;
    this.centerY = this.height < 520 ? this.height * 0.48 : this.height * 0.48;
  }

  getScale(sim: OrbitalSimulation): number {
    const base = sim.getDynamicScalePxPerAU();
    const minDim = Math.min(this.width, this.height);
    const viewportFactor = Math.max(0.56, Math.min(1.18, minDim / 640));
    return base * viewportFactor;
  }

  worldToScreen(sim: OrbitalSimulation, xAU: number, yAU: number): { x: number; y: number } {
    const scale = this.getScale(sim);
    return {
      x: this.centerX + xAU * scale,
      y: this.centerY + yAU * scale,
    };
  }

  screenToWorld(sim: OrbitalSimulation, sx: number, sy: number): { x: number; y: number } {
    const scale = this.getScale(sim);
    return {
      x: (sx - this.centerX) / scale,
      y: (sy - this.centerY) / scale,
    };
  }

  render(sim: OrbitalSimulation, dt: number): void {
    this.animTime += dt;
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.drawBackdrop(ctx, sim);
    this.drawStabilityZones(ctx, sim);
    this.drawSightlineIndicator(ctx, sim);
    this.drawBarycenter(ctx);
    this.drawBinaryStarOrbits(ctx, sim);
    this.drawPlacementPreview(ctx, sim);
    this.drawPlanets(ctx, sim);
    this.drawStars(ctx, sim);
    this.drawEffects(ctx, sim);

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    // Deep space navy/indigo radial gradient with warm amber-to-cyan twin-sun horizon glow
    const grad = ctx.createRadialGradient(
      this.centerX,
      this.centerY,
      20,
      this.centerX,
      this.centerY,
      Math.max(this.width, this.height) * 0.85
    );
    grad.addColorStop(0, '#131d3b');
    grad.addColorStop(0.52, '#0a1026');
    grad.addColorStop(1, '#050814');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle warm amber & cyan twin-horizon nebula wash along bottom edge
    const horizonAmber = ctx.createRadialGradient(
      this.width * 0.25,
      this.height * 1.02,
      10,
      this.width * 0.25,
      this.height * 1.02,
      this.width * 0.55
    );
    horizonAmber.addColorStop(0, 'rgba(255, 145, 56, 0.14)');
    horizonAmber.addColorStop(1, 'rgba(255, 145, 56, 0)');
    ctx.fillStyle = horizonAmber;
    ctx.fillRect(0, 0, this.width, this.height);

    const horizonCyan = ctx.createRadialGradient(
      this.width * 0.78,
      this.height * 1.02,
      10,
      this.width * 0.78,
      this.height * 1.02,
      this.width * 0.55
    );
    horizonCyan.addColorStop(0, 'rgba(56, 214, 255, 0.13)');
    horizonCyan.addColorStop(1, 'rgba(56, 214, 255, 0)');
    ctx.fillStyle = horizonCyan;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle crisp polar coordinate grid (astronomical chart aesthetic)
    const scale = this.getScale(sim);
    ctx.save();
    ctx.strokeStyle = 'rgba(120, 165, 225, 0.065)';
    ctx.lineWidth = 1;
    for (let r = 0.5; r <= 5.0; r += 0.5) {
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, r * scale, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Twinkling starfield
    for (const s of this.bgStars) {
      const tw = 0.68 + 0.32 * Math.sin(this.animTime * 1.4 + s.twinklePhase);
      ctx.fillStyle = s.tint;
      ctx.globalAlpha = s.alpha * tw;
      ctx.beginPath();
      ctx.arc(s.nx * this.width, s.ny * this.height, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawStabilityZones(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const scale = this.getScale(sim);
    const radii = sim.getStabilityRadii();

    if (sim.showStabilityZones) {
      const pMinPx = radii.pTypeMinAU * scale;
      const pMaxPx = radii.pTypeMaxAU * scale;

      // 1. Safe P-Type Circumbinary Zone (soft cyan-teal ring)
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, pMaxPx, 0, Math.PI * 2);
      ctx.arc(this.centerX, this.centerY, pMinPx, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(71, 229, 255, 0.055)';
      ctx.fill('evenodd');

      // Crisp P-Type inner boundary ring
      ctx.strokeStyle = 'rgba(71, 229, 255, 0.52)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, pMinPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Chaotic Expulsion Zone (pulsing red/orange hazard disc inside pMinPx)
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.1);
      const hasChaoticPlanet = sim.planets.some((p) => p.zone === 'chaotic');
      const chaosAlpha = hasChaoticPlanet ? 0.16 + 0.1 * pulse : 0.08 + 0.04 * pulse;

      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, pMinPx, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 76, 59, ${chaosAlpha.toFixed(3)})`;
      ctx.fill();

      // Subtle hazard dashed inner warning ring
      ctx.strokeStyle = `rgba(255, 98, 68, ${(0.35 + 0.25 * pulse).toFixed(2)})`;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, Math.max(18, pMinPx * 0.72), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 3. Safe S-Type Circumstellar Zones (when stars are separated enough)
      if (radii.sTypeEnabled) {
        const posA = this.worldToScreen(sim, sim.starA.x, sim.starA.y);
        const posB = this.worldToScreen(sim, sim.starB.x, sim.starB.y);
        const rAPx = radii.sTypeAMaxAU * scale;
        const rBPx = radii.sTypeBMaxAU * scale;

        // Cut out chaos tint visually with glowing amber/cyan S-type safe pockets
        this.drawSTypePocket(ctx, posA.x, posA.y, rAPx, '#ffb347', 'S-TYPE A');
        this.drawSTypePocket(ctx, posB.x, posB.y, rBPx, '#47e5ff', 'S-TYPE B');
      }

      // Zone vector labels (cleanly positioned clear of top alert banners)
      ctx.font = '600 11px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(130, 238, 255, 0.88)';
      const pLabelY =
        this.centerY - pMinPx - 10 < 118
          ? this.centerY + pMinPx + 16
          : this.centerY - pMinPx - 10;
      ctx.fillText('P-TYPE SAFE ZONE (CIRCUMBINARY)', this.centerX, pLabelY);

      if (pMinPx > 52) {
        ctx.fillStyle = 'rgba(255, 130, 108, 0.9)';
        ctx.fillText('CHAOTIC EXPULSION ZONE', this.centerX, this.centerY - pMinPx + 16);
      }
      ctx.restore();
    }

    // 4. Habitable (Goldilocks) Zone Overlay (emerald band)
    if (sim.showHabitableZone) {
      const hzInPx = radii.hzInnerAU * scale;
      const hzOutPx = radii.hzOuterAU * scale;
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, hzOutPx, 0, Math.PI * 2);
      ctx.arc(this.centerX, this.centerY, hzInPx, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(72, 232, 168, 0.11)';
      ctx.fill('evenodd');

      ctx.strokeStyle = 'rgba(72, 232, 168, 0.45)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, hzInPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, hzOutPx, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '600 11px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(116, 255, 198, 0.9)';
      ctx.fillText('HABITABLE ZONE (+50% RP)', this.centerX, this.centerY + hzOutPx + 14);
      ctx.restore();
    }
  }

  private drawSTypePocket(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radiusPx: number,
    color: string,
    label: string
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
    ctx.fillStyle = color === '#ffb347' ? 'rgba(255, 179, 71, 0.14)' : 'rgba(71, 229, 255, 0.14)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.92;
    ctx.font = '600 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.fillText(label, cx, cy - radiusPx - 5);
    ctx.restore();
  }

  private drawSightlineIndicator(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    // Subtle line showing the Earth Telescope eclipse sightline along +X
    const startX = this.centerX + 32;
    const endX = Math.min(this.width - 28, this.centerX + 340);
    if (endX <= startX + 40) return;

    ctx.save();
    ctx.strokeStyle = sim.eclipseActive
      ? 'rgba(255, 200, 102, 0.55)'
      : 'rgba(130, 175, 230, 0.14)';
    ctx.lineWidth = sim.eclipseActive ? 1.8 : 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(startX, this.centerY);
    ctx.lineTo(endX, this.centerY);
    ctx.stroke();
    ctx.setLineDash([]);

    if (sim.eclipseActive) {
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#ffd17a';
      ctx.textAlign = 'right';
      ctx.fillText('ECLIPSE ALIGNMENT', endX, this.centerY - 8);
    }
    ctx.restore();
  }

  private drawBarycenter(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 232, 185, 0.65)';
    ctx.lineWidth = 1.4;
    const s = 6;
    ctx.beginPath();
    ctx.moveTo(this.centerX - s, this.centerY);
    ctx.lineTo(this.centerX + s, this.centerY);
    ctx.moveTo(this.centerX, this.centerY - s);
    ctx.lineTo(this.centerX, this.centerY + s);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(this.centerX, this.centerY, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe5b0';
    ctx.fill();
    ctx.restore();
  }

  private drawBinaryStarOrbits(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const scale = this.getScale(sim);
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 179, 71, 0.25)';
    ctx.beginPath();
    ctx.arc(this.centerX, this.centerY, sim.starA.orbitRadius * scale, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(71, 229, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(this.centerX, this.centerY, sim.starB.orbitRadius * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawPlacementPreview(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const prev = sim.preview;
    if (!prev.active) return;

    const scale = this.getScale(sim);
    const pos = this.worldToScreen(sim, prev.worldX, prev.worldY);
    const tpl = PLANET_TEMPLATES[prev.kind];

    const isSafe = prev.zone !== 'chaotic';
    const ringColor =
      prev.zone === 'chaotic'
        ? '#ff5449'
        : prev.zone === 'p-type'
        ? '#47e5ff'
        : prev.zone === 's-type-a'
        ? '#ffb347'
        : '#6ef0ff';

    ctx.save();
    // Draw predicted orbit circle
    let orbitCenter = { x: this.centerX, y: this.centerY };
    if (prev.zone === 's-type-a') {
      orbitCenter = this.worldToScreen(sim, sim.starA.x, sim.starA.y);
    } else if (prev.zone === 's-type-b') {
      orbitCenter = this.worldToScreen(sim, sim.starB.x, sim.starB.y);
    }

    ctx.strokeStyle = ringColor;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2;
    ctx.setLineDash(isSafe ? [7, 5] : [3, 4]);
    ctx.beginPath();
    ctx.arc(orbitCenter.x, orbitCenter.y, prev.orbitRadiusAU * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Ghost planet
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, tpl.radiusPx, 0, Math.PI * 2);
    ctx.fillStyle = tpl.baseColor;
    ctx.globalAlpha = 0.85;
    ctx.fill();
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Crisp floating status pill above cursor
    const zoneLabel =
      prev.zone === 'p-type'
        ? 'P-TYPE SAFE'
        : prev.zone === 's-type-a' || prev.zone === 's-type-b'
        ? 'S-TYPE SAFE'
        : 'CHAOTIC ZONE!';
    const tempC = Math.round(prev.estTempK - 273.15);
    const hzTag = prev.inHabitableZone && sim.showHabitableZone ? ' • HABITABLE' : '';
    const text = `${zoneLabel} • ${tempC}°C${hzTag}`;

    ctx.font = '700 12px "Chakra Petch", sans-serif';
    const tw = ctx.measureText(text).width + 18;
    const pillX = Math.max(12, Math.min(this.width - tw - 12, pos.x - tw / 2));
    const pillY = Math.max(66, pos.y - tpl.radiusPx - 36);

    ctx.fillStyle = 'rgba(7, 12, 28, 0.9)';
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 1.4;
    this.roundRect(ctx, pillX, pillY, tw, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isSafe ? '#e6fbff' : '#ff9b94';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pillX + tw / 2, pillY + 12);
    ctx.restore();
  }

  private drawPlanets(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const scale = this.getScale(sim);
    const starAPos = this.worldToScreen(sim, sim.starA.x, sim.starA.y);
    const starBPos = this.worldToScreen(sim, sim.starB.x, sim.starB.y);

    for (const p of sim.planets) {
      const tpl = PLANET_TEMPLATES[p.kind];
      const pos = this.worldToScreen(sim, p.x, p.y);
      const isSelected = p.id === sim.selectedPlanetId;

      // 1. Ideal orbit guide ring for stable planets
      if (p.zone !== 'chaotic') {
        const oc =
          p.zone === 's-type-a'
            ? starAPos
            : p.zone === 's-type-b'
            ? starBPos
            : { x: this.centerX, y: this.centerY };
        ctx.save();
        ctx.strokeStyle = isSelected
          ? 'rgba(116, 240, 255, 0.45)'
          : 'rgba(130, 190, 235, 0.16)';
        ctx.lineWidth = isSelected ? 1.6 : 1;
        ctx.beginPath();
        ctx.arc(oc.x, oc.y, p.orbitRadius * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Glowing orbital trail
      if (p.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i < p.trail.length; i++) {
          const prevPt = this.worldToScreen(sim, p.trail[i - 1].x, p.trail[i - 1].y);
          const currPt = this.worldToScreen(sim, p.trail[i].x, p.trail[i].y);
          const frac = i / p.trail.length;
          ctx.strokeStyle =
            p.zone === 'chaotic'
              ? `rgba(255, 84, 73, ${(frac * 0.78).toFixed(2)})`
              : p.inHabitableZone && sim.showHabitableZone
              ? `rgba(76, 240, 178, ${(frac * 0.65).toFixed(2)})`
              : `rgba(118, 224, 255, ${(frac * 0.55).toFixed(2)})`;
          ctx.lineWidth = 1.2 + frac * 2.2;
          ctx.beginPath();
          ctx.moveTo(prevPt.x, prevPt.y);
          ctx.lineTo(currPt.x, currPt.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Double-star cast shadows behind planet (one away from Amber Star A, one away from Cyan Star B)
      this.drawCastShadow(ctx, pos.x, pos.y, starAPos.x, starAPos.y, tpl.radiusPx, 'rgba(6, 14, 34, 0.42)');
      this.drawCastShadow(ctx, pos.x, pos.y, starBPos.x, starBPos.y, tpl.radiusPx, 'rgba(14, 8, 28, 0.35)');

      // 4. Planetary ring (back half)
      if (tpl.ringColor) {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(-0.35);
        ctx.strokeStyle = tpl.ringColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, tpl.radiusPx * 1.85, tpl.radiusPx * 0.55, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Planet body with dual-sun rim lighting (amber crescent + cyan crescent!)
      ctx.save();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, tpl.radiusPx, 0, Math.PI * 2);
      ctx.fillStyle = '#151c33'; // night side
      ctx.fill();

      ctx.clip();
      // Base albedo tone
      ctx.fillStyle = tpl.baseColor;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(pos.x - tpl.radiusPx, pos.y - tpl.radiusPx, tpl.radiusPx * 2, tpl.radiusPx * 2);
      ctx.globalAlpha = 1;

      // Amber Star A lit hemisphere
      const angA = Math.atan2(starAPos.y - pos.y, starAPos.x - pos.x);
      const gradA = ctx.createRadialGradient(
        pos.x + Math.cos(angA) * tpl.radiusPx * 0.65,
        pos.y + Math.sin(angA) * tpl.radiusPx * 0.65,
        1,
        pos.x,
        pos.y,
        tpl.radiusPx * 1.15
      );
      gradA.addColorStop(0, 'rgba(255, 194, 102, 0.92)');
      gradA.addColorStop(0.55, 'rgba(255, 138, 61, 0.35)');
      gradA.addColorStop(1, 'rgba(255, 138, 61, 0)');
      ctx.fillStyle = gradA;
      ctx.fillRect(pos.x - tpl.radiusPx, pos.y - tpl.radiusPx, tpl.radiusPx * 2, tpl.radiusPx * 2);

      // Cyan Star B lit hemisphere
      const angB = Math.atan2(starBPos.y - pos.y, starBPos.x - pos.x);
      const gradB = ctx.createRadialGradient(
        pos.x + Math.cos(angB) * tpl.radiusPx * 0.65,
        pos.y + Math.sin(angB) * tpl.radiusPx * 0.65,
        1,
        pos.x,
        pos.y,
        tpl.radiusPx * 1.15
      );
      gradB.addColorStop(0, 'rgba(110, 240, 255, 0.85)');
      gradB.addColorStop(0.55, 'rgba(42, 185, 255, 0.28)');
      gradB.addColorStop(1, 'rgba(42, 185, 255, 0)');
      ctx.fillStyle = gradB;
      ctx.fillRect(pos.x - tpl.radiusPx, pos.y - tpl.radiusPx, tpl.radiusPx * 2, tpl.radiusPx * 2);

      // Subtle cloud/continent band
      ctx.fillStyle = tpl.accentColor;
      ctx.globalAlpha = 0.32;
      ctx.fillRect(pos.x - tpl.radiusPx, pos.y - 2, tpl.radiusPx * 2, 4);
      ctx.restore();

      // 6. Planetary ring (front half)
      if (tpl.ringColor) {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(-0.35);
        ctx.strokeStyle = tpl.ringColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, tpl.radiusPx * 1.85, tpl.radiusPx * 0.55, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // 7. Selection reticle & Chaotic meltdown warning ring
      if (isSelected) {
        ctx.save();
        ctx.strokeStyle = '#63ffd6';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, tpl.radiusPx + 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (p.zone === 'chaotic' && p.warningFlash > 0.1) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 68, 56, ${p.warningFlash.toFixed(2)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, tpl.radiusPx + 8 + p.warningFlash * 5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = '700 11px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#ff7266';
        ctx.textAlign = 'center';
        ctx.fillText('UNSTABLE!', pos.x, pos.y - tpl.radiusPx - 12);
        ctx.restore();
      } else if (isSelected) {
        ctx.save();
        ctx.font = '600 11px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#d7f7ff';
        ctx.textAlign = 'center';
        ctx.fillText(p.name, pos.x, pos.y + tpl.radiusPx + 16);
        ctx.restore();
      }
    }
  }

  private drawCastShadow(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    sx: number,
    sy: number,
    radiusPx: number,
    fillStyle: string
  ): void {
    const dx = px - sx;
    const dy = py - sy;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / dist;
    const uy = dy / dist;
    const nx = -uy;
    const ny = ux;
    const len = Math.min(72, radiusPx * 5.2);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px + nx * radiusPx * 0.92, py + ny * radiusPx * 0.92);
    ctx.lineTo(px + ux * len + nx * radiusPx * 1.45, py + uy * len + ny * radiusPx * 1.45);
    ctx.lineTo(px + ux * len - nx * radiusPx * 1.45, py + uy * len - ny * radiusPx * 1.45);
    ctx.lineTo(px - nx * radiusPx * 0.92, py - ny * radiusPx * 0.92);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.restore();
  }

  private drawStars(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    // Draw farther star first during eclipse for authentic visual occlusion
    const list = [sim.starA, sim.starB].sort((a, b) => a.x - b.x);
    for (const st of list) {
      const pos = this.worldToScreen(sim, st.x, st.y);
      const r = st.spec.radiusPx;
      const pulse = 1 + 0.05 * Math.sin(this.animTime * 4.2 + (st.spec.id === 'A' ? 0 : 2.1));

      ctx.save();
      // Outer corona glow
      const corona = ctx.createRadialGradient(pos.x, pos.y, r * 0.4, pos.x, pos.y, r * 3.8 * pulse);
      corona.addColorStop(0, st.spec.colorMid);
      corona.addColorStop(0.32, st.spec.colorGlow);
      corona.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 3.8 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Vector star flare spikes
      ctx.strokeStyle = st.spec.colorMid;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.6;
      const spikeLen = r * 2.4 * pulse;
      ctx.beginPath();
      ctx.moveTo(pos.x - spikeLen, pos.y);
      ctx.lineTo(pos.x + spikeLen, pos.y);
      ctx.moveTo(pos.x, pos.y - spikeLen);
      ctx.lineTo(pos.x, pos.y + spikeLen);
      ctx.stroke();

      // Crisp incandescent core
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const coreGrad = ctx.createRadialGradient(pos.x, pos.y, 1, pos.x, pos.y, r);
      coreGrad.addColorStop(0, st.spec.colorCore);
      coreGrad.addColorStop(0.68, st.spec.colorMid);
      coreGrad.addColorStop(1, st.spec.colorGlow);
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawEffects(ctx: CanvasRenderingContext2D, sim: OrbitalSimulation): void {
    const scale = this.getScale(sim);
    for (const fx of sim.effects) {
      const t = Math.min(1, fx.age / fx.duration);
      const pos = this.worldToScreen(sim, fx.x, fx.y);

      ctx.save();
      if (fx.kind === 'ripple' || fx.kind === 'heatwave' || fx.kind === 'eclipse_wave' || fx.kind === 'warning_burst') {
        const maxR = (fx.maxRadiusAU ?? 0.5) * scale;
        const r = Math.max(4, maxR * (0.2 + 0.8 * t));
        ctx.strokeStyle = fx.color;
        ctx.globalAlpha = (1 - t) * (fx.kind === 'eclipse_wave' ? 0.42 : 0.78);
        ctx.lineWidth = fx.kind === 'warning_burst' ? 3 : 2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (fx.label) {
        ctx.font = '700 13px "Chakra Petch", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = fx.color;
        ctx.globalAlpha = 1 - t * 0.85;
        ctx.fillText(fx.label, pos.x, pos.y - 16 - t * 32);
      }
      ctx.restore();
    }
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

export function renderTelemetrySparkline(
  canvas: HTMLCanvasElement,
  sim: OrbitalSimulation,
  selectedPlanet: Planet | null
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Dark instrument backing
  ctx.fillStyle = 'rgba(7, 13, 30, 0.75)';
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal grid lines
  ctx.strokeStyle = 'rgba(130, 175, 230, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const gy = (h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  const pts = sim.telemetry;
  if (pts.length < 2) return;

  // 1. Binary Light Curve (cyan brightness line, dips during eclipses!)
  ctx.save();
  ctx.strokeStyle = '#56e6ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = (i / (pts.length - 1)) * w;
    // flux is 0.6..1.0 -> map to top 60% of graph
    const norm = Math.max(0, Math.min(1, (pts[i].flux - 0.55) / 0.5));
    const y = h * 0.58 - norm * (h * 0.46);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // 2. Selected Planet Temperature Swing (warm amber line)
  const temps = selectedPlanet ? selectedPlanet.tempHistory : pts.map((p) => p.selectedTempK);
  if (temps.length >= 2) {
    let minT = Infinity;
    let maxT = -Infinity;
    for (const t of temps) {
      if (t < minT) minT = t;
      if (t > maxT) maxT = t;
    }
    const span = Math.max(24, maxT - minT);

    ctx.save();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < temps.length; i++) {
      const x = (i / (temps.length - 1)) * w;
      const norm = (temps[i] - (minT - span * 0.15)) / (span * 1.3);
      const y = h * 0.92 - Math.max(0, Math.min(1, norm)) * (h * 0.36);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
}
