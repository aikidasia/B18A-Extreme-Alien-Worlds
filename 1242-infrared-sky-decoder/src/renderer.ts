import { BANDS, MISSIONS, MOLECULES } from './data';
import { evaluateLiveSpectrum, evaluateMoleculeTemplate } from './spectrum';
import type { ExoplanetMission, GameState } from './types';

interface LoadedArt {
  starfield: HTMLImageElement | null;
  surface: HTMLImageElement | null;
  haze: HTMLImageElement | null;
  telescope: HTMLImageElement | null;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export class ScopeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private art: LoadedArt = {
    starfield: null,
    surface: null,
    haze: null,
    telescope: null,
  };
  private width = 960;
  private height = 540;
  private dpr = 1;
  private scrollX = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
  }

  async loadArt(): Promise<void> {
    const [starfield, surface, haze, telescope] = await Promise.all([
      loadImage('assets/backgrounds/space_starfield.png'),
      loadImage('assets/backgrounds/exoplanet_surface.png'),
      loadImage('assets/backgrounds/haze_clouds.png'),
      loadImage('assets/sprites/telescope_scope.png'),
    ]);
    this.art = { starfield, surface, haze, telescope };
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w !== this.width || h !== this.height || dpr !== this.dpr) {
      this.width = w;
      this.height = h;
      this.dpr = dpr;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }
  }

  render(state: GameState, dt: number): void {
    this.resize();
    if (!state.paused) {
      this.scrollX += dt * 26;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const W = this.width;
    const H = this.height;
    const mission = MISSIONS[state.missionIndex] ?? MISSIONS[0];

    // Split canvas into Upper Atmospheric Cutaway (48%) and Lower Oscilloscope (52%)
    const splitY = Math.round(H * 0.48);

    // Clear dark obsidian background
    ctx.fillStyle = '#050a12';
    ctx.fillRect(0, 0, W, H);

    // 1. Draw Upper Atmospheric Cutaway Scope
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, splitY);
    ctx.clip();
    this.drawAtmosphericCutaway(ctx, W, splitY, mission, state);
    ctx.restore();

    // Crisp divider bar between cutaway and oscilloscope
    const divGrad = ctx.createLinearGradient(0, splitY - 2, W, splitY + 2);
    divGrad.addColorStop(0, '#132742');
    divGrad.addColorStop(0.5, BANDS[state.band].color);
    divGrad.addColorStop(1, '#132742');
    ctx.fillStyle = divGrad;
    ctx.fillRect(0, splitY - 1, W, 2);

    // 2. Draw Lower Transmission Spectrum Oscilloscope
    ctx.save();
    ctx.translate(0, splitY);
    ctx.beginPath();
    ctx.rect(0, 0, W, H - splitY);
    ctx.clip();
    this.drawOscilloscope(ctx, W, H - splitY, mission, state);
    ctx.restore();

    // Subtle match/miss feedback edge glow
    if (state.matchFlashTimer > 0) {
      ctx.strokeStyle = state.matchFlashColor;
      ctx.globalAlpha = Math.min(0.85, state.matchFlashTimer * 1.6);
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W - 6, H - 6);
      ctx.globalAlpha = 1;
    } else if (state.missFlashTimer > 0) {
      ctx.strokeStyle = '#ff4d6d';
      ctx.globalAlpha = Math.min(0.85, state.missFlashTimer * 1.8);
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W - 6, H - 6);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  private drawAtmosphericCutaway(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    mission: ExoplanetMission,
    state: GameState,
  ): void {
    const t = state.elapsedTime;
    const bandCfg = BANDS[state.band];
    const hazeAlpha = state.hazeOpacityVisual;

    // Deep space starfield backdrop
    if (this.art.starfield) {
      const img = this.art.starfield;
      const scale = Math.max(W / img.width, H / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, 0, (H - dh) * 0.5, dw, dh);
    } else {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#091426');
      bg.addColorStop(1, '#040810');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }

    // Host star flare corona on far left edge
    const flareBoost =
      state.flarePhase === 'active'
        ? 1.7
        : state.flarePhase === 'warning'
          ? 1.15 + 0.25 * Math.sin(t * 14)
          : 0.75 + 0.08 * Math.sin(t * 2.4);
    const starRadius = Math.max(85, H * 0.62) * flareBoost;
    const starGrad = ctx.createRadialGradient(0, H * 0.45, 6, 0, H * 0.45, starRadius);
    if (state.flarePhase === 'active') {
      starGrad.addColorStop(0, 'rgba(255, 252, 230, 0.98)');
      starGrad.addColorStop(0.35, 'rgba(255, 192, 68, 0.75)');
      starGrad.addColorStop(1, 'rgba(255, 110, 40, 0)');
    } else if (state.flarePhase === 'warning') {
      starGrad.addColorStop(0, 'rgba(255, 240, 190, 0.92)');
      starGrad.addColorStop(0.4, 'rgba(255, 165, 50, 0.52)');
      starGrad.addColorStop(1, 'rgba(255, 120, 40, 0)');
    } else {
      starGrad.addColorStop(0, 'rgba(255, 232, 178, 0.85)');
      starGrad.addColorStop(0.4, 'rgba(255, 180, 88, 0.28)');
      starGrad.addColorStop(1, 'rgba(255, 160, 70, 0)');
    }
    ctx.fillStyle = starGrad;
    ctx.fillRect(0, 0, starRadius * 1.1, H);

    // Scrolling exoplanet surface/ocean/volcanic horizon layer
    if (this.art.surface) {
      const img = this.art.surface;
      const targetH = Math.max(H * 0.82, 140);
      const scale = targetH / img.height;
      const tileW = Math.max(1, img.width * scale);
      const offset = (this.scrollX * 0.55) % tileW;
      const yPos = H - targetH * 0.86;
      // Surface becomes crisper/brighter as infrared cuts through the haze
      ctx.save();
      ctx.globalAlpha = 0.52 + (1 - hazeAlpha) * 0.48;
      for (let x = -offset; x < W; x += tileW) {
        ctx.drawImage(img, x, yPos, tileW + 1, targetH);
      }
      ctx.restore();
    }

    // Rising molecular vapor plumes from lower atmosphere (revealed in IR!)
    const plumeVisibility = Math.max(0.08, 1 - hazeAlpha * 0.92);
    ctx.save();
    for (let i = 0; i < mission.targetMolecules.length; i++) {
      const molId = mission.targetMolecules[i];
      const mol = MOLECULES[molId];
      const matched = state.matchedMolecules.includes(molId);
      const count = 4;
      for (let j = 0; j < count; j++) {
        const seed = i * 17 + j * 31;
        const px =
          ((seed * 137 + this.scrollX * (0.45 + i * 0.08)) % (W * 0.78)) + W * 0.06;
        const cycle = (t * 0.28 + j * 0.25 + i * 0.13) % 1;
        const py = H * 0.92 - cycle * H * 0.58;
        const r = 10 + cycle * 24;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, r);
        grad.addColorStop(0, mol.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha =
          Math.sin(cycle * Math.PI) * plumeVisibility * (matched ? 0.52 : 0.34);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Starlight transmission beams passing through atmosphere to telescope on right
    const scopeX = W - Math.min(110, W * 0.14);
    const scopeY = H * 0.42;
    ctx.save();
    const rayCount = 5;
    for (let r = 0; r < rayCount; r++) {
      const yStart = H * (0.22 + r * 0.13);
      const waveAmp = state.band === 'optical' ? 2.5 : state.band === 'near_ir' ? 5.5 : 9;
      const waveFreq = state.band === 'optical' ? 0.09 : state.band === 'near_ir' ? 0.05 : 0.028;

      ctx.beginPath();
      const beamEndX =
        state.band === 'optical' ? W * (0.42 + (r % 2) * 0.12) : scopeX - 24;
      for (let x = 10; x <= beamEndX; x += 12) {
        const frac = x / Math.max(1, beamEndX);
        const yBase = yStart + (scopeY - yStart) * frac * 0.45;
        const y = yBase + Math.sin(x * waveFreq - t * 6 + r) * waveAmp;
        if (x === 10) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        state.flarePhase === 'active' && !state.shieldActive
          ? 'rgba(255, 240, 150, 0.85)'
          : bandCfg.rayColor;
      ctx.lineWidth = state.flarePhase === 'active' ? 2.6 : 1.5;
      ctx.stroke();
    }
    ctx.restore();

    // High-altitude silicate haze cloud deck — physically fades transparent in Near-IR & Mid-IR!
    if (this.art.haze) {
      const img = this.art.haze;
      const targetH = Math.max(H * 0.78, 130);
      const scale = targetH / img.height;
      const tileW = Math.max(1, img.width * scale);
      const speed = state.hazeBankActive ? 1.55 : 0.85;
      const offset = (this.scrollX * speed) % tileW;
      const yPos = H * 0.08;

      ctx.save();
      ctx.globalAlpha = Math.max(0.07, Math.min(0.98, hazeAlpha));
      for (let x = -offset; x < W; x += tileW) {
        ctx.drawImage(img, x, yPos, tileW + 1, targetH);
      }

      // Extra dense rolling silicate bank tint when Haze Bank hazard is active
      if (state.hazeBankActive) {
        ctx.globalAlpha = Math.max(0.12, hazeAlpha * 0.62);
        const bankGrad = ctx.createLinearGradient(0, yPos, 0, yPos + targetH * 0.85);
        bankGrad.addColorStop(0, 'rgba(180, 130, 75, 0)');
        bankGrad.addColorStop(0.5, 'rgba(205, 148, 82, 0.55)');
        bankGrad.addColorStop(1, 'rgba(120, 90, 65, 0)');
        ctx.fillStyle = bankGrad;
        ctx.fillRect(0, yPos, W, targetH * 0.85);
      }
      ctx.restore();
    }

    // Space Telescope sprite on right edge peering through the atmosphere
    if (this.art.telescope) {
      const bob = Math.sin(t * 1.9) * 3.5;
      const size = Math.max(58, Math.min(112, H * 0.44));
      ctx.save();
      ctx.drawImage(
        this.art.telescope,
        scopeX - size * 0.5,
        scopeY - size * 0.5 + bob,
        size,
        size,
      );

      // Flare Attenuator Shield arc in front of telescope
      if (state.shieldActive) {
        ctx.strokeStyle = '#38f6ff';
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#38f6ff';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(scopeX - size * 0.15, scopeY + bob, size * 0.56, Math.PI * 0.62, Math.PI * 1.38);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    }

    // Crisp scope altitude markers on left edge (desktop / larger screens)
    if (W >= 680 && H >= 150) {
      ctx.save();
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = 'rgba(220, 240, 255, 0.85)';
      ctx.fillText('UPPER HAZE DECK', 14, Math.round(H * 0.36));
      ctx.fillText('LOWER TROPOSPHERE', 14, Math.round(H * 0.78));
      ctx.restore();
    }

    // Top-right band & cloud transparency readout pill inside cutaway
    const clarityPct = Math.round((1 - hazeAlpha) * 100);
    const pillText = `${bandCfg.label.toUpperCase()} (${bandCfg.rangeLabel})  •  CLOUD CLARITY ${clarityPct}%`;
    ctx.save();
    ctx.font = '700 11px "Space Mono", monospace';
    const textW = ctx.measureText(pillText).width;
    const pillW = Math.min(W - 24, textW + 22);
    const pillX = W - pillW - 12;
    const pillY = 10;
    ctx.fillStyle = 'rgba(6, 13, 24, 0.82)';
    ctx.strokeStyle = bandCfg.color;
    ctx.lineWidth = 1.2;
    this.roundRect(ctx, pillX, pillY, pillW, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#eaf6ff';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, pillX + 11, pillY + 12.5, pillW - 18);
    ctx.restore();
  }

  private drawOscilloscope(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    mission: ExoplanetMission,
    state: GameState,
  ): void {
    const bandCfg = BANDS[state.band];
    const t = state.elapsedTime;

    // Subtle dark-spectrograph panel background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#07111e');
    bg.addColorStop(1, '#040912');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const padLeft = W < 500 ? 34 : 52;
    const padRight = 32;
    const padTop = 28;
    const padBottom = 30;
    const plotW = Math.max(120, W - padLeft - padRight);
    const plotH = Math.max(70, H - padTop - padBottom);

    // Oscilloscope grid
    ctx.save();
    ctx.strokeStyle = 'rgba(72, 136, 194, 0.16)';
    ctx.lineWidth = 1;
    const hLines = 4;
    for (let i = 0; i <= hLines; i++) {
      const y = padTop + (plotH * i) / hLines;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();
    }

    const vLines = W < 480 ? 5 : 8;
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(154, 192, 224, 0.72)';
    ctx.textAlign = 'center';
    for (let i = 0; i <= vLines; i++) {
      const frac = i / vLines;
      const x = padLeft + plotW * frac;
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, padTop + plotH);
      ctx.stroke();

      const um = bandCfg.minUm + (bandCfg.maxUm - bandCfg.minUm) * frac;
      ctx.fillText(`${um.toFixed(1)} μm`, x, padTop + plotH + 16);
    }

    // Y-axis label
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(154, 192, 224, 0.65)';
    ctx.fillText('HIGH', padLeft - 6, padTop + 8);
    ctx.fillText('FLAT', padLeft - 6, padTop + plotH - 2);

    // Oscilloscope header label
    ctx.textAlign = 'left';
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#c8e4ff';
    ctx.fillText('LIVE TRANSMISSION SPECTRUM  (ABSORPTION DEPTH)', padLeft, 17);

    // If calibration is low, show warning badge inside oscilloscope
    if (state.calibration < 70) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffb74d';
      ctx.fillText(
        `DRIFT NOISE • CALIBRATION ${Math.round(state.calibration)}%`,
        padLeft + plotW,
        17,
      );
    } else if (state.band === 'optical') {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('FLAT CLOUD LINE — SWITCH TO IR!', padLeft + plotW, 17);
    }
    ctx.restore();

    const samples = Math.min(240, Math.max(120, Math.floor(plotW / 3)));

    // 1. Draw Dotted Reference Template Overlay when a molecule is selected
    if (state.selectedMolecule) {
      const mol = MOLECULES[state.selectedMolecule];
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const frac = i / samples;
        const um = bandCfg.minUm + (bandCfg.maxUm - bandCfg.minUm) * frac;
        const val = 0.24 + evaluateMoleculeTemplate(mol.id, um) * 0.68;
        const x = padLeft + frac * plotW;
        const y = padTop + (1 - val) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = mol.color;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 5]);
      ctx.globalAlpha = 0.92;
      ctx.stroke();
      ctx.setLineDash([]);

      // Label template peaks that fall inside this band
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      for (const peak of mol.peaks) {
        if (peak.wavelengthUm >= bandCfg.minUm && peak.wavelengthUm <= bandCfg.maxUm) {
          const frac = (peak.wavelengthUm - bandCfg.minUm) / (bandCfg.maxUm - bandCfg.minUm);
          const x = padLeft + frac * plotW;
          const y = padTop + (1 - (0.24 + peak.strength * 0.68)) * plotH - 8;
          ctx.fillStyle = mol.color;
          ctx.fillText(`${mol.formula} ${peak.wavelengthUm.toFixed(1)}μm`, x, Math.max(padTop + 10, y));
        }
      }
      ctx.restore();
    }

    // 2. Draw Live Transmission Spectrum Curve
    ctx.save();
    ctx.beginPath();
    let firstX = padLeft;
    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const um = bandCfg.minUm + (bandCfg.maxUm - bandCfg.minUm) * frac;
      const val = evaluateLiveSpectrum(mission, state, um, t);
      const x = padLeft + frac * plotW;
      const y = padTop + (1 - val) * plotH;
      if (i === 0) {
        firstX = x;
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    // Glow stroke
    const isFlareFlood = state.flarePhase === 'active' && !state.shieldActive;
    ctx.strokeStyle = isFlareFlood ? '#ffe066' : bandCfg.color;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = isFlareFlood ? '#ffae00' : bandCfg.color;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Soft phosphor area fill under curve
    ctx.lineTo(padLeft + plotW, padTop + plotH);
    ctx.lineTo(firstX, padTop + plotH);
    ctx.closePath();
    const fillGrad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
    fillGrad.addColorStop(0, isFlareFlood ? 'rgba(255, 210, 80, 0.32)' : 'rgba(99, 210, 255, 0.20)');
    fillGrad.addColorStop(1, 'rgba(9, 20, 38, 0.02)');
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    // 3. Animated subtle oscilloscope sweep bar
    const sweepFrac = (t * 0.24) % 1;
    const sweepX = padLeft + sweepFrac * plotW;
    ctx.save();
    const sweepGrad = ctx.createLinearGradient(sweepX - 24, 0, sweepX + 2, 0);
    sweepGrad.addColorStop(0, 'rgba(99, 210, 255, 0)');
    sweepGrad.addColorStop(1, 'rgba(255, 255, 255, 0.16)');
    ctx.fillStyle = sweepGrad;
    ctx.fillRect(Math.max(padLeft, sweepX - 24), padTop, 26, plotH);
    ctx.restore();

    // 4. Pin already-matched molecules on the graph
    ctx.save();
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.textAlign = 'center';
    for (const molId of state.matchedMolecules) {
      const mol = MOLECULES[molId];
      for (const peak of mol.peaks) {
        if (peak.wavelengthUm >= bandCfg.minUm && peak.wavelengthUm <= bandCfg.maxUm) {
          const frac = (peak.wavelengthUm - bandCfg.minUm) / (bandCfg.maxUm - bandCfg.minUm);
          const x = padLeft + frac * plotW;
          const val = evaluateLiveSpectrum(mission, state, peak.wavelengthUm, t);
          const y = padTop + (1 - val) * plotH;
          ctx.fillStyle = mol.color;
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#06101c';
          ctx.fillRect(x - 16, Math.max(padTop + 2, y - 22), 32, 14);
          ctx.strokeStyle = mol.color;
          ctx.lineWidth = 1;
          ctx.strokeRect(x - 16, Math.max(padTop + 2, y - 22), 32, 14);
          ctx.fillStyle = mol.color;
          ctx.fillText(`✓${mol.formula}`, x, Math.max(padTop + 12, y - 12));
          break; // One clean badge per matched molecule in view
        }
      }
    }
    ctx.restore();

    // 5. Pulsing Anomaly Detector / Hint Wizard Reticle
    if (state.hintActive && state.activeHint && !state.activeHint.needsBandSwitch) {
      const um = state.activeHint.peakWavelengthUm;
      if (um >= bandCfg.minUm && um <= bandCfg.maxUm) {
        const frac = (um - bandCfg.minUm) / (bandCfg.maxUm - bandCfg.minUm);
        const x = padLeft + frac * plotW;
        const val = evaluateLiveSpectrum(mission, state, um, t);
        const y = padTop + (1 - val) * plotH;
        const pulse = 10 + Math.sin(t * 7) * 4;
        ctx.save();
        ctx.strokeStyle = '#4ef2b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = '700 10px "Space Mono", monospace';
        ctx.fillStyle = '#4ef2b8';
        ctx.textAlign = 'center';
        ctx.fillText(`ANOMALY ${um.toFixed(1)}μm`, x, Math.max(padTop + 12, y - pulse - 6));
        ctx.restore();
      }
    }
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
