import { LAT_CELLS, LON_CELLS, PlanetMap, StageConfig } from '../types';
import { cellIndex, phaseToSubObserverLonDeg } from '../sim/physics';
import { heatToRGB, rgbToCss } from './colors';
import { drawThermalGlobe } from './orbitalCanvas';

export interface MapLayout {
  mapX: number;
  mapY: number;
  mapW: number;
  mapH: number;
}

export interface MapRenderState {
  map: PlanetMap;
  phase: number;
  time: number;
  stage: StageConfig;
  eclipseZoom: boolean;
}

export function getMapLayout(w: number, h: number): MapLayout {
  const padL = 34;
  const padR = 14;
  const padT = 18;
  const padB = 34;
  return {
    mapX: padL,
    mapY: padT,
    mapW: Math.max(40, w - padL - padR),
    mapH: Math.max(40, h - padT - padB),
  };
}

export function renderMapCanvas(
  canvas: HTMLCanvasElement,
  state: MapRenderState,
): MapLayout {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(10, Math.round(rect.width));
  const h = Math.max(10, Math.round(rect.height));
  const layout = getMapLayout(w, h);
  if (rect.width < 10 || rect.height < 10) return layout;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return layout;
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const { mapX, mapY, mapW, mapH } = layout;
  const cellW = mapW / LON_CELLS;
  const cellH = mapH / LAT_CELLS;

  // Draw thermal & cloud grid cells
  for (let lat = 0; lat < LAT_CELLS; lat++) {
    for (let lon = 0; lon < LON_CELLS; lon++) {
      const idx = cellIndex(lon, lat);
      const heat = state.map.heat[idx];
      const cloud = state.map.cloud[idx];
      const rgb = heatToRGB(heat, cloud);

      const x = mapX + lon * cellW;
      const y = mapY + lat * cellH;
      ctx.fillStyle = rgbToCss(rgb);
      ctx.fillRect(x, y, cellW + 0.8, cellH + 0.8);

      // Subtle cloud deck stipple sheen
      if (cloud > 0.22) {
        ctx.fillStyle = `rgba(240, 249, 255, ${(cloud - 0.15) * 0.42})`;
        ctx.beginPath();
        ctx.ellipse(
          x + cellW * 0.5,
          y + cellH * 0.5,
          cellW * 0.42,
          cellH * 0.22,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
  }

  // Animated eastward jet-stream wind chevrons along the equator where heat > 0.42
  ctx.save();
  ctx.beginPath();
  ctx.rect(mapX, mapY, mapW, mapH);
  ctx.clip();
  const drift = (state.time * 26) % mapW;
  ctx.strokeStyle = 'rgba(254, 249, 195, 0.36)';
  ctx.lineWidth = 1.4;
  for (let band = -1; band <= 1; band++) {
    const by = mapY + mapH * (0.5 + band * 0.14);
    for (let i = 0; i < 9; i++) {
      const bx = mapX + ((i * (mapW / 9) + drift) % mapW);
      const lonIdx = Math.min(LON_CELLS - 1, Math.floor(((bx - mapX) / mapW) * LON_CELLS));
      const latIdx = Math.min(LAT_CELLS - 1, Math.floor(((by - mapY) / mapH) * LAT_CELLS));
      if (state.map.heat[cellIndex(lonIdx, latIdx)] > 0.42) {
        ctx.beginPath();
        ctx.moveTo(bx - 5, by - 3);
        ctx.lineTo(bx + 2, by);
        ctx.lineTo(bx - 5, by + 3);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // Coordinate grid overlay
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const gx = mapX + (i / 4) * mapW;
    ctx.beginPath();
    ctx.moveTo(gx, mapY);
    ctx.lineTo(gx, mapY + mapH);
    ctx.stroke();
  }
  for (let j = 1; j < 4; j++) {
    const gy = mapY + (j / 4) * mapH;
    ctx.beginPath();
    ctx.moveTo(mapX, gy);
    ctx.lineTo(mapX + mapW, gy);
    ctx.stroke();
  }

  // Highlight Substellar Point (0° longitude, equator)
  const subX = mapX + mapW * 0.5;
  const subY = mapY + mapH * 0.5;
  ctx.save();
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(subX, mapY);
  ctx.lineTo(subX, mapY + mapH);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(subX, subY, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Live Sub-Observer Longitude Marker (shows which side faces Earth right now)
  const subObsLon = phaseToSubObserverLonDeg(state.phase);
  const obsX = mapX + ((subObsLon + 180) / 360) * mapW;
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(obsX, mapY);
  ctx.lineTo(obsX, mapY + mapH);
  ctx.stroke();
  // Small eye/diamond indicator at top
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(obsX, mapY - 2);
  ctx.lineTo(obsX - 5, mapY - 9);
  ctx.lineTo(obsX + 5, mapY - 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Stage 4 Eclipse Slicer curved star-limb sweep visualization
  if (state.stage.hasEclipseSlicer && state.eclipseZoom) {
    const t = ((state.time * 0.45) % 1);
    const sweepX = mapX + mapW * (0.28 + t * 0.44);
    ctx.save();
    ctx.beginPath();
    ctx.rect(mapX, mapY, mapW, mapH);
    ctx.clip();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sweepX + 18, mapY);
    ctx.quadraticCurveTo(sweepX - 16, mapY + mapH * 0.5, sweepX + 18, mapY + mapH);
    ctx.stroke();
    ctx.restore();
  }

  // Border frame
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(mapX, mapY, mapW, mapH);

  // Latitude labels on left
  ctx.font = '700 10px "Space Mono", monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'right';
  ctx.fillText('+90°', mapX - 5, mapY + 10);
  ctx.fillText('0°', mapX - 5, mapY + mapH * 0.5 + 3);
  ctx.fillText('-90°', mapX - 5, mapY + mapH - 2);

  // Longitude labels along bottom
  ctx.textAlign = 'center';
  const lonMarks = [
    { f: 0.0, text: '-180°', sub: 'Night' },
    { f: 0.25, text: '-90°', sub: 'Morning' },
    { f: 0.5, text: '0°', sub: 'Substellar' },
    { f: 0.75, text: '+90°', sub: 'Evening' },
    { f: 1.0, text: '+180°', sub: 'Night' },
  ];
  for (const m of lonMarks) {
    const x = mapX + m.f * mapW;
    ctx.textAlign = m.f === 0 ? 'left' : m.f === 1 ? 'right' : 'center';
    ctx.fillStyle = m.f === 0.5 ? '#fde047' : '#cbd5e1';
    ctx.fillText(m.text, x, mapY + mapH + 13);
    ctx.fillStyle = '#64748b';
    ctx.font = '400 9px "Chakra Petch", sans-serif';
    ctx.fillText(m.sub, x, mapY + mapH + 24);
    ctx.font = '700 10px "Space Mono", monospace';
  }

  // Mini live 2D Thermal Globe preview tucked neatly into bottom-right corner of the map
  if (mapW > 240 && mapH > 140) {
    const globeR = Math.min(34, Math.max(22, mapH * 0.14));
    const gx = mapX + mapW - globeR - 10;
    const gy = mapY + mapH - globeR - 10;

    ctx.save();
    ctx.fillStyle = 'rgba(4, 8, 22, 0.78)';
    ctx.beginPath();
    ctx.arc(gx, gy, globeR + 5, 0, Math.PI * 2);
    ctx.fill();
    drawThermalGlobe(ctx, gx, gy, globeR, state.map, subObsLon);
    ctx.restore();
  }

  ctx.restore();
  return layout;
}
