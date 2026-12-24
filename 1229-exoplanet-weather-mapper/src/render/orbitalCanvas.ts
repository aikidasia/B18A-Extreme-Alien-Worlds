import { LAT_CELLS, LON_CELLS, PlanetMap, StageConfig } from '../types';
import { cellIndex, computeFluxAtPhase, phaseToSubObserverLonDeg } from '../sim/physics';
import { heatToRGB, rgbToCss } from './colors';

export interface OrbitalRenderState {
  phase: number;
  time: number;
  stage: StageConfig;
  playerMap: PlanetMap;
  targetMap: PlanetMap;
  aoJitter: number;
}

/**
 * Draws a live 2D shaded thermal-and-cloud globe centered at (cx, cy) with radius R,
 * showing the hemisphere facing the observer at subObserverLonDeg.
 */
export function drawThermalGlobe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  map: PlanetMap,
  subObsLonDeg: number,
): void {
  if (radius < 4) return;
  const subObsRad = (subObsLonDeg * Math.PI) / 180;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  // Base dark sphere fill
  ctx.fillStyle = '#0a1128';
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Sample spherical projection on a crisp pixel grid step (fast at 60fps)
  const step = radius > 34 ? 2 : 1.5;
  for (let py = -radius; py <= radius; py += step) {
    const ny = py / radius;
    const ny2 = ny * ny;
    if (ny2 >= 1) continue;
    const latRad = Math.asin(ny); // -pi/2 .. +pi/2
    const latIdx = Math.min(
      LAT_CELLS - 1,
      Math.max(0, Math.floor(((latRad / Math.PI) + 0.5) * LAT_CELLS)),
    );
    const maxX = Math.sqrt(1 - ny2);

    for (let px = -radius; px <= radius; px += step) {
      const nx = px / radius;
      if (Math.abs(nx) > maxX) continue;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny2));
      const dLon = Math.atan2(nx, nz); // -pi/2 .. +pi/2
      let lonRad = subObsRad + dLon;
      // wrap to [-pi, pi]
      while (lonRad > Math.PI) lonRad -= Math.PI * 2;
      while (lonRad < -Math.PI) lonRad += Math.PI * 2;

      const lonIdx = Math.min(
        LON_CELLS - 1,
        Math.max(0, Math.floor(((lonRad / (Math.PI * 2)) + 0.5) * LON_CELLS)),
      );

      const idx = cellIndex(lonIdx, latIdx);
      const rgb = heatToRGB(map.heat[idx], map.cloud[idx]);
      // Subtle spherical limb darkening
      const limb = 0.58 + 0.42 * Math.pow(nz, 0.55);
      ctx.fillStyle = `rgb(${Math.round(rgb.r * limb)},${Math.round(rgb.g * limb)},${Math.round(rgb.b * limb)})`;
      ctx.fillRect(cx + px, cy + py, step + 0.6, step + 0.6);
    }
  }

  // Rim atmosphere glow
  const rimGrad = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius);
  rimGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  rimGrad.addColorStop(1, 'rgba(125, 211, 252, 0.35)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  ctx.restore();

  // Crisp subtle outline
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

export function renderOrbitalCanvas(
  canvas: HTMLCanvasElement,
  state: OrbitalRenderState,
): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.save();
  ctx.scale(dpr, dpr);

  // Clear with subtle radial observatory backdrop
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createRadialGradient(w * 0.42, h * 0.5, 10, w * 0.42, h * 0.5, Math.max(w, h) * 0.7);
  bg.addColorStop(0, 'rgba(18, 29, 64, 0.55)');
  bg.addColorStop(1, 'rgba(5, 8, 20, 0.35)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Layout: left ~73% is 2D side-on orbit, right ~27% is Single-Pixel Telescope inset
  const insetW = Math.min(132, Math.max(92, w * 0.25));
  const orbitAreaW = w - insetW - 12;
  const cx = orbitAreaW * 0.52;
  const cy = h * 0.52;

  const orbitRx = Math.min(orbitAreaW * 0.4, h * 0.72);
  const orbitRy = Math.max(18, Math.min(h * 0.27, orbitRx * 0.32));

  // Orbit angle: alpha=0 -> front (transit, bottom of ellipse), alpha=0.5 -> back (secondary eclipse, top)
  const theta = state.phase * Math.PI * 2;
  // x = sin(theta), z = cos(theta) where z>0 is in front of star, z<0 is behind star
  const px = cx + Math.sin(theta) * orbitRx;
  const py = cy + Math.cos(theta) * orbitRy;
  const inFront = Math.cos(theta) >= 0;

  // Draw dashed orbital path
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, orbitRx, orbitRy, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
  ctx.lineWidth = 1.25;
  ctx.setLineDash([5, 5]);
  ctx.stroke();
  ctx.restore();

  // Phase reference markers on orbit
  ctx.font = '700 10px "Space Mono", monospace';
  ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
  ctx.textAlign = 'center';
  ctx.fillText('0.50 ECLIPSE', cx, Math.max(13, cy - orbitRy - 7));
  ctx.fillText('0.00 TRANSIT', cx, Math.min(h - 6, cy + orbitRy + 14));

  const starR = Math.max(16, Math.min(28, h * 0.17));
  const planetR = Math.max(11, Math.min(18, h * 0.115));

  const drawStar = () => {
    const pulse = 1 + Math.sin(state.time * 2.4) * 0.03;
    const glow = ctx.createRadialGradient(cx, cy, starR * 0.2, cx, cy, starR * 2.5 * pulse);
    glow.addColorStop(0, state.stage.starCoreColor);
    glow.addColorStop(0.35, state.stage.starColor);
    glow.addColorStop(0.7, 'rgba(251, 146, 60, 0.2)');
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, starR * 2.5 * pulse, 0, Math.PI * 2);
    ctx.fill();

    const body = ctx.createRadialGradient(cx - starR * 0.25, cy - starR * 0.25, starR * 0.1, cx, cy, starR);
    body.addColorStop(0, state.stage.starCoreColor);
    body.addColorStop(0.7, state.stage.starColor);
    body.addColorStop(1, '#ea580c');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, starR, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawPlanet = () => {
    const subObsLon = phaseToSubObserverLonDeg(state.phase);
    // Depth scale slightly smaller behind star, slightly larger in front
    const depthScale = 1 + Math.cos(theta) * 0.12;
    const r = planetR * depthScale;

    // Subtle tidal-lock line from planet to star showing permanent day side
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px, py);
    const dx = cx - px;
    const dy = cy - py;
    const dist = Math.hypot(dx, dy) || 1;
    ctx.lineTo(px + (dx / dist) * (r + 12), py + (dy / dist) * (r + 12));
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    drawThermalGlobe(ctx, px, py, r, state.playerMap, subObsLon);
  };

  // Correct z-order: planet behind star during secondary eclipse!
  if (inFront) {
    drawStar();
    drawPlanet();
  } else {
    drawPlanet();
    drawStar();
  }

  // Stage 3 Ground Array Laser Guide Stars indicator at bottom-left
  if (state.stage.hasAdaptiveOptics && h > 95) {
    const gx = 16;
    const gy = h - 10;
    ctx.save();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.beginPath();
    ctx.arc(gx, gy, 6, Math.PI, 0);
    ctx.arc(gx + 18, gy, 5, Math.PI, 0);
    ctx.fill();
    // Green laser beams pointing skyward
    ctx.strokeStyle = state.aoJitter < 0.14 ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 191, 36, 0.7)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 5);
    ctx.lineTo(gx + 12, gy - 32);
    ctx.moveTo(gx + 18, gy - 4);
    ctx.lineTo(gx + 28, gy - 28);
    ctx.stroke();
    ctx.font = '700 9px "Space Mono", monospace';
    ctx.fillStyle = state.aoJitter < 0.14 ? '#6ee7b7' : '#fde68a';
    ctx.textAlign = 'left';
    ctx.fillText('GROUND ARRAY', gx, gy - 36);
    ctx.restore();
  }

  // --- Single-Pixel Telescope View Inset (Right side) ---
  const boxX = w - insetW - 6;
  const boxY = 8;
  const boxW = insetW;
  const boxH = h - 16;

  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 22, 0.92)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = '700 10px "Space Mono", monospace';
  ctx.fillStyle = '#7dd3fc';
  ctx.textAlign = 'center';
  ctx.fillText('1×1 PIXEL VIEW', boxX + boxW / 2, boxY + 14);

  // Compute observed single-pixel brightness at current phase
  const flux = computeFluxAtPhase(state.targetMap, state.phase, state.stage.hasEclipseSlicer);
  const jitterOffset =
    state.aoJitter > 0.04
      ? Math.sin(state.time * 21) * state.aoJitter * 3.5
      : 0;
  const jitterOffsetY =
    state.aoJitter > 0.04
      ? Math.cos(state.time * 17) * state.aoJitter * 3.5
      : 0;

  const dotX = boxX + boxW / 2 + jitterOffset;
  const dotY = boxY + boxH * 0.5 + jitterOffsetY;
  const glowR = Math.max(10, Math.min(boxW, boxH) * (0.16 + flux * 0.22));

  // Crosshair ticks
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(boxX + 10, boxY + boxH * 0.5);
  ctx.lineTo(boxX + boxW - 10, boxY + boxH * 0.5);
  ctx.moveTo(boxX + boxW / 2, boxY + 22);
  ctx.lineTo(boxX + boxW / 2, boxY + boxH - 22);
  ctx.stroke();

  // Airy diffraction glow
  const pixRgb = heatToRGB(Math.min(1, 0.2 + flux * 0.85), 0);
  const airGlow = ctx.createRadialGradient(dotX, dotY, 1, dotX, dotY, glowR);
  airGlow.addColorStop(0, '#ffffff');
  airGlow.addColorStop(0.28, rgbToCss(pixRgb, 0.92));
  airGlow.addColorStop(0.65, rgbToCss(pixRgb, 0.24));
  airGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = airGlow;
  ctx.beginPath();
  ctx.arc(dotX, dotY, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Crisp single pixel square at center
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(dotX - 2, dotY - 2, 4, 4);

  // Flux telemetry readout in ppm (parts per million, real exoplanet IR units!)
  const ppm = Math.round(flux * 3200);
  ctx.font = '700 11px "Space Mono", monospace';
  ctx.fillStyle = '#fde047';
  ctx.fillText(`${ppm} ppm`, boxX + boxW / 2, boxY + boxH - 8);
  ctx.restore();

  ctx.restore();
}
