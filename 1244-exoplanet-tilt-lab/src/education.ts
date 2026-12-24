import { BadgeDef, BadgeId, ConceptDef, ConceptId } from './types';

export const BADGES: BadgeDef[] = [
  {
    id: 'temperate_haven',
    title: 'Temperate Haven',
    subtitle: 'Balanced Liquid-Water World',
    icon: '🌍',
    accent: '#34d399',
    summary:
      'Over 62% of your planet stayed in the liquid-water habitable zone (0°C to 38°C) with a steady, non-wobbling spin axis.',
    scienceFact:
      'Earth’s 23.5° axial tilt and deep oceans create mild seasons where liquid water persists across most latitudes all year.',
    goalHint: 'Keep Habitability ≥ 62% with a stable axis (try 15°–30° tilt + Giant Moon).',
  },
  {
    id: 'equatorial_ice',
    title: 'Equatorial Ice Belt',
    subtitle: 'Flipped Alien Climate',
    icon: '❄️',
    accent: '#38bdf8',
    summary:
      'At extreme tilt (≥ 68°), your equator froze below 0°C into a gleaming ice belt while a pole baked above 22°C!',
    scienceFact:
      'Above 54° obliquity, a planet’s poles actually receive MORE total sunlight per year than its equator—flipping Earth’s climate upside down!',
    goalHint: 'Set Axial Tilt to 75°–90° (try the 85° preset) and watch the equator freeze.',
  },
  {
    id: 'polar_summer',
    title: 'Polar Summer',
    subtitle: 'Midnight-Sun Heatwave',
    icon: '☀️',
    accent: '#fb923c',
    summary:
      'Your tilted pole pointed directly toward the star, heating past 35°C under continuous 24-hour polar daylight.',
    scienceFact:
      'On Uranus (98° tilt), each pole experiences 42 continuous Earth years of sunlight followed by 42 years of freezing darkness.',
    goalHint: 'Push Axial Tilt ≥ 55° and lower Ocean Heat Capacity to bake a summer pole past 35°C.',
  },
  {
    id: 'moon_stabilized',
    title: 'Moon-Stabilized World',
    subtitle: 'Gravitational Anchor',
    icon: '🌙',
    accent: '#a78bfa',
    summary:
      'You engaged a Giant Moon to anchor a high-tilt world (≥ 45°), stopping chaotic spin-axis wobbles.',
    scienceFact:
      'Earth’s unusually large Moon tugs on our equatorial bulge, keeping our tilt near 23.5° instead of swinging wildly like Mars.',
    goalHint: 'Set Axial Tilt ≥ 45° and turn ON the Giant Moon Stabilizer.',
  },
  {
    id: 'ring_shade',
    title: 'Ring-Shaded Oasis',
    subtitle: 'Planetary Sun-Umbrella',
    icon: '🪐',
    accent: '#facc15',
    summary:
      'You deployed a dense Planetary Ring system (≥ 40%) that cast cooling shadows while keeping ≥ 48% of the world habitable.',
    scienceFact:
      'Saturn’s icy rings cast sharp shadows across its winter hemisphere, cooling upper clouds by tens of degrees.',
    goalHint: 'Raise Planetary Rings to ≥ 40% while maintaining ≥ 48% Habitability.',
  },
  {
    id: 'flare_survivor',
    title: 'Flare Survivor',
    subtitle: 'Resilient Biosphere',
    icon: '⚡',
    accent: '#f472b6',
    summary:
      'Your ocean heat buffer and climate defenses survived a full Stellar Flare radiation spike above 42% habitability!',
    scienceFact:
      'Deep oceans have enormous heat capacity, absorbing sudden bursts of starlight energy like a giant planetary thermal sponge.',
    goalHint: 'Survive a Stellar Flare cycle while keeping Habitability ≥ 42% (boost Ocean Capacity!).',
  },
];

