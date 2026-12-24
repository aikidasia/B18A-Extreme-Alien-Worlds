import { ABSORPTION_BANDS, computeModelDepth } from '../data/scienceData';
import type { AtmosphereParams, InteriorModelId, ScreenState, StageConfig } from '../types';

export interface RenderContextState {
  screen: ScreenState;
  time: number;
  stage: StageConfig;
  params: AtmosphereParams;
  selectedModel: InteriorModelId;
  sensorDriftPpm: number;
  fitPercent: number;
  calibrationFlash: number; // 0..1 decays after recalibrate
  lockFlash: number;        // 0..1 decays after stage unlock
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

export class SpectrumVisualizer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 800;
  private height = 500;
  private dpr = 1;
  private stars: Star[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;

    // Deterministic starfield
    for (let i = 0; i < 64; i++) {
      const s1 = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 1.618) * 43758.5453;
      this.stars.push({
        x: s1 - Math.floor(s1),
        y: s2 - Math.floor(s2),
        r: 0.7 + (i % 3) * 0.55,
        phase: i * 1.1,
        speed: 0.6 + (i % 5) * 0.25,
      });
    }
    this.resize();
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(260, Math.floor(rect.width));
    this.height = Math.max(220, Math.floor(rect.height));
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public render(state: RenderContextState): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // Deep abyssal teal-navy backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#04121b');
    bgGrad.addColorStop(0.55, '#061c29');
    bgGrad.addColorStop(1, '#04141f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    this.drawStarfield(ctx, w, h, state.time);

    if (state.screen === 'title') {
      this.renderTitleScene(ctx, w, h, state.time);
      return;
    }

    const compact = h < 340 || w < 480;
    const splitY = Math.floor(h * (compact ? 0.64 : 0.62));

    this.renderOscilloscope(ctx, 0, 0, w, splitY, state, compact);
    this.renderPlanetSection(ctx, 0, splitY, w, h - splitY, state, compact);
  }

