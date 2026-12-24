import { mixRgb, rgbToCss } from './optics';
import type { AtmosphereParams, RGB, SkyOpticalState, TerrainType, WorldDef } from './types';

interface StarPoint {
  nx: number; // 0..1
  ny: number; // 0..0.62
  size: number;
  phase: number;
  tint: string;
}

interface DustParticle {
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

interface CloudPuff {
  nx: number;
  ny: number;
  w: number;
  h: number;
  speed: number;
  opacity: number;
}

/**
 * Painterly 2D planetary-horizon panorama renderer.
 * Draws multi-stop atmospheric gradients, starfield, rings/moons, solar disc + Mie aureole,
 * drifting clouds/dust, and 10 custom multi-layered planetary horizons with live rim-lighting.
 */
export class SkyRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private grainCanvas: HTMLCanvasElement;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private stars: StarPoint[] = [];
  private dust: DustParticle[] = [];
  private clouds: CloudPuff[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('Could not initialize 2D context for sky canvas');
    }
    this.ctx = ctx;
    this.grainCanvas = this.createPainterlyGrainTexture();
    this.initAmbientElements();
    this.resize();
  }

  private createPainterlyGrainTexture(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    if (!g) return c;
    // Soft horizontal painterly brushstrokes + fine paper grain
    g.clearRect(0, 0, 256, 256);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 420; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const w = 18 + rand() * 54;
      const h = 1.5 + rand() * 3.5;
      const bright = rand() > 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${bright},${bright},${bright},${(0.015 + rand() * 0.025).toFixed(3)})`;
      g.fillRect(x, y, w, h);
    }
    return c;
  }

  private initAmbientElements(): void {
    let seed = 4201;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const starTints = ['#ffffff', '#dbeafe', '#fef3c7', '#e0f2fe', '#fde68a'];
    for (let i = 0; i < 150; i++) {
      this.stars.push({
        nx: rand(),
        ny: rand() * 0.62,
        size: 0.7 + rand() * 1.8,
        phase: rand() * Math.PI * 2,
        tint: starTints[Math.floor(rand() * starTints.length)],
      });
    }

    for (let i = 0; i < 65; i++) {
      this.dust.push({
        nx: rand(),
        ny: 0.15 + rand() * 0.65,
        vx: 0.008 + rand() * 0.022,
        vy: (rand() - 0.5) * 0.004,
        radius: 1 + rand() * 2.4,
        alpha: 0.15 + rand() * 0.45,
      });
    }

    for (let i = 0; i < 14; i++) {
      this.clouds.push({
        nx: rand(),
        ny: 0.14 + rand() * 0.36,
        w: 0.14 + rand() * 0.24,
        h: 0.024 + rand() * 0.042,
        speed: 0.003 + rand() * 0.007,
        opacity: 0.16 + rand() * 0.26,
      });
    }
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(1, Math.round(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  public render(
    timeSec: number,
    params: AtmosphereParams,
    optics: SkyOpticalState,
    world: WorldDef,
  ): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Horizon sits comfortably above the bottom console dock
    const horizonY = h < 460 ? h * 0.64 : h * 0.66;

    // 1. Multi-stop Painterly Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0.0, rgbToCss(optics.zenith));
    skyGrad.addColorStop(0.46, rgbToCss(optics.midSky));
    skyGrad.addColorStop(0.84, rgbToCss(mixRgb(optics.midSky, optics.horizon, 0.72)));
    skyGrad.addColorStop(1.0, rgbToCss(optics.horizon));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Stars (visible in thin atmospheres or twilight)
    if (optics.starVisibility > 0.03) {
      ctx.save();
      for (const s of this.stars) {
        const twinkle = 0.65 + 0.35 * Math.sin(timeSec * 2.2 + s.phase);
        const verticalFade = Math.max(0, 1 - s.ny / 0.62);
        const alpha = optics.starVisibility * twinkle * verticalFade;
        if (alpha <= 0.02) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.nx * w, s.ny * horizonY, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Optional Planetary Rings or Companion Moon in upper sky
    if (world.hasRings) {
      this.drawPlanetaryRings(ctx, w, horizonY, optics);
    }
    if (world.hasMoons) {
      this.drawCompanionMoon(ctx, w, horizonY, optics);
    }

    // 4. Sun Position & Solar Corona + Mie Forward-Scattering Aureole
    const elevNorm = Math.max(0, Math.min(1, (params.solarElevation - 1) / 79));
    const sunX = w * (0.28 + (1 - elevNorm) * 0.24);
    const sunY = horizonY - elevNorm * (horizonY * 0.74) - 8;
    this.drawSunAndAureole(ctx, sunX, sunY, w, h, params, optics);

    // 5. Painterly Clouds / Atmospheric Haze Bands
    this.drawCloudsAndHaze(ctx, w, horizonY, timeSec, params, optics, world);

    // 6. Subtle Painterly Brushwork Grain Overlay across the sky
    ctx.save();
    ctx.globalAlpha = 0.38;
    const pat = ctx.createPattern(this.grainCanvas, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, w, horizonY);
    }
    ctx.restore();

    // 7. World-specific Multi-Layered Horizon Landscape + Water/Ice/Lava Effects
    this.drawPlanetaryHorizon(ctx, w, h, horizonY, sunX, timeSec, params, optics, world);

    // 8. Drifting Atmospheric Dust Motes / Volcanic Embers
    if (params.aerosol > 22) {
      this.drawDustMotes(ctx, w, horizonY, timeSec, params, optics);
    }
  }

  private drawPlanetaryRings(
    ctx: CanvasRenderingContext2D,
    w: number,
    horizonY: number,
    optics: SkyOpticalState,
  ): void {
    ctx.save();
    ctx.translate(w * 0.62, horizonY * 1.15);
    ctx.rotate(-0.24);
    const rx = Math.max(w * 0.65, 420);
    const ry = horizonY * 0.62;
    const ringAlpha = 0.14 + optics.starVisibility * 0.18;
    ctx.strokeStyle = rgbToCss(mixRgb(optics.horizon, { r: 235, g: 225, b: 210 }, 0.5), ringAlpha);
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = rgbToCss(mixRgb(optics.midSky, { r: 255, g: 245, b: 230 }, 0.6), ringAlpha * 0.65);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.92, ry * 0.92, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawCompanionMoon(
    ctx: CanvasRenderingContext2D,
    w: number,
    horizonY: number,
    optics: SkyOpticalState,
  ): void {
    const mx = w * 0.78;
    const my = horizonY * 0.28;
    const r = Math.min(w, horizonY) * 0.045;
    ctx.save();
    ctx.globalAlpha = 0.32 + optics.starVisibility * 0.45;
    ctx.fillStyle = rgbToCss(mixRgb(optics.starlight, { r: 240, g: 245, b: 255 }, 0.5));
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
    // Crescent shadow
    ctx.fillStyle = rgbToCss(optics.zenith);
    ctx.beginPath();
    ctx.arc(mx + r * 0.42, my - r * 0.12, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSunAndAureole(
    ctx: CanvasRenderingContext2D,
    sunX: number,
    sunY: number,
    w: number,
    h: number,
    params: AtmosphereParams,
    optics: SkyOpticalState,
  ): void {
    const baseRadius = Math.max(14, Math.min(w, h) * 0.032);
    // Cool red dwarfs appear larger in habitable-zone skies; hot stars smaller & brighter
    const sizeScale = params.starTempK < 4000 ? 1.45 : params.starTempK > 8000 ? 0.9 : 1.05;
    const sunR = baseRadius * sizeScale;
    const aerNorm = params.aerosol / 100;
    const sunsetFactor = Math.max(0, Math.min(1, (22 - params.solarElevation) / 20));

    // Wide atmospheric Mie forward-scattering aureole (creates Mars's blue sunset halo!)
    const aureoleR = sunR * (5.5 + aerNorm * 5.5 + sunsetFactor * 3.0);
    const aurGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.5, sunX, sunY, aureoleR);
    const aureoleStrength = params.aerosolType === 'iron_dust' && sunsetFactor > 0.2 ? 0.68 : 0.42 + aerNorm * 0.24;
    aurGrad.addColorStop(0, rgbToCss(optics.aureole, aureoleStrength));
    aurGrad.addColorStop(0.35, rgbToCss(optics.aureole, aureoleStrength * 0.48));
    aurGrad.addColorStop(1, rgbToCss(optics.aureole, 0));
    ctx.fillStyle = aurGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, aureoleR, 0, Math.PI * 2);
    ctx.fill();

    // Inner solar corona
    const coronaR = sunR * (2.2 + aerNorm * 1.6);
    const corGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.25, sunX, sunY, coronaR);
    corGrad.addColorStop(0, rgbToCss(optics.sunDisc, 0.95));
    corGrad.addColorStop(0.45, rgbToCss(optics.aureole, 0.5));
    corGrad.addColorStop(1, rgbToCss(optics.aureole, 0));
    ctx.fillStyle = corGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, coronaR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp sun disc (softened when thick sulfuric clouds / tholin haze diffuse it)
    const discAlpha =
      params.aerosolType === 'sulfuric_cloud'
        ? Math.max(0.18, 1 - aerNorm * 0.8)
        : params.aerosolType === 'tholin_haze'
          ? Math.max(0.32, 1 - aerNorm * 0.62)
          : 0.98;
    ctx.save();
    ctx.globalAlpha = discAlpha;
    ctx.fillStyle = rgbToCss(mixRgb(optics.sunDisc, { r: 255, g: 255, b: 255 }, 0.35));
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * (1 + aerNorm * 0.25), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawCloudsAndHaze(
    ctx: CanvasRenderingContext2D,
    w: number,
    horizonY: number,
    timeSec: number,
    params: AtmosphereParams,
    optics: SkyOpticalState,
    world: WorldDef,
  ): void {
    const aerNorm = params.aerosol / 100;
    const cloudVisibility = Math.min(1, 0.2 + aerNorm * 0.85);
    const cloudColor = mixRgb(optics.horizon, optics.aureole, 0.38);

    ctx.save();
    for (const c of this.clouds) {
      const x = ((c.nx + timeSec * c.speed) % 1.35 - 0.175) * w;
      const y = c.ny * horizonY;
      const cw = c.w * w;
      const ch = c.h * horizonY * (world.terrainType === 'gas_giant_deck' ? 1.5 : 1.0);

      const grad = ctx.createRadialGradient(x, y, ch * 0.15, x, y, cw * 0.55);
      const alpha = c.opacity * cloudVisibility * (0.55 + aerNorm * 0.45);
      grad.addColorStop(0, rgbToCss(cloudColor, alpha));
      grad.addColorStop(1, rgbToCss(cloudColor, 0));

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(x, y, cw * 0.55, ch * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thick lower horizon atmospheric haze veil
    const hazeH = horizonY * (0.18 + aerNorm * 0.26);
    const hazeGrad = ctx.createLinearGradient(0, horizonY - hazeH, 0, horizonY + 8);
    hazeGrad.addColorStop(0, rgbToCss(optics.horizon, 0));
    hazeGrad.addColorStop(1, rgbToCss(optics.horizon, 0.28 + aerNorm * 0.45));
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, horizonY - hazeH, w, hazeH + 8);
    ctx.restore();
  }

  private drawPlanetaryHorizon(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    sunX: number,
    timeSec: number,
    params: AtmosphereParams,
    optics: SkyOpticalState,
    world: WorldDef,
  ): void {
    const baseTint: RGB = {
      r: world.surfaceTint[0],
      g: world.surfaceTint[1],
      b: world.surfaceTint[2],
    };

    // Far silhouette (strong aerial perspective blending into horizon sky)
    const farColor = mixRgb(baseTint, optics.horizon, 0.58);
    this.drawRidgeLayer(ctx, w, h, horizonY - 4, 42, world.terrainType, 0, farColor, optics.groundRim, 0.28);

    // Optional reflective ocean or methane lake band between far and near terrain
    if (world.hasWater) {
      this.drawReflectiveWater(ctx, w, h, horizonY, sunX, timeSec, optics, world);
    }

    // Mid silhouette
    const midColor = mixRgb(baseTint, optics.midSky, 0.26);
    this.drawRidgeLayer(ctx, w, h, horizonY + 14, 34, world.terrainType, 1, midColor, optics.groundRim, 0.42);

    // Near foreground silhouette (darkest, crispest painterly anchor)
    const nearColor = mixRgb(baseTint, { r: 8, g: 10, b: 16 }, 0.55);
    this.drawRidgeLayer(ctx, w, h, horizonY + 34, 28, world.terrainType, 2, nearColor, optics.groundRim, 0.55);

    // World-specific special surface details
    if (world.terrainType === 'volcanic_caldera') {
      this.drawLavaGlow(ctx, w, h, horizonY, timeSec);
    } else if (world.terrainType === 'methane_geysers') {
      this.drawCryoGeysers(ctx, w, horizonY, timeSec, optics);
    } else if (world.terrainType === 'gas_giant_deck') {
      this.drawCloudDeckSwirls(ctx, w, h, horizonY, timeSec, optics);
    }

    // Ground floor fill below near ridge
    const floorGrad = ctx.createLinearGradient(0, horizonY + 32, 0, h);
    floorGrad.addColorStop(0, rgbToCss(nearColor, 0.2));
    floorGrad.addColorStop(0.5, rgbToCss(mixRgb(nearColor, { r: 5, g: 8, b: 14 }, 0.7), 0.94));
    floorGrad.addColorStop(1, '#060912');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, horizonY + 36, w, h - horizonY);

    // Subtle sunlight reflection bounce on terrain near horizon
    const bounceGrad = ctx.createRadialGradient(sunX, horizonY + 8, 8, sunX, horizonY + 24, w * 0.35);
    bounceGrad.addColorStop(0, rgbToCss(optics.aureole, 0.14 + (params.aerosol / 100) * 0.08));
    bounceGrad.addColorStop(1, rgbToCss(optics.aureole, 0));
    ctx.fillStyle = bounceGrad;
    ctx.fillRect(0, horizonY - 6, w, h - horizonY + 6);
  }

  private drawRidgeLayer(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    baseY: number,
    amp: number,
    terrain: TerrainType,
    layerIdx: number,
    fillColor: RGB,
    rimColor: RGB,
    rimAlpha: number,
  ): void {
    const steps = 64;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);

    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * w;
      const dy = this.sampleTerrainHeight(t, terrain, layerIdx) * amp;
      const y = baseY - dy;
      pts.push({ x, y });
      ctx.lineTo(x, y);
    }

    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = rgbToCss(fillColor);
    ctx.fill();

    // Painterly sunlit rim along the ridge crest
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.strokeStyle = rgbToCss(rimColor, rimAlpha);
    ctx.lineWidth = layerIdx === 2 ? 2.2 : 1.4;
    ctx.stroke();
    ctx.restore();
  }

  private sampleTerrainHeight(t: number, terrain: TerrainType, layer: number): number {
    const p = layer * 2.17 + 0.5;
    switch (terrain) {
      case 'earth_coast': {
        // Coastal mountain range dipping to ocean in center-right
        const bay = Math.exp(-Math.pow((t - 0.56) * 4.2, 2));
        const peaks =
          0.55 * Math.sin(t * 9.5 + p) +
          0.32 * Math.sin(t * 21 + p * 1.7) +
          0.2 * Math.cos(t * 37 + p);
        return Math.max(0.02, (peaks * 0.5 + 0.65) * (1 - bay * 0.82));
      }
      case 'mars_craters': {
        // Broad Martian crater rims and eroded mesas
        const crater = Math.sin(t * 11 + p) * 0.45 + Math.cos(t * 24 + p) * 0.22;
        const rim = Math.exp(-Math.pow((t - 0.28 - layer * 0.14) * 9, 2)) * 0.85;
        return Math.max(0.05, 0.45 + crater * 0.5 + rim);
      }
      case 'titan_lakes': {
        // Soft rolling hydrocarbon dunes dipping into flat methane lakes
        const lake = Math.exp(-Math.pow((t - 0.52) * 3.6, 2));
        const dunes = 0.5 + 0.38 * Math.sin(t * 8 + p) + 0.15 * Math.sin(t * 19 + p);
        return Math.max(0.01, dunes * (1 - lake * 0.92));
      }
      case 'red_dwarf_mesas': {
        // Stepped flat-top canyon mesas
        const raw = 0.5 + 0.45 * Math.sin(t * 8.5 + p) + 0.2 * Math.sin(t * 17 + p);
        return Math.round(Math.max(0.05, raw) * 4) / 4;
      }
      case 'venus_basalt': {
        // Low jagged volcanic basalt shields
        return Math.max(
          0.08,
          0.42 + 0.35 * Math.sin(t * 7.2 + p) + 0.25 * Math.abs(Math.sin(t * 19 + p)),
        );
      }
      case 'ocean_archipelago': {
        // Mostly open ocean with sharp volcanic island spires at the sides
        const island1 = Math.exp(-Math.pow((t - 0.16) * 10, 2)) * 1.1;
        const island2 = Math.exp(-Math.pow((t - 0.84) * 9, 2)) * 0.95;
        const reef = Math.exp(-Math.pow((t - 0.36 - layer * 0.08) * 16, 2)) * 0.4;
        return Math.max(0.01, island1 + island2 + reef);
      }
      case 'gas_giant_deck': {
        // Billowing layered upper cloud tops
        return Math.max(
          0.05,
          0.38 +
            0.3 * Math.sin(t * 12 + p) +
            0.22 * Math.sin(t * 25 + p * 1.3) +
            0.12 * Math.cos(t * 40 + p),
        );
      }
      case 'ice_spires': {
        // Razor-sharp crystalline glacial peaks
        const s1 = Math.abs(Math.sin(t * 13 + p));
        const s2 = Math.abs(Math.sin(t * 29 + p * 1.9));
        return Math.max(0.05, Math.pow(s1, 2.2) * 0.95 + Math.pow(s2, 3) * 0.55);
      }
      case 'methane_geysers': {
        // Frosted undulating tundra ridges
        return Math.max(0.06, 0.35 + 0.28 * Math.sin(t * 10 + p) + 0.18 * Math.cos(t * 23 + p));
      }
      case 'volcanic_caldera': {
        // Jagged twin volcanic cones & caldera basin
        const cone1 = Math.exp(-Math.pow((t - 0.22) * 7.5, 2)) * 1.25;
        const cone2 = Math.exp(-Math.pow((t - 0.78) * 8.0, 2)) * 1.1;
        const crag = 0.22 * Math.abs(Math.sin(t * 26 + p));
        return Math.max(0.08, 0.22 + cone1 + cone2 + crag);
      }
    }
  }

  private drawReflectiveWater(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    sunX: number,
    timeSec: number,
    optics: SkyOpticalState,
    world: WorldDef,
  ): void {
    const waterTop = horizonY - 2;
    const waterH = h - waterTop;
    const waterGrad = ctx.createLinearGradient(0, waterTop, 0, h);
    const surfTint: RGB =
      world.id === 'titan'
        ? mixRgb(optics.horizon, { r: 78, g: 38, b: 14 }, 0.45)
        : mixRgb(optics.horizon, optics.zenith, 0.45);
    waterGrad.addColorStop(0, rgbToCss(mixRgb(optics.horizon, surfTint, 0.35), 0.92));
    waterGrad.addColorStop(0.5, rgbToCss(mixRgb(surfTint, { r: 10, g: 20, b: 36 }, 0.55), 0.96));
    waterGrad.addColorStop(1, '#050a14');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterTop, w, waterH);

    // Shimmering sun reflection ribbons
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const f = i / 18;
      const y = waterTop + 5 + f * (waterH * 0.45);
      const shimmerW = (18 + f * 95) * (0.75 + 0.25 * Math.sin(timeSec * 3.1 + i * 1.7));
      const drift = Math.sin(timeSec * 2.0 + i * 2.3) * (4 + f * 12);
      ctx.fillStyle = rgbToCss(optics.aureole, (1 - f) * 0.55);
      ctx.fillRect(sunX - shimmerW * 0.5 + drift, y, shimmerW, 2 + f * 2);
    }
    ctx.restore();
  }

  private drawLavaGlow(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    timeSec: number,
  ): void {
    ctx.save();
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 2.4);
    const fissures = [0.22, 0.52, 0.78];
    for (const fx of fissures) {
      const gx = w * fx;
      const gy = horizonY + 38;
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, 90);
      grad.addColorStop(0, `rgba(255, 115, 25, ${(0.55 * pulse).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(220, 38, 38, ${(0.22 * pulse).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(gx - 95, gy - 60, 190, h - gy + 60);
    }
    ctx.restore();
  }

  private drawCryoGeysers(
    ctx: CanvasRenderingContext2D,
    w: number,
    horizonY: number,
    timeSec: number,
    optics: SkyOpticalState,
  ): void {
    ctx.save();
    const vents = [0.34, 0.68];
    for (let idx = 0; idx < vents.length; idx++) {
      const vx = w * vents[idx];
      const vy = horizonY + 12;
      const plumeH = 48 + 14 * Math.sin(timeSec * 1.6 + idx * 2.1);
      const grad = ctx.createLinearGradient(vx, vy, vx + 16, vy - plumeH);
      grad.addColorStop(0, rgbToCss(mixRgb(optics.horizon, { r: 210, g: 255, b: 250 }, 0.5), 0.35));
      grad.addColorStop(1, rgbToCss(optics.horizon, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(vx - 5, vy);
      ctx.quadraticCurveTo(vx + 6, vy - plumeH * 0.5, vx + 22, vy - plumeH);
      ctx.quadraticCurveTo(vx - 10, vy - plumeH * 0.5, vx + 5, vy);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawCloudDeckSwirls(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    horizonY: number,
    timeSec: number,
    optics: SkyOpticalState,
  ): void {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const y = horizonY + 26 + i * 18;
      const offset = ((timeSec * (10 + i * 3)) % (w + 200)) - 100;
      ctx.strokeStyle = rgbToCss(mixRgb(optics.aureole, optics.midSky, 0.4), 0.16);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(offset - 120, y);
      ctx.bezierCurveTo(offset - 40, y - 8, offset + 40, y + 8, offset + 140, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDustMotes(
    ctx: CanvasRenderingContext2D,
    w: number,
    horizonY: number,
    timeSec: number,
    params: AtmosphereParams,
    optics: SkyOpticalState,
  ): void {
    const intensity = Math.max(0, (params.aerosol - 22) / 78);
    const moteColor = mixRgb(optics.aureole, optics.horizon, 0.45);
    ctx.save();
    for (const d of this.dust) {
      const x = ((d.nx + timeSec * d.vx) % 1) * w;
      const y = ((d.ny + Math.sin(timeSec * 0.8 + d.nx * 10) * 0.015 + 1) % 0.92) * horizonY;
      ctx.globalAlpha = d.alpha * intensity * 0.65;
      ctx.fillStyle = rgbToCss(moteColor);
      ctx.beginPath();
      ctx.arc(x, y, d.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
