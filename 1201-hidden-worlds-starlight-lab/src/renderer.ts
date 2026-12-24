import { STAR_TARGETS } from './data';
import {
  computeMicrolensingMag,
  computeRadialVelocity,
  computeTransitFlux,
  hashNoise,
  isInstrumentRelevant,
  type SignalEvaluation,
} from './simulation';
import type {
  ImagingControls,
  InstrumentId,
  MicrolensingControls,
  PlanetArchetype,
  RadialControls,
  StarTarget,
  TargetProgress,
  TransitControls,
  UpgradeId,
  ViewMode,
} from './types';

export interface RenderContextState {
  time: number;
  viewMode: ViewMode;
  instrument: InstrumentId;
  target: StarTarget;
  progress: Record<string, TargetProgress>;
  unlockedUpgrades: UpgradeId[];
  transit: TransitControls;
  radial: RadialControls;
  imaging: ImagingControls;
  micro: MicrolensingControls;
  evaluation: SignalEvaluation;
  hoveredTargetId: string | null;
}

export class ObservatoryRenderer {
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private mainCanvas: HTMLCanvasElement;
  private mainCtx: CanvasRenderingContext2D;

  private bgImage: HTMLImageElement | null = null;
  private planetImages: Partial<Record<PlanetArchetype, HTMLImageElement>> = {};
  private stars: Array<{ x: number; y: number; r: number; speed: number; phase: number }> = [];

  // Cached screen-space positions for pointer hit-testing
  public starNodePositions: Array<{ id: string; x: number; y: number; r: number }> = [];
  public imagingFieldRect = { cx: 0, cy: 0, radius: 100 };
  public imagingPlanetScreenPos = { x: 0, y: 0, r: 16, visible: false };