export const BADGE_MAP: Record<BadgeId, BadgeDef> = Object.fromEntries(
  BADGES.map((b) => [b.id, b]),
) as Record<BadgeId, BadgeDef>;

export const CONCEPTS: Record<ConceptId, ConceptDef> = {
  obliquity: {
    id: 'obliquity',
    term: 'Obliquity (Axial Tilt)',
    title: 'How Axial Tilt Sculpts Seasons',
    icon: '🧭',
    accent: '#38bdf8',
    plainDefinition:
      'Obliquity is the angle a planet leans sideways compared to its orbit. At 0°, sunlight hits the equator evenly all year (perpetual spring).',
    inGameEffect:
      'Past 54°, the poles face the star directly in summer and bake, while the equator receives grazing sunlight and can freeze into an icy belt!',
    realWorldLink:
      'Earth leans at 23.5° (mild seasons), while Uranus leans at 98°—basically rolling on its side around the Sun.',
  },
  eccentricity: {
    id: 'eccentricity',
    term: 'Orbital Eccentricity',
    title: 'Stretched Orbits & Uneven Seasons',
    icon: '🛸',
    accent: '#f59e0b',
    plainDefinition:
      'Eccentricity measures how stretched an orbit is: 0.0 is a perfect circle, while 0.6 is a long oval (ellipse).',
    inGameEffect:
      'By Kepler’s 2nd Law, your planet whips faster and hotter when close to the star, then lingers slower and colder far away!',
    realWorldLink:
      'Many discovered exoplanets follow highly eccentric orbits, causing brief scorching summers and long deep-freeze winters.',
  },
  ocean_buffer: {
    id: 'ocean_buffer',
    term: 'Ocean Heat Capacity',
    title: 'Oceans as a Thermal Sponge',
    icon: '🌊',
    accent: '#2dd4bf',
    plainDefinition:
      'Heat capacity is how much energy water can soak up before its temperature changes. Deep oceans warm up and cool down very slowly.',
    inGameEffect:
      'High Ocean Capacity smooths out harsh summer/winter extremes and shields your world during Stellar Flares. Low capacity creates wild desert swings!',
    realWorldLink:
      'Coastal cities on Earth stay much milder than inland deserts because nearby oceans store and release heat gently.',
  },
  ring_shadow: {
    id: 'ring_shadow',
    term: 'Ring Shadows & Albedo',
    title: 'Cooling Shadows & Ice Reflection',
    icon: '🪐',
    accent: '#facc15',
    plainDefinition:
      'Planetary rings block incoming starlight, casting a cool shadow band. Albedo is how much sunlight bright ice reflects back into space.',
    inGameEffect:
      'Deploying rings cools shaded latitudes—helping tame hot zones—while freezing ice raises albedo and keeps cold belts frosty.',
    realWorldLink:
      'Earth’s bright polar ice caps have high albedo; when ice melts, darker ocean absorbs more heat, speeding up warming.',
  },
  chaotic_wobble: {
    id: 'chaotic_wobble',
    term: 'Chaotic Tilt Wobble',
    title: 'Why Giant Moons Matter!',
    icon: '🌀',
    accent: '#c084fc',
    plainDefinition:
      'Without a large moon’s steady gravitational tug, a high-tilt planet’s spin axis can wobble chaotically over time.',
    inGameEffect:
      'Notice the amber wobble arc on the axis! Unpredictable tilt swings lower your Climate Stability. Turn ON the Giant Moon Stabilizer to lock it steady.',
    realWorldLink:
      'Mars lacks a giant moon, so its axial tilt has swung between 15° and 45° over millions of years, shifting its ice caps.',
  },
  super_storm: {
    id: 'super_storm',
    term: 'Super-Storm Heat Transfer',
    title: 'Massive Super-Storms Forming!',
    icon: '🌪️',
    accent: '#60a5fa',
    plainDefinition:
      'When one part of a planet is scorching hot and another is freezing cold, giant winds rush between them—creating massive super-storms.',
    inGameEffect:
      'Swirling cyclones appear when the pole-to-equator temperature gap exceeds 42°C. They actively carry heat from hot zones toward cold zones!',
    realWorldLink:
      'On Earth, hurricanes and jet streams move tropical heat toward the poles, acting like a giant atmospheric radiator.',
  },
  stellar_flare: {
    id: 'stellar_flare',
    term: 'Stellar Flare Cycle',
    title: 'Incoming Radiation Spike!',
    icon: '⚡',
    accent: '#fb7185',
    plainDefinition:
      'A stellar flare is a sudden burst of intense light and energy erupting from a host star’s magnetic field.',
    inGameEffect:
      'Flares temporarily boost incoming starlight by +44%. High Ocean Heat Capacity and Ring Shadows help your biosphere survive without overheating!',
    realWorldLink:
      'Red dwarf stars (like Proxima Centauri) erupt with frequent super-flares that challenge the habitability of nearby exoplanets.',
  },
};

