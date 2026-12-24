import type { EpochData, StarSystemCase } from '../types';

export interface OrbitalSprites {
  bg: HTMLImageElement;
  star: HTMLImageElement;
  giant: HTMLImageElement;
  moon: HTMLImageElement;
  ready: boolean;
}

export function loadOrbitalSprites(): OrbitalSprites {
  const bg = new Image();
  const star = new Image();
  const giant = new Image();
  const moon = new Image();
  const bundle: OrbitalSprites = { bg, star, giant, moon, ready: false };

  let loadedCount = 0;
  const onLoad = () => {
    loadedCount++;
    if (loadedCount >= 4) bundle.ready = true;
  };
  for (const img of [bg, star, giant, moon]) {
    img.onload = onLoad;
    img.onerror = onLoad;
  }
  bg.src = 'assets/bg_observatory.png';
  star.src = 'assets/host_star.png';
  giant.src = 'assets/gas_giant.png';
  moon.src = 'assets/exomoon.png';
  return bundle;
}

export interface OrbitalRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  timeSec: number;
  sprites: OrbitalSprites;
  sys: StarSystemCase | null;
  epoch: EpochData | null;
  /** Scrubbed transit phase in hours (-5..+5) or null to auto-animate */
  scrubHours: number | null;
  /** Whether to reveal the exomoon (true on title screen or after confirmed verdict) */
  revealMoon: boolean;
  /** True when rendering full-screen title background */
  isTitleBackdrop: boolean;
}

