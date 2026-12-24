import { PlanetClass, PlanetData, StarSystem, StarType } from '../types';

export interface ObservatoryAssets {
  backdrop: HTMLImageElement;
  telescope: HTMLImageElement;
  planets: Record<PlanetClass, HTMLImageElement>;
}

export interface CoronagraphRenderInput {
  star: StarSystem | null;
  selectedPlanetId: string | null;
  time: number;
  isSlewing: boolean;
  slewProgress: number; // 0..1
  coronagraphAnim: number; // 0 (open) .. 1 (deployed)
  isExposing: boolean;
  exposureProgress: number; // 0..1
  missionPhase: number;
  titleMode: boolean;
}

export interface PlanetHitTarget {
  planetId: string;
  x: number;
  y: number;
  radius: number;
}

const STAR_COLORS: Record<StarType, { core: string; glow: string; hex: string }> = {
  G: { core: '#fffbeb', glow: 'rgba(251, 191, 36, 0.85)', hex: '#fbbf24' },
  K: { core: '#fff7ed', glow: 'rgba(251, 146, 60, 0.85)', hex: '#fb923c' },
  M: { core: '#fef2f2', glow: 'rgba(248, 113, 113, 0.85)', hex: '#f87171' },
};

export function loadObservatoryAssets(): ObservatoryAssets {
  const loadImg = (src: string): HTMLImageElement => {
    const img = new Image();
    img.src = src;
    return img;
  };
  return {
    backdrop: loadImg('assets/backgrounds/deep_space_blueprint.png'),
    telescope: loadImg('assets/sprites/hwo_telescope.png'),
    planets: {
      earth2: loadImg('assets/sprites/planet_earth2.png'),
      barren: loadImg('assets/sprites/planet_barren.png'),
      greenhouse: loadImg('assets/sprites/planet_greenhouse.png'),
      gas_giant: loadImg('assets/sprites/planet_gasgiant.png'),
    },
  };
}

