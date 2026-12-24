import { evaluateSurfaceHeight, getActiveMission } from './optics';
import { ExoplanetDef, SimulationState } from './types';

interface SpeckleSeed {
  angle: number;
  distNorm: number;
  phase: number;
  speed: number;
  size: number;
}

export interface ViewportMetrics {
  width: number;
  height: number;
  cx: number;
  cy: number;
  fieldRadius: number;
  metersToPx: number;
}

export class OpticsRenderer {
  private mainCanvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private oscCanvas: HTMLCanvasElement;
  private oscCtx: CanvasRenderingContext2D;
  private mirrorCanvas: HTMLCanvasElement;
  private mirrorCtx: CanvasRenderingContext2D;

  private bgImage: HTMLImageElement;
  private bgReady = false;
  private speckles: SpeckleSeed[] = [];
  private metrics: ViewportMetrics = {
    width: 1280,
    height: 720,
    cx: 480,
    cy: 380,
    fieldRadius: 260,
    metersToPx: 2.2,
  };

  constructor(
    mainCanvas: HTMLCanvasElement,
    oscCanvas: HTMLCanvasElement,
    mirrorCanvas: HTMLCanvasElement
  ) {
    this.mainCanvas = mainCanvas;
    this.ctx = mainCanvas.getContext('2d')!;
    this.oscCanvas = oscCanvas;
    this.oscCtx = oscCanvas.getContext('2d')!;
    this.mirrorCanvas = mirrorCanvas;
    this.mirrorCtx = mirrorCanvas.getContext('2d')!;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/bg_deep_space.png';

    // Deterministic speckle distribution
    for (let i = 0; i < 48; i++) {
      const golden = i * 2.399963229728653;
      const distNorm = 0.08 + ((i * 37) % 100) / 140;
      this.speckles.push({
        angle: golden,
        distNorm,
        phase: (i * 1.37) % (Math.PI * 2),
        speed: 2.2 + ((i * 19) % 10) * 0.45,
        size: 3 + ((i * 13) % 7) * 1.4,
      });
    }
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.mainCanvas.width = Math.max(1, Math.floor(w * dpr));
    this.mainCanvas.height = Math.max(1, Math.floor(h * dpr));
    this.mainCanvas.style.width = `${w}px`;
    this.mainCanvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Reserve visual space for HUD top bar and responsive control dock
    const isPortrait = h > w && w < 780;
    const topSafe = isPortrait ? 92 : 66;
    const rightDockW = isPortrait ? 0 : w >= 1024 ? 360 : 300;
    const bottomDockH = isPortrait ? Math.min(310, Math.round(h * 0.40)) : 24;

    const openW = Math.max(200, w - rightDockW);
    const openH = Math.max(200, h - topSafe - bottomDockH);

    const cx = openW * 0.5;
    const cy = topSafe + openH * 0.5;
    const fieldRadius = Math.max(105, Math.min(openW, openH) * 0.43);

    this.metrics = {
      width: w,
      height: h,
      cx,
      cy,
      fieldRadius,
      metersToPx: fieldRadius / 95,
    };

    // Size mini canvases sharply
    this.resizeMiniCanvas(this.oscCanvas, this.oscCtx, dpr);
    this.resizeMiniCanvas(this.mirrorCanvas, this.mirrorCtx, dpr);
  }