  private drawStarfield(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
    ctx.save();
    for (const s of this.stars) {
      const alpha = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(170, 238, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private renderTitleScene(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
    // Atmospheric glow behind planet
    const cx = w * 0.5;
    const cy = h * 0.46;
    const radius = Math.min(w, h) * 0.26;

    // Animated infrared waves sweeping across background
    ctx.save();
    for (let wave = 0; wave < 3; wave++) {
      ctx.beginPath();
      const baseY = h * (0.68 + wave * 0.08);
      const color = wave === 0 ? 'rgba(34, 230, 255, 0.28)' : wave === 1 ? 'rgba(255, 77, 158, 0.22)' : 'rgba(255, 171, 46, 0.18)';
      ctx.strokeStyle = color;
      ctx.lineWidth = wave === 0 ? 2.4 : 1.6;
      for (let x = 0; x <= w; x += 6) {
        const nx = x / w;
        const y =
          baseY -
          Math.sin(nx * 10 + time * (0.8 + wave * 0.25) + wave) * 14 -
          Math.exp(-Math.pow((nx - 0.32) / 0.06, 2)) * (wave === 1 ? 48 : 22) -
          Math.exp(-Math.pow((nx - 0.72) / 0.05, 2)) * (wave === 2 ? 52 : 18);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Glowing K2-18b planet silhouette & ocean horizon
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.48);
    halo.addColorStop(0, 'rgba(34, 230, 255, 0.42)');
    halo.addColorStop(0.5, 'rgba(16, 152, 184, 0.16)');
    halo.addColorStop(1, 'rgba(4, 18, 27, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.48, 0, Math.PI * 2);
    ctx.fill();

    // Planet body
    const bodyGrad = ctx.createRadialGradient(cx - radius * 0.3, cy - radius * 0.3, radius * 0.1, cx, cy, radius);
    bodyGrad.addColorStop(0, '#1bd4eb');
    bodyGrad.addColorStop(0.45, '#0b5d78');
    bodyGrad.addColorStop(1, '#041f30');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Animated hydrogen cloud ribbons clipped to sphere
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    for (let i = -3; i <= 3; i++) {
      const yOff = cy + i * radius * 0.24;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(130, 245, 255, 0.18)' : 'rgba(34, 230, 255, 0.12)';
      ctx.lineWidth = radius * 0.09;
      ctx.beginPath();
      for (let x = cx - radius; x <= cx + radius; x += 8) {
        const y = yOff + Math.sin(x * 0.03 + time * 0.9 + i) * 6;
        if (x === cx - radius) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Crisp rim highlight
    ctx.strokeStyle = 'rgba(110, 244, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  private renderOscilloscope(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    w: number,
    h: number,
    state: RenderContextState,
    compact: boolean,
  ): void {
    const padL = compact ? 44 : 58;
    const padR = compact ? 14 : 22;
    const padT = compact ? 30 : 38;
    const padB = compact ? 26 : 34;

    const plotX = ox + padL;
    const plotY = oy + padT;
    const plotW = Math.max(120, w - padL - padR);
    const plotH = Math.max(80, h - padT - padB);

    const [minWl, maxWl] = state.stage.wavelengthRange;
    const minDepth = 2880;
    const maxDepth = 3180;

    const mapX = (wl: number) => plotX + ((wl - minWl) / (maxWl - minWl)) * plotW;
    const mapY = (depth: number) =>
      plotY + plotH - ((depth - minDepth) / (maxDepth - minDepth)) * plotH;

    // Subtle oscilloscope frame plate
    ctx.fillStyle = 'rgba(6, 28, 42, 0.82)';
    ctx.fillRect(plotX, plotY, plotW, plotH);

    // Instrument zone shading (NIRISS <= 2.8 um, NIRSpec > 2.8 um)
    if (minWl < 2.8 && maxWl > 2.8) {
      const splitX = mapX(2.8);
      ctx.fillStyle = 'rgba(34, 230, 255, 0.04)';
      ctx.fillRect(plotX, plotY, splitX - plotX, plotH);
      ctx.fillStyle = 'rgba(255, 171, 46, 0.04)';
      ctx.fillRect(splitX, plotY, plotX + plotW - splitX, plotH);

      ctx.strokeStyle = 'rgba(130, 220, 240, 0.35)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(splitX, plotY);
      ctx.lineTo(splitX, plotY + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Absorption band vertical highlights
    ctx.save();
    ctx.font = `600 ${compact ? 9 : 10}px "SpaceMono", monospace`;
    ctx.textAlign = 'center';
    for (const band of ABSORPTION_BANDS) {
      if (band.center < minWl + 0.05 || band.center > maxWl - 0.05) continue;
      if (band.minStage > state.stage.id && band.molecule !== 'CH4') continue;
      const bx1 = mapX(band.center - band.width * 0.5);
      const bx2 = mapX(band.center + band.width * 0.5);
      const bx = mapX(band.center);

      ctx.fillStyle = `${band.color}18`;
      ctx.fillRect(bx1, plotY, Math.max(4, bx2 - bx1), plotH);

      ctx.strokeStyle = `${band.color}44`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx, plotY);
      ctx.lineTo(bx, plotY + plotH);
      ctx.stroke();

      // Label pill at top of band
      const shortLabel = compact ? band.molecule : band.label;
      ctx.fillStyle = band.color;
      ctx.fillText(shortLabel, bx, plotY + (compact ? 11 : 13));
    }
    ctx.restore();

    // Grid lines
    ctx.strokeStyle = 'rgba(72, 170, 200, 0.14)';
    ctx.lineWidth = 1;
    const yTicks = [2900, 2950, 3000, 3050, 3100];
    ctx.font = `${compact ? 9 : 10}px "SpaceMono", monospace`;
    ctx.fillStyle = '#7bb4c7';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const yt of yTicks) {
      const py = mapY(yt);
      ctx.beginPath();
      ctx.moveTo(plotX, py);
      ctx.lineTo(plotX + plotW, py);
      ctx.stroke();
      ctx.fillText(`${yt}`, plotX - 6, py);
    }

    // X ticks
    const stepWl = maxWl - minWl > 3 ? 0.5 : 0.4;
    const firstTick = Math.ceil(minWl / stepWl) * stepWl;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let wl = firstTick; wl <= maxWl + 0.001; wl += stepWl) {
      const px = mapX(wl);
      ctx.beginPath();
      ctx.moveTo(px, plotY);
      ctx.lineTo(px, plotY + plotH);
      ctx.stroke();
      ctx.fillText(`${wl.toFixed(1)}µm`, px, plotY + plotH + 5);
    }

    // Axis titles & instrument banner
    ctx.save();
    ctx.font = `700 ${compact ? 10 : 12}px "ChakraPetch", sans-serif`;
    ctx.fillStyle = '#c8f5ff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const headerTitle = compact
      ? `JWST SPECTRUM (ppm)`
      : `JWST TRANSMISSION SPECTRUM // ${state.stage.instrumentLabel.toUpperCase()}`;
    ctx.fillText(headerTitle, plotX, oy + 9);

    // Drift or Nominal status badge on top-right of plot
    const hasDrift = Math.abs(state.sensorDriftPpm) > 4;
    ctx.textAlign = 'right';
    ctx.fillStyle = hasDrift ? '#ffab2e' : '#4ef2a8';
    const statusLabel = hasDrift
      ? `⚠ DRIFT ${state.sensorDriftPpm > 0 ? '+' : ''}${Math.round(state.sensorDriftPpm)}`
      : compact
        ? '● CALIBRATED'
        : '● BASELINE CALIBRATED';
    ctx.fillText(statusLabel, plotX + plotW, oy + 9);

    // Vertical Y-axis unit label (desktop/wide viewports only so it never overlaps ticks)
    if (!compact) {
      ctx.translate(ox + 12, plotY + plotH * 0.5);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7bb4c7';
      ctx.font = `600 10px "SpaceMono", monospace`;
      ctx.fillText('TRANSIT DEPTH (ppm)', 0, 0);
    }
    ctx.restore();

    // Clip to plot area for curves and observations
    ctx.save();
    ctx.beginPath();
    ctx.rect(plotX, plotY, plotW, plotH);
    ctx.clip();

    // Model curve color by selected interior
    const modelColor =
      state.selectedModel === 'hycean'
        ? '#22e6ff'
        : state.selectedModel === 'magma'
          ? '#ff7d3b'
          : '#b48bff';

    // Sample live model curve
    const samples = 140;
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= samples; i++) {
      const wl = minWl + (i / samples) * (maxWl - minWl);
      const d = computeModelDepth(wl, state.params, state.selectedModel);
      pts.push({ x: mapX(wl), y: mapY(d) });
    }

    // Subtle area fill under model curve
    const areaGrad = ctx.createLinearGradient(0, plotY, 0, plotY + plotH);
    areaGrad.addColorStop(0, `${modelColor}33`);
    areaGrad.addColorStop(1, `${modelColor}02`);
    ctx.fillStyle = areaGrad;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, plotY + plotH);
    for (const p of pts) ctx.lineTo(p.x, p.y);
    ctx.lineTo(pts[pts.length - 1].x, plotY + plotH);
    ctx.closePath();
    ctx.fill();

    // Residual connectors between observed points and model curve
    for (const obs of state.stage.observations) {
      const px = mapX(obs.wavelength);
      const obsY = mapY(obs.depth + state.sensorDriftPpm);
      const modY = mapY(computeModelDepth(obs.wavelength, state.params, state.selectedModel));
      const errPx = Math.abs(obsY - modY);
      const good = errPx < 14;
      ctx.strokeStyle = good ? 'rgba(78, 242, 168, 0.45)' : 'rgba(255, 110, 140, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, obsY);
      ctx.lineTo(px, modY);
      ctx.stroke();
    }

    // Glowing live model curve
    ctx.strokeStyle = modelColor;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = modelColor;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Animated oscilloscope scanline
    const scanX = plotX + ((state.time * 0.16) % 1) * plotW;
    const scanGrad = ctx.createLinearGradient(scanX - 28, 0, scanX + 4, 0);
    scanGrad.addColorStop(0, 'rgba(34, 230, 255, 0)');
    scanGrad.addColorStop(1, 'rgba(34, 230, 255, 0.16)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(scanX - 28, plotY, 32, plotH);

    // Calibration sweep flash
    if (state.calibrationFlash > 0.01) {
      ctx.fillStyle = `rgba(78, 242, 168, ${(state.calibrationFlash * 0.25).toFixed(3)})`;
      ctx.fillRect(plotX, plotY, plotW, plotH);
    }

    // JWST Observed Data Points with error bars
    for (const obs of state.stage.observations) {
      const px = mapX(obs.wavelength);
      const py = mapY(obs.depth + state.sensorDriftPpm);
      const pyTop = mapY(obs.depth + state.sensorDriftPpm + obs.error);
      const pyBot = mapY(obs.depth + state.sensorDriftPpm - obs.error);

      ctx.strokeStyle = hasDrift ? 'rgba(255, 185, 76, 0.78)' : 'rgba(218, 248, 255, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px, pyTop);
      ctx.lineTo(px, pyBot);
      ctx.moveTo(px - 3, pyTop);
      ctx.lineTo(px + 3, pyTop);
      ctx.moveTo(px - 3, pyBot);
      ctx.lineTo(px + 3, pyBot);
      ctx.stroke();

      ctx.fillStyle = hasDrift ? '#ffbe4f' : '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, compact ? 3.2 : 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#04141f';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();

    // Crisp outer border
    ctx.strokeStyle = hasDrift ? 'rgba(255, 171, 46, 0.75)' : 'rgba(56, 198, 224, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(plotX, plotY, plotW, plotH);
  }

  private renderPlanetSection(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    w: number,
    h: number,
    state: RenderContextState,
    compact: boolean,
  ): void {
    // Divider line
    ctx.strokeStyle = 'rgba(56, 198, 224, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ox + 14, oy + 2);
    ctx.lineTo(ox + w - 14, oy + 2);
    ctx.stroke();

    const cy = oy + h * 0.54;
    const planetX = ox + w * (compact ? 0.39 : 0.48);
    const radius = Math.max(28, Math.min(h * 0.34, w * 0.135));

    // Left: Red dwarf star K2-18 & horizontal infrared light rays
    const starX = ox + Math.max(20, w * 0.08);
    const starR = radius * 0.62;
    const starGlow = ctx.createRadialGradient(starX, cy, starR * 0.2, starX, cy, starR * 2.1);
    starGlow.addColorStop(0, '#ffd4a3');
    starGlow.addColorStop(0.35, '#ff6d3b');
    starGlow.addColorStop(1, 'rgba(255, 70, 30, 0)');
    ctx.fillStyle = starGlow;
    ctx.beginPath();
    ctx.arc(starX, cy, starR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Animated starlight rays grazing atmosphere limb
    ctx.save();
    for (let i = -2; i <= 2; i++) {
      const rayY = cy + i * radius * 0.44;
      const isLimb = Math.abs(i) === 2;
      const rayGrad = ctx.createLinearGradient(starX + starR * 0.6, rayY, planetX + radius * 1.65, rayY);
      rayGrad.addColorStop(0, 'rgba(255, 178, 110, 0.55)');
      rayGrad.addColorStop(0.55, isLimb ? 'rgba(34, 230, 255, 0.5)' : 'rgba(255, 140, 80, 0.18)');
      rayGrad.addColorStop(1, isLimb ? 'rgba(255, 77, 158, 0.08)' : 'rgba(4, 20, 31, 0)');

      ctx.strokeStyle = rayGrad;
      ctx.lineWidth = isLimb ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(starX + starR * 0.5, rayY);
      ctx.lineTo(isLimb ? planetX + radius * 1.65 : planetX - radius * 0.8, rayY);
      ctx.stroke();

      // Moving photon pulse along grazing rays
      if (isLimb) {
        const t = (state.time * 0.55 + (i > 0 ? 0.5 : 0)) % 1;
        const px = starX + starR * 0.6 + t * (planetX + radius * 1.5 - (starX + starR * 0.6));
        ctx.fillStyle = t > 0.55 ? '#ff4d9e' : '#ffcf87';
        ctx.beginPath();
        ctx.arc(px, rayY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Outer H2 atmosphere halo (expands slightly with temp)
    const tempScale = 1 + ((state.params.temp - 250) / 950) * 0.16;
    const atmoR = radius * 1.28 * tempScale;
    const atmoGrad = ctx.createRadialGradient(planetX, cy, radius * 0.9, planetX, cy, atmoR);
    if (state.selectedModel === 'hycean') {
      atmoGrad.addColorStop(0, 'rgba(34, 230, 255, 0.52)');
      atmoGrad.addColorStop(1, 'rgba(34, 230, 255, 0)');
    } else if (state.selectedModel === 'magma') {
      atmoGrad.addColorStop(0, 'rgba(255, 130, 60, 0.54)');
      atmoGrad.addColorStop(1, 'rgba(255, 90, 40, 0)');
    } else {
      atmoGrad.addColorStop(0, 'rgba(168, 125, 255, 0.55)');
      atmoGrad.addColorStop(1, 'rgba(130, 90, 235, 0)');
    }
    ctx.fillStyle = atmoGrad;
    ctx.beginPath();
    ctx.arc(planetX, cy, atmoR, 0, Math.PI * 2);
    ctx.fill();

    // Planet Cutaway Interior
    ctx.save();
    ctx.beginPath();
    ctx.arc(planetX, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    if (state.selectedModel === 'hycean') {
      // Deep global ocean outer layer
      const oceanGrad = ctx.createRadialGradient(planetX, cy, radius * 0.45, planetX, cy, radius);
      oceanGrad.addColorStop(0, '#0a7d9e');
      oceanGrad.addColorStop(0.7, '#0d9ec2');
      oceanGrad.addColorStop(1, '#22e6ff');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(planetX - radius, cy - radius, radius * 2, radius * 2);

      // Animated water wave rings
      ctx.strokeStyle = 'rgba(180, 250, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2; a += 0.12) {
        const rr = radius * 0.88 + Math.sin(a * 8 + state.time * 2.5) * 1.8;
        const wx = planetX + Math.cos(a) * rr;
        const wy = cy + Math.sin(a) * rr;
        if (a === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.closePath();
      ctx.stroke();

      // High-pressure ice mantle
      ctx.fillStyle = '#1b496b';
      ctx.beginPath();
      ctx.arc(planetX, cy, radius * 0.62, 0, Math.PI * 2);
      ctx.fill();

      // Rocky silicate core
      ctx.fillStyle = '#5c4b43';
      ctx.beginPath();
      ctx.arc(planetX, cy, radius * 0.34, 0, Math.PI * 2);
      ctx.fill();
    } else if (state.selectedModel === 'magma') {
      // Scorching magma ocean
      const magmaGrad = ctx.createRadialGradient(planetX, cy, radius * 0.3, planetX, cy, radius);
      magmaGrad.addColorStop(0, '#ffe07d');
      magmaGrad.addColorStop(0.55, '#ff5d2e');
      magmaGrad.addColorStop(1, '#991b1b');
      ctx.fillStyle = magmaGrad;
      ctx.fillRect(planetX - radius, cy - radius, radius * 2, radius * 2);

      // Animated magma convection plumes
      ctx.strokeStyle = 'rgba(255, 226, 130, 0.45)';
      ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        const ang = state.time * 0.5 + (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(planetX, cy, radius * 0.78, ang, ang + 0.9);
        ctx.stroke();
      }

      // Superheated silicate core
      ctx.fillStyle = '#4a1d19';
      ctx.beginPath();
      ctx.arc(planetX, cy, radius * 0.44, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Mini-Neptune deep gas envelope
      const gasGrad = ctx.createRadialGradient(planetX, cy, radius * 0.25, planetX, cy, radius);
      gasGrad.addColorStop(0, '#2a2259');
      gasGrad.addColorStop(0.55, '#4c3a94');
      gasGrad.addColorStop(1, '#8c6eff');
      ctx.fillStyle = gasGrad;
      ctx.fillRect(planetX - radius, cy - radius, radius * 2, radius * 2);

      // Swirling gas bands
      ctx.strokeStyle = 'rgba(216, 198, 255, 0.26)';
      ctx.lineWidth = 3;
      for (let b = -2; b <= 2; b++) {
        const yOff = cy + b * radius * 0.28;
        ctx.beginPath();
        for (let x = planetX - radius; x <= planetX + radius; x += 6) {
          const y = yOff + Math.sin(x * 0.08 + state.time * 1.8 + b) * 3;
          if (x === planetX - radius) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Compact supercritical core
      ctx.fillStyle = '#1b1a33';
      ctx.beginPath();
      ctx.arc(planetX, cy, radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Haze / Cloud deck overlay ring controlled by Haze slider
    const hazeAlpha = (state.params.haze / 100) * 0.65;
    if (hazeAlpha > 0.03) {
      ctx.strokeStyle = `rgba(215, 245, 255, ${hazeAlpha.toFixed(2)})`;
      ctx.lineWidth = Math.max(2, radius * 0.14);
      ctx.beginPath();
      ctx.arc(planetX, cy, radius * 0.96, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    // Crisp rim
    ctx.strokeStyle =
      state.selectedModel === 'hycean'
        ? '#58f2ff'
        : state.selectedModel === 'magma'
          ? '#ff9852'
          : '#c2a6ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(planetX, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Crisp non-overlapping callouts on right side
    const infoX = planetX + radius + (compact ? 14 : 26);
    const maxInfoW = w - infoX - 10;
    if (maxInfoW > 95) {
      ctx.save();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const titleY = oy + (compact ? 12 : 16);

      const modelTitle =
        state.selectedModel === 'hycean'
          ? compact ? 'HYCEAN OCEAN' : 'HYCEAN OCEAN MODEL'
          : state.selectedModel === 'magma'
            ? compact ? 'MAGMA OCEAN' : 'MAGMA OCEAN MODEL'
            : compact ? 'MINI-NEPTUNE' : 'MINI-NEPTUNE MODEL';
      const accent =
        state.selectedModel === 'hycean'
          ? '#22e6ff'
          : state.selectedModel === 'magma'
            ? '#ff8547'
            : '#b48bff';

      ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
      ctx.fillStyle = accent;
      ctx.fillText(modelTitle, infoX, titleY);

      ctx.font = `${compact ? 9.5 : 11}px "SpaceMono", monospace`;
      ctx.fillStyle = '#c2e8f5';
      const lineGap = compact ? 14 : 18;
      const layer1 = `SKY: H₂ + ${state.params.ch4}% CH₄`;
      const layer2 =
        state.selectedModel === 'hycean'
          ? compact ? 'LAYER: Liquid H₂O' : 'INTERIOR: Liquid H₂O Ocean'
          : state.selectedModel === 'magma'
            ? compact ? 'LAYER: Molten Rock' : 'INTERIOR: Molten Silicate'
            : compact ? 'LAYER: Gas + NH₃' : 'INTERIOR: Deep Gas + NH₃';
      const layer3 = `TEMP: ${Math.round(state.params.temp)}K  HZ:${Math.round(state.params.haze)}%`;

      ctx.fillText(layer1, infoX, titleY + lineGap);
      ctx.fillText(layer2, infoX, titleY + lineGap * 2);
      ctx.fillText(layer3, infoX, titleY + lineGap * 3);
      ctx.restore();
    }

    // Star label bottom-left
    ctx.save();
    ctx.font = `600 ${compact ? 9 : 10}px "SpaceMono", monospace`;
    ctx.fillStyle = '#ffb88c';
    ctx.textAlign = 'center';
    ctx.fillText('K2-18 STAR', starX, Math.min(oy + h - 10, cy + starR + 14));
    ctx.restore();
  }
}
