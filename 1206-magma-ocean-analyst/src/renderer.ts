import { BAND_ORDER, BANDS } from './data/science';
import { ECLIPSE_END, ECLIPSE_START, ORBIT_HOURS, ObservatorySimulation } from './simulation';

export interface LoadedAssets {
  backdrop: HTMLImageElement;
  star: HTMLImageElement;
  planet: HTMLImageElement;
  jwst: HTMLImageElement;
}

interface TwinkleStar {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
}

export class ObservatoryRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private assets: LoadedAssets;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private stars: TwinkleStar[] = [];

  constructor(canvas: HTMLCanvasElement, assets: LoadedAssets) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not acquire 2D canvas context');
    this.ctx = context;
    this.assets = assets;
    this.initStarfield();
    this.resize();
  }

  private initStarfield(): void {
    this.stars = [];
    for (let i = 0; i < 64; i++) {
      this.stars.push({
        x: ((i * 73.13) % 100) / 100,
        y: ((i * 41.77 + 19) % 100) / 100,
        r: 0.7 + (i % 3) * 0.55,
        speed: 1.2 + (i % 5) * 0.5,
        phase: i * 1.1,
      });
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
  }

  render(sim: ObservatorySimulation): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const w = this.width;
    const h = this.height;
    const isPortrait = h > w * 1.05;
    const isShort = h < 480;

    // 1. Deep space backdrop (cover fit)
    this.drawBackdrop(ctx, w, h, sim.time);

    // Measure actual HUD & Dock heights so canvas elements never collide on any viewport
    const topHudEl = document.getElementById('top-hud');
    const dockEl = document.getElementById('control-dock');
    const measuredTop = topHudEl ? topHudEl.getBoundingClientRect().bottom + 8 : (isShort ? 58 : isPortrait ? 148 : 78);
    const measuredBottom = dockEl ? Math.max(0, h - dockEl.getBoundingClientRect().top) + 8 : (isShort ? 82 : isPortrait ? 230 : 96);

    const topSafe = sim.screen === 'title' ? 24 : Math.min(h * 0.28, Math.max(48, measuredTop));
    const bottomSafe = sim.screen === 'title' ? 24 : Math.min(h * 0.36, Math.max(64, measuredBottom));
    const usableH = Math.max(120, h - topSafe - bottomSafe);

    const chartH = Math.max(72, Math.min(isShort ? 86 : 176, usableH * (isPortrait ? 0.35 : 0.36)));
    const chartY = h - bottomSafe - chartH - 4;
    const orbitTop = topSafe;
    const orbitBottom = Math.max(orbitTop + 72, chartY - 8);
    const orbitCenterY = (orbitTop + orbitBottom) * 0.5;
    const orbitCenterX = w * (isPortrait ? 0.52 : 0.55);

    // 2. Orbital Observatory View
    this.drawOrbitalSystem(ctx, sim, orbitCenterX, orbitCenterY, w, Math.max(72, orbitBottom - orbitTop), isPortrait);

    // 3. Pulsing Star Icon + Glowing Warning Ring & Orbit Clock
    if (sim.screen !== 'title') {
      this.drawEclipseAlertWidget(ctx, sim, w, orbitTop, isPortrait);
    }

    // 4. Live Side-Scrolling Secondary-Eclipse Thermal Light-Curve Chart
    if (sim.screen !== 'title') {
      const marginX = isPortrait ? 10 : 18;
      this.drawLightCurveChart(ctx, sim, marginX, chartY, w - marginX * 2, chartH, isPortrait);
    }

    // Subtle screen flash on capture or gentle error
    if (sim.captureFlash > 0.01) {
      ctx.fillStyle = `rgba(77, 226, 255, ${sim.captureFlash * 0.14})`;
      ctx.fillRect(0, 0, w, h);
    } else if (sim.errorFlash > 0.01) {
      ctx.fillStyle = `rgba(255, 107, 43, ${sim.errorFlash * 0.14})`;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
    ctx.fillStyle = '#0b0718';
    ctx.fillRect(0, 0, w, h);

    const img = this.assets.backdrop;
    if (img.complete && img.naturalWidth > 0) {
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.globalAlpha = 0.92;
      ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      ctx.globalAlpha = 1;
    }

    // Subtle twinkling stars
    for (const s of this.stars) {
      const alpha = 0.28 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(240, 232, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawOrbitalSystem(
    ctx: CanvasRenderingContext2D,
    sim: ObservatorySimulation,
    cx: number,
    cy: number,
    w: number,
    stageH: number,
    isPortrait: boolean
  ): void {
    const safeStageH = Math.max(72, stageH);
    const rx = Math.max(48, Math.min(w * (isPortrait ? 0.36 : 0.28), safeStageH * 1.05, 310));
    const ry = Math.max(18, Math.min(safeStageH * 0.27, rx * 0.34, 92));

    const starRadius = Math.max(24, Math.min(safeStageH * 0.25, w * 0.08, 72));
    const planetRadius = Math.max(14, Math.min(starRadius * 0.44, 30));

    // Orbit angle: phase 0.5 = behind star (top-back), phase 0.0 = in front (bottom-front)
    const angle = (sim.phase - 0.5) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(angle) * rx;
    const py = cy + Math.sin(angle) * ry;
    const isBehindStar = Math.sin(angle) < 0;

    // Draw full orbit ellipse track
    ctx.save();
    ctx.strokeStyle = 'rgba(179, 136, 255, 0.32)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Highlight Secondary Eclipse Zone arc behind the star
    const aStart = (ECLIPSE_START - 0.5) * Math.PI * 2 - Math.PI / 2;
    const aEnd = (ECLIPSE_END - 0.5) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = sim.eclipseActive ? '#ff9f1c' : 'rgba(255, 138, 61, 0.55)';
    ctx.lineWidth = sim.eclipseActive ? 5 : 3;
    ctx.shadowColor = '#ff6b2b';
    ctx.shadowBlur = sim.eclipseActive ? 16 : 8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, aStart, aEnd);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Label for Secondary Eclipse zone (placed clear of planet body)
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = sim.eclipseActive ? '#ffd166' : 'rgba(255, 200, 140, 0.85)';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(10, 5, 24, 0.9)';
    ctx.shadowBlur = 6;
    ctx.fillText('SECONDARY ECLIPSE ZONE', cx, cy - ry - 30);
    ctx.shadowBlur = 0;
    ctx.restore();

    // JWST Observatory + Starlight / Prism Beam on the left
    const jwstX = Math.max(54, cx - rx - (isPortrait ? 18 : 95));
    const jwstY = isPortrait ? cy + ry + 32 : cy + 12;
    this.drawJWSTAndPrism(ctx, sim, jwstX, jwstY, cx, cy, isPortrait);

    // Depth-sorted Star & Tidally Locked Magma Planet
    if (isBehindStar) {
      this.drawMagmaPlanet(ctx, sim, px, py, cx, cy, planetRadius, true);
      this.drawHostStar(ctx, sim, cx, cy, starRadius);
    } else {
      this.drawHostStar(ctx, sim, cx, cy, starRadius);
      this.drawMagmaPlanet(ctx, sim, px, py, cx, cy, planetRadius, false);
    }
  }

  private drawHostStar(
    ctx: CanvasRenderingContext2D,
    sim: ObservatorySimulation,
    cx: number,
    cy: number,
    radius: number
  ): void {
    const pulse = 1 + Math.sin(sim.time * 2.8) * 0.03 + sim.flarePulse * 0.08;
    const r = radius * pulse;

    // Radiant plasma corona glow
    const grad = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r * 2.15);
    grad.addColorStop(0, 'rgba(255, 224, 130, 0.75)');
    grad.addColorStop(0.42, 'rgba(255, 118, 38, 0.34)');
    grad.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.15, 0, Math.PI * 2);
    ctx.fill();

    // Stellar interference flare rings when active
    if (sim.currentMission.interferenceLevel > 0.35) {
      const waveR = r * (1.15 + ((sim.time * 0.65) % 1) * 0.9);
      const waveAlpha = (1 - ((sim.time * 0.65) % 1)) * 0.35 * sim.currentMission.interferenceLevel;
      ctx.strokeStyle = `rgba(255, 179, 71, ${waveAlpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
      ctx.stroke();
    }

    const starImg = this.assets.star;
    if (starImg.complete && starImg.naturalWidth > 0) {
      const drawSize = r * 3.25;
      ctx.drawImage(starImg, cx - drawSize * 0.5, cy - drawSize * 0.5, drawSize, drawSize);
    } else {
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#fff0cc';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(10, 5, 24, 0.95)';
    ctx.shadowBlur = 6;
    ctx.fillText('55 CANCRI A', cx, cy + radius + 28);
    ctx.restore();
  }

  private drawMagmaPlanet(
    ctx: CanvasRenderingContext2D,
    sim: ObservatorySimulation,
    px: number,
    py: number,
    starX: number,
    starY: number,
    radius: number,
    isBehind: boolean
  ): void {
    ctx.save();
    // Slight perspective scale based on front vs back
    const depthScale = isBehind ? 0.88 : 1.08;
    const r = radius * depthScale;

    // Soft lava glow aura around sunlit hemisphere
    const aura = ctx.createRadialGradient(px, py, r * 0.2, px, py, r * 1.9);
    aura.addColorStop(0, 'rgba(255, 118, 43, 0.45)');
    aura.addColorStop(1, 'rgba(255, 107, 43, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(px, py, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Rotate so the planet's molten right hemisphere ALWAYS faces the star (tidally locked!)
    const angleToStar = Math.atan2(starY - py, starX - px);
    ctx.translate(px, py);
    ctx.rotate(angleToStar);

    const planetImg = this.assets.planet;
    if (planetImg.complete && planetImg.naturalWidth > 0) {
      // Planet body in 512x512 canvas is ~320px centered slightly lower (y0=188 -> center ~348? Wait: 188+160=348 vs 256)
      // Let's draw centered around the planet's actual sprite center (x=256, y=348 -> offset dy)
      const drawSize = r * 3.15;
      const offsetY = -drawSize * ((348 - 256) / 512);
      ctx.drawImage(planetImg, -drawSize * 0.5, -drawSize * 0.5 + offsetY, drawSize, drawSize);
    } else {
      ctx.fillStyle = '#ff6b2b';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle animated silicate vapor plume glow on the sunlit limb
    const plumeAlpha = 0.25 + 0.2 * Math.sin(sim.time * 3.4);
    ctx.strokeStyle = `rgba(255, 222, 173, ${plumeAlpha.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.08, -0.75, 0.75);
    ctx.stroke();

    ctx.restore();

    // Label 55 Cancri e cleanly below planet when not occluded
    if (!sim.eclipseActive) {
      ctx.font = '700 11px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#ffb347';
      ctx.textAlign = 'center';
      ctx.fillText('55 Cancri e', px, py + r + 15);
    }
  }

  private drawJWSTAndPrism(
    ctx: CanvasRenderingContext2D,
    sim: ObservatorySimulation,
    jx: number,
    jy: number,
    starX: number,
    starY: number,
    isPortrait: boolean
  ): void {
    // Incoming infrared starlight beam from 55 Cancri system to JWST
    ctx.save();
    const beamGrad = ctx.createLinearGradient(starX, starY, jx, jy);
    beamGrad.addColorStop(0, 'rgba(255, 190, 92, 0.04)');
    beamGrad.addColorStop(0.6, 'rgba(255, 190, 92, 0.22)');
    beamGrad.addColorStop(1, 'rgba(255, 224, 140, 0.52)');
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = sim.eclipseActive ? 2.5 : 4;
    ctx.beginPath();
    ctx.moveTo(starX - 40, starY);
    ctx.lineTo(jx + 16, jy - 4);
    ctx.stroke();

    // Draw JWST sprite
    const jwstImg = this.assets.jwst;
    const jwW = isPortrait ? 86 : 122;
    const jwH = jwW * 0.5;
    if (jwstImg.complete && jwstImg.naturalWidth > 0) {
      ctx.drawImage(jwstImg, jx - jwW * 0.5, jy - jwH * 0.5, jwW, jwH);
    }

    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#4de2ff';
    ctx.textAlign = 'center';
    ctx.fillText('JWST', jx, jy + jwH * 0.5 + 11);

    // Prism Splitter optical dispersion fan when Prism is ON!
    if (sim.prismEnabled) {
      const prismX = jx + (isPortrait ? 32 : 52);
      const prismY = jy - 10;

      // Glowing glass triangle prism
      ctx.fillStyle = 'rgba(190, 240, 255, 0.28)';
      ctx.strokeStyle = '#a8f0ff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#4de2ff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(prismX, prismY - 14);
      ctx.lineTo(prismX + 15, prismY + 11);
      ctx.lineTo(prismX - 15, prismY + 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Dispersed infrared color rays
      const rayLen = isPortrait ? 44 : 74;
      BAND_ORDER.forEach((bId, idx) => {
        const band = BANDS[bId];
        const isSel = sim.selectedBand === bId;
        const spreadAngle = -0.42 + idx * 0.28;
        const ex = prismX + 10 + Math.cos(spreadAngle) * rayLen;
        const ey = prismY + Math.sin(spreadAngle) * rayLen;

        ctx.strokeStyle = band.color;
        ctx.globalAlpha = isSel ? 0.96 : 0.34;
        ctx.lineWidth = isSel ? 4.5 : 2;
        ctx.shadowColor = band.color;
        ctx.shadowBlur = isSel ? 14 : 0;
        ctx.beginPath();
        ctx.moveTo(prismX + 6, prismY);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  private drawEclipseAlertWidget(
    ctx: CanvasRenderingContext2D,
    sim: ObservatorySimulation,
    w: number,
    topY: number,
    isPortrait: boolean
  ): void {
    const cx = w - (isPortrait ? 58 : 74);
    const cy = topY + (isPortrait ? 34 : 42);
    const baseR = isPortrait ? 20 : 25;

    ctx.save();
    // Pulsing warning ring when eclipse is near or active
    const alertLevel = sim.eclipseActive ? 2 : sim.eclipseWarning ? 1 : 0;
    const pulsePhase = (sim.time * (alertLevel === 2 ? 2.6 : 1.5)) % 1;

    if (alertLevel > 0) {
      const ringColor = alertLevel === 2 ? '255, 107, 43' : '255, 209, 102';
      // Expanding outer halo ring
      ctx.strokeStyle = `rgba(${ringColor}, ${(1 - pulsePhase) * 0.85})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR + pulsePhase * 22, 0, Math.PI * 2);
      ctx.stroke();

      // Glowing inner warning ring
      ctx.strokeStyle = alertLevel === 2 ? '#ff6b2b' : '#ffd166';
      ctx.lineWidth = 3;
      ctx.shadowColor = alertLevel === 2 ? '#ff6b2b' : '#ffd166';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = 'rgba(179, 136, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR + 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Dark badge backing
    ctx.fillStyle = 'rgba(17, 11, 36, 0.88)';
    ctx.beginPath();
    ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
    ctx.fill();

    // Draw crisp 4-point pulsing star icon inside
    const starScale = alertLevel > 0 ? 1 + Math.sin(sim.time * 7) * 0.14 : 1;
    const sr = (baseR * 0.56) * starScale;
    ctx.fillStyle = alertLevel === 2 ? '#ff9f1c' : alertLevel === 1 ? '#ffd166' : '#c8b8f2';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? sr : sr * 0.36;
      const a = (i * Math.PI) / 4;
      const sx = cx + Math.cos(a) * rad;
      const sy = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();

    // Status caption & 18h clock
    ctx.font = '700 11px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = alertLevel === 2 ? '#ff9f1c' : alertLevel === 1 ? '#ffd166' : '#c2b6e3';
    const label = alertLevel === 2 ? 'ECLIPSE ACTIVE' : alertLevel === 1 ? 'ECLIPSE NEAR' : 'ORBITING';
    ctx.fillText(label, cx, cy + baseR + 15);

    ctx.font = '400 11px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#e5dcff';
    ctx.fillText(`${sim.orbitalHours.toFixed(1)}h / ${ORBIT_HOURS.toFixed(0)}h`, cx, cy + baseR + 29);

    ctx.restore();
  }

  private drawLightCurveChart(
    ctx: CanvasRenderingContext2D,
    sim: ObservatorySimulation,
    x: number,
    y: number,
    w: number,
    h: number,
    isPortrait: boolean
  ): void {
    ctx.save();

    // Glass panel container
    ctx.fillStyle = 'rgba(13, 8, 30, 0.86)';
    ctx.strokeStyle = sim.eclipseActive ? 'rgba(255, 140, 66, 0.78)' : 'rgba(168, 128, 255, 0.38)';
    ctx.lineWidth = sim.eclipseActive ? 2 : 1.25;
    this.roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    // Header row inside chart
    const band = BANDS[sim.selectedBand];
    const padL = isPortrait ? 44 : 56;
    const padR = isPortrait ? 12 : 178; // right side holds captured spectrum bars on desktop/wide
    const padT = 28;
    const padB = 22;
    const plotW = Math.max(100, w - padL - padR);
    const plotH = Math.max(48, h - padT - padB);
    const plotX = x + padL;
    const plotY = y + padT;

    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#f6f2ff';
    ctx.textAlign = 'left';
    const narrow = w < 560;
    const bandLabel = sim.prismEnabled
      ? narrow
        ? `ECLIPSE CURVE · ${band.wavelengthUm}`
        : `LIVE SECONDARY-ECLIPSE CURVE — ${band.wavelengthUm} (${band.shortName})`
      : narrow
        ? 'ECLIPSE CURVE (Broadband)'
        : 'LIVE SECONDARY-ECLIPSE THERMAL CURVE (Broadband IR)';
    ctx.fillText(bandLabel, x + 14, y + 18);

    // Filter target alignment bar inside chart header when filter is unlocked
    if (sim.currentMission.filterUnlocked) {
      const barW = Math.min(140, plotW * 0.34);
      const barX = plotX + plotW - barW;
      const barY = y + 10;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      this.roundRect(ctx, barX, barY, barW, 10, 5);
      ctx.fill();

      // Target marker (stellar interference wave)
      const targetPos = barX + ((sim.interferenceTarget + 1) * 0.5) * barW;
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.arc(targetPos, barY + 5, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Player's filter marker
      const playerPos = barX + ((sim.filterTuning + 1) * 0.5) * barW;
      ctx.strokeStyle = '#4de2ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(playerPos, barY - 2);
      ctx.lineTo(playerPos, barY + 12);
      ctx.stroke();
    }

    // Y-axis gridlines: +60 ppm to -260 ppm
    const minPpm = -260;
    const maxPpm = 60;
    const mapY = (ppm: number) => {
      const t = (ppm - minPpm) / (maxPpm - minPpm);
      return plotY + plotH * (1 - Math.max(0, Math.min(1, t)));
    };

    const ticks = [0, -100, -200];
    ctx.font = '400 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'right';
    for (const tk of ticks) {
      const gy = mapY(tk);
      ctx.strokeStyle = tk === 0 ? 'rgba(255, 255, 255, 0.24)' : 'rgba(168, 128, 255, 0.14)';
      ctx.lineWidth = tk === 0 ? 1.2 : 1;
      ctx.beginPath();
      ctx.moveTo(plotX, gy);
      ctx.lineTo(plotX + plotW, gy);
      ctx.stroke();

      ctx.fillStyle = tk === 0 ? '#e0d6ff' : '#9b8ec4';
      ctx.fillText(`${tk} ppm`, plotX - 6, gy + 3);
    }

    // Highlight shaded secondary eclipse columns in history
    const samples = sim.samples;
    if (samples.length > 1) {
      const stepX = plotW / (samples.length - 1);
      ctx.fillStyle = 'rgba(255, 107, 43, 0.14)';
      for (let i = 0; i < samples.length; i++) {
        if (samples[i].isEclipse) {
          ctx.fillRect(plotX + i * stepX, plotY, Math.ceil(stepX) + 1, plotH);
        }
      }

      // Glowing vector light curve
      ctx.strokeStyle = sim.prismEnabled ? band.color : '#ffb347';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = sim.prismEnabled ? band.color : '#ff6b2b';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const sx = plotX + i * stepX;
        const sy = mapY(samples[i].fluxPpm);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Live glowing head dot
      const last = samples[samples.length - 1];
      const lx = plotX + plotW;
      const ly = mapY(last.fluxPpm);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = band.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(lx, ly, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // X-axis caption
    ctx.font = '400 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#a89bd1';
    ctx.textAlign = 'left';
    ctx.fillText('← Older Telemetry', plotX, y + h - 6);
    ctx.textAlign = 'right';
    ctx.fillText('Live JWST Readout →', plotX + plotW, y + h - 6);

    // Mini Captured Spectrum Comparison Panel (right side on non-portrait)
    if (!isPortrait) {
      const boxX = plotX + plotW + 14;
      const boxW = padR - 24;
      ctx.fillStyle = 'rgba(22, 14, 48, 0.72)';
      ctx.strokeStyle = 'rgba(168, 128, 255, 0.25)';
      ctx.lineWidth = 1;
      this.roundRect(ctx, boxX, plotY - 2, boxW, plotH + 14, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 10px "Chakra Petch", sans-serif';
      ctx.fillStyle = '#c8b8f2';
      ctx.textAlign = 'center';
      ctx.fillText('CAPTURED DIPS', boxX + boxW * 0.5, plotY + 11);

      const barGap = 8;
      const barW = (boxW - 16 - barGap * 3) / 4;
      const maxBarH = Math.max(24, plotH - 30);

      BAND_ORDER.forEach((bId, idx) => {
        const b = BANDS[bId];
        const cap = sim.capturedByBand[bId];
        const bx = boxX + 8 + idx * (barW + barGap);
        const baseY = plotY + plotH - 6;

        // Bare-rock reference tick (dashed ghost bar)
        const bareH = (b.bareRockDipPpm / 260) * maxBarH;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.setLineDash([2, 2]);
        ctx.strokeRect(bx, baseY - bareH, barW, bareH);
        ctx.setLineDash([]);

        if (cap) {
          const capH = (cap.measuredDipPpm / 260) * maxBarH;
          ctx.fillStyle = b.color;
          ctx.fillRect(bx, baseY - capH, barW, capH);
        }

        ctx.font = '700 9px "Chakra Petch", sans-serif';
        ctx.fillStyle = cap ? '#ffffff' : '#8578ad';
        ctx.textAlign = 'center';
        ctx.fillText(b.wavelengthUm.replace(' µm', ''), bx + barW * 0.5, baseY + 11);
      });
    }

    ctx.restore();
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
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