export function renderOrbitalView(p: OrbitalRenderParams): void {
  const { ctx, width, height, timeSec, sprites, sys, epoch, scrubHours, revealMoon, isTitleBackdrop } = p;
  if (width <= 0 || height <= 0) return;

  ctx.save();
  // Deep indigo fill
  ctx.fillStyle = '#0B1026';
  ctx.fillRect(0, 0, width, height);

  // Draw nebula backdrop cover-fit
  if (sprites.bg.complete && sprites.bg.naturalWidth > 0) {
    const imgRatio = sprites.bg.naturalWidth / sprites.bg.naturalHeight;
    const viewRatio = width / height;
    let dw = width;
    let dh = height;
    let dx = 0;
    let dy = 0;
    if (viewRatio > imgRatio) {
      dh = width / imgRatio;
      dy = (height - dh) * 0.5;
    } else {
      dw = height * imgRatio;
      dx = (width - dw) * 0.5;
    }
    ctx.globalAlpha = isTitleBackdrop ? 0.85 : 0.65;
    ctx.drawImage(sprites.bg, dx, dy, dw, dh);
    ctx.globalAlpha = 1;
  }

  // Subtle observatory radar crosshair grid
  const cx = width * 0.5;
  const cy = isTitleBackdrop ? height * 0.25 : height * 0.52;
  const minDim = Math.min(width, height);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let r = 1; r <= 3; r++) {
    ctx.beginPath();
    ctx.arc(cx, cy, minDim * 0.16 * r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Orbital geometry
  const starRadius = isTitleBackdrop ? minDim * 0.13 : minDim * 0.22;
  const orbitRx = isTitleBackdrop ? Math.min(width * 0.36, minDim * 0.54) : width * 0.42;
  const orbitRy = isTitleBackdrop ? minDim * 0.085 : height * 0.14;

  // Compute planet transit angle (0 = directly in front of star)
  let planetNormX: number; // -1..+1 across front of star
  let inFront = true;
  let orbitAngle = 0;

  if (scrubHours !== null && sys && epoch) {
    const centerHours = epoch.trueOCMinutes / 60;
    const relHours = scrubHours - centerHours;
    // Map -5..+5 hours across the front transit arc
    planetNormX = Math.max(-1.05, Math.min(1.05, relHours / 3.8));
    orbitAngle = Math.asin(Math.max(-1, Math.min(1, planetNormX)));
    inFront = true;
  } else {
    // Smooth continuous orbit (start at an angle where planet & moon are clearly separated from star on title)
    const speed = isTitleBackdrop ? 0.38 : 0.65;
    const startOffset = isTitleBackdrop ? 0.85 : 0;
    orbitAngle = (timeSec * speed + startOffset) % (Math.PI * 2);
    planetNormX = Math.sin(orbitAngle);
    inFront = Math.cos(orbitAngle) >= 0;
  }

  const px = cx + Math.sin(orbitAngle) * orbitRx;
  const py = cy + Math.cos(orbitAngle) * orbitRy;
  const giantRadius = starRadius * 0.34;

  // Moon orbit around gas giant
  const showMoon = revealMoon && (isTitleBackdrop || (sys?.hasMoon ?? false));
  const moonPhase =
    isTitleBackdrop
      ? timeSec * 1.45
      : (epoch?.moonPhaseRad ?? 0) + (scrubHours !== null ? scrubHours * 0.18 : timeSec * 1.15);
  const moonOrbitRx = giantRadius * 2.55;
  const moonOrbitRy = giantRadius * 0.72;
  const mx = px + Math.cos(moonPhase) * moonOrbitRx;
  const my = py + Math.sin(moonPhase) * moonOrbitRy;
  const moonInFrontOfPlanet = Math.sin(moonPhase) >= 0;
  const moonRadius = giantRadius * 0.38;

  // Draw habitable-zone orbital track (back half)
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, orbitRx, orbitRy, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Draw planet behind star if in back half
  if (!inFront) {
    drawPlanetSystem(ctx, sprites, px, py, giantRadius, mx, my, moonRadius, moonOrbitRx, moonOrbitRy, showMoon, moonInFrontOfPlanet, false);
  }

  // Draw host star glow + sprite
  const pulse = 1 + Math.sin(timeSec * 2.2) * 0.03;
  const glow = ctx.createRadialGradient(cx, cy, starRadius * 0.4, cx, cy, starRadius * 1.85 * pulse);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
  glow.addColorStop(0.55, 'rgba(251, 191, 36, 0.12)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, starRadius * 1.85 * pulse, 0, Math.PI * 2);
  ctx.fill();

  if (sprites.star.complete && sprites.star.naturalWidth > 0) {
    const sSize = starRadius * 2.35;
    ctx.drawImage(sprites.star, cx - sSize * 0.5, cy - sSize * 0.5, sSize, sSize);
  } else {
    ctx.fillStyle = sys?.starTint ?? '#FBBF24';
    ctx.beginPath();
    ctx.arc(cx, cy, starRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // If current case has starspots, show subtle dark rotating starspots on the stellar disk!
  const hasStarspots = Boolean(sys && sys.epochs.some((e) => e.features.some((f) => f.kind === 'starspot')));
  if (hasStarspots && !isTitleBackdrop) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, starRadius * 0.92, 0, Math.PI * 2);
    ctx.clip();
    const rot = (timeSec * 0.25) % (Math.PI * 2);
    const spotX = cx + Math.sin(rot) * starRadius * 0.65;
    const spotY = cy - starRadius * 0.22;
    if (Math.cos(rot) > -0.2) {
      ctx.fillStyle = 'rgba(45, 20, 10, 0.55)';
      ctx.beginPath();
      ctx.ellipse(spotX, spotY, starRadius * 0.16, starRadius * 0.12, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw habitable-zone orbital track (front half)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, orbitRx, orbitRy, 0, 0, Math.PI);
  ctx.stroke();

  // Draw planet in front of star + transit silhouette glow
  if (inFront) {
    const isTransiting = Math.abs(px - cx) < starRadius + giantRadius;
    if (isTransiting && !isTitleBackdrop) {
      // Subtle transit shadow highlight ring
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, giantRadius * 1.28, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawPlanetSystem(ctx, sprites, px, py, giantRadius, mx, my, moonRadius, moonOrbitRx, moonOrbitRy, showMoon, moonInFrontOfPlanet, isTransiting);
  }

  // Title backdrop decorative scrolling light curve along bottom
  if (isTitleBackdrop) {
    drawTitleLightCurveRibbon(ctx, width, height, timeSec);
  } else if (sys) {
    // Compact telemetry caption in top-left of orbital viewport
    ctx.font = '600 11px "Space Mono", monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.9)';
    ctx.textAlign = 'left';
    const label = showMoon && sys.moonName
      ? `EXOMOON CONFIRMED: ${sys.moonName.toUpperCase()}`
      : `ORBITAL VIEW • P = ${sys.orbitalPeriodDays}d`;
    ctx.fillStyle = showMoon && sys.moonName ? '#34D399' : '#94A3B8';
    ctx.fillText(label, 12, 18);

    if (!showMoon && sys.hasMoon) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.fillText('COMPANION: UNCONFIRMED', 12, height - 10);
    } else if (hasStarspots && !showMoon) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.fillText('STAR ACTIVITY: ACTIVE SPOTS', 12, height - 10);
    }
  }

  ctx.restore();
}

function drawPlanetSystem(
  ctx: CanvasRenderingContext2D,
  sprites: OrbitalSprites,
  px: number,
  py: number,
  giantRadius: number,
  mx: number,
  my: number,
  moonRadius: number,
  moonOrbitRx: number,
  moonOrbitRy: number,
  showMoon: boolean,
  moonInFront: boolean,
  isTransiting: boolean
): void {
  if (showMoon) {
    // Moon orbit ring
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(px, py, moonOrbitRx, moonOrbitRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (!moonInFront) {
      drawMoonSprite(ctx, sprites, mx, my, moonRadius);
    }
  }

  // Draw Gas Giant
  if (sprites.giant.complete && sprites.giant.naturalWidth > 0) {
    const gSize = giantRadius * 2.15;
    ctx.drawImage(sprites.giant, px - gSize * 0.5, py - gSize * 0.5, gSize, gSize);
    if (isTransiting) {
      // Darken slightly when silhouetted against star
      ctx.fillStyle = 'rgba(8, 14, 34, 0.32)';
      ctx.beginPath();
      ctx.arc(px, py, giantRadius * 0.96, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(px, py, giantRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  if (showMoon && moonInFront) {
    drawMoonSprite(ctx, sprites, mx, my, moonRadius);
  }
}

function drawMoonSprite(
  ctx: CanvasRenderingContext2D,
  sprites: OrbitalSprites,
  mx: number,
  my: number,
  moonRadius: number
): void {
  // Subtle emerald halo so the ocean moon pops
  const halo = ctx.createRadialGradient(mx, my, moonRadius * 0.5, mx, my, moonRadius * 2.2);
  halo.addColorStop(0, 'rgba(52, 211, 153, 0.45)');
  halo.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(mx, my, moonRadius * 2.2, 0, Math.PI * 2);
  ctx.fill();

  if (sprites.moon.complete && sprites.moon.naturalWidth > 0) {
    const mSize = moonRadius * 2.2;
    ctx.drawImage(sprites.moon, mx - mSize * 0.5, my - mSize * 0.5, mSize, mSize);
  } else {
    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.arc(mx, my, moonRadius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTitleLightCurveRibbon(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number
): void {
  const baseY = height * 0.86;
  const amp = Math.min(42, height * 0.065);
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const phaseShift = (timeSec * 0.08) % 1;
  for (let x = 0; x <= width; x += 4) {
    const u = ((x / width) + phaseShift) % 1;
    // Main dip at u = 0.5, moon shoulder at u = 0.42
    const dMain = Math.abs(u - 0.5);
    let dip = 0;
    if (dMain < 0.06) {
      const k = dMain / 0.06;
      dip += amp * (1 - k * k * k * k);
    }
    const dMoon = Math.abs(u - 0.415);
    if (dMoon < 0.018) {
      const k = dMoon / 0.018;
      dip += amp * 0.22 * (1 - k * k);
    }
    const jitter = Math.sin(x * 0.12 + timeSec * 2) * 1.4;
    const y = baseY + dip + jitter;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}