export interface TutorialStep {
  title: string;
  subtitle: string;
  body: string;
  tip: string;
  mode: 'tilt' | 'systems' | 'goals';
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Axial Tilt Sculpting',
    subtitle: 'Compare 0° vs. 85° Obliquity',
    body: 'A planet’s axial tilt (obliquity) controls where direct starlight lands. At 0°, the equator stays warm all year. Tilt to 85° like Uranus and the poles bake in 24-hour summer while the equator freezes into an ice belt!',
    tip: 'Use the Axial Tilt slider or quick presets (0°, 23.5°, 60°, 85°) to test extreme seasons.',
    mode: 'tilt',
  },
  {
    title: '2. Orbits, Oceans & Protectors',
    subtitle: 'Balance Heat & Stop Chaotic Wobbles',
    body: 'Stretch the orbit with Eccentricity for faster, hotter summers. Raise Ocean Heat Capacity to buffer harsh swings, deploy Planetary Rings for cooling shadows, and activate a Giant Moon to stop chaotic tilt wobbles.',
    tip: 'Watch the Orbital Mini-View and temperature gauges respond in real time!',
    mode: 'systems',
  },
  {
    title: '3. Weather Flares & Earn Badges',
    subtitle: 'Unlock All 6 Habitability Badges',
    body: 'Extreme temperature gaps trigger Massive Super-Storms that redistribute heat, and periodic Stellar Flares test your climate resilience. Stabilize alien climate zones to unlock glowing badges and science summary cards!',
    tip: 'New concept pop-ups will explain each climate phenomenon as you discover it.',
    mode: 'goals',
  },
];

/**
 * Renders the animated side-by-side educational diagram inside the onboarding tutorial canvas.
 */