export function renderCoronagraphView(
  canvas: HTMLCanvasElement,
  assets: ObservatoryAssets,
  input: CoronagraphRenderInput
): PlanetHitTarget[] {
  const hitTargets: PlanetHitTarget[] = [];
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return hitTargets;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(rect.width * dpr);
  const h = Math.round(rect.height * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return hitTargets;

  ctx.save();
  ctx.scale(dpr, dpr);

  const cw = rect.width;
  const ch = rect.height;
  const cx = cw / 2;
  const cy = ch / 2;
  const maxR = Math.min(cw, ch) * 0.44;

  // 1. Deep-space blueprint background (cover fit)
  ctx.fillStyle = '#060d1a';
  ctx.fillRect(0, 0, cw, ch);

  if (assets.backdrop.complete && assets.backdrop.naturalWidth > 0) {
    const imgRatio = assets.backdrop.naturalWidth / assets.backdrop.naturalHeight;
    const viewRatio = cw / ch;
    let drawW = cw;
    let drawH = ch;
    let dx = 0;
    let dy = 0;
    if (viewRatio > imgRatio) {
      drawH = cw / imgRatio;
      dy = (ch - drawH) / 2;
    } else {
      drawW = ch * imgRatio;
      dx = (cw - drawW) / 2;
    }
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.drawImage(assets.backdrop, dx, dy, drawW, drawH);
    ctx.restore();
  }

  // Subtle vignette so center viewport pops
  const vig = ctx.createRadialGradient(cx, cy, maxR * 0.2, cx, cy, Math.max(cw, ch) * 0.72);
  vig.addColorStop(0, 'rgba(6, 13, 26, 0.08)');
  vig.addColorStop(1, 'rgba(3, 8, 18, 0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, cw, ch);

  // 2. Blueprint reticle & concentric measurement rings
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
  ctx.lineWidth = 1;
  const ringFractions = [0.28, 0.52, 0.76, 1.0];
  for (const frac of ringFractions) {
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * frac, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Crosshair ticks
  ctx.beginPath();
  ctx.moveTo(cx - maxR - 14, cy);
  ctx.lineTo(cx - 26, cy);
  ctx.moveTo(cx + 26, cy);
  ctx.lineTo(cx + maxR + 14, cy);
  ctx.moveTo(cx, cy - maxR - 14);
  ctx.lineTo(cx, cy - 26);
  ctx.moveTo(cx, cy + 26);
  ctx.lineTo(cx, cy + maxR + 14);
  ctx.stroke();

  // Outer degree ticks
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const len = deg % 45 === 0 ? 9 : 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * (maxR + 2), cy + Math.sin(rad) * (maxR + 2));
    ctx.lineTo(
      cx + Math.cos(rad) * (maxR + 2 + len),
      cy + Math.sin(rad) * (maxR + 2 + len)
    );
    ctx.stroke();
  }
  ctx.restore();

  const {
    star,
    selectedPlanetId,
    time,
    isSlewing,
    slewProgress,
    coronagraphAnim,
    isExposing,
    exposureProgress,
    titleMode,
  } = input;

  // Title background showcase mode: gentle orbiting telescope & starlight preview
  if (titleMode || !star) {
    drawTelescopeBlueprint(ctx, assets, cx, cy, maxR, time, 0.25);
    ctx.restore();
    return hitTargets;
  }

  // Slewing mode: show 6m HWO telescope smoothly slewing to target sector
  if (isSlewing) {
    drawSlewingSequence(ctx, assets, cx, cy, maxR, star, slewProgress, time);
    ctx.restore();
    return hitTargets;
  }

  // 3. Habitable Zone ring (green band) — fades in cleanly once coronagraph deploys
  const hzAlpha = 0.08 + coronagraphAnim * 0.22;
  const hzInnerPx = maxR * star.hzInnerNorm;
  const hzOuterPx = maxR * star.hzOuterNorm;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, hzOuterPx, 0, Math.PI * 2);
  ctx.arc(cx, cy, hzInnerPx, 0, Math.PI * 2, true);
  ctx.fillStyle = `rgba(52, 211, 153, ${hzAlpha.toFixed(3)})`;
  ctx.fill();

  ctx.strokeStyle = `rgba(52, 211, 153, ${(0.22 + coronagraphAnim * 0.35).toFixed(3)})`;
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, hzInnerPx, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, hzOuterPx, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Habitable Zone label
  if (coronagraphAnim > 0.3) {
    ctx.fillStyle = `rgba(110, 231, 183, ${(coronagraphAnim * 0.9).toFixed(2)})`;
    ctx.font = 'bold 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HABITABLE ZONE', cx, cy - (hzInnerPx + hzOuterPx) / 2 + 3);
  }
  ctx.restore();

  // 4. Exozodiacal dust cloud speckles (visible when star has dustLevel > 0.2)
  if (star.dustLevel > 0.18 && coronagraphAnim > 0.35) {
    ctx.save();
    const dustCount = Math.round(star.dustLevel * 75);
    const dustAlpha = Math.min(0.42, star.dustLevel * 0.45) * coronagraphAnim * (1 - star.exposureSnr * 0.004);
    ctx.fillStyle = `rgba(251, 191, 36, ${Math.max(0.06, dustAlpha).toFixed(3)})`;
    for (let i = 0; i < dustCount; i++) {
      const a = (i * 2.39996 + time * 0.06 * (i % 2 === 0 ? 1 : -1)) % (Math.PI * 2);
      const rNorm = 0.25 + ((i * 0.61803) % 0.56);
      const px = cx + Math.cos(a) * maxR * rNorm;
      const py = cy + Math.sin(a) * maxR * rNorm;
      const sz = 1.2 + (i % 3) * 0.7;
      ctx.beginPath();
      ctx.arc(px, py, sz, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Orbit paths and Exoplanets (revealed as Coronagraph + SNR climb!)
  if (coronagraphAnim > 0.45) {
    for (const planet of star.planets) {
      const orbitPx = maxR * planet.orbitRadiusNorm;
      const angle = planet.orbitAngle + time * planet.orbitSpeed;
      const px = cx + Math.cos(angle) * orbitPx;
      const py = cy + Math.sin(angle) * orbitPx;

      // Subtle orbital track when discovered
      if (planet.discovered) {
        ctx.save();
        ctx.strokeStyle =
          planet.id === selectedPlanetId
            ? 'rgba(125, 211, 252, 0.55)'
            : 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = planet.id === selectedPlanetId ? 1.5 : 1;
        ctx.beginPath();
        ctx.arc(cx, cy, orbitPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        drawPlanetNode(
          ctx,
          assets,
          planet,
          px,
          py,
          planet.id === selectedPlanetId,
          time
        );

        hitTargets.push({
          planetId: planet.id,
          x: px,
          y: py,
          radius: 28,
        });
      } else if (star.exposureSnr > 0) {
        // Faint emerging speckle hint before full SNR threshold
        const hintAlpha = Math.max(
          0,
          Math.min(0.45, (star.exposureSnr / planet.minSnrToReveal) * 0.35)
        );
        if (hintAlpha > 0.08) {
          ctx.save();
          ctx.fillStyle = `rgba(186, 230, 253, ${hintAlpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  }

  // 6. Central Star & Blinding 10-Billion-to-1 Glare (suppressed by coronagraph!)
  const starPalette = STAR_COLORS[star.type];
  const glareStrength = 1 - coronagraphAnim * 0.92;

  ctx.save();
  // Massive blinding radial glare when coronagraph is OFF
  const glareRadius = maxR * (0.28 + glareStrength * 0.85);
  const glareGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, glareRadius);
  glareGrad.addColorStop(0, starPalette.core);
  glareGrad.addColorStop(0.18, starPalette.glow);
  glareGrad.addColorStop(
    0.52,
    `rgba(251, 191, 36, ${(0.34 * glareStrength).toFixed(3)})`
  );
  glareGrad.addColorStop(1, 'rgba(6, 13, 26, 0)');
  ctx.fillStyle = glareGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, glareRadius, 0, Math.PI * 2);
  ctx.fill();

  // 6-point hexagonal-mirror diffraction spikes when unmasked
  if (glareStrength > 0.14) {
    ctx.strokeStyle = `rgba(255, 251, 235, ${(0.68 * glareStrength).toFixed(3)})`;
    ctx.lineWidth = 2.2 * glareStrength + 0.6;
    const spikeLen = maxR * (0.45 + glareStrength * 0.65);
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + Math.PI / 6;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(ang) * spikeLen, cy - Math.sin(ang) * spikeLen);
      ctx.lineTo(cx + Math.cos(ang) * spikeLen, cy + Math.sin(ang) * spikeLen);
      ctx.stroke();
    }
  }

  // Star core disc
  ctx.fillStyle = starPalette.core;
  ctx.beginPath();
  ctx.arc(cx, cy, 13 + glareStrength * 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 7. Animated Hexagonal Coronagraph Occulter Mask
  if (coronagraphAnim > 0.01) {
    const maskR = 22 * coronagraphAnim;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((1 - coronagraphAnim) * 0.8);

    // Outer cyan optical suppression ring
    ctx.strokeStyle = `rgba(56, 189, 248, ${(0.85 * coronagraphAnim).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const vx = Math.cos(a) * (maskR + 5);
      const vy = Math.sin(a) * (maskR + 5);
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.stroke();

    // Dark central occulter hex
    ctx.fillStyle = '#071224';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const vx = Math.cos(a) * maskR;
      const vy = Math.sin(a) * maskR;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner cross-dot
    ctx.fillStyle = starPalette.hex;
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 8. Active Exposure Integration Sweep Ring
  if (isExposing) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.92)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      cx,
      cy,
      maxR + 10,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * exposureProgress
    );
    ctx.stroke();

    // Subtle radar integration sweep wedge
    const sweepAngle = -Math.PI / 2 + Math.PI * 2 * exposureProgress;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle) * maxR, cy + Math.sin(sweepAngle) * maxR);
    ctx.stroke();
    ctx.restore();
  }

  // 9. Small 6m HWO Telescope blueprint badge in bottom-left above toast safe zone
  if (assets.telescope.complete && assets.telescope.naturalWidth > 0 && cw > 260) {
    const badgeSize = Math.min(68, cw * 0.13);
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.drawImage(assets.telescope, 12, ch - badgeSize - 52, badgeSize, badgeSize);
    ctx.restore();
  }

  ctx.restore();
  return hitTargets;
}

function drawPlanetNode(
  ctx: CanvasRenderingContext2D,
  assets: ObservatoryAssets,
  planet: PlanetData,
  x: number,
  y: number,
  isSelected: boolean,
  time: number
): void {
  ctx.save();

  const isRevealedArt = planet.classifiedAs !== null;
  const visualRadius = isRevealedArt
    ? planet.trueClass === 'gas_giant'
      ? 19
      : 14
    : planet.isRocky
    ? 9
    : 13;

  // Selection or discovery pulse ring
  if (isSelected) {
    const pulse = 1 + Math.sin(time * 5) * 0.12;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, (visualRadius + 9) * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Blueprint corner brackets
    const b = visualRadius + 13;
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.5;
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    for (const [sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(x + sx * b, y + sy * (b - 6));
      ctx.lineTo(x + sx * b, y + sy * b);
      ctx.lineTo(x + sx * (b - 6), y + sy * b);
      ctx.stroke();
    }
  } else if (planet.classifiedAs === 'earth2') {
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, visualRadius + 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Planet image (after classification) OR authentic optical point-source glow (before classification)
  const sprite = assets.planets[planet.trueClass];
  if (isRevealedArt && sprite.complete && sprite.naturalWidth > 0) {
    ctx.drawImage(
      sprite,
      x - visualRadius,
      y - visualRadius,
      visualRadius * 2,
      visualRadius * 2
    );
  } else {
    // Pale-blue/white exoplanet optical point-source before characterization
    const pGrad = ctx.createRadialGradient(x, y, 1, x, y, visualRadius + 6);
    pGrad.addColorStop(0, '#ffffff');
    pGrad.addColorStop(0.45, planet.inHabitableZone ? '#7dd3fc' : '#fde68a');
    pGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(x, y, visualRadius + 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(x, y, visualRadius * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Planet label
  ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  const label =
    planet.classifiedAs === 'earth2'
      ? `${planet.name.split(' ').pop()} ★ EARTH 2.0`
      : planet.name.split(' ').slice(-1)[0].toUpperCase();
  const textW = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(6, 13, 26, 0.82)';
  ctx.fillRect(x - textW / 2 - 5, y + visualRadius + 6, textW + 10, 16);
  ctx.fillStyle =
    planet.classifiedAs === 'earth2'
      ? '#34d399'
      : isSelected
      ? '#7dd3fc'
      : '#e2e8f0';
  ctx.fillText(label, x, y + visualRadius + 18);

  ctx.restore();
}

function drawSlewingSequence(
  ctx: CanvasRenderingContext2D,
  assets: ObservatoryAssets,
  cx: number,
  cy: number,
  maxR: number,
  star: StarSystem,
  slewProgress: number,
  time: number
): void {
  ctx.save();
  // Animated sector arc
  const targetRad = (star.sectorAngle * Math.PI) / 180;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(
    cx,
    cy,
    maxR * 0.72,
    targetRad - (1 - slewProgress) * 1.8,
    targetRad
  );
  ctx.stroke();

  // Telescope sprite centered and gently rotating into alignment
  if (assets.telescope.complete && assets.telescope.naturalWidth > 0) {
    const size = Math.min(180, maxR * 1.15);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(time * 2.5) * 0.08 + (1 - slewProgress) * 0.35);
    ctx.drawImage(assets.telescope, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 14px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `SLEWING 6M MIRROR TO ${star.name.toUpperCase()}...`,
    cx,
    cy + maxR * 0.66
  );
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "Space Mono", monospace';
  ctx.fillText(
    `SECTOR ${star.sectorAngle}° · ${Math.round(slewProgress * 100)}%`,
    cx,
    cy + maxR * 0.66 + 20
  );
  ctx.restore();
}

function drawTelescopeBlueprint(
  ctx: CanvasRenderingContext2D,
  assets: ObservatoryAssets,
  cx: number,
  cy: number,
  maxR: number,
  time: number,
  orbitSpeed: number
): void {
  ctx.save();
  // Soft emerald HZ showcase ring
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(cx, cy, maxR * 0.64, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Gently hovering 6m HWO telescope sprite
  if (assets.telescope.complete && assets.telescope.naturalWidth > 0) {
    const size = Math.min(220, maxR * 1.25);
    const bob = Math.sin(time * 1.4) * 6;
    ctx.drawImage(assets.telescope, cx - size / 2, cy - size / 2 + bob, size, size);
  }

  // Showcase Earth 2.0 orbiting gently on the outer ring
  if (assets.planets.earth2.complete && assets.planets.earth2.naturalWidth > 0) {
    const a = time * orbitSpeed;
    const px = cx + Math.cos(a) * maxR * 0.64;
    const py = cy + Math.sin(a) * maxR * 0.64;
    ctx.drawImage(assets.planets.earth2, px - 18, py - 18, 36, 36);
  }
  ctx.restore();
}
