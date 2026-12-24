import { ClimateControls, ClimateTelemetry, SolarFlareState } from './types';

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  tint: string;
}

export class PlanetRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private stars: Star[] = [];
  private time = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    this.ctx = ctx;
    this.seedStars();
    this.resize();
  }

  private seedStars(): void {
    const tints = ['#ffffff', '#ffe5c4', '#c9e6ff', '#ffd2b8'];
    this.stars = [];
    for (let i = 0; i < 140; i++) {
      // Deterministic pseudo-random distribution
      const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      const s3 = Math.sin(i * 419.2 + 97.1) * 43758.5453;
      this.stars.push({
        x: s1 - Math.floor(s1),
        y: s2 - Math.floor(s2),
        r: 0.6 + (s3 - Math.floor(s3)) * 1.5,
        alpha: 0.25 + ((i * 37) % 100) / 140,
        phase: (i * 1.73) % (Math.PI * 2),
        tint: tints[i % tints.length],
      });
    }
  }

  resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.max(1, Math.round(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(this.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  render(
    dt: number,
    controls: ClimateControls,
    telemetry: ClimateTelemetry,
    flare: SolarFlareState,
    isTitle: boolean,
  ): void {
    this.time += Math.min(dt, 0.1);
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Deep space backdrop
    const bgGrad = ctx.createRadialGradient(
      w * 0.08,
      h * 0.5,
      10,
      w * 0.52,
      h * 0.5,
      Math.max(w, h) * 0.95,
    );
    const flareBoost = flare.active ? flare.currentIntensity * 0.45 : 0;
    bgGrad.addColorStop(0, flareBoost > 0.05 ? '#3a110e' : '#210a10');
    bgGrad.addColorStop(0.28, '#0b0c1e');
    bgGrad.addColorStop(1, '#040712');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Twinkling starfield
    for (const st of this.stars) {
      const tw = 0.65 + 0.35 * Math.sin(this.time * 1.6 + st.phase);
      ctx.globalAlpha = st.alpha * tw;
      ctx.fillStyle = st.tint;
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Compute Eyeball World placement so it sits cleanly between top bar, right telemetry, and bottom dock
    const isPortrait = h > w * 1.05;
    const isCompactLandscape = h < 460 && w > h;
    let cx = w * 0.45;
    let cy = h * 0.41;
    let radius = Math.min(w * 0.21, h * 0.22);

    if (isTitle) {
      cx = w * 0.5;
      cy = h * 0.5;
      radius = Math.min(w, h) * 0.37;
    } else if (isPortrait) {
      cx = w * 0.5;
      cy = h * 0.46;
      radius = Math.min(w * 0.32, h * 0.165);
    } else if (isCompactLandscape) {
      cx = w * 0.43;
      cy = h * 0.44;
      radius = Math.min(w * 0.19, h * 0.22);
    } else {
      cx = w < 960 ? w * 0.41 : w * 0.46;
      cy = h * 0.41;
      radius = Math.min(w * 0.21, h * 0.22);
    }
    radius = Math.max(60, Math.min(radius, 210));

    // 3. Red Dwarf Star Glow on the left/day-side edge
    this.drawRedDwarf(ctx, w, h, cx, cy, radius, flare);

    // 4. Subtle orbital reference ring & telemetry reticle behind planet
    this.drawOrbitalReticle(ctx, cx, cy, radius, telemetry);

    // 5. Eyeball World body (clipped sphere)
    this.drawEyeballPlanet(ctx, cx, cy, radius, controls, telemetry, flare);

    // 6. Solar Flare radiation arcs sweeping across space onto the day side
    if (flare.active || flare.warning) {
      this.drawFlareWaves(ctx, w, h, cx, cy, radius, flare);
    }

    // 7. Crisp diegetic zone callouts on desktop/larger viewports during gameplay
    if (!isTitle && radius >= 95) {
      this.drawZoneCallouts(ctx, cx, cy, radius, telemetry);
    }
  }

  private drawRedDwarf(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    cx: number,
    cy: number,
    radius: number,
    flare: SolarFlareState,
  ): void {
    const starX = -w * 0.06;
    const starY = cy;
    const flareScale = flare.active ? 1 + flare.currentIntensity * 1.15 : flare.warning ? 1.12 : 1;
    const coronaR = Math.max(w * 0.36, radius * 2.4) * flareScale;

    // Warm crimson-amber stellar corona
    const corona = ctx.createRadialGradient(starX, starY, 12, starX, starY, coronaR);
    corona.addColorStop(0, 'rgba(255, 228, 175, 0.92)');
    corona.addColorStop(0.14, 'rgba(255, 118, 56, 0.62)');
    corona.addColorStop(0.42, 'rgba(214, 48, 38, 0.24)');
    corona.addColorStop(1, 'rgba(214, 48, 38, 0)');
    ctx.fillStyle = corona;
    ctx.fillRect(0, 0, w, h);

    // Subtle Red Dwarf photosphere limb peeking at left edge
    const limbR = Math.max(46, Math.min(w * 0.11, h * 0.19));
    const limbGrad = ctx.createRadialGradient(starX, starY, limbR * 0.2, starX, starY, limbR);
    limbGrad.addColorStop(0, '#fff4d6');
    limbGrad.addColorStop(0.55, '#ff8742');
    limbGrad.addColorStop(0.88, '#d93226');
    limbGrad.addColorStop(1, 'rgba(217, 50, 38, 0)');
    ctx.fillStyle = limbGrad;
    ctx.beginPath();
    ctx.arc(starX, starY, limbR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle incoming sunlight rays toward the planet's day side
    ctx.save();
    ctx.globalAlpha = flare.active ? 0.22 : 0.08;
    ctx.strokeStyle = flare.active ? '#ff9d5c' : '#ffb870';
    ctx.lineWidth = flare.active ? 2.2 : 1.2;
    for (let i = -2; i <= 2; i++) {
      const yOff = i * radius * 0.36;
      ctx.beginPath();
      ctx.moveTo(0, starY + yOff * 0.45);
      ctx.lineTo(cx - radius * 0.85, cy + yOff);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawOrbitalReticle(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    telemetry: ClimateTelemetry,
  ): void {
    ctx.save();
    // Subtle outer vector instrumentation ring
    ctx.strokeStyle = telemetry.thriving
      ? 'rgba(62, 224, 156, 0.24)'
      : telemetry.thermalAlert
      ? 'rgba(255, 106, 61, 0.28)'
      : telemetry.freezeAlert
      ? 'rgba(139, 212, 255, 0.28)'
      : 'rgba(247, 190, 89, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small cardinal tick marks
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      const r0 = r * 1.14;
      const r1 = r * 1.22;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawEyeballPlanet(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    controls: ClimateControls,
    telemetry: ClimateTelemetry,
    flare: SolarFlareState,
  ): void {
    const oceanNorm = controls.oceanCurrents / 100;
    const cloudNorm = controls.cloudAlbedo / 100;
    const atmosNorm = telemetry.atmosphereStability / 100;
    const heatNorm = Math.max(0, Math.min(1, (telemetry.dayTemp - 20) / 85));
    const habNorm = telemetry.habitability / 100;

    // Outer Atmospheric Aura / Status Halo
    const auraR = r * (1.13 + atmosNorm * 0.05);
    const aura = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, auraR);
    let haloRgb = '247, 190, 89';
    if (telemetry.thermalAlert) haloRgb = '255, 96, 56';
    else if (telemetry.freezeAlert) haloRgb = '126, 208, 255';
    else if (telemetry.thriving) haloRgb = '68, 232, 164';

    const pulse = 0.78 + 0.22 * Math.sin(this.time * (telemetry.thermalAlert || telemetry.freezeAlert ? 5.2 : 2.1));
    aura.addColorStop(0, `rgba(${haloRgb}, ${0.52 * atmosNorm * pulse})`);
    aura.addColorStop(0.55, `rgba(${haloRgb}, ${0.22 * atmosNorm * pulse})`);
    aura.addColorStop(1, `rgba(${haloRgb}, 0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Clip to planet disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Substellar pupil center sits toward the left-center facing the Red Dwarf
    const pupilX = cx - r * 0.42;
    const pupilY = cy;

    // A. Base Planetary Surface Gradient (Blazing Day Pupil -> Golden-Emerald Twilight Ring -> Pitch-Black Glacial Night)
    const surfGrad = ctx.createRadialGradient(
      pupilX,
      pupilY,
      r * 0.06,
      pupilX,
      pupilY,
      r * 1.56,
    );

    // Day pupil shifts from warm tropical ocean-gold to parched ember desert when overheating
    if (heatNorm > 0.72) {
      surfGrad.addColorStop(0, '#fff2b0');
      surfGrad.addColorStop(0.18, '#ff9438');
      surfGrad.addColorStop(0.36, '#d94d26');
    } else {
      surfGrad.addColorStop(0, '#ffe89e');
      surfGrad.addColorStop(0.16, '#f4a942');
      surfGrad.addColorStop(0.34, '#247f9e'); // Warm substellar open ocean pupil
    }

    // Lush Golden-Emerald Twilight Terminator Ring!
    const ringInner = 0.44 + (1 - telemetry.iceCoverage) * 0.06;
    const ringPeak = ringInner + 0.14;
    const ringOuter = ringPeak + 0.14;

    if (habNorm >= 0.65) {
      surfGrad.addColorStop(ringInner, '#e8a83e'); // Golden eternal sunset edge
      surfGrad.addColorStop(ringPeak, '#2ca87a');  // Lush thriving biosphere ring
      surfGrad.addColorStop(ringOuter, '#183f66'); // Cool twilight ocean
    } else if (telemetry.freezeAlert) {
      surfGrad.addColorStop(ringInner, '#c9934c');
      surfGrad.addColorStop(ringPeak, '#48799e');
      surfGrad.addColorStop(ringOuter, '#1a2e4f');
    } else {
      surfGrad.addColorStop(ringInner, '#e58e39');
      surfGrad.addColorStop(ringPeak, '#9e7c3e');
      surfGrad.addColorStop(ringOuter, '#1a243d');
    }

    // Pitch-black glacial night side
    surfGrad.addColorStop(Math.min(0.95, ringOuter + 0.14), '#0c152b');
    surfGrad.addColorStop(1, '#050914');

    ctx.fillStyle = surfGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // B. Stylized Vector Continents / Landmasses in the Twilight Ring
    this.drawTwilightContinents(ctx, cx, cy, r, habNorm, telemetry.freezeAlert);

    // C. Encroaching Glacial Ice Sheet on the Frozen Night Side
    this.drawGlacialNightIce(ctx, cx, cy, r, telemetry.iceCoverage, telemetry.freezeAlert);

    // D. Animated Ocean Heat-Transport Currents (flowing from Day Pupil -> Twilight -> Night)
    this.drawOceanCurrents(ctx, cx, cy, r, pupilX, pupilY, oceanNorm);

    // E. Golden Eternal-Sunset Terminator Glow Band
    this.drawTerminatorGlow(ctx, pupilX, pupilY, r, habNorm, telemetry.thermalAlert);

    // F. Swirling Reflective Substellar Cloud Deck (scales with Cloud Albedo)
    this.drawSubstellarClouds(ctx, pupilX, pupilY, r, cloudNorm, flare.active);

    // G. Subtle 3D Spherical Shading (limb darkening on the dark right edge + bright sunlit rim on the left)
    const shadeGrad = ctx.createRadialGradient(
      cx - r * 0.55,
      cy - r * 0.12,
      r * 0.25,
      cx + r * 0.15,
      cy,
      r * 1.18,
    );
    shadeGrad.addColorStop(0, 'rgba(255, 240, 200, 0.12)');
    shadeGrad.addColorStop(0.58, 'rgba(0, 0, 0, 0)');
    shadeGrad.addColorStop(0.86, 'rgba(3, 6, 16, 0.45)');
    shadeGrad.addColorStop(1, 'rgba(2, 4, 12, 0.78)');
    ctx.fillStyle = shadeGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    ctx.restore();

    // Crisp vector planet rim stroke
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = telemetry.thermalAlert
      ? 'rgba(255, 130, 82, 0.85)'
      : telemetry.freezeAlert
      ? 'rgba(155, 222, 255, 0.85)'
      : 'rgba(255, 224, 148, 0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  private drawTwilightContinents(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    habNorm: number,
    freezeAlert: boolean,
  ): void {
    ctx.save();
    const lushColor =
      habNorm >= 0.7
        ? 'rgba(68, 224, 148, 0.46)'
        : freezeAlert
        ? 'rgba(148, 198, 228, 0.36)'
        : 'rgba(224, 168, 76, 0.36)';
    ctx.fillStyle = lushColor;

    // Stylized vector arcs representing vegetated islands/coastlines along the terminator ring
    const islands = [
      { ang: -0.95, dist: 0.74, rx: 0.19, ry: 0.08, rot: 0.45 },
      { ang: -0.35, dist: 0.78, rx: 0.16, ry: 0.07, rot: 1.15 },
      { ang: 0.32, dist: 0.76, rx: 0.21, ry: 0.085, rot: -1.1 },
      { ang: 0.92, dist: 0.72, rx: 0.17, ry: 0.075, rot: -0.5 },
    ];
    const px = cx - r * 0.42;
    for (const isl of islands) {
      const ix = px + Math.cos(isl.ang) * r * isl.dist;
      const iy = cy + Math.sin(isl.ang) * r * isl.dist;
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(isl.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * isl.rx, r * isl.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawGlacialNightIce(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    iceCoverage: number,
    freezeAlert: boolean,
  ): void {
    ctx.save();
    // Glacier front shifts left as iceCoverage rises
    const iceFrontX = cx + r * (0.68 - iceCoverage * 0.95);

    ctx.beginPath();
    ctx.moveTo(cx + r * 1.1, cy - r * 1.1);
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = cy - r * 1.05 + t * r * 2.1;
      const dy = (y - cy) / r;
      // Curved glacial front with crisp geometric ice facets
      const curve = dy * dy * r * 0.42;
      const jag = Math.sin(i * 2.7 + 0.5) * r * 0.055;
      const x = iceFrontX - curve + jag;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(cx + r * 1.1, cy + r * 1.1);
    ctx.closePath();

    const iceGrad = ctx.createLinearGradient(iceFrontX - r * 0.1, cy, cx + r, cy);
    iceGrad.addColorStop(0, freezeAlert ? 'rgba(186, 236, 255, 0.88)' : 'rgba(140, 208, 245, 0.72)');
    iceGrad.addColorStop(0.28, 'rgba(64, 118, 178, 0.65)');
    iceGrad.addColorStop(0.75, 'rgba(18, 34, 68, 0.86)');
    iceGrad.addColorStop(1, 'rgba(7, 13, 28, 0.95)');
    ctx.fillStyle = iceGrad;
    ctx.fill();

    // Crisp crystalline glacier edge highlight
    ctx.strokeStyle = freezeAlert ? 'rgba(218, 246, 255, 0.85)' : 'rgba(155, 222, 255, 0.45)';
    ctx.lineWidth = freezeAlert ? 2.4 : 1.5;
    ctx.stroke();
    ctx.restore();
  }

  private drawOceanCurrents(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    pupilX: number,
    pupilY: number,
    oceanNorm: number,
  ): void {
    if (oceanNorm < 0.04) return;
    ctx.save();
    const speed = 0.28 + oceanNorm * 1.15;
    const alpha = 0.2 + oceanNorm * 0.68;
    const lanes = [-0.66, -0.34, 0, 0.34, 0.66];

    for (let i = 0; i < lanes.length; i++) {
      const lane = lanes[i];
      const startX = pupilX + r * 0.14;
      const startY = pupilY + lane * r * 0.44;
      const ctrlX = cx + r * 0.06;
      const ctrlY = cy + lane * r * 0.88;
      const endX = cx + r * (0.48 + oceanNorm * 0.24);
      const endY = cy + lane * r * 0.64;

      // Warm outflow current ribbon
      ctx.strokeStyle = `rgba(255, 166, 77, ${alpha * 0.55})`;
      ctx.lineWidth = 1.6 + oceanNorm * 2.2;
      ctx.setLineDash([r * 0.09, r * 0.08]);
      ctx.lineDashOffset = -this.time * r * speed * 0.45 - i * 14;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      ctx.stroke();

      // Cool return current (subtle cyan offset)
      ctx.strokeStyle = `rgba(92, 214, 240, ${alpha * 0.36})`;
      ctx.lineWidth = 1.2 + oceanNorm * 1.2;
      ctx.lineDashOffset = this.time * r * speed * 0.35 + i * 19;
      ctx.beginPath();
      ctx.moveTo(startX, startY + (lane >= 0 ? 7 : -7));
      ctx.quadraticCurveTo(ctrlX, ctrlY + (lane >= 0 ? 9 : -9), endX, endY + (lane >= 0 ? 6 : -6));
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawTerminatorGlow(
    ctx: CanvasRenderingContext2D,
    pupilX: number,
    pupilY: number,
    r: number,
    habNorm: number,
    thermalAlert: boolean,
  ): void {
    ctx.save();
    const ringR = r * 0.77;
    ctx.strokeStyle = thermalAlert
      ? 'rgba(255, 134, 66, 0.48)'
      : habNorm >= 0.7
      ? 'rgba(255, 220, 120, 0.56)'
      : 'rgba(247, 190, 89, 0.32)';
    ctx.lineWidth = r * (0.075 + habNorm * 0.055);
    ctx.beginPath();
    ctx.arc(pupilX, pupilY, ringR, -Math.PI * 0.58, Math.PI * 0.58);
    ctx.stroke();
    ctx.restore();
  }

  private drawSubstellarClouds(
    ctx: CanvasRenderingContext2D,
    pupilX: number,
    pupilY: number,
    r: number,
    cloudNorm: number,
    flareActive: boolean,
  ): void {
    if (cloudNorm < 0.05) return;
    ctx.save();
    ctx.translate(pupilX, pupilY);
    const deckR = r * (0.24 + cloudNorm * 0.34);

    // Bright reflective cloud core
    const core = ctx.createRadialGradient(0, 0, deckR * 0.05, 0, 0, deckR);
    const boost = flareActive ? 1.15 : 1.0;
    core.addColorStop(0, `rgba(255, 252, 244, ${Math.min(0.92, (0.22 + cloudNorm * 0.68) * boost)})`);
    core.addColorStop(0.55, `rgba(232, 244, 255, ${Math.min(0.74, (0.14 + cloudNorm * 0.52) * boost)})`);
    core.addColorStop(1, 'rgba(232, 244, 255, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, deckR, 0, Math.PI * 2);
    ctx.fill();

    // Swirling vector spiral cloud arms
    ctx.rotate(this.time * 0.22);
    const arms = 4;
    ctx.strokeStyle = `rgba(255, 253, 248, ${0.22 + cloudNorm * 0.56})`;
    ctx.lineCap = 'round';
    for (let a = 0; a < arms; a++) {
      ctx.save();
      ctx.rotate((a * Math.PI * 2) / arms);
      ctx.lineWidth = Math.max(2, r * (0.02 + cloudNorm * 0.032));
      ctx.beginPath();
      ctx.arc(deckR * 0.16, 0, deckR * 0.56, 0.2, 2.05);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawFlareWaves(
    ctx: CanvasRenderingContext2D,
    w: number,
    _h: number,
    cx: number,
    cy: number,
    r: number,
    flare: SolarFlareState,
  ): void {
    ctx.save();
    const intensity = flare.active ? 0.5 + flare.currentIntensity : 0.28;
    for (let i = 0; i < 3; i++) {
      const phase = (this.time * 0.9 + i * 0.33) % 1;
      const waveR = w * 0.08 + phase * (cx - r * 0.4 + w * 0.14);
      const alpha = (1 - phase) * intensity * 0.65;
      ctx.strokeStyle = `rgba(255, 122, 62, ${alpha})`;
      ctx.lineWidth = 2.5 + (1 - phase) * 4;
      ctx.beginPath();
      ctx.arc(-w * 0.06, cy, waveR, -0.52, 0.52);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawZoneCallouts(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    telemetry: ClimateTelemetry,
  ): void {
    ctx.save();
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const drawTag = (text: string, x: number, y: number, color: string) => {
      const padX = 7;
      const metrics = ctx.measureText(text);
      const bw = metrics.width + padX * 2;
      const bh = 20;
      ctx.fillStyle = 'rgba(6, 11, 24, 0.78)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillText(text, x, y + 0.5);
    };

    const yBottom = cy + r + 22;
    drawTag(`DAY ${Math.round(telemetry.dayTemp)}°C`, cx - r * 0.62, yBottom, '#ffb067');
    drawTag(`TWILIGHT ${Math.round(telemetry.twilightTemp)}°C`, cx + r * 0.02, yBottom, '#54edb0');
    drawTag(`NIGHT ${Math.round(telemetry.nightTemp)}°C`, cx + r * 0.68, yBottom, '#8bd4ff');
    ctx.restore();
  }
}
