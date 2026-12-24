import { LAT_BANDS } from './climate';
import { SimParams, SimSnapshot } from './types';

interface StarPoint {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

/**
 * Maps a temperature in °C (-55 to +70) to a vivid seasonal-heatmap RGB color:
 * Deep Polar Freeze -> Glacier Ice -> Cool Teal -> Habitable Emerald -> Warm Amber -> Baking Crimson
 */
export function tempToColor(tempC: number): [number, number, number] {
  const stops: Array<[number, [number, number, number]]> = [
    [-45, [195, 232, 255]], // Bright polar glacier ice
    [-12, [120, 205, 252]], // Icy sky blue
    [-1, [56, 178, 224]],   // Freezing coastal cyan
    [5, [28, 176, 176]],    // Cool ocean teal
    [16, [44, 198, 134]],   // Lush habitable emerald
    [27, [166, 214, 78]],   // Warm temperate lime-gold
    [37, [245, 168, 44]],   // Hot desert amber
    [52, [239, 86, 48]],    // Scorching orange-red
    [72, [198, 32, 54]],    // Baking crimson
  ];

  if (tempC <= stops[0][0]) return stops[0][1];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (tempC <= t1) {
      const f = (tempC - t0) / (t1 - t0);
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ];
    }
  }
  return stops[stops.length - 1][1];
}