export function drawTutorialDiagram(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mode: TutorialStep['mode'],
  t: number,
): void {
  ctx.clearRect(0, 0, width, height);

  // Subtle starfield background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0a1228');
  bg.addColorStop(1, '#131d3a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(width / 2, 12);
  ctx.lineTo(width / 2, height - 12);
  ctx.stroke();

  if (mode === 'tilt') {
    drawMiniPlanetPanel(ctx, width * 0.25, height * 0.43, Math.min(width * 0.11, height * 0.25), 0, '0° Perpetual Spring', 'Warm Equator • Cool Poles', t, false);
    drawMiniPlanetPanel(ctx, width * 0.75, height * 0.43, Math.min(width * 0.11, height * 0.25), -85, '85° Extreme Tilt', 'Baking Pole • Equatorial Ice!', t, true);
  } else if (mode === 'systems') {
    // Left: Eccentric orbit diagram
    const lx = width * 0.25;
    const ly = height * 0.44;
    const rx = Math.min(width * 0.18, 82);
    const ry = rx * 0.6;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(lx, ly, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Star at focus
    const fx = lx - rx * 0.42;
    const starGrad = ctx.createRadialGradient(fx, ly, 2, fx, ly, 18);
    starGrad.addColorStop(0, '#fff7ed');
    starGrad.addColorStop(0.45, '#f59e0b');
    starGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = starGrad;
    ctx.beginPath();
    ctx.arc(fx, ly, 18, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting planet faster near star
    const ang = t * 1.4;
    const px = lx + Math.cos(ang) * rx;
    const py = ly + Math.sin(ang) * ry;
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Stretched Eccentric Orbit', lx, height - 18);

    // Right: Ring + Moon planet
    const rxCenter = width * 0.75;
    const r = Math.min(width * 0.105, height * 0.24);
    drawMiniPlanetPanel(ctx, rxCenter, ly, r, -23.5, 'Rings + Giant Moon', 'Shade & Steady Axis', t, false, true);
  } else {
    // Left: Super-storm + Stellar flare
    const lx = width * 0.25;
    const ly = height * 0.43;
    const r = Math.min(width * 0.105, height * 0.24);

    // Flare wave from left
    const wave = (t * 0.9) % 1;
    ctx.strokeStyle = `rgba(251, 146, 60, ${0.85 * (1 - wave)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(10, ly, 24 + wave * (width * 0.36), -0.55, 0.55);
    ctx.stroke();

    drawMiniPlanetPanel(ctx, lx + 12, ly, r, -55, 'Flares & Super-Storms', 'Oceans Buffer Heat Spikes', t, true);

    // Right: Glowing Habitability Badges showcase
    const rxCenter = width * 0.75;
    const icons = ['🌍', '❄️', '☀️', '🌙', '🪐', '⚡'];
    const colors = ['#34d399', '#38bdf8', '#fb923c', '#a78bfa', '#facc15', '#f472b6'];
    for (let i = 0; i < 6; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const bx = rxCenter + (col - 1) * 46;
      const by = height * 0.36 + row * 46 + Math.sin(t * 2.5 + i) * 3;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = colors[i];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icons[i], bx, by + 1);
      ctx.restore();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('6 Unlockable Climate Badges', rxCenter, height - 14);
  }
}

function drawMiniPlanetPanel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  tiltDeg: number,
  title: string,
  caption: string,
  t: number,
  extreme: boolean,
  withRingAndMoon = false,
): void {
  // Incoming sunlight arrows from left
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    const ry = cy + i * (r * 0.65);
    const shift = (t * 24) % 16;
    ctx.beginPath();
    ctx.moveTo(cx - r * 2.1 + shift * 0.3, ry);
    ctx.lineTo(cx - r * 1.25 + shift * 0.3, ry);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(cx, cy);
  const tiltRad = (tiltDeg * Math.PI) / 180;
  ctx.rotate(tiltRad);

  // Planet heatmap gradient along local N-S axis
  const grad = ctx.createLinearGradient(0, -r, 0, r);
  if (extreme) {
    // Baking pole, icy equator!
    grad.addColorStop(0, '#ef4444');
    grad.addColorStop(0.28, '#f59e0b');
    grad.addColorStop(0.5, '#e0f2fe');
    grad.addColorStop(0.72, '#38bdf8');
    grad.addColorStop(1, '#1d4ed8');
  } else {
    // Cool poles, green/warm equator
    grad.addColorStop(0, '#bae6fd');
    grad.addColorStop(0.22, '#34d399');
    grad.addColorStop(0.5, '#f59e0b');
    grad.addColorStop(0.78, '#34d399');
    grad.addColorStop(1, '#bae6fd');
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  if (withRingAndMoon) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.65, r * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glowing axial-tilt vector
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.38);
  ctx.lineTo(0, r * 1.38);
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(0, -r * 1.38, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (withRingAndMoon) {
    const mx = cx + Math.cos(t * 1.8) * (r * 1.85);
    const my = cy + Math.sin(t * 1.8) * (r * 0.75);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 12px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, cx, cy + r + 24);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px "Varela Round", sans-serif';
  ctx.fillText(caption, cx, cy + r + 39);
}
