import type { MeteorologySim } from './simulation';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export class PlanetRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 640;
  private height = 400;
  private dpr = 1;
  private stars: Array<{ x: number; y: number; r: number; a: number }> = [];

  // Cached geometry for direct planet tap/drag interaction
  public cx = 320;
  public cy = 200;
  public radius = 140;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for planet-canvas');
    this.ctx = ctx;

    let seed = 4242;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: rand(),
        y: rand(),
        r: 0.6 + rand() * 1.4,
        a: 0.25 + rand() * 0.7,
      });
    }
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.round(rect.width);
    this.height = Math.round(rect.height);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.cx = this.width * 0.52;
    this.cy = this.height * 0.52;
    this.radius = Math.max(54, Math.min(this.width * 0.34, this.height * 0.4));
  }

  public screenXToLongitude(clientX: number): number | null {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const substellarX = this.cx - this.radius * 0.38;
    const eastEdgeX = this.cx + this.radius * 0.82;
    const norm = (x - substellarX) / (eastEdgeX - substellarX);
    return Math.round(clamp(norm * 60, 0, 60));
  }

  private longitudeToX(deg: number): number {
    const substellarX = this.cx - this.radius * 0.38;
    const eastEdgeX = this.cx + this.radius * 0.82;
    return substellarX + (clamp(deg, 0, 60) / 60) * (eastEdgeX - substellarX);
  }

  public render(sim: MeteorologySim): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = this.cx;
    const cy = this.cy;
    const r = this.radius;
    const t = sim.elapsed;

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Deep space backdrop
    ctx.fillStyle = '#030816';
    ctx.fillRect(0, 0, w, h);

    // Twinkling stars
    for (const st of this.stars) {
      const tw = 0.72 + 0.28 * Math.sin(t * 2.1 + st.x * 20);
      ctx.fillStyle = `rgba(175, 220, 255, ${(st.a * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Host star HD 189733 A corona glow on the left (substellar illumination)
    const starGlow = ctx.createRadialGradient(0, cy, r * 0.1, 0, cy, Math.max(w * 0.45, r * 2.2));
    starGlow.addColorStop(0, 'rgba(255, 190, 95, 0.34)');
    starGlow.addColorStop(0.35, 'rgba(255, 120, 40, 0.12)');
    starGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = starGlow;
    ctx.fillRect(0, 0, w, h);

    // 3. Outer cobalt atmospheric Rayleigh-scattering halo
    const scatterBoost = sim.activeTab === 'silicate' ? sim.getCobaltScatterPct() / 100 : 0.72;
    const haloGrad = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * (1.24 + scatterBoost * 0.16));
    haloGrad.addColorStop(0, `rgba(68, 178, 255, ${(0.42 + scatterBoost * 0.25).toFixed(3)})`);
    haloGrad.addColorStop(0.5, `rgba(22, 95, 235, ${(0.22 + scatterBoost * 0.14).toFixed(3)})`);
    haloGrad.addColorStop(1, 'rgba(6, 20, 60, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
    ctx.fill();

    // 4. Clipped Planet Sphere
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Base deep cobalt sphere gradient
    const baseGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.25, r * 0.12, cx, cy, r * 1.15);
    baseGrad.addColorStop(0, '#2a80ff');
    baseGrad.addColorStop(0.45, '#1246b5');
    baseGrad.addColorStop(0.82, '#092266');
    baseGrad.addColorStop(1, '#040e30');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Swirling cobalt silicate cloud bands (sinusoidal vector waves)
    const bandCount = 9;
    for (let i = 0; i < bandCount; i++) {
      const latNorm = ((i + 0.5) / bandCount) * 2 - 1;
      const bandY = cy + latNorm * r * 0.92;
      const bandH = (r * 0.22) * (1 - Math.abs(latNorm) * 0.35);
      const speed = (1.15 - Math.abs(latNorm) * 0.55) * (sim.surge.active ? 1.55 : 1.0);

      ctx.beginPath();
      for (let px = -r - 8; px <= r + 8; px += 10) {
        const wave =
          Math.sin(px * 0.032 - t * 2.2 * speed + i * 1.7) * (4 + (1 - Math.abs(latNorm)) * 5) +
          Math.cos(px * 0.018 - t * 1.3 * speed + i) * 3;
        const y = bandY + wave;
        if (px === -r - 8) ctx.moveTo(cx + px, y);
        else ctx.lineTo(cx + px, y);
      }
      ctx.lineWidth = bandH;
      ctx.strokeStyle =
        i % 2 === 0
          ? `rgba(72, 184, 255, ${(0.14 + scatterBoost * 0.1).toFixed(3)})`
          : 'rgba(10, 32, 98, 0.32)';
      ctx.stroke();
    }

    // Glowing shifted infrared thermal hotspot overlay
    const targetLon = sim.screen === 'playing' ? sim.getEffectiveTargetLongitude() : 34;
    const hotspotX = this.longitudeToX(targetLon);
    const hotspotR = r * (sim.surge.active ? 0.62 : 0.48);
    const heatGrad = ctx.createRadialGradient(hotspotX, cy, hotspotR * 0.08, hotspotX, cy, hotspotR);
    heatGrad.addColorStop(0, sim.surge.active ? 'rgba(255, 250, 220, 0.92)' : 'rgba(255, 236, 175, 0.78)');
    heatGrad.addColorStop(0.28, 'rgba(255, 148, 36, 0.64)');
    heatGrad.addColorStop(0.62, 'rgba(235, 52, 24, 0.34)');
    heatGrad.addColorStop(1, 'rgba(180, 20, 20, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = heatGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Supersonic molten-glass rain streaks whipping eastward
    ctx.globalCompositeOperation = 'lighter';
    for (const s of sim.streaks) {
      const sx = cx + s.x * r;
      const sy = cy + s.y * r;
      const slen = s.len * r;
      const nearHotspot = Math.max(0, 1 - Math.hypot(sx - hotspotX, sy - cy) / (r * 0.65));
      const g = ctx.createLinearGradient(sx, sy, sx + slen, sy);
      if (nearHotspot > 0.35 || s.warmth > 0.65) {
        g.addColorStop(0, 'rgba(255, 150, 40, 0)');
        g.addColorStop(0.7, `rgba(255, 188, 92, ${(s.alpha * 0.75).toFixed(3)})`);
        g.addColorStop(1, `rgba(255, 246, 215, ${(s.alpha * 0.95).toFixed(3)})`);
      } else {
        g.addColorStop(0, 'rgba(90, 200, 255, 0)');
        g.addColorStop(0.75, `rgba(130, 224, 255, ${(s.alpha * 0.65).toFixed(3)})`);
        g.addColorStop(1, `rgba(225, 248, 255, ${(s.alpha * 0.9).toFixed(3)})`);
      }
      ctx.strokeStyle = g;
      ctx.lineWidth = nearHotspot > 0.35 ? 2.1 : 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + slen, sy + Math.sin(t * 4 + s.y * 8) * 1.2);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';

    // Spherical day-night terminator shading on far right limb
    const shadeGrad = ctx.createRadialGradient(cx - r * 0.32, cy, r * 0.45, cx, cy, r * 1.05);
    shadeGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    shadeGrad.addColorStop(0.72, 'rgba(2, 8, 28, 0.22)');
    shadeGrad.addColorStop(1, 'rgba(2, 6, 20, 0.72)');
    ctx.fillStyle = shadeGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Subtle scientific lat/lon graticule
    ctx.strokeStyle = 'rgba(110, 195, 255, 0.16)';
    ctx.lineWidth = 1;
    // Equator line
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.stroke();
    // Tropics
    for (const f of [-0.42, 0.42]) {
      ctx.beginPath();
      ctx.moveTo(cx - r, cy + r * f);
      ctx.lineTo(cx + r, cy + r * f);
      ctx.stroke();
    }

    // Substellar meridian (0°) dashed cyan line
    const substellarX = this.longitudeToX(0);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(115, 225, 255, 0.68)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(substellarX, cy - r);
    ctx.lineTo(substellarX, cy + r);
    ctx.stroke();
    ctx.restore();

    // Eastward jet-stream flow chevrons along equator
    ctx.strokeStyle = 'rgba(255, 210, 120, 0.55)';
    ctx.lineWidth = 1.6;
    const chevPhase = (t * 48) % 28;
    for (let x = substellarX + chevPhase; x < hotspotX - 8; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x - 5, cy - 5);
      ctx.lineTo(x + 2, cy);
      ctx.lineTo(x - 5, cy + 5);
      ctx.stroke();
    }

    ctx.restore(); // End planet clip

    // 5. Crisp cobalt rim highlight
    ctx.strokeStyle = sim.surge.active
      ? 'rgba(255, 130, 60, 0.85)'
      : 'rgba(105, 205, 255, 0.68)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // 6. Thermal Surge Ripple Pulses
    for (const p of sim.pulseWaves) {
      const prog = p.age / p.maxAge;
      const waveR = r * (0.2 + prog * 1.25);
      const alpha = (1 - prog) * 0.85;
      ctx.strokeStyle = `rgba(255, 110, 42, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 3.5 * (1 - prog * 0.6);
      ctx.beginPath();
      ctx.arc(hotspotX, cy, waveR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 7. Gameplay telemetry markers (hidden on title screen for clean hero shot)
    if (sim.screen === 'playing') {
      // Substellar label
      ctx.font = '700 11px ChakraPetch, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8ce0ff';
      ctx.fillText('0° SUBSTAR', substellarX, cy - r - 8);

      // Player aiming reticle
      const reticleX = this.longitudeToX(sim.playerLongitude);
      const lockedClose = Math.abs(sim.playerLongitude - targetLon) <= 4;
      const retColor = lockedClose ? '#38e59d' : '#58d5ff';
      ctx.strokeStyle = retColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(reticleX, cy, 16, 0, Math.PI * 2);
      ctx.stroke();
      // Crosshair ticks
      ctx.beginPath();
      ctx.moveTo(reticleX - 24, cy);
      ctx.lineTo(reticleX - 11, cy);
      ctx.moveTo(reticleX + 11, cy);
      ctx.lineTo(reticleX + 24, cy);
      ctx.moveTo(reticleX, cy - 24);
      ctx.lineTo(reticleX, cy - 11);
      ctx.moveTo(reticleX, cy + 11);
      ctx.lineTo(reticleX, cy + 24);
      ctx.stroke();

      ctx.font = '400 11px SpaceMono, monospace';
      ctx.fillStyle = retColor;
      ctx.fillText(`+${sim.playerLongitude}°E`, reticleX, cy + 36);

      // Silicate altitude ring indicator when on Silicate tab
      if (sim.activeTab === 'silicate') {
        const altNorm = (sim.playerAltitudeKm - 15) / 100;
        const ringR = r + 6 + altNorm * 22;
        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = '#6fe2ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, -Math.PI * 0.35, Math.PI * 0.35);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }
}

export class PhaseCurveRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 400;
  private height = 110;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for phase-canvas');
    this.ctx = ctx;
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.round(rect.width);
    this.height = Math.round(rect.height);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  private phaseFlux(phase: number, shiftDeg: number, amp: number): number {
    // Eastward hotspot shift causes peak IR flux earlier than orbital phase 0.5
    const peakPhase = 0.5 - shiftDeg / 360;
    const cosVal = Math.cos((phase - peakPhase) * Math.PI * 2);
    return 0.24 + (0.5 + 0.5 * cosVal) * amp;
  }

  public render(sim: MeteorologySim): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const padL = 34;
    const padR = 12;
    const padT = 10;
    const padB = 22;
    const gw = Math.max(20, w - padL - padR);
    const gh = Math.max(20, h - padT - padB);

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.fillStyle = '#050d22';
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(90, 175, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const x = padL + (gw * i) / 4;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + gh);
      ctx.stroke();
    }
    for (let j = 0; j <= 2; j++) {
      const y = padT + (gh * j) / 2;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + gw, y);
      ctx.stroke();
    }

    // 0.5 Substellar reference vertical dashed line
    const midX = padL + gw * 0.5;
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(140, 210, 255, 0.4)';
    ctx.beginPath();
    ctx.moveTo(midX, padT);
    ctx.lineTo(midX, padT + gh);
    ctx.stroke();
    ctx.restore();

    const drawCurve = (shiftDeg: number, amp: number, color: string, dashed: boolean, lineW: number) => {
      ctx.save();
      if (dashed) ctx.setLineDash([4, 4]);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const ph = i / 80;
        const flux = this.phaseFlux(ph, shiftDeg, amp);
        const x = padL + ph * gw;
        const y = padT + gh * (1 - clamp(flux, 0, 1));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    // 1. No-wind reference curve (dashed muted blue)
    drawCurve(0, 0.62, 'rgba(130, 185, 235, 0.42)', true, 1.3);

    // 2. Observed HD 189733b shifted curve (glowing thermal amber-orange)
    const obsLon = sim.getEffectiveTargetLongitude();
    const obsAmp = 0.42 + ((sim.getEffectiveTargetWindKmh() - 4000) / 6500) * 0.3;
    drawCurve(obsLon, obsAmp, sim.surge.active ? '#ff4f2e' : '#ff9c2a', false, 2.5);

    // 3. Player decoded model curve (bright cyan)
    const plAmp = 0.42 + ((sim.playerWindKmh - 4000) / 6500) * 0.3;
    drawCurve(sim.playerLongitude, plAmp, '#49e0ff', false, 2.0);

    // Labels
    ctx.font = '400 10px SpaceMono, monospace';
    ctx.fillStyle = '#9bc0e8';
    ctx.textAlign = 'center';
    ctx.fillText('0.0', padL, h - 6);
    ctx.fillText('0.5 (Substar)', midX, h - 6);
    ctx.fillText('1.0', padL + gw, h - 6);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ff9c2a';
    ctx.fillText('■ Observed', padL + 4, padT + 11);
    ctx.fillStyle = '#49e0ff';
    ctx.fillText('■ Your Model', padL + 84, padT + 11);

    ctx.restore();
  }
}

export class SpectrometerRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 320;
  private height = 115;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for spec-canvas');
    this.ctx = ctx;
  }

  public resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.round(rect.width);
    this.height = Math.round(rect.height);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  private evalSpectrum(xNorm: number, bands: [number, number, number]): number {
    // 3 Gaussian peaks at normalized positions 0.22 (2.4um), 0.52 (4.5um), 0.82 (8.0um)
    const p0 = (bands[0] / 100) * Math.exp(-Math.pow((xNorm - 0.22) / 0.13, 2));
    const p1 = (bands[1] / 100) * Math.exp(-Math.pow((xNorm - 0.52) / 0.14, 2));
    const p2 = (bands[2] / 100) * Math.exp(-Math.pow((xNorm - 0.82) / 0.15, 2));
    return clamp(0.12 + (p0 + p1 + p2) * 0.82, 0.08, 0.98);
  }

  public render(sim: MeteorologySim): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const padL = 10;
    const padR = 10;
    const padT = 18;
    const padB = 18;
    const gw = Math.max(20, w - padL - padR);
    const gh = Math.max(20, h - padT - padB);

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.fillStyle = '#040b1d';
    ctx.fillRect(0, 0, w, h);

    // Wavelength band guide markers
    const centers = [
      { pos: 0.22, label: '2.4µm' },
      { pos: 0.52, label: '4.5µm' },
      { pos: 0.82, label: '8.0µm' },
    ];
    ctx.font = '400 10px SpaceMono, monospace';
    ctx.textAlign = 'center';
    for (const c of centers) {
      const cx = padL + c.pos * gw;
      ctx.strokeStyle = 'rgba(100, 185, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, padT);
      ctx.lineTo(cx, padT + gh);
      ctx.stroke();
      ctx.fillStyle = '#8db4db';
      ctx.fillText(c.label, cx, h - 4);
    }

    const targetBands = sim.getEffectiveTargetSpec();

    // Target thermal infrared signature (filled amber glow)
    ctx.beginPath();
    ctx.moveTo(padL, padT + gh);
    for (let i = 0; i <= 70; i++) {
      const xn = i / 70;
      const val = this.evalSpectrum(xn, targetBands);
      const x = padL + xn * gw;
      const y = padT + gh * (1 - val);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(padL + gw, padT + gh);
    ctx.closePath();
    const fillG = ctx.createLinearGradient(0, padT, 0, padT + gh);
    fillG.addColorStop(0, sim.surge.active ? 'rgba(255, 72, 36, 0.45)' : 'rgba(255, 162, 42, 0.38)');
    fillG.addColorStop(1, 'rgba(255, 90, 20, 0.04)');
    ctx.fillStyle = fillG;
    ctx.fill();

    // Target stroke
    ctx.strokeStyle = sim.surge.active ? '#ff5733' : '#ffa233';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 70; i++) {
      const xn = i / 70;
      const val = this.evalSpectrum(xn, targetBands);
      const x = padL + xn * gw;
      const y = padT + gh * (1 - val);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Player calibrated trace (bright cyan)
    ctx.strokeStyle = '#4be3ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 70; i++) {
      const xn = i / 70;
      const val = this.evalSpectrum(xn, sim.playerSpec);
      const x = padL + xn * gw;
      const y = padT + gh * (1 - val);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.restore();
  }
}
