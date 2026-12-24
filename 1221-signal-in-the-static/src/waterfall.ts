import { EARTH_RFI_BANDS, HYDROXYL_MASER_BANDS } from './data';
import type { SetiSimulation } from './simulation';

const BUF_W = 420;
const BUF_H = 260;

const RULER_H = 32;
const SCOPE_H = 54;
const LEFT_AXIS_W = 42;

export class WaterfallRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private offCanvas: HTMLCanvasElement;
  private offCtx: CanvasRenderingContext2D;
  private imgData: ImageData;
  private rowAccum = 0;
  private lastSpectrum: Float32Array = new Float32Array(BUF_W);
  private avgSpectrum: Float32Array = new Float32Array(BUF_W);
  private dpr = 1;
  private width = 800;
  private height = 500;
  private noiseSeed = 918273;
  private publishFlash = 0;
  private publishFlashColor = '#10B981';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;

    this.offCanvas = document.createElement('canvas');
    this.offCanvas.width = BUF_W;
    this.offCanvas.height = BUF_H;
    const offCtx = this.offCanvas.getContext('2d');
    if (!offCtx) throw new Error('Offscreen 2D context unavailable');
    this.offCtx = offCtx;

    this.imgData = this.offCtx.createImageData(BUF_W, BUF_H);
    this.clearBuffer();
  }

  clearBuffer(): void {
    const d = this.imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = 7;
      d[i + 1] = 13;
      d[i + 2] = 26;
      d[i + 3] = 255;
    }
    this.offCtx.putImageData(this.imgData, 0, 0);
  }

  triggerPublishFlash(color: string): void {
    this.publishFlash = 1.0;
    this.publishFlashColor = color;
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.floor(rect.width);
    this.height = Math.floor(rect.height);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
  }

  /** Converts a canvas-local client X coordinate to normalized frequency [0, 1] */
  clientXToNormFreq(clientX: number, sim: SetiSimulation): number | null {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const plotLeft = LEFT_AXIS_W;
    const plotWidth = Math.max(1, this.width - plotLeft);
    const t = (x - plotLeft) / plotWidth;
    if (t < -0.02 || t > 1.02) return null;
    const clampedT = Math.max(0, Math.min(1, t));
    const { min, max } = sim.getViewBounds();
    return min + clampedT * (max - min);
  }

  private fastRand(): number {
    this.noiseSeed = (this.noiseSeed * 1664525 + 1013904223) >>> 0;
    return this.noiseSeed / 4294967296;
  }

  private pushSpectrogramRow(sim: SetiSimulation): void {
    const d = this.imgData.data;
    const rowBytes = BUF_W * 4;
    // Scroll existing rows downward by 1 pixel
    d.copyWithin(rowBytes, 0, d.length - rowBytes);

    const { min, max } = sim.getViewBounds();
    const span = max - min;
    const noiseFloor = sim.getEffectiveNoiseFloor();
    const storm = sim.stormIntensity;
    const avgAlpha = sim.averagingOn ? 0.22 : 0.72;

    for (let x = 0; x < BUF_W; x++) {
      const f = min + (x / (BUF_W - 1)) * span;

      // Base cosmic noise + solar storm noise
      const rawNoise = this.fastRand() * noiseFloor * 0.92;
      let energy = rawNoise;
      let sigTint: 'amber' | 'cyan' | 'purple' | 'emerald' | 'storm' = storm > 0.35 && !sim.averagingOn ? 'storm' : 'amber';
      let dominantSignalEnergy = 0;

      for (const sig of sim.signals) {
        if (sig.classified) continue;
        const dist = Math.abs(f - sig.currentFreq);
        const halfBw = sig.bandwidth * 0.55;
        if (dist > halfBw * 3.2) continue;

        const power = sim.getEffectiveSignalPower(sig);
        if (power <= 0.01) continue;

        const gaussian = Math.exp(-((dist * dist) / Math.max(0.0000008, 2 * halfBw * halfBw)));
        const contrib = power * gaussian;
        if (contrib > dominantSignalEnergy) {
          dominantSignalEnergy = contrib;
          if (sig.subtype === 'pulsar' || sig.subtype === 'hydroxyl_maser') {
            sigTint = 'purple';
          } else if (sig.category === 'earth' && sim.earthFilterOn) {
            sigTint = 'cyan';
          } else {
            sigTint = 'amber';
          }
        }
        energy += contrib;
      }

      // Exponential smoothing for Signal Averaging & oscilloscope smoothness
      const prev = this.avgSpectrum[x];
      const smoothed = prev + (energy - prev) * avgAlpha;
      this.avgSpectrum[x] = smoothed;
      this.lastSpectrum[x] = Math.min(1.25, smoothed);

      const v = Math.min(1, Math.max(0, smoothed));
      let r = 7;
      let g = 13;
      let b = 26;

      if (sigTint === 'storm' && dominantSignalEnergy < 0.22) {
        // Solar static storm crimson-violet broadband interference
        r = Math.min(255, Math.floor(14 + v * 235));
        g = Math.min(255, Math.floor(14 + v * 68));
        b = Math.min(255, Math.floor(38 + v * 155));
      } else if (sigTint === 'purple' && dominantSignalEnergy > 0.16) {
        // Natural cosmic pulsar / hydroxyl maser glow
        r = Math.min(255, Math.floor(16 + v * 195));
        g = Math.min(255, Math.floor(18 + v * 100));
        b = Math.min(255, Math.floor(42 + v * 215));
      } else if (sigTint === 'cyan' && dominantSignalEnergy > 0.12) {
        // Attenuated Earth RFI band
        r = Math.min(255, Math.floor(10 + v * 58));
        g = Math.min(255, Math.floor(24 + v * 175));
        b = Math.min(255, Math.floor(46 + v * 205));
      } else {
        // Signature glowing-amber-on-navy waterfall ramp
        if (v < 0.28) {
          const k = v / 0.28;
          r = Math.floor(7 + k * 34);
          g = Math.floor(13 + k * 28);
          b = Math.floor(26 + k * 24);
        } else if (v < 0.72) {
          const k = (v - 0.28) / 0.44;
          r = Math.floor(41 + k * 214);
          g = Math.floor(41 + k * 135);
          b = Math.floor(50 - k * 42);
        } else {
          const k = (v - 0.72) / 0.28;
          r = 255;
          g = Math.floor(176 + k * 70);
          b = Math.floor(8 + k * 182);
        }
      }

      const idx = x * 4;
      d[idx] = r;
      d[idx + 1] = g;
      d[idx + 2] = b;
      d[idx + 3] = 255;
    }

    this.offCtx.putImageData(this.imgData, 0, 0);
  }

  prewarm(sim: SetiSimulation, rows = 90): void {
    for (let i = 0; i < rows; i++) {
      sim.step(1 / 60);
      this.pushSpectrogramRow(sim);
    }
  }

  render(sim: SetiSimulation, dt: number): void {
    if (this.width < 10 || this.height < 10) this.resize();
    if (this.publishFlash > 0) {
      this.publishFlash = Math.max(0, this.publishFlash - dt * 2.4);
    }

    // Push new waterfall rows according to scan speed (slower when averaging is active)
    if (!sim.paused && !sim.activePopup) {
      const rowsPerSec = sim.averagingOn ? 24 : 46;
      this.rowAccum += Math.min(0.1, dt) * rowsPerSec;
      const steps = Math.min(4, Math.floor(this.rowAccum));
      this.rowAccum -= steps;
      for (let i = 0; i < steps; i++) {
        this.pushSpectrogramRow(sim);
      }
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const w = this.width;
    const h = this.height;
    const plotLeft = LEFT_AXIS_W;
    const plotTop = RULER_H;
    const plotW = Math.max(10, w - plotLeft);
    const plotH = Math.max(10, h - plotTop - SCOPE_H);

    // Background base
    ctx.fillStyle = '#070D1A';
    ctx.fillRect(0, 0, w, h);

    // 1. Draw scrolling Waterfall bitmap
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.offCanvas, plotLeft, plotTop, plotW, plotH);

    const { min, max } = sim.getViewBounds();
    const freqToX = (f: number) => plotLeft + ((f - min) / (max - min)) * plotW;

    // 2. Band Shading Overlays (Earth RFI bands in cyan, Hydroxyl Maser band in purple)
    for (const [a, b] of EARTH_RFI_BANDS) {
      const x1 = Math.max(plotLeft, freqToX(a));
      const x2 = Math.min(w, freqToX(b));
      if (x2 > x1) {
        ctx.fillStyle = sim.earthFilterOn ? 'rgba(56, 189, 248, 0.14)' : 'rgba(56, 189, 248, 0.045)';
        ctx.fillRect(x1, plotTop, x2 - x1, plotH);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
        ctx.fillRect(x1, plotTop, x2 - x1, 2);
      }
    }

    if (sim.currentSector.allowMasers || sim.screen === 'title') {
      for (const [a, b] of HYDROXYL_MASER_BANDS) {
        const x1 = Math.max(plotLeft, freqToX(a));
        const x2 = Math.min(w, freqToX(b));
        if (x2 > x1) {
          ctx.fillStyle = sim.maserFilterOn ? 'rgba(168, 85, 247, 0.14)' : 'rgba(168, 85, 247, 0.05)';
          ctx.fillRect(x1, plotTop, x2 - x1, plotH);
          ctx.fillStyle = 'rgba(168, 85, 247, 0.72)';
          ctx.fillRect(x1, plotTop, x2 - x1, 2);
        }
      }
    }

    // 3. Crisp Observatory Gridlines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    const vCols = 8;
    for (let i = 0; i <= vCols; i++) {
      const gx = Math.round(plotLeft + (i / vCols) * plotW) + 0.5;
      ctx.beginPath();
      ctx.moveTo(gx, plotTop);
      ctx.lineTo(gx, plotTop + plotH);
      ctx.stroke();
    }
    const hRows = 6;
    for (let j = 0; j <= hRows; j++) {
      const gy = Math.round(plotTop + (j / hRows) * plotH) + 0.5;
      ctx.beginPath();
      ctx.moveTo(plotLeft, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // 4. Tutorial Target Callout Rings (helps K-12 students visually spot the target)
    if (sim.screen === 'playing' && sim.tutorialActive) {
      const desiredTag = sim.tutorialStep <= 1 ? 'earth_demo' : 'techno_demo';
      const demoSig = sim.signals.find((s) => !s.classified && s.tutorialTag === desiredTag);
      if (demoSig && demoSig.currentFreq >= min && demoSig.currentFreq <= max) {
        const sx = freqToX(demoSig.currentFreq);
        const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.007);
        const color = desiredTag === 'earth_demo' ? '#38BDF8' : '#10B981';
        ctx.save();
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.45 + pulse * 0.5;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(sx, plotTop + 44, 18 + pulse * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 11px "Chakra Petch", sans-serif';
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.fillText(desiredTag === 'earth_demo' ? 'CLICK EARTH LINE' : 'CLICK SLANTED LINE', sx, plotTop + 76);
        ctx.restore();
      }
    }

    // 5. Top Frequency Ruler
    ctx.fillStyle = '#0A1326';
    ctx.fillRect(0, 0, w, plotTop);
    ctx.strokeStyle = 'rgba(255, 176, 0, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, plotTop - 0.5);
    ctx.lineTo(w, plotTop - 0.5);
    ctx.stroke();

    ctx.font = '11px "Space Mono", monospace';
    ctx.fillStyle = '#94A3B8';
    ctx.textAlign = 'center';
    const tickCount = w < 520 ? 4 : 8;
    for (let i = 0; i <= tickCount; i++) {
      const t = i / tickCount;
      const gx = plotLeft + t * plotW;
      const fNorm = min + t * (max - min);
      const mhz = sim.normToMhz(fNorm);
      ctx.strokeStyle = 'rgba(255, 176, 0, 0.45)';
      ctx.beginPath();
      ctx.moveTo(gx, plotTop - 6);
      ctx.lineTo(gx, plotTop);
      ctx.stroke();

      if (i > 0 && i < tickCount) {
        ctx.fillText(`${mhz.toFixed(3)}`, gx, 18);
      }
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFB000';
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillText('MHz', 8, 19);

    // 6. Left Time Axis
    ctx.fillStyle = '#0A1326';
    ctx.fillRect(0, plotTop, plotLeft, plotH + SCOPE_H);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.moveTo(plotLeft - 0.5, plotTop);
    ctx.lineTo(plotLeft - 0.5, h);
    ctx.stroke();

    ctx.font = '10px "Space Mono", monospace';
    ctx.fillStyle = '#64748B';
    ctx.textAlign = 'right';
    const totalWindowSec = sim.averagingOn ? 11 : 6;
    for (let j = 0; j <= 4; j++) {
      const gy = plotTop + (j / 4) * (plotH - 16) + 12;
      const secLabel = j === 0 ? 'NOW' : `-${Math.round((j / 4) * totalWindowSec)}s`;
      ctx.fillText(secLabel, plotLeft - 6, gy);
    }

    // 7. Interactive Narrowband Lock-On Reticle (during gameplay)
    if (sim.screen === 'playing') {
      const rx = freqToX(sim.reticleFreq);
      const locked = sim.getLockedSignal();
      const reticleColor = locked
        ? locked.category === 'technosignature' && locked.beamVerified
          ? '#10B981'
          : '#FFB000'
        : '#38BDF8';

      if (rx >= plotLeft && rx <= w) {
        // Translucent lock band
        ctx.fillStyle = locked ? 'rgba(255, 176, 0, 0.12)' : 'rgba(56, 189, 248, 0.08)';
        const bwPx = locked ? Math.max(10, Math.min(48, (locked.bandwidth / (max - min)) * plotW)) : 12;
        ctx.fillRect(rx - bwPx / 2, plotTop, bwPx, plotH);

        // Crisp vertical crosshair line
        ctx.strokeStyle = reticleColor;
        ctx.lineWidth = locked ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(rx, plotTop);
        ctx.lineTo(rx, plotTop + plotH);
        ctx.stroke();

        // Top target diamond
        ctx.fillStyle = reticleColor;
        ctx.beginPath();
        ctx.moveTo(rx, plotTop + 8);
        ctx.lineTo(rx - 6, plotTop);
        ctx.lineTo(rx + 6, plotTop);
        ctx.closePath();
        ctx.fill();

        // Floating pill label near top of reticle
        const label = locked
          ? `LOCKED • ${sim.normToMhz(locked.currentFreq).toFixed(3)} MHz`
          : `${sim.normToMhz(sim.reticleFreq).toFixed(3)} MHz`;
        ctx.font = '700 11px "Space Mono", monospace';
        const textW = ctx.measureText(label).width;
        const pillW = textW + 16;
        const pillX = Math.max(plotLeft + 6, Math.min(w - pillW - 6, rx - pillW / 2));
        const pillY = plotTop + 12;
        ctx.fillStyle = 'rgba(7, 13, 26, 0.88)';
        ctx.strokeStyle = reticleColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, 22, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = locked ? '#FFC857' : '#E2E8F0';
        ctx.textAlign = 'left';
        ctx.fillText(label, pillX + 8, pillY + 15);
      }
    }

    // 8. Multi-Beam OFF-SOURCE Banner Overlay
    if (sim.beamCheckTimer > 0) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.fillRect(plotLeft, plotTop, plotW, plotH);
      ctx.fillStyle = 'rgba(7, 13, 26, 0.88)';
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 1.5;
      const bw = Math.min(310, plotW - 24);
      const bx = plotLeft + (plotW - bw) / 2;
      const by = plotTop + plotH - 42;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 30, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#10B981';
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MULTI-BEAM CHECK: POINTING OFF-SOURCE...', bx + bw / 2, by + 19);
    }

    // 9. Solar Static Storm Badge Overlay
    if (sim.screen === 'playing' && sim.stormIntensity > 0.25) {
      const warnText = sim.averagingOn
        ? 'SOLAR STORM — AVERAGING ACTIVE'
        : 'SOLAR STATIC STORM! ENABLE AVERAGING';
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      const tw = ctx.measureText(warnText).width + 24;
      const bx = plotLeft + plotW - tw - 12;
      const by = plotTop + 12;
      ctx.fillStyle = sim.averagingOn ? 'rgba(16, 185, 129, 0.22)' : 'rgba(244, 63, 94, 0.28)';
      ctx.strokeStyle = sim.averagingOn ? '#10B981' : '#F43F5E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = sim.averagingOn ? '#A7F3D0' : '#FDA4AF';
      ctx.textAlign = 'center';
      ctx.fillText(warnText, bx + tw / 2, by + 16);
    }

    // 10. Publish Flash Feedback
    if (this.publishFlash > 0) {
      ctx.save();
      ctx.strokeStyle = this.publishFlashColor;
      ctx.globalAlpha = this.publishFlash * 0.7;
      ctx.lineWidth = 4;
      ctx.strokeRect(plotLeft + 2, plotTop + 2, plotW - 4, plotH - 4);
      ctx.restore();
    }

    // 11. Bottom Live Oscilloscope / Instant Spectrum Strip
    const scopeTop = plotTop + plotH;
    ctx.fillStyle = '#091122';
    ctx.fillRect(plotLeft, scopeTop, plotW, SCOPE_H);
    ctx.strokeStyle = 'rgba(255, 176, 0, 0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plotLeft, scopeTop + 0.5);
    ctx.lineTo(w, scopeTop + 0.5);
    ctx.stroke();

    // Spectrum trace
    ctx.beginPath();
    ctx.moveTo(plotLeft, scopeTop + SCOPE_H - 4);
    for (let x = 0; x < BUF_W; x++) {
      const px = plotLeft + (x / (BUF_W - 1)) * plotW;
      const amp = Math.min(1, this.lastSpectrum[x]);
      const py = scopeTop + SCOPE_H - 6 - amp * (SCOPE_H - 14);
      ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#FFB000';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Subtle fill under spectrum curve
    ctx.lineTo(w, scopeTop + SCOPE_H - 4);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 176, 0, 0.14)';
    ctx.fill();

    // Reticle marker on scope
    if (sim.screen === 'playing') {
      const rx = freqToX(sim.reticleFreq);
      if (rx >= plotLeft && rx <= w) {
        ctx.strokeStyle = 'rgba(255, 200, 87, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rx, scopeTop);
        ctx.lineTo(rx, scopeTop + SCOPE_H);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#64748B';
    ctx.font = '700 9px "Space Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('LIVE', plotLeft - 6, scopeTop + 24);
    ctx.fillText('FFT', plotLeft - 6, scopeTop + 37);

    ctx.restore();
  }
}