export class ExoplanetRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private backdrop: HTMLImageElement;
  private backdropLoaded = false;
  private stars: StarPoint[] = [];

  // Offscreen continent texture (simple procedural organic silhouettes for globe depth)
  private landCanvas: HTMLCanvasElement;
  // Offscreen globe buffer for crisp pixel-smooth latitudinal heatmap
  private globeBuffer: HTMLCanvasElement;
  private globeCtx: CanvasRenderingContext2D;
  private globeSize = 256;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not acquire 2D canvas context');
    this.ctx = ctx;

    this.backdrop = new Image();
    this.backdrop.onload = () => {
      this.backdropLoaded = true;
    };
    this.backdrop.src = 'assets/space_backdrop.png';

    // Procedural twinkling stars
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 1.0 + Math.random() * 2.2,
      });
    }

    // Offscreen continent contour pattern (equirectangular-ish repeating texture)
    this.landCanvas = document.createElement('canvas');
    this.landCanvas.width = 512;
    this.landCanvas.height = 256;
    this.bakeContinents();

    this.globeBuffer = document.createElement('canvas');
    this.globeBuffer.width = this.globeSize;
    this.globeBuffer.height = this.globeSize;
    const gCtx = this.globeBuffer.getContext('2d');
    if (!gCtx) throw new Error('Could not acquire offscreen globe context');
    this.globeCtx = gCtx;

    this.resize();
  }

  private bakeContinents(): void {
    const ctx = this.landCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.landCanvas.width;
    const h = this.landCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Draw organic stylized continent clusters (repeated seamlessly horizontally)
    const blobs: Array<[number, number, number, number, number]> = [
      [85, 92, 58, 34, 0.25],
      [125, 118, 42, 26, -0.2],
      [155, 165, 38, 46, 0.35],
      [270, 74, 74, 38, -0.1],
      [310, 128, 52, 44, 0.2],
      [285, 178, 44, 24, -0.25],
      [415, 106, 56, 32, 0.15],
      [445, 168, 42, 28, -0.15],
      [35, 155, 34, 22, 0.3],
    ];

    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (const [x, y, rx, ry, rot] of blobs) {
      for (const offset of [-w, 0, w]) {
        ctx.save();
        ctx.translate(x + offset, y);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, window.innerWidth);
    this.height = Math.max(240, window.innerHeight);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  public render(snap: SimSnapshot, params: SimParams, timeSec: number, isTitle: boolean): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const w = this.width;
    const h = this.height;
    const isPortrait = w < 680;
    const isCompactLandscape = !isPortrait && h < 480;

    // 1. Space Backdrop
    this.drawBackdrop(ctx, w, h, timeSec, snap.flareStrength);

    // Compute globe center & radius cleanly avoiding HUD docks
    let cx: number;
    let cy: number;
    let radius: number;

    if (isTitle) {
      cx = w * 0.5;
      cy = h * 0.48;
      radius = Math.min(w, h) * 0.27;
    } else if (isPortrait) {
      // Portrait phone: upper-middle area, leaving room for top bar + bottom controls
      cx = w * 0.5;
      cy = h * 0.29;
      radius = Math.min(w * 0.27, h * 0.145);
    } else if (isCompactLandscape) {
      // Phone landscape (e.g. 844x390): left-center, right dock is ~275px
      const usableW = w - 285;
      cx = usableW * 0.55;
      cy = h * 0.48;
      radius = Math.min(usableW * 0.24, h * 0.29);
    } else {
      // Desktop / editor pane: right dock is ~315px (or ~285px on narrow editor)
      const dockW = w < 960 ? 285 : 325;
      const usableW = w - dockW;
      cx = usableW * 0.54;
      cy = h * 0.47;
      radius = Math.min(usableW * 0.26, h * 0.295);
    }
    radius = Math.max(54, Math.min(185, radius));

    // 2. Incoming Sunlight Rays & Stellar Flare Wave
    this.drawSunlightAndFlare(ctx, w, h, cx, cy, radius, timeSec, snap);

    // 3. Giant Moon Orbit Track (back arc)
    const moonOrbitRx = radius * 1.88;
    const moonOrbitRy = radius * 0.62;
    const moonX = cx + Math.cos(snap.moonAngle) * moonOrbitRx;
    const moonY = cy + Math.sin(snap.moonAngle) * moonOrbitRy;
    const moonInFront = Math.sin(snap.moonAngle) >= 0;

    if (params.hasMoon) {
      this.drawMoonOrbit(ctx, cx, cy, moonOrbitRx, moonOrbitRy);
      if (!moonInFront) {
        this.drawMoon(ctx, moonX, moonY, radius * 0.14, cx, cy, snap.flareStrength);
      }
    }

    // 4. Visual tilt projection:
    // Apparent tilt toward/away from the left-side star changes over the orbit!
    // At orbitalAngle = PI/2 (N. Summer), North Pole leans toward the left star (-effectiveTilt).
    // At orbitalAngle = 3*PI/2 (N. Winter), North Pole leans away from the star (+effectiveTilt).
    // We also keep a small 22% baseline tilt bias so the user ALWAYS sees the slider tilt respond immediately!
    const seasonalProj = -Math.sin(snap.orbitalAngle);
    const visualTiltDeg =
      snap.effectiveTilt * (0.78 * seasonalProj + 0.22 * (seasonalProj >= 0 ? 1 : -1));
    const visualTiltRad = (visualTiltDeg * Math.PI) / 180;

    // 5. Back half of Planetary Rings
    if (params.ringDensity > 0.01) {
      this.drawRings(ctx, cx, cy, radius, visualTiltRad, params.ringDensity, 'back');
    }

    // 6. Vivid 2D Seasonal-Heatmap Globe
    this.drawHeatmapGlobe(ctx, cx, cy, radius, visualTiltRad, snap, timeSec);

    // 7. Front half of Planetary Rings
    if (params.ringDensity > 0.01) {
      this.drawRings(ctx, cx, cy, radius, visualTiltRad, params.ringDensity, 'front');
    }

    // 8. Crisp Glowing Axial-Tilt Vector & Angle Arc
    this.drawAxialVector(ctx, cx, cy, radius, visualTiltRad, snap, isCompactLandscape || isPortrait);

    // 9. Giant Moon (in front of planet)
    if (params.hasMoon && moonInFront) {
      this.drawMoon(ctx, moonX, moonY, radius * 0.14, cx, cy, snap.flareStrength);
    }

    // 10. Compact Orbital Mini-View (bottom-left on desktop/landscape, top-right mini on portrait)
    if (!isTitle && !isPortrait) {
      const miniW = isCompactLandscape ? 148 : Math.min(188, w * 0.17);
      const miniH = isCompactLandscape ? 92 : 112;
      const miniX = 16;
      const miniY = h - miniH - 16;
      this.drawOrbitalMiniView(ctx, miniX, miniY, miniW, miniH, snap, params, timeSec);
    }

    ctx.restore();
  }

  private drawBackdrop(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    timeSec: number,
    flareStrength: number,
  ): void {
    if (this.backdropLoaded) {
      // Cover-fit the generated space backdrop
      const imgRatio = this.backdrop.width / this.backdrop.height;
      const viewRatio = w / h;
      let dw = w;
      let dh = h;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        dh = w / imgRatio;
        dy = (h - dh) * 0.5;
      } else {
        dw = h * imgRatio;
        dx = (w - dw) * 0.5;
      }
      ctx.drawImage(this.backdrop, dx, dy, dw, dh);
    } else {
      const grad = ctx.createRadialGradient(0, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h));
      grad.addColorStop(0, '#2a1d1a');
      grad.addColorStop(0.28, '#0b1224');
      grad.addColorStop(1, '#050814');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle dark vignette for maximum HUD legibility
    const vig = ctx.createRadialGradient(w * 0.42, h * 0.5, Math.min(w, h) * 0.15, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(6, 11, 24, 0.08)');
    vig.addColorStop(1, 'rgba(4, 8, 18, 0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Extra warm starlight glow along left edge (intensifies during stellar flares!)
    const glowR = Math.min(w, h) * (0.42 + flareStrength * 0.35);
    const starGlow = ctx.createRadialGradient(-20, h * 0.48, 10, -20, h * 0.48, glowR);
    starGlow.addColorStop(0, `rgba(255, 232, 165, ${0.42 + flareStrength * 0.45})`);
    starGlow.addColorStop(0.4, `rgba(251, 146, 60, ${0.14 + flareStrength * 0.25})`);
    starGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = starGlow;
    ctx.fillRect(0, 0, glowR, h);

    // Twinkling stars
    for (const st of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase));
      ctx.fillStyle = `rgba(226, 238, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawSunlightAndFlare(
    ctx: CanvasRenderingContext2D,
    w: number,
    _h: number,
    cx: number,
    cy: number,
    radius: number,
    timeSec: number,
    snap: SimSnapshot,
  ): void {
    // Crisp parallel sunlight rays approaching from the left star
    const rayCount = 5;
    const isFlare = snap.flarePhase === 'active';
    const isWarn = snap.flarePhase === 'warning';
    const rayColor = isFlare
      ? 'rgba(251, 113, 133, 0.55)'
      : isWarn
        ? 'rgba(251, 191, 36, 0.48)'
        : 'rgba(253, 224, 71, 0.26)';

    ctx.save();
    ctx.strokeStyle = rayColor;
    ctx.lineWidth = isFlare ? 2.4 : 1.5;
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -timeSec * (isFlare ? 130 : 48);

    const startX = Math.max(12, cx - radius * 2.55);
    const endX = cx - radius * 1.12;
    if (endX > startX + 20) {
      for (let i = 0; i < rayCount; i++) {
        const frac = (i / (rayCount - 1)) * 2 - 1; // -1..1
        const ry = cy + frac * radius * 0.82;
        ctx.beginPath();
        ctx.moveTo(startX, ry);
        ctx.lineTo(endX, ry);
        ctx.stroke();

        // Arrowhead
        ctx.setLineDash([]);
        ctx.fillStyle = rayColor;
        ctx.beginPath();
        ctx.moveTo(endX + 6, ry);
        ctx.lineTo(endX - 3, ry - 4);
        ctx.lineTo(endX - 3, ry + 4);
        ctx.closePath();
        ctx.fill();
        ctx.setLineDash([12, 10]);
      }
    }
    ctx.restore();

    // Expanding Stellar Flare shockwaves from left edge
    if (snap.flareStrength > 0.05) {
      ctx.save();
      for (let k = 0; k < 2; k++) {
        const phase = (timeSec * 0.75 + k * 0.5) % 1;
        const rWave = 60 + phase * w * 0.72;
        const alpha = snap.flareStrength * (1 - phase) * 0.55;
        ctx.strokeStyle = `rgba(251, 146, 60, ${alpha})`;
        ctx.lineWidth = 4 + snap.flareStrength * 4;
        ctx.beginPath();
        ctx.arc(-30, cy, rWave, -0.65, 0.65);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawHeatmapGlobe(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    visualTiltRad: number,
    snap: SimSnapshot,
    timeSec: number,
  ): void {
    // 1. Update offscreen latitudinal heatmap onto globeBuffer
    const gs = this.globeSize;
    const gCtx = this.globeCtx;
    gCtx.clearRect(0, 0, gs, gs);

    // Draw smooth horizontal latitudinal gradient from North Pole (y=0, index LAT_BANDS-1) to South Pole (y=gs, index 0)
    const grad = gCtx.createLinearGradient(0, 0, 0, gs);
    for (let i = 0; i < LAT_BANDS; i++) {
      const bandIdx = LAT_BANDS - 1 - i; // top = North
      const stop = i / (LAT_BANDS - 1);
      const [r, g, b] = tempToColor(snap.bandTemps[bandIdx]);
      grad.addColorStop(stop, `rgb(${r},${g},${b})`);
    }
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, gs, gs);

    // Overlay subtle scrolling continent silhouettes for planetary texture
    const scrollPx = Math.floor((snap.spinAngle / (Math.PI * 2)) * this.landCanvas.width);
    gCtx.save();
    gCtx.globalCompositeOperation = 'overlay';
    gCtx.globalAlpha = 0.55;
    gCtx.drawImage(this.landCanvas, -scrollPx, 0, this.landCanvas.width, gs);
    gCtx.drawImage(this.landCanvas, this.landCanvas.width - scrollPx, 0, this.landCanvas.width, gs);
    gCtx.restore();

    // Draw crisp latitude reference lines (Equator + ±30° + ±60°)
    gCtx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    gCtx.lineWidth = 1.2;
    gCtx.beginPath();
    gCtx.moveTo(0, gs * 0.5);
    gCtx.lineTo(gs, gs * 0.5);
    gCtx.stroke();

    gCtx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    gCtx.setLineDash([4, 5]);
    for (const frac of [0.22, 0.78]) {
      gCtx.beginPath();
      gCtx.moveTo(0, gs * frac);
      gCtx.lineTo(gs, gs * frac);
      gCtx.stroke();
    }
    gCtx.setLineDash([]);

    // Draw Planetary Ring Shadow Band on the surface
    for (let i = 0; i < LAT_BANDS; i++) {
      const sh = snap.bandShadows[LAT_BANDS - 1 - i];
      if (sh > 0.02) {
        const y0 = (i / LAT_BANDS) * gs;
        const bh = gs / LAT_BANDS + 1;
        gCtx.fillStyle = `rgba(6, 12, 28, ${sh * 0.62})`;
        gCtx.fillRect(0, y0, gs, bh);
      }
    }

    // 2. Outer Atmosphere Halo
    const haloColor =
      snap.flarePhase === 'active'
        ? 'rgba(251, 146, 60, 0.42)'
        : snap.habitablePercent >= 55
          ? 'rgba(56, 189, 248, 0.34)'
          : 'rgba(148, 163, 184, 0.24)';
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.24);
    halo.addColorStop(0, haloColor);
    halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
    ctx.fill();

    // 3. Clip to sphere, rotate by visual tilt, and draw heatmap + super-storms
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(visualTiltRad);
    ctx.drawImage(this.globeBuffer, -radius, -radius, radius * 2, radius * 2);

    // Draw animated Super-Storm swirling cyclones
    if (snap.stormIntensity > 0.06) {
      for (const st of snap.storms) {
        const visLon = Math.sin(st.lonRad);
        const depth = Math.cos(st.lonRad);
        if (depth < -0.15) continue; // on far side of globe
        const sx = visLon * radius * 0.78;
        const sy = -(st.latDeg / 90) * radius * 0.82;
        const sr = st.radius * radius * (0.6 + 0.55 * st.intensity);
        const alpha = Math.min(0.88, st.intensity * (0.55 + depth * 0.45));

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(st.spin);
        ctx.strokeStyle = `rgba(241, 245, 249, ${alpha})`;
        ctx.lineWidth = Math.max(1.5, radius * 0.018);
        for (let arm = 0; arm < 3; arm++) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          for (let p = 0; p < 12; p++) {
            const frac = p / 11;
            const ang = frac * 2.4 * (st.clockwise ? 1 : -1);
            const dist = sr * (0.14 + frac * 0.86);
            const px = Math.cos(ang) * dist;
            const py = Math.sin(ang) * dist;
            if (p === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        // Storm eye
        ctx.fillStyle = `rgba(224, 242, 254, ${alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(0, 0, sr * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Subtle wispy clouds drifting across globe
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    for (let c = 0; c < 4; c++) {
      const cyOff = (-0.55 + c * 0.36) * radius;
      const cxOff = (((timeSec * 14 + c * 75) % (radius * 2.6)) - radius * 1.3);
      ctx.beginPath();
      ctx.ellipse(cxOff, cyOff, radius * 0.34, radius * 0.055, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 4. Spherical 3D shading + Day/Night Terminator (sunlight from the LEFT)
    const shade = ctx.createRadialGradient(
      cx - radius * 0.46,
      cy - radius * 0.2,
      radius * 0.12,
      cx + radius * 0.25,
      cy + radius * 0.1,
      radius * 1.45,
    );
    shade.addColorStop(0, 'rgba(255, 252, 235, 0.18)');
    shade.addColorStop(0.52, 'rgba(0, 0, 0, 0)');
    shade.addColorStop(0.84, 'rgba(5, 10, 26, 0.48)');
    shade.addColorStop(1, 'rgba(3, 6, 18, 0.78)');
    ctx.fillStyle = shade;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // Crisp sunlit inner rim
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  private drawRings(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    visualTiltRad: number,
    density: number,
    half: 'back' | 'front',
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(visualTiltRad);

    const startAng = half === 'back' ? Math.PI : 0;
    const endAng = half === 'back' ? Math.PI * 2 : Math.PI;

    const bands = [
      { rx: radius * 1.36, ry: radius * 0.32, w: radius * 0.12, col: `rgba(254, 240, 138, ${0.32 * density})` },
      { rx: radius * 1.54, ry: radius * 0.36, w: radius * 0.16, col: `rgba(253, 224, 71, ${0.46 * density})` },
      { rx: radius * 1.74, ry: radius * 0.41, w: radius * 0.09, col: `rgba(186, 230, 253, ${0.35 * density})` },
    ];

    for (const b of bands) {
      ctx.strokeStyle = b.col;
      ctx.lineWidth = b.w;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.rx, b.ry, 0, startAng, endAng);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawAxialVector(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    visualTiltRad: number,
    snap: SimSnapshot,
    compact: boolean,
  ): void {
    const axisLen = radius * 1.36;

    ctx.save();
    ctx.translate(cx, cy);

    // Vertical orbital-normal reference dashed line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(0, -axisLen);
    ctx.lineTo(0, axisLen * 0.65);
    ctx.stroke();
    ctx.setLineDash([]);

    // Angle arc between vertical normal and tilted axis
    if (Math.abs(visualTiltRad) > 0.04) {
      const arcR = radius * 0.66;
      const startA = -Math.PI / 2;
      const endA = -Math.PI / 2 + visualTiltRad;
      ctx.strokeStyle = snap.wobbleActive ? '#fbbf24' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, arcR, Math.min(startA, endA), Math.max(startA, endA));
      ctx.stroke();
    }

    // Glowing tilted spin axis
    ctx.rotate(visualTiltRad);
    const axisColor = snap.wobbleActive ? '#fbbf24' : '#38bdf8';
    ctx.shadowColor = axisColor;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -axisLen);
    ctx.lineTo(0, axisLen);
    ctx.stroke();

    // North Arrowhead
    ctx.fillStyle = axisColor;
    ctx.beginPath();
    ctx.moveTo(0, -axisLen - 7);
    ctx.lineTo(-5.5, -axisLen + 4);
    ctx.lineTo(5.5, -axisLen + 4);
    ctx.closePath();
    ctx.fill();

    // South Pole dot
    ctx.beginPath();
    ctx.arc(0, axisLen, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Crisp N / S pole labels (unrotated for readability)
    ctx.save();
    ctx.translate(0, -axisLen - 16);
    ctx.rotate(-visualTiltRad);
    ctx.font = `700 ${compact ? 11 : 12}px "Chakra Petch", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = snap.wobbleActive
      ? `N • ${snap.effectiveTilt.toFixed(1)}° WOBBLE`
      : `N • ${snap.effectiveTilt.toFixed(1)}°`;
    const padX = 7;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(10, 16, 34, 0.84)';
    ctx.strokeStyle = snap.wobbleActive ? 'rgba(251, 191, 36, 0.7)' : 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 1.2;
    this.roundRect(ctx, -tw / 2 - padX, -10, tw + padX * 2, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = snap.wobbleActive ? '#fde68a' : '#e0f2fe';
    ctx.fillText(label, 0, 0.5);
    ctx.restore();

    ctx.restore();
  }

  private drawMoonOrbit(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
  ): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.25)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawMoon(
    ctx: CanvasRenderingContext2D,
    mx: number,
    my: number,
    r: number,
    planetX: number,
    planetY: number,
    flareStrength: number,
  ): void {
    ctx.save();
    // Subtle gravitational stabilizing tether shimmer
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(planetX, planetY);
    ctx.stroke();

    const grad = ctx.createRadialGradient(mx - r * 0.35, my - r * 0.25, r * 0.1, mx, my, r);
    grad.addColorStop(0, flareStrength > 0.3 ? '#fef3c7' : '#f1f5f9');
    grad.addColorStop(0.65, '#94a3b8');
    grad.addColorStop(1, '#334155');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();

    // Moon craters
    ctx.fillStyle = 'rgba(51, 65, 85, 0.35)';
    ctx.beginPath();
    ctx.arc(mx - r * 0.22, my - r * 0.1, r * 0.22, 0, Math.PI * 2);
    ctx.arc(mx + r * 0.25, my + r * 0.24, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawOrbitalMiniView(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    snap: SimSnapshot,
    params: SimParams,
    timeSec: number,
  ): void {
    ctx.save();
    // Glass card backdrop
    ctx.fillStyle = 'rgba(10, 17, 36, 0.82)';
    ctx.strokeStyle =
      snap.flarePhase === 'active'
        ? 'rgba(251, 146, 60, 0.78)'
        : 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1.2;
    this.roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.stroke();

    // Header
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ORBITAL VIEW', x + 10, y + 16);

    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'right';
    ctx.fillText(`e = ${params.eccentricity.toFixed(2)}`, x + w - 10, y + 16);

    // Ellipse centered in lower area of mini-view
    const ox = x + w * 0.5;
    const oy = y + h * 0.57;
    const a = w * 0.37;
    const e = params.eccentricity;
    const b = Math.max(14, a * Math.sqrt(1 - e * e));
    const focusOffset = a * e;

    // Ellipse orbit path
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(ox, oy, a, b, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Host Star at focus
    const starX = ox - focusOffset;
    const starY = oy;
    const starR = 8 + snap.flareStrength * 4 + Math.sin(timeSec * 5) * 0.6;
    const starGrad = ctx.createRadialGradient(starX, starY, 1, starX, starY, starR * 2.2);
    starGrad.addColorStop(0, '#fffbeb');
    starGrad.addColorStop(0.4, snap.flarePhase === 'active' ? '#fb7185' : '#fbbf24');
    starGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = starGrad;
    ctx.beginPath();
    ctx.arc(starX, starY, starR * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Planet position on ellipse
    const theta = snap.orbitalAngle - Math.PI * 0.45;
    const rNorm = (1 - e * e) / (1 + e * Math.cos(theta));
    const px = starX + Math.cos(theta) * rNorm * a;
    const py = starY + Math.sin(theta) * rNorm * a;

    // Sunlight ray from star to planet
    ctx.strokeStyle =
      snap.flarePhase === 'active'
        ? 'rgba(251, 113, 133, 0.65)'
        : 'rgba(253, 224, 71, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(starX, starY);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.setLineDash([]);

    // Planet dot
    ctx.fillStyle = '#34d399';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Footer season + distance
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '10px "Varela Round", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(snap.seasonLabel, x + 10, y + h - 8);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`${snap.orbitalDistance.toFixed(2)} AU`, x + w - 10, y + h - 8);

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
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