  constructor(bgCanvas: HTMLCanvasElement, mainCanvas: HTMLCanvasElement) {
    this.bgCanvas = bgCanvas;
    this.bgCtx = bgCanvas.getContext('2d')!;
    this.mainCanvas = mainCanvas;
    this.mainCtx = mainCanvas.getContext('2d')!;

    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: (Math.sin(i * 91.7) * 0.5 + 0.5),
        y: (Math.cos(i * 47.3) * 0.5 + 0.5),
        r: 0.7 + (i % 4) * 0.45,
        speed: 0.4 + (i % 5) * 0.25,
        phase: i * 1.3,
      });
    }
    this.loadAssets();
  }

  private loadAssets(): void {
    const loadImg = (src: string, onLoad: (img: HTMLImageElement) => void) => {
      const img = new Image();
      img.onload = () => onLoad(img);
      img.src = src;
    };
    loadImg('assets/backgrounds/observatory_space.png', (img) => {
      this.bgImage = img;
    });
    loadImg('assets/sprites/planet_hot_jupiter.png', (img) => {
      this.planetImages.hot_jupiter = img;
    });
    loadImg('assets/sprites/planet_rocky_earth.png', (img) => {
      this.planetImages.rocky_earth = img;
    });
    loadImg('assets/sprites/planet_wide_giant.png', (img) => {
      this.planetImages.wide_giant = img;
    });
    loadImg('assets/sprites/planet_rogue_world.png', (img) => {
      this.planetImages.rogue_world = img;
    });
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.max(1, window.innerWidth);
    const bh = Math.max(1, window.innerHeight);
    if (this.bgCanvas.width !== Math.round(bw * dpr) || this.bgCanvas.height !== Math.round(bh * dpr)) {
      this.bgCanvas.width = Math.round(bw * dpr);
      this.bgCanvas.height = Math.round(bh * dpr);
    }

    const rect = this.mainCanvas.getBoundingClientRect();
    const mw = Math.max(1, Math.round(rect.width));
    const mh = Math.max(1, Math.round(rect.height));
    if (this.mainCanvas.width !== Math.round(mw * dpr) || this.mainCanvas.height !== Math.round(mh * dpr)) {
      this.mainCanvas.width = Math.round(mw * dpr);
      this.mainCanvas.height = Math.round(mh * dpr);
    }
  }

  public renderBackground(time: number): void {
    const ctx = this.bgCtx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.bgCanvas.width / dpr;
    const h = this.bgCanvas.height / dpr;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Deep observatory navy fill
    ctx.fillStyle = '#060c1a';
    ctx.fillRect(0, 0, w, h);

    // Cover-draw deep-space nebula backdrop with gentle parallax drift
    if (this.bgImage) {
      const iw = this.bgImage.width;
      const ih = this.bgImage.height;
      const scale = Math.max((w + 30) / iw, (h + 30) / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const ox = (w - dw) * 0.5 + Math.sin(time * 0.08) * 10;
      const oy = (h - dh) * 0.5 + Math.cos(time * 0.06) * 8;
      ctx.globalAlpha = 0.72;
      ctx.drawImage(this.bgImage, ox, oy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Parallax twinkling starfield
    for (const s of this.stars) {
      const sx = ((s.x * w + time * s.speed * 2.2) % w + w) % w;
      const sy = s.y * h;
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.8 + s.phase));
      ctx.fillStyle = `rgba(210, 238, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  public renderMain(state: RenderContextState): void {
    const ctx = this.mainCtx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.mainCanvas.width / dpr;
    const h = this.mainCanvas.height / dpr;
    if (w < 10 || h < 10) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Subtle dark instrument glass backdrop
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    grad.addColorStop(0, 'rgba(13, 25, 48, 0.86)');
    grad.addColorStop(1, 'rgba(5, 11, 24, 0.94)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (state.viewMode === 'starmap') {
      this.renderStarMap(ctx, w, h, state);
    } else if (state.instrument === 'transit') {
      this.renderTransit(ctx, w, h, state);
    } else if (state.instrument === 'radial') {
      this.renderRadial(ctx, w, h, state);
    } else if (state.instrument === 'imaging') {
      this.renderImaging(ctx, w, h, state);
    } else {
      this.renderMicrolensing(ctx, w, h, state);
    }

    ctx.restore();
  }

  private drawOscilloscopeGrid(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    cols = 8,
    rows = 4,
  ): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= cols; i++) {
      const gx = x + (w * i) / cols;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let j = 0; j <= rows; j++) {
      const gy = y + (h * j) / rows;
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  private renderStarMap(ctx: CanvasRenderingContext2D, w: number, h: number, state: RenderContextState): void {
    const s2Unlocked = state.unlockedUpgrades.includes('sector_2');
    const s3Unlocked = state.unlockedUpgrades.includes('sector_3');

    // Sector vertical divider zones
    const zones = [
      { sector: 1, x0: 0.04, x1: 0.44, label: 'SECTOR 1: CYGNUS NEAR-FIELD', unlocked: true, color: '#38bdf8' },
      { sector: 2, x0: 0.45, x1: 0.69, label: 'SECTOR 2: VELA SURVEY', unlocked: s2Unlocked, color: '#34d399' },
      { sector: 3, x0: 0.70, x1: 0.96, label: 'SECTOR 3: GALACTIC BULGE', unlocked: s3Unlocked, color: '#c084fc' },
    ];

    for (const z of zones) {
      const zx = z.x0 * w;
      const zw = (z.x1 - z.x0) * w;
      ctx.save();
      ctx.fillStyle = z.unlocked ? 'rgba(15, 30, 58, 0.34)' : 'rgba(15, 20, 34, 0.65)';
      ctx.strokeStyle = z.unlocked ? `${z.color}44` : 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(zx, 14, zw, h - 28, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = `700 ${w < 540 ? 10 : 12}px "Chakra Petch", sans-serif`;
      ctx.fillStyle = z.unlocked ? z.color : '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText(z.unlocked ? z.label : `🔒 ${z.label}`, zx + zw * 0.5, 34);
      ctx.restore();
    }

    // Constellation guide lines within sectors
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.setLineDash([4, 6]);
    for (const sector of [1, 2, 3] as const) {
      const nodes = STAR_TARGETS.filter((t) => t.sector === sector);
      ctx.beginPath();
      nodes.forEach((n, idx) => {
        const nx = n.mapX * w;
        const ny = n.mapY * h;
        if (idx === 0) ctx.moveTo(nx, ny);
        else ctx.lineTo(nx, ny);
      });
      ctx.stroke();
    }
    ctx.restore();

    // Draw star nodes
    this.starNodePositions = [];
    for (const t of STAR_TARGETS) {
      const unlocked = t.sector === 1 || (t.sector === 2 && s2Unlocked) || (t.sector === 3 && s3Unlocked);
      const prog = state.progress[t.id];
      const done = Boolean(prog?.fullyLogged || prog?.flaggedFalsePositive);
      const isSelected = state.target.id === t.id;
      const isHovered = state.hoveredTargetId === t.id;

      const nx = t.mapX * w;
      const ny = t.mapY * h;
      const baseR = w < 540 ? 14 : 18;
      this.starNodePositions.push({ id: t.id, x: nx, y: ny, r: baseR + 10 });

      ctx.save();
      // Orbit selection ring
      if (isSelected || isHovered) {
        ctx.strokeStyle = isSelected ? '#38bdf8' : 'rgba(56, 189, 248, 0.6)';
        ctx.lineWidth = isSelected ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.arc(nx, ny, baseR + 8 + Math.sin(state.time * 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Star glow
      const glow = ctx.createRadialGradient(nx, ny, 2, nx, ny, baseR * 1.8);
      glow.addColorStop(0, unlocked ? t.starColor : '#64748b');
      glow.addColorStop(0.45, unlocked ? `${t.starColor}66` : 'rgba(100,116,139,0.25)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(nx, ny, baseR * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Core star
      ctx.fillStyle = unlocked ? '#ffffff' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(nx, ny, unlocked ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Status badge
      if (done) {
        ctx.fillStyle = t.isFalsePositive ? '#f59e0b' : '#10b981';
        ctx.beginPath();
        ctx.arc(nx + baseR * 0.72, ny - baseR * 0.72, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#04101d';
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.isFalsePositive ? '!' : '✓', nx + baseR * 0.72, ny - baseR * 0.72 + 0.5);
      }

      // Label plate
      ctx.font = `700 ${w < 540 ? 11 : 12}px "Chakra Petch", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(5, 12, 26, 0.82)';
      const labelText = unlocked ? t.code : `${t.code} 🔒`;
      const tw = ctx.measureText(labelText).width + 12;
      ctx.beginPath();
      ctx.roundRect(nx - tw * 0.5, ny + baseR + 4, tw, 19, 4);
      ctx.fill();
      ctx.fillStyle = isSelected ? '#38bdf8' : unlocked ? '#e2e8f0' : '#94a3b8';
      ctx.fillText(labelText, nx, ny + baseR + 7);
      ctx.restore();
    }
  }

  private renderTransit(ctx: CanvasRenderingContext2D, w: number, h: number, state: RenderContextState): void {
    const padL = w < 520 ? 44 : 62;
    const padR = 18;
    const padT = 38;
    const padB = 34;
    const plotW = Math.max(80, w - padL - padR);
    const plotH = Math.max(80, h - padT - padB);

    this.drawOscilloscopeGrid(ctx, padL, padT, plotW, plotH, 8, 4);

    // Axis titles
    ctx.save();
    ctx.font = '600 11px "Space Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText('RELATIVE STAR BRIGHTNESS (FLUX)', padL, 22);
    ctx.textAlign = 'right';
    ctx.fillStyle = state.evaluation.locked ? '#34d399' : '#38bdf8';
    ctx.fillText(`FOLDED PHASE  •  P = ${state.transit.periodFold.toFixed(1)} DAYS`, padL + plotW, 22);

    // Y axis ticks
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const minFlux = 0.955;
    const maxFlux = 1.012;
    const yTicks = [1.0, 0.99, 0.98, 0.97, 0.96];
    for (const v of yTicks) {
      const py = padT + ((maxFlux - v) / (maxFlux - minFlux)) * plotH;
      if (py >= padT && py <= padT + plotH) {
        ctx.fillText(`${(v * 100).toFixed(0)}%`, padL - 8, py);
      }
    }

    // X axis labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('-0.5', padL, padT + plotH + 8);
    ctx.fillText('MID-TRANSIT (0.0)', padL + plotW * 0.5, padT + plotH + 8);
    ctx.fillText('+0.5', padL + plotW, padT + plotH + 8);

    // Compute noise & phase-smear based on controls
    const hasDenoise = state.unlockedUpgrades.includes('denoise_boost');
    const effDenoise = Math.min(100, state.transit.denoise + (hasDenoise ? 22 : 0));
    const noiseAmp = 0.015 * (1 - effDenoise / 115) + 0.0012;
    const periodDiff = Math.abs(state.transit.periodFold - state.target.orbitalPeriodDays);

    // Draw raw noisy photon data points (3 stacked orbital cycles)
    const numPoints = 150;
    const samples: Array<{ x: number; y: number; flux: number }> = [];
    for (let i = 0; i < numPoints; i++) {
      const phase = i / (numPoints - 1);
      // When period doesn't match, multiple orbits drift out of alignment!
      const orbitIdx = i % 3;
      const shiftedPhase = ((phase + (orbitIdx - 1) * periodDiff * 0.24) % 1 + 1) % 1;
      const baseFlux = computeTransitFlux(state.target, shiftedPhase);
      const jitter = hashNoise(i * 1.73 + Math.floor(state.time * 6) * 0.07) * noiseAmp;
      const flux = Math.max(minFlux, Math.min(maxFlux, baseFlux + jitter));
      const px = padL + phase * plotW;
      const py = padT + ((maxFlux - flux) / (maxFlux - minFlux)) * plotH;
      samples.push({ x: px, y: py, flux });

      ctx.fillStyle = state.evaluation.locked ? 'rgba(52, 211, 153, 0.55)' : 'rgba(56, 189, 248, 0.55)';
      ctx.beginPath();
      ctx.arc(px, py, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw smoothed binned light-curve glow line
    ctx.strokeStyle = state.evaluation.locked
      ? state.target.isFalsePositive
        ? '#f59e0b'
        : '#34d399'
      : '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    const smoothWin = Math.max(1, Math.round(1 + (effDenoise / 100) * 2.2));
    for (let i = 0; i < samples.length; i++) {
      let sumY = 0;
      let count = 0;
      for (let k = -smoothWin; k <= smoothWin; k++) {
        const idx = i + k;
        if (idx >= 0 && idx < samples.length) {
          sumY += samples[idx].y;
          count++;
        }
      }
      const avgY = sumY / count;
      if (i === 0) ctx.moveTo(samples[i].x, avgY);
      else ctx.lineTo(samples[i].x, avgY);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Animated mini orbital transit preview in top-right corner of plot
    if (plotW > 260 && plotH > 150) {
      const boxW = 114;
      const boxH = 52;
      const bx = padL + plotW - boxW - 10;
      const by = padT + 10;
      ctx.fillStyle = 'rgba(5, 11, 24, 0.84)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 6);
      ctx.fill();
      ctx.stroke();

      const scx = bx + boxW * 0.5;
      const scy = by + boxH * 0.54;
      const starR = 14;
      const sGrad = ctx.createRadialGradient(scx, scy, 2, scx, scy, starR * 1.4);
      sGrad.addColorStop(0, '#ffffff');
      sGrad.addColorStop(0.55, state.target.starColor);
      sGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(scx, scy, starR * 1.4, 0, Math.PI * 2);
      ctx.fill();

      if (isInstrumentRelevant(state.target, 'transit') && !state.target.isFalsePositive) {
        const orbitPhase = (state.time * 0.32) % 1;
        const px = scx + Math.cos(orbitPhase * Math.PI * 2) * 40;
        const inFront = Math.sin(orbitPhase * Math.PI * 2) > 0;
        if (inFront) {
          ctx.fillStyle = '#090d16';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(px, scy, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.font = '600 9px "Space Mono", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText('TRANSIT VIEW', scx, by + 4);
    }

    ctx.restore();
  }

  private renderRadial(ctx: CanvasRenderingContext2D, w: number, h: number, state: RenderContextState): void {
    const padL = w < 520 ? 46 : 62;
    const padR = 18;
    const specH = Math.min(46, Math.max(30, h * 0.16));
    const specY = 28;
    const plotY = specY + specH + 28;
    const plotW = Math.max(80, w - padL - padR);
    const plotH = Math.max(80, h - plotY - 34);

    // 1. Live Doppler Absorption Spectrum Bar
    ctx.save();
    ctx.font = '600 11px "Space Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText('LIVE DOPPLER SPECTRUM (BLUE-SHIFT ← → RED-SHIFT)', padL, 18);

    const specGrad = ctx.createLinearGradient(padL, specY, padL + plotW, specY);
    specGrad.addColorStop(0, '#3b82f6');
    specGrad.addColorStop(0.25, '#06b6d4');
    specGrad.addColorStop(0.5, '#22c55e');
    specGrad.addColorStop(0.75, '#f59e0b');
    specGrad.addColorStop(1, '#ef4444');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.roundRect(padL, specY, plotW, specH, 6);
    ctx.fill();

    // Animated star velocity at current observation time
    const relevant = isInstrumentRelevant(state.target, 'radial');
    const liveVel = relevant
      ? computeRadialVelocity(
          state.target.orbitalPeriodDays,
          state.target.rvAmplitudeMs,
          state.target.rvPhaseDeg,
          state.time * 1.4,
        )
      : 0;
    const shiftPx = (liveVel / 220) * (plotW * 0.055);
    const restLines = [0.16, 0.34, 0.52, 0.71, 0.86];

    for (const frac of restLines) {
      const rx = padL + frac * plotW;
      // Rest reference dashed tick
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(rx, specY);
      ctx.lineTo(rx, specY + specH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Shifted dark absorption line
      ctx.fillStyle = 'rgba(4, 9, 20, 0.92)';
      ctx.fillRect(rx + shiftPx - 2.5, specY + 1, 5, specH - 2);
    }

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(padL, specY, plotW, specH, 6);
    ctx.stroke();

    // Shift readout badge
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = liveVel >= 0 ? '#fca5a5' : '#7dd3fc';
    ctx.fillText(
      liveVel >= 0 ? `RED-SHIFT +${Math.round(liveVel)} m/s` : `BLUE-SHIFT ${Math.round(liveVel)} m/s`,
      padL + plotW,
      18,
    );

    // 2. Radial Velocity Time-Series Graph
    this.drawOscilloscopeGrid(ctx, padL, plotY, plotW, plotH, 8, 4);
    const maxV = 260;
    const midY = plotY + plotH * 0.5;

    // Zero baseline
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.beginPath();
    ctx.moveTo(padL, midY);
    ctx.lineTo(padL + plotW, midY);
    ctx.stroke();

    ctx.font = '600 10px "Space Mono", monospace';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('+250', padL - 6, plotY + 6);
    ctx.fillText('0 m/s', padL - 6, midY);
    ctx.fillText('-250', padL - 6, plotY + plotH - 6);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('OBSERVATION TIME (0 → 16 DAYS)', padL + plotW * 0.5, plotY + plotH + 8);

    const spanDays = 16;
    const hasSpectro = state.unlockedUpgrades.includes('spectro_lock');
    const noiseMs = hasSpectro ? 7 : 15;

    // Observed starlight velocity data points
    for (let i = 0; i < 48; i++) {
      const tDay = (i / 47) * spanDays;
      const trueV = relevant
        ? computeRadialVelocity(
            state.target.orbitalPeriodDays,
            state.target.rvAmplitudeMs,
            state.target.rvPhaseDeg,
            tDay,
          )
        : 0;
      const noisyV = trueV + hashNoise(i * 3.17) * noiseMs;
      const px = padL + (tDay / spanDays) * plotW;
      const py = midY - (noisyV / maxV) * (plotH * 0.46);

      // Error bar
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, py - 6);
      ctx.lineTo(px, py + 6);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player's tuned sine model overlay
    ctx.strokeStyle = state.evaluation.locked ? '#34d399' : '#f59e0b';
    ctx.lineWidth = 2.8;
    ctx.setLineDash(state.evaluation.locked ? [] : [7, 5]);
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const tDay = (i / 140) * spanDays;
      const modelV = computeRadialVelocity(
        state.radial.periodMatch,
        state.radial.amplitudeMatch,
        state.radial.phaseShift,
        tDay,
      );
      const px = padL + (tDay / spanDays) * plotW;
      const py = midY - (modelV / maxV) * (plotH * 0.46);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  private renderImaging(ctx: CanvasRenderingContext2D, w: number, h: number, state: RenderContextState): void {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const fieldR = Math.min(w, h) * 0.42;
    this.imagingFieldRect = { cx, cy, radius: fieldR };

    ctx.save();
    // Circular telescope aperture clip
    ctx.beginPath();
    ctx.arc(cx, cy, fieldR, 0, Math.PI * 2);
    ctx.fillStyle = '#030712';
    ctx.fill();
    ctx.save();
    ctx.clip();

    // Polar reticle rings
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.14)';
    ctx.lineWidth = 1;
    for (const frac of [0.33, 0.66, 1.0]) {
      ctx.beginPath();
      ctx.arc(cx, cy, fieldR * frac, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - fieldR, cy);
    ctx.lineTo(cx + fieldR, cy);
    ctx.moveTo(cx, cy - fieldR);
    ctx.lineTo(cx, cy + fieldR);
    ctx.stroke();

    // Calculate glare suppression based on how well the coronagraph mask covers the star
    const maskPxX = cx + state.imaging.maskX * fieldR * 2;
    const maskPxY = cy + state.imaging.maskY * fieldR * 2;
    const maskPxR = state.imaging.maskRadius * fieldR;
    const distToStar = Math.hypot(state.imaging.maskX, state.imaging.maskY);
    const hasAO = state.unlockedUpgrades.includes('adaptive_optics');

    // Glare leaks strongly if mask isn't centered over star
    const glareLeak = Math.min(1, distToStar / 0.14 + Math.max(0, 0.18 - state.imaging.maskRadius) * 4);
    const expBoost = 0.5 + (state.imaging.exposure / 100) * 1.1;

    // Draw blinding host star glare + diffraction spikes
    const glareAlpha = Math.min(1, (0.28 + glareLeak * 0.85) * expBoost);
    const glareR = fieldR * (0.45 + glareLeak * 0.65);
    const starGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, glareR);
    starGrad.addColorStop(0, `rgba(255, 255, 255, ${glareAlpha.toFixed(2)})`);
    starGrad.addColorStop(0.25, `rgba(186, 230, 253, ${(glareAlpha * 0.72).toFixed(2)})`);
    starGrad.addColorStop(0.6, `rgba(56, 189, 248, ${(glareAlpha * 0.22).toFixed(2)})`);
    starGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = starGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, glareR, 0, Math.PI * 2);
    ctx.fill();

    // Telescope diffraction spikes
    if (glareLeak > 0.12) {
      ctx.strokeStyle = `rgba(224, 242, 254, ${(glareLeak * 0.55).toFixed(2)})`;
      ctx.lineWidth = 2;
      const spikeLen = fieldR * (0.45 + glareLeak * 0.5);
      for (const ang of [0, Math.PI * 0.5, Math.PI * 0.25, Math.PI * 0.75]) {
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(ang) * spikeLen, cy - Math.sin(ang) * spikeLen);
        ctx.lineTo(cx + Math.cos(ang) * spikeLen, cy + Math.sin(ang) * spikeLen);
        ctx.stroke();
      }
    }

    // Subtle atmospheric speckle noise (reduced by Adaptive Optics upgrade)
    const speckleCount = hasAO ? 14 : 38;
    for (let i = 0; i < speckleCount; i++) {
      const a = hashNoise(i * 5.3 + Math.floor(state.time * 4) * 0.03) * Math.PI;
      const r = (0.15 + Math.abs(hashNoise(i * 9.1)) * 0.62) * fieldR;
      const sx = cx + Math.cos(a) * r;
      const sy = cy + Math.sin(a) * r;
      ctx.fillStyle = `rgba(148, 197, 255, ${(0.06 + glareLeak * 0.16).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw faint directly-imaged exoplanet if this star has one!
    const relevant = isInstrumentRelevant(state.target, 'imaging');
    const vis = state.evaluation.planetVisibility;
    if (relevant && vis > 0.22) {
      const pAngle = state.target.imagingAngleRad + Math.sin(state.time * 0.25) * 0.03;
      const pDist = state.target.imagingDistNorm * fieldR;
      const px = cx + Math.cos(pAngle) * pDist;
      const py = cy + Math.sin(pAngle) * pDist;
      const pr = Math.max(13, fieldR * 0.11);

      this.imagingPlanetScreenPos = { x: px, y: py, r: pr + 12, visible: vis >= 0.72 };

      ctx.save();
      ctx.globalAlpha = Math.min(1, (vis - 0.18) / 0.75);
      // Warm infrared glow halo
      const pHalo = ctx.createRadialGradient(px, py, 2, px, py, pr * 2.1);
      pHalo.addColorStop(0, 'rgba(52, 211, 153, 0.85)');
      pHalo.addColorStop(0.45, 'rgba(56, 189, 248, 0.35)');
      pHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pHalo;
      ctx.beginPath();
      ctx.arc(px, py, pr * 2.1, 0, Math.PI * 2);
      ctx.fill();

      const sprite = this.planetImages[state.target.archetype] || this.planetImages.wide_giant;
      if (sprite) {
        ctx.drawImage(sprite, px - pr, py - pr, pr * 2, pr * 2);
      } else {
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(px, py, pr * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Target lock reticle around visible planet
      if (vis >= 0.72) {
        ctx.strokeStyle = state.imaging.planetClicked ? '#34d399' : '#fbbf24';
        ctx.lineWidth = 2;
        ctx.setLineDash(state.imaging.planetClicked ? [] : [5, 4]);
        ctx.beginPath();
        ctx.arc(px, py, pr + 6 + Math.sin(state.time * 5) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '700 10px "Space Mono", monospace';
        ctx.fillStyle = state.imaging.planetClicked ? '#34d399' : '#fbbf24';
        ctx.textAlign = 'center';
        ctx.fillText(state.imaging.planetClicked ? 'LOCKED' : 'TAP PLANET', px, py + pr + 19);
      }
      ctx.restore();
    } else {
      this.imagingPlanetScreenPos.visible = false;
    }

    // Draw draggable Coronagraph Mask (occulting disk)
    ctx.fillStyle = '#070d1c';
    ctx.strokeStyle = distToStar <= 0.08 ? '#34d399' : '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(maskPxX, maskPxY, maskPxR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crosshair inside mask
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(maskPxX - 10, maskPxY);
    ctx.lineTo(maskPxX + 10, maskPxY);
    ctx.moveTo(maskPxX, maskPxY - 10);
    ctx.lineTo(maskPxX, maskPxY + 10);
    ctx.stroke();

    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('DRAG MASK', maskPxX, maskPxY + maskPxR - 10);

    ctx.restore(); // end aperture clip

    // Outer aperture bezel
    ctx.strokeStyle = state.evaluation.locked ? '#34d399' : 'rgba(52, 211, 153, 0.5)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, fieldR, 0, Math.PI * 2);
    ctx.stroke();

    // Label top-left
    ctx.font = '600 11px "Space Mono", monospace';
    ctx.fillStyle = '#34d399';
    ctx.textAlign = 'left';
    ctx.fillText('INFRARED CORONAGRAPH FIELD', 18, 22);
    ctx.restore();
  }

  private renderMicrolensing(ctx: CanvasRenderingContext2D, w: number, h: number, state: RenderContextState): void {
    const padL = w < 520 ? 44 : 62;
    const padR = 18;
    const padT = 38;
    const padB = 34;
    const plotW = Math.max(80, w - padL - padR);
    const plotH = Math.max(80, h - padT - padB);

    this.drawOscilloscopeGrid(ctx, padL, padT, plotW, plotH, 8, 4);

    const startDay = state.micro.timeWindow - state.micro.zoomSpan * 0.5;
    const endDay = state.micro.timeWindow + state.micro.zoomSpan * 0.5;
    const minMag = 0.8;
    const maxMag = 4.5;

    ctx.save();
    ctx.font = '600 11px "Space Mono", monospace';
    ctx.fillStyle = '#c084fc';
    ctx.textAlign = 'left';
    ctx.fillText('GRAVITATIONAL MAGNIFICATION (× BRIGHTNESS)', padL, 22);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`WINDOW: DAY ${Math.round(startDay)} – ${Math.round(endDay)}`, padL + plotW, 22);

    // Y ticks
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const m of [1, 2, 3, 4]) {
      const py = padT + ((maxMag - m) / (maxMag - minMag)) * plotH;
      ctx.fillText(`${m}.0×`, padL - 8, py);
    }

    // X ticks
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(`Day ${Math.round(startDay)}`, padL, padT + plotH + 8);
    ctx.textAlign = 'center';
    ctx.fillText(`Day ${Math.round(state.micro.timeWindow)}`, padL + plotW * 0.5, padT + plotH + 8);
    ctx.textAlign = 'right';
    ctx.fillText(`Day ${Math.round(endDay)}`, padL + plotW, padT + plotH + 8);

    const hasDenoise = state.unlockedUpgrades.includes('denoise_boost');
    const noiseScale = (hasDenoise ? 0.08 : 0.15) * (1.2 - state.micro.sensitivity / 140);

    // Smooth single-lens reference curve (dashed)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const d = startDay + (i / 140) * (endDay - startDay);
      const { baseMag } = computeMicrolensingMag(state.target, d);
      const px = padL + (i / 140) * plotW;
      const py = padT + ((maxMag - Math.min(maxMag, baseMag)) / (maxMag - minMag)) * plotH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Full gravitational lensing signal + anomaly spike
    ctx.strokeStyle = state.evaluation.locked ? '#34d399' : '#c084fc';
    ctx.lineWidth = 2.8;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    let peakX = padL + plotW * 0.5;
    let peakY = padT + plotH * 0.5;
    let maxAnom = 0;

    for (let i = 0; i <= 160; i++) {
      const d = startDay + (i / 160) * (endDay - startDay);
      const { totalMag, anomalyMag } = computeMicrolensingMag(state.target, d);
      const noisy = totalMag + hashNoise(i * 2.41 + Math.floor(state.time * 5) * 0.05) * noiseScale;
      const clamped = Math.max(minMag, Math.min(maxMag, noisy));
      const px = padL + (i / 160) * plotW;
      const py = padT + ((maxMag - clamped) / (maxMag - minMag)) * plotH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);

      if (anomalyMag > maxAnom) {
        maxAnom = anomalyMag;
        peakX = px;
        peakY = py;
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Highlight detected planetary caustic spike
    if (maxAnom > 0.25 && state.micro.sensitivity >= 45) {
      ctx.strokeStyle = state.evaluation.locked ? '#34d399' : '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(peakX, peakY, 10 + Math.sin(state.time * 6) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillStyle = state.evaluation.locked ? '#34d399' : '#fbbf24';
      ctx.textAlign = 'center';
      ctx.fillText(
        state.target.isRogueLens ? 'ROGUE FLASH' : 'PLANET SPIKE',
        Math.min(padL + plotW - 44, Math.max(padL + 44, peakX)),
        Math.max(padT + 14, peakY - 16),
      );
    }

    // Animated Einstein Ring inset in top-left of plot
    if (plotW > 260 && plotH > 150) {
      const rBox = 64;
      const bx = padL + 10;
      const by = padT + 10;
      ctx.fillStyle = 'rgba(5, 11, 24, 0.85)';
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, rBox, rBox, 8);
      ctx.fill();
      ctx.stroke();

      const ecx = bx + rBox * 0.5;
      const ecy = by + rBox * 0.54;
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 2.2);
      ctx.strokeStyle = `rgba(192, 132, 252, ${(0.45 + pulse * 0.5).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ecx, ecy, 15 + pulse * 2.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(ecx, ecy, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '600 8px "Space Mono", monospace';
      ctx.fillStyle = '#c084fc';
      ctx.textAlign = 'center';
      ctx.fillText('EINSTEIN RING', ecx, by + 3);
    }

    ctx.restore();
  }
}
