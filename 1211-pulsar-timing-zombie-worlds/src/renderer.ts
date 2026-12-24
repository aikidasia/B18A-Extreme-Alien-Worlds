import { PLANETS } from './data';
import type { PulsarSimulation } from './simulation';
import type { PlanetId } from './types';

export interface PanelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CanvasLayout {
  isPortrait: boolean;
  observatory: PanelRect;
  oscilloscope: PanelRect;
}

export class ObservatoryRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private bgImg: HTMLImageElement;
  private pulsarImg: HTMLImageElement;
  private planetImgs: Record<PlanetId, HTMLImageElement>;

  public layout: CanvasLayout = {
    isPortrait: false,
    observatory: { x: 16, y: 76, w: 420, h: 480 },
    oscilloscope: { x: 452, y: 76, w: 800, h: 480 },
  };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D rendering context');
    }
    this.ctx = context;

    this.bgImg = this.loadImage('assets/backgrounds/space_observatory.png');
    this.pulsarImg = this.loadImage('assets/sprites/pulsar_core.png');
    this.planetImgs = {
      draugr: this.loadImage('assets/sprites/planet_draugr.png'),
      poltergeist: this.loadImage('assets/sprites/planet_poltergeist.png'),
      phobetor: this.loadImage('assets/sprites/planet_phobetor.png'),
    };
  }

  private loadImage(src: string): HTMLImageElement {
    const img = new Image();
    img.src = src;
    return img;
  }

  resize(topInset: number, bottomInset: number): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);

    const padX = this.width < 600 ? 10 : 16;
    const gap = this.width < 600 ? 10 : 14;
    const safeTop = Math.max(topInset + 8, 66);
    const safeBottom = Math.max(bottomInset + 10, 96);
    const availW = Math.max(200, this.width - padX * 2);
    const availH = Math.max(180, this.height - safeTop - safeBottom);

    const isPortrait = this.height > this.width && this.width < 760;

    if (isPortrait) {
      const obsH = Math.round(availH * 0.42);
      const oscH = Math.max(120, availH - obsH - gap);
      this.layout = {
        isPortrait: true,
        observatory: { x: padX, y: safeTop, w: availW, h: obsH },
        oscilloscope: { x: padX, y: safeTop + obsH + gap, w: availW, h: oscH },
      };
    } else {
      const obsW = Math.round(Math.min(440, availW * 0.37));
      const oscW = Math.max(240, availW - obsW - gap);
      this.layout = {
        isPortrait: false,
        observatory: { x: padX, y: safeTop, w: obsW, h: availH },
        oscilloscope: { x: padX + obsW + gap, y: safeTop, w: oscW, h: availH },
      };
    }
  }

  render(sim: PulsarSimulation): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep space obsidian background
    ctx.fillStyle = '#070B12';
    ctx.fillRect(0, 0, this.width, this.height);
    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      const imgAspect = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
      const viewAspect = this.width / this.height;
      let drawW = this.width;
      let drawH = this.height;
      let drawX = 0;
      let drawY = 0;
      if (viewAspect > imgAspect) {
        drawH = this.width / imgAspect;
        drawY = (this.height - drawH) * 0.5;
      } else {
        drawW = this.height * imgAspect;
        drawX = (this.width - drawW) * 0.5;
      }
      ctx.globalAlpha = 0.85;
      ctx.drawImage(this.bgImg, drawX, drawY, drawW, drawH);
      ctx.globalAlpha = 1;
    }

    // 2. Render Pulsar Observatory panel & Optics Wave Oscilloscope panel
    this.drawObservatoryPanel(ctx, sim, this.layout.observatory);
    this.drawOscilloscopePanel(ctx, sim, this.layout.oscilloscope);

    ctx.restore();
  }

  private drawPanelFrame(
    ctx: CanvasRenderingContext2D,
    rect: PanelRect,
    title: string,
    rightTag: string,
    accentColor = 'rgba(0, 240, 255, 0.32)'
  ): void {
    const r = 12;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, r);
    ctx.fillStyle = 'rgba(8, 14, 24, 0.78)';
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = accentColor;
    ctx.stroke();

    // Header strip
    ctx.fillStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, 28, [r, r, 0, 0]);
    ctx.fill();

    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#00F0FF';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(title, rect.x + 12, rect.y + 14);

    if (rightTag) {
      ctx.font = '400 11px "Space Mono", monospace';
      ctx.fillStyle = '#8BA8C7';
      ctx.textAlign = 'right';
      ctx.fillText(rightTag, rect.x + rect.w - 12, rect.y + 14);
    }
    ctx.restore();
  }

  private drawObservatoryPanel(
    ctx: CanvasRenderingContext2D,
    sim: PulsarSimulation,
    rect: PanelRect
  ): void {
    this.drawPanelFrame(ctx, rect, 'PULSAR SYSTEM · PSR B1257+12', '2,300 LY');

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x + 1, rect.y + 29, rect.w - 2, rect.h - 30, [0, 0, 11, 11]);
    ctx.clip();

    const innerH = rect.h - 28;
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + 28 + innerH * 0.5;
    const maxR = Math.max(46, Math.min(rect.w, innerH) * 0.43);

    // Subtle polar telemetry rings
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (maxR * i) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle pulsar gravitational wobble induced by current target planet
    const wobble = sim.sampleResidual(0.5) * 4.5;
    const px = cx + wobble;
    const py = cy + Math.cos(sim.elapsed * 2.1) * 1.5;

    // Sweeping twin radio beams (electric cyan cones)
    const beamLen = Math.max(rect.w, innerH) * 0.8;
    for (let side = 0; side < 2; side++) {
      const ang = sim.pulsarAngle + side * Math.PI;
      const spread = 0.16;
      const grad = ctx.createRadialGradient(px, py, 6, px, py, beamLen);
      grad.addColorStop(0, `rgba(0, 240, 255, ${0.42 + sim.beamFlash * 0.25})`);
      grad.addColorStop(0.35, 'rgba(0, 240, 255, 0.14)');
      grad.addColorStop(1, 'rgba(0, 240, 255, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, beamLen, ang - spread, ang + spread);
      ctx.closePath();
      ctx.fill();
    }

    // Expanding radio pulse ring on each tick
    if (sim.beamFlash > 0.05) {
      const pulseR = 18 + (1 - sim.beamFlash) * maxR * 1.1;
      ctx.strokeStyle = `rgba(0, 240, 255, ${sim.beamFlash * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, pulseR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Orbit tracks & Zombie Planets
    const activePlanetId = sim.currentPlanet.id;
    for (const p of PLANETS) {
      const isFound = sim.discovered.includes(p.id);
      const isCurrent = p.id === activePlanetId && sim.screen === 'playing';
      const orbitR = maxR * p.orbitRadiusNorm;

      // Orbit path
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
      if (isFound) {
        ctx.strokeStyle = 'rgba(255, 184, 0, 0.42)';
        ctx.lineWidth = 1.4;
      } else if (isCurrent) {
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.28)';
        ctx.setLineDash([5, 6]);
        ctx.lineWidth = 1.2;
      } else {
        ctx.strokeStyle = 'rgba(139, 168, 199, 0.1)';
        ctx.setLineDash([3, 8]);
        ctx.lineWidth = 1;
      }
      ctx.stroke();
      ctx.restore();

      const ang = sim.planetAngles[p.id];
      const ox = cx + Math.cos(ang) * orbitR;
      const oy = cy + Math.sin(ang) * orbitR;
      const scaleFactor = Math.max(0.65, Math.min(1.08, maxR / 155));
      const size = p.spriteSize * scaleFactor;

      if (isFound) {
        // Soft amber halo
        const halo = ctx.createRadialGradient(ox, oy, size * 0.2, ox, oy, size * 0.9);
        halo.addColorStop(0, 'rgba(255, 184, 0, 0.35)');
        halo.addColorStop(1, 'rgba(255, 184, 0, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(ox, oy, size * 0.9, 0, Math.PI * 2);
        ctx.fill();

        const img = this.planetImgs[p.id];
        if (img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, ox - size * 0.5, oy - size * 0.5, size, size);
        } else {
          ctx.fillStyle = '#FFB800';
          ctx.beginPath();
          ctx.arc(ox, oy, size * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }

        // Planet name label
        ctx.font = '700 11px "Chakra Petch", sans-serif';
        ctx.fillStyle = '#FFB800';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(p.name.toUpperCase(), ox, oy + size * 0.52 + 2);
      } else if (isCurrent) {
        // Faint pulsing mystery anomaly marker on the active orbit
        const revealAlpha = Math.max(0.18, sim.signalClarity / 115);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 184, 0, ${revealAlpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ox, oy, 9 + Math.sin(sim.elapsed * 5) * 2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 184, 0, ${revealAlpha * 0.75})`;
        ctx.beginPath();
        ctx.arc(ox, oy, 3.5, 0, Math.PI * 2);
        ctx.fill();

        if (sim.signalClarity >= 60) {
          ctx.font = '700 10px "Space Mono", monospace';
          ctx.fillStyle = `rgba(255, 184, 0, ${revealAlpha})`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText('SIGNAL ?', ox, oy - 12);
        }
        ctx.restore();
      }
    }

    // Pulsar Core Sprite (centered on px, py)
    const pulsarSize = Math.max(44, Math.min(76, maxR * 0.44));
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(sim.pulsarAngle * 0.35);
    if (this.pulsarImg.complete && this.pulsarImg.naturalWidth > 0) {
      ctx.drawImage(this.pulsarImg, -pulsarSize * 0.5, -pulsarSize * 0.5, pulsarSize, pulsarSize);
    } else {
      ctx.fillStyle = '#00F0FF';
      ctx.beginPath();
      ctx.arc(0, 0, pulsarSize * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Direction to Earth radio dish indicator (bottom right of observatory panel)
    ctx.font = '400 10px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(0, 240, 255, 0.72)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('TO EARTH RADIO DISH →', rect.x + rect.w - 10, rect.y + rect.h - 8);

    ctx.restore();
  }

  private drawOscilloscopePanel(
    ctx: CanvasRenderingContext2D,
    sim: PulsarSimulation,
    rect: PanelRect
  ): void {
    const clarityColor =
      sim.signalClarity >= 72
        ? '#00E68A'
        : sim.signalClarity >= 45
          ? '#FFB800'
          : '#FF3366';

    const scopeTitle =
      rect.w < 460 ? 'OSCILLOSCOPE · RESIDUAL' : 'OPTICS WAVE OSCILLOSCOPE · TIMING RESIDUAL';

    this.drawPanelFrame(
      ctx,
      rect,
      scopeTitle,
      `CLARITY ${sim.signalClarity}%`,
      sim.signalClarity >= 72 ? 'rgba(0, 230, 138, 0.55)' : 'rgba(0, 240, 255, 0.32)'
    );

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x + 1, rect.y + 29, rect.w - 2, rect.h - 30, [0, 0, 11, 11]);
    ctx.clip();

    // Top telemetry strip inside oscilloscope: Bandpass Target Bar + Clarity Bar
    const pad = 12;
    const stripY = rect.y + 38;
    const stripH = 26;
    const stripW = rect.w - pad * 2;
    const bandW = stripW * 0.62;
    const clarityW = stripW - bandW - 14;

    // 1. Bandpass Frequency Spectrum Bar
    ctx.fillStyle = 'rgba(7, 13, 24, 0.9)';
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(rect.x + pad, stripY, bandW, stripH, 6);
    ctx.fill();
    ctx.stroke();

    // Target sweet-spot zone
    const targetNorm = sim.targetFreq / 100;
    const zoneW = bandW * 0.14;
    const zoneX = rect.x + pad + targetNorm * bandW - zoneW * 0.5;
    ctx.fillStyle = 'rgba(0, 240, 255, 0.24)';
    ctx.fillRect(
      Math.max(rect.x + pad + 2, zoneX),
      stripY + 2,
      Math.min(zoneW, bandW - 4),
      stripH - 4
    );
    ctx.strokeStyle = '#00F0FF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rect.x + pad + targetNorm * bandW, stripY + 2);
    ctx.lineTo(rect.x + pad + targetNorm * bandW, stripY + stripH - 2);
    ctx.stroke();

    // Player filter cursor
    const playerX = rect.x + pad + (sim.filterValue / 100) * bandW;
    ctx.fillStyle = Math.abs(sim.filterValue - sim.targetFreq) <= 8 ? '#00E68A' : '#FFB800';
    ctx.beginPath();
    ctx.roundRect(playerX - 3, stripY + 3, 6, stripH - 6, 3);
    ctx.fill();

    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = '#8BA8C7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('BANDPASS TARGET', rect.x + pad + 8, stripY + stripH * 0.5);

    // 2. Signal Clarity Meter
    const cX = rect.x + pad + bandW + 14;
    ctx.fillStyle = 'rgba(7, 13, 24, 0.9)';
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    ctx.beginPath();
    ctx.roundRect(cX, stripY, clarityW, stripH, 6);
    ctx.fill();
    ctx.stroke();

    const fillW = Math.max(0, ((clarityW - 4) * sim.signalClarity) / 100);
    ctx.fillStyle = clarityColor;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.roundRect(cX + 2, stripY + 2, fillW, stripH - 4, 4);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 72% Lock Threshold notch
    const threshX = cX + 2 + (clarityW - 4) * 0.72;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(threshX, stripY + 2);
    ctx.lineTo(threshX, stripY + stripH - 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = clarityColor;
    ctx.textAlign = 'center';
    ctx.fillText(`CLARITY ${sim.signalClarity}%`, cX + clarityW * 0.5, stripY + stripH * 0.5);

    // Main Oscilloscope Plot Area
    const plotX = rect.x + 48;
    const plotY = stripY + stripH + 12;
    const plotW = Math.max(120, rect.w - 62);
    const plotH = Math.max(80, rect.y + rect.h - plotY - 24);
    const midY = plotY + plotH * 0.5;
    const ampPx = plotH * 0.42;

    // Plot background + subtle grid
    ctx.fillStyle = '#060B13';
    ctx.fillRect(plotX, plotY, plotW, plotH);

    ctx.strokeStyle = 'rgba(0, 240, 255, 0.1)';
    ctx.lineWidth = 1;
    const cols = 10;
    for (let i = 0; i <= cols; i++) {
      const gx = plotX + (plotW * i) / cols;
      ctx.beginPath();
      ctx.moveTo(gx, plotY);
      ctx.lineTo(gx, plotY + plotH);
      ctx.stroke();
    }
    const rows = 4;
    for (let j = 0; j <= rows; j++) {
      const gy = plotY + (plotH * j) / rows;
      ctx.beginPath();
      ctx.moveTo(plotX, gy);
      ctx.lineTo(plotX + plotW, gy);
      ctx.stroke();
    }

    // Zero baseline reference (dashed cyan)
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(plotX, midY);
    ctx.lineTo(plotX + plotW, midY);
    ctx.stroke();
    ctx.restore();

    // Axis labels
    ctx.font = '400 10px "Space Mono", monospace';
    ctx.fillStyle = '#8BA8C7';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('EARLY', plotX - 6, plotY + 10);
    ctx.fillText('0 μs', plotX - 6, midY);
    ctx.fillText('LATE', plotX - 6, plotY + plotH - 10);

    // 3. Draw Clean Golden Timing Residual Sine Wave (the planet's pull-and-push signature)
    const sampleCount = 120;
    const driftPx = sim.baselineDrift * ampPx * 0.9;

    // Faint ghost ideal wave at 0 drift when recalibration is needed
    if (Math.abs(sim.baselineDrift) > 0.18) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i <= sampleCount; i++) {
        const t = i / sampleCount;
        const wx = plotX + t * plotW;
        const wy = midY - sim.sampleResidual(t) * ampPx;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Actual observed wave (amber-gold when clean, blends toward magenta jitter when noisy)
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= sampleCount; i++) {
      const t = i / sampleCount;
      const wx = plotX + t * plotW;
      const base = sim.sampleResidual(t);
      const staticJitter =
        (Math.sin(t * 68 + sim.elapsed * 29) * 0.55 +
          Math.cos(t * 143 - sim.elapsed * 41) * 0.45) *
        sim.noiseLevel *
        0.58;
      const wy = Math.max(
        plotY + 4,
        Math.min(plotY + plotH - 4, midY - base * ampPx + driftPx + staticJitter * ampPx)
      );
      if (i === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }

    const waveColor =
      sim.signalClarity >= 72
        ? '#00E68A'
        : sim.noiseLevel > 0.48
          ? '#FF3366'
          : '#FFB800';
    ctx.strokeStyle = waveColor;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = waveColor;
    ctx.shadowBlur = sim.signalClarity >= 72 ? 12 : 7;
    ctx.stroke();
    ctx.restore();

    // 4. Draw Electric-Cyan Pulsar Radio Arrival Ticks marching across the scope
    for (const tick of sim.ticks) {
      if (tick.xNorm < 0 || tick.xNorm > 1) continue;
      const tx = plotX + tick.xNorm * plotW;
      const ty = Math.max(
        plotY + 6,
        Math.min(plotY + plotH - 6, midY - tick.residual * ampPx)
      );

      // Vertical spike from 0 line to arrival residual
      ctx.strokeStyle = tick.noisy
        ? `rgba(255, 51, 102, ${0.4 + tick.intensity * 0.5})`
        : `rgba(0, 240, 255, ${0.35 + tick.intensity * 0.65})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tx, midY);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Bright arrival dot
      ctx.fillStyle = tick.noisy ? '#FF3366' : '#00F0FF';
      ctx.beginPath();
      ctx.arc(tx, ty, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Recalibration cyan sweep flash
    if (sim.recalFlash > 0.02) {
      ctx.fillStyle = `rgba(0, 240, 255, ${sim.recalFlash * 0.22})`;
      ctx.fillRect(plotX, plotY, plotW, plotH);
      const scanX = plotX + (1 - sim.recalFlash) * plotW;
      ctx.strokeStyle = `rgba(0, 240, 255, ${sim.recalFlash * 0.9})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(scanX, plotY);
      ctx.lineTo(scanX, plotY + plotH);
      ctx.stroke();
    }

    // Lock confirmation flash
    if (sim.lockFlash > 0.02) {
      ctx.fillStyle = `rgba(0, 230, 138, ${sim.lockFlash * 0.25})`;
      ctx.fillRect(plotX, plotY, plotW, plotH);
    }

    // Drift warning badge inside plot if drifting strongly
    if (Math.abs(sim.baselineDrift) > 0.24 && sim.screen === 'playing') {
      ctx.save();
      const warnText = '⚠ WAVE DRIFT DETECTED — RECALIBRATE';
      ctx.font = '700 11px "Space Mono", monospace';
      const tw = ctx.measureText(warnText).width + 18;
      const bx = plotX + plotW * 0.5 - tw * 0.5;
      const by = plotY + 8;
      ctx.fillStyle = 'rgba(255, 51, 102, 0.22)';
      ctx.strokeStyle = '#FF3366';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD1DC';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(warnText, plotX + plotW * 0.5, by + 12);
      ctx.restore();
    }

    // Bottom X-axis legend
    ctx.font = '400 10px "Space Mono", monospace';
    ctx.fillStyle = '#8BA8C7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('CYAN TICKS: RADIO FLASHES', plotX, rect.y + rect.h - 6);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFB800';
    ctx.fillText('GOLD WAVE: PLANET GRAVITY PULL', plotX + plotW, rect.y + rect.h - 6);

    ctx.restore();
  }
}