  private resizeMiniCanvas(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    dpr: number
  ): void {
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(40, Math.round(rect.width || canvas.clientWidth || 160));
    const ch = Math.max(40, Math.round(rect.height || canvas.clientHeight || 86));
    if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public getMetrics(): ViewportMetrics {
    return this.metrics;
  }

  public getPlanetScreenPosition(planet: ExoplanetDef): { x: number; y: number } {
    const { cx, cy, fieldRadius } = this.metrics;
    const rx = planet.orbitRadiusNorm * fieldRadius;
    const ry = rx * (1 - planet.eccentricity * 1.8) * 0.88;
    return {
      x: cx + Math.cos(planet.angleRad) * rx,
      y: cy + Math.sin(planet.angleRad) * ry,
    };
  }

  public getStarshadeScreenPosition(state: SimulationState): { x: number; y: number } {
    const { cx, cy, metersToPx } = this.metrics;
    return {
      x: cx + state.starshadeX * metersToPx,
      y: cy + state.starshadeY * metersToPx,
    };
  }

  public findPlanetAtPoint(state: SimulationState, px: number, py: number): ExoplanetDef | null {
    if (!state.exposureComplete) return null;
    let best: ExoplanetDef | null = null;
    let bestDist = 34; // generous touch-friendly hit radius
    for (const p of state.planets) {
      const pos = this.getPlanetScreenPosition(p);
      const d = Math.hypot(px - pos.x, py - pos.y);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best;
  }

  public render(state: SimulationState, thrusterInput: { x: number; y: number }): void {
    this.renderMainViewport(state, thrusterInput);
    if (state.screen === 'playing') {
      this.renderOscilloscope(state);
      this.renderMirrorGrid(state);
    }
  }

  private renderMainViewport(
    state: SimulationState,
    thrusterInput: { x: number; y: number }
  ): void {
    const ctx = this.ctx;
    const { width, height, cx, cy, fieldRadius } = this.metrics;
    const mission = getActiveMission(state);

    // 1. Deep space backdrop
    ctx.fillStyle = '#050a14';
    ctx.fillRect(0, 0, width, height);

    if (this.bgReady) {
      const imgRatio = this.bgImage.width / this.bgImage.height;
      const viewRatio = width / height;
      let drawW = width;
      let drawH = height;
      let drawX = 0;
      let drawY = 0;
      if (viewRatio > imgRatio) {
        drawH = width / imgRatio;
        drawY = (height - drawH) * 0.5;
      } else {
        drawW = height * imgRatio;
        drawX = (width - drawW) * 0.5;
      }
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.drawImage(this.bgImage, drawX, drawY, drawW, drawH);
      ctx.restore();
    }

    // 2. Scientific optical reticle & polar grid
    this.drawOpticalReticle(ctx, cx, cy, fieldRadius);

    // 3. Faint exoplanet orbital paths & planets (visibility depends on contrast + exposure)
    this.drawOrbitsAndPlanets(ctx, state);

    // 4. Blazing Host Star + Twinkling Speckles (suppressed by AO, Coronagraph, and Starshade!)
    this.drawHostStarAndSpeckles(ctx, state, mission.starColor, mission.starGlow);

    // 5. Internal Coronagraph Lyot Mask
    if (state.coronagraphDeployed && state.screen !== 'title') {
      this.drawCoronagraphMask(ctx, cx, cy, fieldRadius);
    }

    // 6. Flower-Shaped Petal Starshade Silhouette
    if (state.screen === 'title') {
      // Showcase slowly rotating petal Starshade silhouette on the live title canvas!
      this.drawStarshadeSilhouette(
        ctx,
        cx,
        cy,
        fieldRadius * 0.34,
        state.time * 0.14,
        true,
        { x: 0, y: 0 },
        0
      );
    } else if (state.starshadeDeployed) {
      const pos = this.getStarshadeScreenPosition(state);
      const shadeRadius = fieldRadius * 0.23;
      this.drawStarshadeSilhouette(
        ctx,
        pos.x,
        pos.y,
        shadeRadius,
        state.time * 0.06,
        state.starshadeLocked,
        thrusterInput,
        state.alignmentOffsetM
      );
      // Draw alignment guide vector if offset > 2m
      if (state.stage === 2 && state.alignmentOffsetM > 2.2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 7. Long-exposure shutter sweep ring
    if (state.isExposing && state.exposureProgress < 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(
        cx,
        cy,
        fieldRadius * 0.96,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * state.exposureProgress
      );
      ctx.stroke();

      // Subtle integration scanline glow
      ctx.fillStyle = `rgba(56, 189, 248, ${0.04 + 0.04 * Math.sin(state.time * 12)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, fieldRadius * 0.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawOpticalReticle(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number
  ): void {
    ctx.save();
    // Concentric scientific distance rings
    const rings = [0.25, 0.5, 0.75, 1.0];
    for (let i = 0; i < rings.length; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * rings[i], 0, Math.PI * 2);
      ctx.strokeStyle =
        i === rings.length - 1 ? 'rgba(56, 189, 248, 0.24)' : 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = i === rings.length - 1 ? 1.5 : 1;
      ctx.stroke();
    }

    // Crosshair axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.05, cy);
    ctx.lineTo(cx + r * 1.05, cy);
    ctx.moveTo(cx, cy - r * 1.05);
    ctx.lineTo(cx, cy + r * 1.05);
    ctx.stroke();

    // Degree tick marks around outer aperture bezel
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const inner = deg % 45 === 0 ? r * 0.96 : r * 0.985;
      const outer = r * 1.02;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
      ctx.lineTo(cx + Math.cos(rad) * outer, cy + Math.sin(rad) * outer);
      ctx.stroke();
    }

    // Subtle aperture readout labels
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.font = '11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('OPTICAL AXIS • 0.0"', cx, cy - r - 10);
    ctx.restore();
  }

  private drawHostStarAndSpeckles(
    ctx: CanvasRenderingContext2D,
    state: SimulationState,
    starColor: string,
    starGlow: string
  ): void {
    const { cx, cy, fieldRadius } = this.metrics;

    // How suppressed is the starlight?
    // Contrast ranges 3.6..10.2 -> normalized suppression 0..1
    const suppression = Math.max(0, Math.min(1, (state.contrastExp - 4.0) / 6.0));
    const glareIntensity = state.screen === 'title' ? 0.55 : Math.max(0.05, 1 - suppression * 0.94);

    // Wavefront blur factor (high when wavefront error is large)
    const errNorm = Math.min(1, state.wavefrontErrorNm / 320);

    // 1. Wide blazing starlight glare halo (drowns out planets until suppressed!)
    const glareRadius = fieldRadius * (0.28 + glareIntensity * 0.72);
    const haloGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, glareRadius);
    haloGrad.addColorStop(0, `rgba(255, 252, 240, ${Math.min(1, 0.35 + glareIntensity * 0.65)})`);
    haloGrad.addColorStop(0.18, this.hexToRgba(starGlow, 0.14 + glareIntensity * 0.48));
    haloGrad.addColorStop(0.55, this.hexToRgba(starGlow, 0.04 + glareIntensity * 0.16));
    haloGrad.addColorStop(1, 'rgba(5, 10, 20, 0)');

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, glareRadius, 0, Math.PI * 2);
    ctx.fill();

    // 2. Diffraction spikes (shrink when Starshade blocks starlight)
    const spikeLen = fieldRadius * (0.14 + glareIntensity * 0.62);
    const spikeAlpha = 0.08 + glareIntensity * 0.42;
    ctx.strokeStyle = this.hexToRgba(starColor, spikeAlpha);
    ctx.lineWidth = 1.5 + glareIntensity * 2;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * spikeLen, cy - Math.sin(a) * spikeLen);
      ctx.lineTo(cx + Math.cos(a) * spikeLen, cy + Math.sin(a) * spikeLen);
      ctx.stroke();
    }

    // 3. Atmospheric / Optical Twinkling Speckles (calm down as Adaptive Optics flattens wavefront!)
    const specklePower = Math.max(0.03, errNorm * 0.92 + (1 - suppression) * 0.25);
    const tipShiftX = (state.targetModes.tip - state.mirrorModes.tip) * fieldRadius * 0.12;
    const tiltShiftY = (state.targetModes.tilt - state.mirrorModes.tilt) * fieldRadius * 0.12;
    const astigStretch = 1 + Math.abs(state.targetModes.astig - state.mirrorModes.astig) * 0.7;

    for (const s of this.speckles) {
      const twinkle = 0.55 + 0.45 * Math.sin(state.time * s.speed + s.phase);
      const radialSpread = (0.12 + errNorm * 0.88) * s.distNorm * fieldRadius * 0.85;
      const sx = cx + tipShiftX + Math.cos(s.angle + state.time * 0.12 * errNorm) * radialSpread * astigStretch;
      const sy = cy + tiltShiftY + Math.sin(s.angle + state.time * 0.12 * errNorm) * radialSpread / astigStretch;
      const sr = s.size * (0.4 + errNorm * 1.15) * (0.7 + twinkle * 0.4);
      const alpha = specklePower * twinkle * (1 - s.distNorm * 0.55) * 0.65;

      if (alpha > 0.02) {
        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 2.2);
        sg.addColorStop(0, this.hexToRgba(starColor, alpha));
        sg.addColorStop(0.5, this.hexToRgba(starGlow, alpha * 0.45));
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Blazing central star core (dimmed once masked)
    const coreR = 7 + glareIntensity * 16 + errNorm * 8;
    const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.4, starColor);
    coreGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx + tipShiftX * 0.35, cy + tiltShiftY * 0.35, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawCoronagraphMask(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    fieldRadius: number
  ): void {
    const maskR = fieldRadius * 0.11;
    ctx.save();
    // Dark internal occulting spot
    ctx.fillStyle = '#060c18';
    ctx.beginPath();
    ctx.arc(cx, cy, maskR, 0, Math.PI * 2);
    ctx.fill();

    // Crisp cyan Lyot stop ring
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, maskR, 0, Math.PI * 2);
    ctx.stroke();

    // Inner dashed ring
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, maskR * 1.38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draws a crisp, scientifically-inspired 16-petal flower-shaped Starshade silhouette
   * with subtle diffraction rim glow and micro-thruster plumes when steering.
   */
  private drawStarshadeSilhouette(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    outerR: number,
    rotation: number,
    isLocked: boolean,
    thrusterInput: { x: number; y: number },
    offsetM: number
  ): void {
    const petals = 16;
    const innerR = outerR * 0.56;
    const steps = petals * 16;

    ctx.save();
    ctx.translate(x, y);

    // Soft dark umbra shadow behind the Starshade
    const umbra = ctx.createRadialGradient(0, 0, innerR * 0.5, 0, 0, outerR * 1.45);
    umbra.addColorStop(0, 'rgba(2, 6, 14, 0.96)');
    umbra.addColorStop(0.65, 'rgba(3, 8, 18, 0.65)');
    umbra.addColorStop(1, 'rgba(3, 8, 18, 0)');
    ctx.fillStyle = umbra;
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Petal-shaped silhouette path (hypergaussian-like smooth flower petals)
    ctx.rotate(rotation);
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const petalWave = Math.pow(0.5 + 0.5 * Math.cos(petals * t), 1.45);
      const r = innerR + (outerR - innerR) * petalWave;
      const px = Math.cos(t) * r;
      const py = Math.sin(t) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    // Matte carbon-black Starshade body
    ctx.fillStyle = '#070e1d';
    ctx.fill();

    // Crisp petal outline (turns emerald when aligned within target!)
    ctx.strokeStyle = isLocked ? '#34d399' : '#38bdf8';
    ctx.lineWidth = isLocked ? 2.0 : 1.5;
    ctx.stroke();

    // Internal structural trusses (subtle spacecraft engineering detail)
    ctx.strokeStyle = isLocked ? 'rgba(52, 211, 153, 0.22)' : 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.62, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * innerR * 0.25, Math.sin(a) * innerR * 0.25);
      ctx.lineTo(Math.cos(a) * innerR * 0.95, Math.sin(a) * innerR * 0.95);
      ctx.stroke();
    }

    // Center hub beacon
    ctx.fillStyle = isLocked ? '#34d399' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Micro-thruster cold-gas plumes (unrotated world axes)
    if (Math.abs(thrusterInput.x) > 0.05 || Math.abs(thrusterInput.y) > 0.05) {
      ctx.save();
      ctx.translate(x, y);
      const plumeAngle = Math.atan2(-thrusterInput.y, -thrusterInput.x);
      ctx.rotate(plumeAngle);
      const plumeGrad = ctx.createLinearGradient(outerR * 0.75, 0, outerR * 1.45, 0);
      plumeGrad.addColorStop(0, 'rgba(125, 211, 252, 0.85)');
      plumeGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = plumeGrad;
      ctx.beginPath();
      ctx.moveTo(outerR * 0.75, -4);
      ctx.lineTo(outerR * 1.45, 0);
      ctx.lineTo(outerR * 0.75, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Offset badge near Starshade while steering
    if (offsetM > 0.5) {
      ctx.save();
      ctx.font = '11px "Space Mono", monospace';
      ctx.fillStyle = isLocked ? '#34d399' : '#bae6fd';
      ctx.textAlign = 'center';
      ctx.fillText(`STARSHADE • ${offsetM.toFixed(1)}m`, x, y + outerR + 15);
      ctx.restore();
    }
  }

  private drawOrbitsAndPlanets(ctx: CanvasRenderingContext2D, state: SimulationState): void {
    if (state.screen === 'title') return;
    const { cx, cy, fieldRadius } = this.metrics;

    // Planets become subtly hinted when contrast is high, and crystal-clear during/after exposure
    const exposureVis = state.exposureComplete
      ? 1.0
      : state.isExposing
      ? state.exposureProgress * 0.92
      : 0;

    for (const p of state.planets) {
      const contrastMargin = state.contrastExp - (p.requiredContrastExp - 0.6);
      const contrastVis = Math.max(0, Math.min(1, contrastMargin / 0.8));
      const planetAlpha = Math.max(
        contrastVis * 0.22,
        exposureVis * (0.25 + contrastVis * 0.75)
      );

      if (planetAlpha <= 0.03) continue;

      const rx = p.orbitRadiusNorm * fieldRadius;
      const ry = rx * (1 - p.eccentricity * 1.8) * 0.88;

      // Subtle elliptical orbital path (shows once exposure builds or planet is discovered)
      if (exposureVis > 0.2 || p.discovered) {
        ctx.save();
        ctx.strokeStyle = p.discovered
          ? 'rgba(52, 211, 153, 0.32)'
          : `rgba(125, 211, 252, ${exposureVis * 0.18})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const pos = this.getPlanetScreenPosition(p);

      // Planet glow halo
      ctx.save();
      const glowR = p.radiusPx * (p.discovered ? 4.4 : 3.2);
      const pg = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, glowR);
      pg.addColorStop(0, this.hexToRgba('#ffffff', planetAlpha));
      pg.addColorStop(0.35, this.hexToRgba(p.color, planetAlpha * 0.95));
      pg.addColorStop(0.7, this.hexToRgba(p.glowColor, planetAlpha * 0.4));
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Solid pale blue dot / giant core
      ctx.fillStyle = this.hexToRgba(p.color, Math.min(1, planetAlpha * 1.15));
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, p.radiusPx, 0, Math.PI * 2);
      ctx.fill();

      // Interactive target ring once exposure completes
      if (state.exposureComplete) {
        const pulse = 1 + 0.18 * Math.sin(state.time * 4.2 + p.orbitRadiusNorm * 10);
        const ringR = p.discovered ? 15 : 16 * pulse;
        ctx.strokeStyle = p.discovered ? '#34d399' : '#38bdf8';
        ctx.lineWidth = p.discovered ? 1.8 : 1.5;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // Corner brackets or label
        ctx.font = '600 11px "Space Mono", monospace';
        ctx.textAlign = 'left';
        const label = p.discovered ? `${p.name} (${p.orbitAu} AU)` : 'TAP TO LOG';
        const lx = pos.x + ringR + 6;
        const ly = pos.y + 4;
        // Backing pill for readability
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(6, 12, 24, 0.82)';
        ctx.fillRect(lx - 4, ly - 11, tw + 8, 16);
        ctx.fillStyle = p.discovered ? '#34d399' : '#7dd3fc';
        ctx.fillText(label, lx, ly);
      }
      ctx.restore();
    }
  }

  /**
   * Renders the live Wavefront Oscilloscope showing:
   * - Amber: Incoming distorted starlight wave
   * - Cyan (dashed): Deformable Mirror correction wave
   * - Emerald (bold): Residual flat wavefront after cancellation!
   */
  private renderOscilloscope(state: SimulationState): void {
    const ctx = this.oscCtx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.oscCanvas.width / dpr;
    const h = this.oscCanvas.height / dpr;
    if (w <= 0 || h <= 0) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#070f1e';
    ctx.fillRect(0, 0, w, h);

    // Subtle oscilloscope graticule grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += w / 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();

    const mission = getActiveMission(state);
    const midY = h * 0.5;
    const amp = h * 0.24;

    const evalWave = (modes: Record<string, number>, xNorm: number, withWobble: boolean) => {
      const nx = xNorm * 2 - 1;
      const ny = Math.sin(xNorm * Math.PI * 2 + state.time * 0.8) * 0.45;
      let val = evaluateSurfaceHeight(modes as never, nx, ny);
      if (withWobble) {
        val += Math.sin(xNorm * 10 + state.time * 3.5) * mission.turbulenceStrength * 0.12;
      }
      return val;
    };

    // 1. Incoming distorted starlight wave (Amber)
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const xn = i / 64;
      const y = midY - evalWave(state.targetModes, xn, true) * amp;
      if (i === 0) ctx.moveTo(xn * w, y);
      else ctx.lineTo(xn * w, y);
    }
    ctx.stroke();

    // 2. Mirror correction wave (Cyan dashed)
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const xn = i / 64;
      const y = midY - evalWave(state.mirrorModes, xn, false) * amp;
      if (i === 0) ctx.moveTo(xn * w, y);
      else ctx.lineTo(xn * w, y);
    }
    ctx.stroke();
    ctx.restore();

    // 3. Residual flattened wavefront (Emerald glow)
    ctx.strokeStyle = state.aoLocked ? '#34d399' : '#6ee7b7';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const xn = i / 64;
      const residual =
        evalWave(state.targetModes, xn, true) - evalWave(state.mirrorModes, xn, false);
      const y = midY - residual * amp;
      if (i === 0) ctx.moveTo(xn * w, y);
      else ctx.lineTo(xn * w, y);
    }
    ctx.stroke();
  }

  /**
   * Renders the interactive 5x5 Deformable Mirror Actuator Grid showing live
   * residual wavefront height across the mirror surface.
   */
  private renderMirrorGrid(state: SimulationState): void {
    const ctx = this.mirrorCtx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.mirrorCanvas.width / dpr;
    const h = this.mirrorCanvas.height / dpr;
    if (w <= 0 || h <= 0) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#070f1e';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = Math.min(w, h) * 0.44;

    // Circular mirror housing bezel
    ctx.strokeStyle = state.aoLocked ? '#34d399' : 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();

    // 5x5 Actuator nodes inside circular aperture
    const gridN = 5;
    const step = (r * 1.65) / (gridN - 1);
    for (let row = 0; row < gridN; row++) {
      for (let col = 0; col < gridN; col++) {
        const nx = (col / (gridN - 1)) * 2 - 1;
        const ny = (row / (gridN - 1)) * 2 - 1;
        if (nx * nx + ny * ny > 1.15) continue; // Circular mirror aperture mask

        const targetH = evaluateSurfaceHeight(state.targetModes, nx, ny);
        const mirrorH = evaluateSurfaceHeight(state.mirrorModes, nx, ny);
        const residual = targetH - mirrorH; // 0 = perfectly flat emerald!

        const px = cx + (col - 2) * step;
        const py = cy + (row - 2) * step;

        // Color code: Emerald = flat (<0.12), Amber = positive bump, Blue/Indigo = dip
        let fill = '#34d399';
        const absR = Math.abs(residual);
        if (absR > 0.14) {
          if (residual > 0) {
            fill = `rgba(251, 191, 36, ${Math.min(1, 0.45 + absR * 0.65)})`;
          } else {
            fill = `rgba(56, 189, 248, ${Math.min(1, 0.45 + absR * 0.65)})`;
          }
        } else {
          fill = 'rgba(52, 211, 153, 0.92)';
        }

        const nodeR = Math.max(5.5, r * 0.14);
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(px, py, nodeR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  private hexToRgba(hex: string, alpha: number): string {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
  }
}
