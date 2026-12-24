import type {
  AerosolType,
  AtmosphereParams,
  MatchEvaluation,
  RGB,
  SkyOpticalState,
  WorldDef,
} from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export function rgbToCss(c: RGB, alpha = 1): string {
  const r = Math.round(clamp(c.r, 0, 255));
  const g = Math.round(clamp(c.g, 0, 255));
  const b = Math.round(clamp(c.b, 0, 255));
  return alpha >= 0.999 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

export function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = clamp(t, 0, 1);
  return {
    r: a.r + (b.r - a.r) * k,
    g: a.g + (b.g - a.g) * k,
    b: a.b + (b.b - a.b) * k,
  };
}

/**
 * Planck blackbody spectral radiance at wavelength (nm) and temperature (K),
 * normalized across visible R(650nm), G(550nm), B(450nm) for display.
 */
function planckRadiance(wavelengthNm: number, tempK: number): number {
  const lambdaM = wavelengthNm * 1e-9;
  const h = 6.62607015e-34;
  const c = 2.99792458e8;
  const kB = 1.380649e-23;
  const exponent = (h * c) / (lambdaM * kB * tempK);
  return 1 / (Math.pow(lambdaM, 5) * (Math.exp(Math.min(exponent, 80)) - 1));
}

export function computeBlackbodySpectrum(tempK: number): [number, number, number] {
  const t = clamp(tempK, 2500, 14000);
  const rRaw = planckRadiance(650, t);
  const gRaw = planckRadiance(550, t);
  const bRaw = planckRadiance(450, t);
  const maxVal = Math.max(rRaw, gRaw, bRaw, 1e-30);
  // Apply gentle perceptual gamma so 5,778K reads as crisp white-warm sunlight
  return [
    Math.pow(rRaw / maxVal, 0.72),
    Math.pow(gRaw / maxVal, 0.72),
    Math.pow(bRaw / maxVal, 0.72),
  ];
}

export function getStarSpectralClass(tempK: number): string {
  if (tempK < 3700) return 'M-Dwarf';
  if (tempK < 5200) return 'K-Star';
  if (tempK < 6100) return 'G-Star';
  if (tempK < 7600) return 'F-Star';
  if (tempK < 9800) return 'A-Star';
  return 'B-Giant';
}

export const AEROSOL_LABELS: Record<AerosolType, string> = {
  clear: 'Clear Air',
  iron_dust: 'Iron-Oxide Dust',
  tholin_haze: 'Orange Tholin Haze',
  sulfuric_cloud: 'Sulfuric Clouds',
  sodium_silicate: 'Sodium-Silicate',
  methane_ice: 'Methane Ice Haze',
  volcanic_ash: 'Volcanic Sulfur Ash',
};

interface AerosolProfile {
  /** Wide-angle scattered color tint [R, G, B] */
  scatterTint: [number, number, number];
  /** Extinction/absorption factors [R, G, B] */
  absorption: [number, number, number];
  /** Forward-scattering aureole color multiplier at sunset [R, G, B] */
  sunsetAureoleBias: [number, number, number];
  /** How strongly it diffuses/softens the sun disc (0..1) */
  diffusion: number;
}

const AEROSOL_PROFILES: Record<AerosolType, AerosolProfile> = {
  clear: {
    scatterTint: [0.96, 0.98, 1.0],
    absorption: [0.16, 0.22, 0.3],
    sunsetAureoleBias: [1.0, 0.78, 0.52],
    diffusion: 0.15,
  },
  iron_dust: {
    // Mars: fine ~1.5um iron dust absorbs blue at wide angles (butterscotch day),
    // but forward-scatters blue around the low sun (eerie blue Martian sunset!)
    scatterTint: [1.08, 0.68, 0.42],
    absorption: [0.18, 0.45, 0.92],
    sunsetAureoleBias: [0.46, 0.74, 1.25],
    diffusion: 0.48,
  },
  tholin_haze: {
    // Titan: dense organic tholin haze strongly absorbs blue/violet -> deep tangerine-amber
    scatterTint: [1.12, 0.56, 0.14],
    absorption: [0.12, 0.52, 1.55],
    sunsetAureoleBias: [1.12, 0.66, 0.22],
    diffusion: 0.82,
  },
  sulfuric_cloud: {
    // Venus: ultra-dense pale yellow-ochre sulfuric cloud deck
    scatterTint: [1.04, 0.92, 0.58],
    absorption: [0.15, 0.24, 0.62],
    sunsetAureoleBias: [1.05, 0.85, 0.48],
    diffusion: 0.95,
  },
  sodium_silicate: {
    // Hot Jupiter: sodium D-line absorbs yellow-green, leaving deep indigo-magenta
    scatterTint: [0.76, 0.34, 0.96],
    absorption: [0.35, 0.95, 0.28],
    sunsetAureoleBias: [1.05, 0.45, 0.95],
    diffusion: 0.52,
  },
  methane_ice: {
    // Cold outer world: methane strongly absorbs red -> glowing teal-emerald haze
    scatterTint: [0.22, 0.92, 0.84],
    absorption: [1.35, 0.22, 0.24],
    sunsetAureoleBias: [0.34, 0.98, 0.94],
    diffusion: 0.65,
  },
  volcanic_ash: {
    // Active volcanic sulfur & ash: smoky amber-crimson
    scatterTint: [1.02, 0.44, 0.24],
    absorption: [0.25, 0.72, 1.25],
    sunsetAureoleBias: [1.15, 0.46, 0.22],
    diffusion: 0.7,
  },
};

/**
 * Computes scientifically inspired atmospheric sky colors, sun disc, aureole,
 * and live spectral wave intensities for the panorama + oscilloscope.
 */
export function computeSkyOptics(params: AtmosphereParams): SkyOpticalState {
  const starSpec = computeBlackbodySpectrum(params.starTempK);
  const rayNorm = clamp(params.rayleigh / 100, 0, 1);
  const aerNorm = clamp(params.aerosol / 100, 0, 1);
  const elevDeg = clamp(params.solarElevation, 1, 85);
  const elevRad = (elevDeg * Math.PI) / 180;

  // Kasten-Young approximate atmospheric airmass (1.0 at zenith, ~11 at sunset)
  const airmass = clamp(1 / (Math.sin(elevRad) + 0.085), 1.0, 11.5);
  const sunsetFactor = clamp((24 - elevDeg) / 21, 0, 1);

  // Rayleigh scattering cross-sections (strong lambda^-4 separation for vivid blue skies)
  const sigmaR: [number, number, number] = [0.16, 0.56, 1.72];
  const profile = AEROSOL_PROFILES[params.aerosolType];

  // Optical depth along sunlight path
  const rayDepth = rayNorm * 1.65;
  const aerDepth = aerNorm * 1.65;

  // Transmitted direct sunlight through atmosphere (Beer-Lambert law)
  const tauSun: [number, number, number] = [
    (rayDepth * sigmaR[0] + aerDepth * profile.absorption[0]) * (airmass * 0.23),
    (rayDepth * sigmaR[1] + aerDepth * profile.absorption[1]) * (airmass * 0.23),
    (rayDepth * sigmaR[2] + aerDepth * profile.absorption[2]) * (airmass * 0.23),
  ];

  const transmittedSun: [number, number, number] = [
    starSpec[0] * Math.exp(-tauSun[0]),
    starSpec[1] * Math.exp(-tauSun[1]),
    starSpec[2] * Math.exp(-tauSun[2]),
  ];

  // Zenith sky: dominated by Rayleigh scattering of upper-atmosphere starlight + aerosol veil
  const rayWeight = Math.pow(rayNorm, 0.82);
  const aerWeight = Math.pow(aerNorm, 1.05);
  const twilightDim = 1 - sunsetFactor * 0.54;

  const zenithLin: [number, number, number] = [0, 0, 0];
  const midLin: [number, number, number] = [0, 0, 0];
  const horizonLin: [number, number, number] = [0, 0, 0];

  for (let i = 0; i < 3; i++) {
    // Upper sky scattered light
    const rayScatter = starSpec[i] * sigmaR[i] * rayWeight * 1.05;
    const aerScatter = starSpec[i] * profile.scatterTint[i] * aerWeight * 0.82;
    // Absorption dims zenith when dense aerosols absorb that band
    const absorbZenith = Math.exp(-aerDepth * profile.absorption[i] * 0.62);

    const zBase = (rayScatter * (1 - aerWeight * 0.52) + aerScatter) * absorbZenith * twilightDim;
    zenithLin[i] = clamp(zBase, 0.012, 1.65);

    // Mid-sky blends zenith and longer-path scattered light
    const longPathLight = lerp(starSpec[i], transmittedSun[i], sunsetFactor * 0.68);
    const mRay = longPathLight * sigmaR[i] * rayWeight * 1.08;
    const mAer = longPathLight * profile.scatterTint[i] * aerWeight * 1.02;
    const absorbMid = Math.exp(-aerDepth * profile.absorption[i] * 0.42);
    midLin[i] = clamp((mRay * (1 - aerWeight * 0.52) + mAer) * absorbMid * (1 - sunsetFactor * 0.24), 0.015, 1.65);

    // Horizon: longest optical path -> fiery sunset reds on Earth, butterscotch on Mars, tangerine on Titan
    const hTrans = transmittedSun[i];
    const hRayGlow = hTrans * (0.58 + sigmaR[i] * 0.48 * (1 - sunsetFactor * 0.82)) * (0.3 + rayWeight * 1.05);
    const hAerGlow =
      lerp(starSpec[i], hTrans, 0.45) * profile.scatterTint[i] * aerWeight * (1.08 + sunsetFactor * 0.28);

    // When both Rayleigh and Aerosol are near 0 (airless moon/vacuum), sky stays space-black
    const atmoPresence = clamp(rayNorm * 1.5 + aerNorm * 1.5, 0, 1);
    horizonLin[i] = clamp((hRayGlow * (1 - aerWeight * 0.44) + hAerGlow) * atmoPresence, 0.015, 1.75);
  }

  // Earth-like sunset warm crimson-gold horizon band when Rayleigh is active & aerosol is clear
  if (sunsetFactor > 0.12 && rayNorm > 0.2 && params.aerosolType === 'clear') {
    const warmBoost = sunsetFactor * clamp(rayNorm * 1.15, 0, 1) * (1 - aerNorm * 0.45);
    horizonLin[0] = clamp(horizonLin[0] + warmBoost * starSpec[0] * 0.88, 0, 1.85);
    horizonLin[1] = clamp(horizonLin[1] + warmBoost * starSpec[1] * 0.28, 0, 1.85);
    horizonLin[2] = clamp(horizonLin[2] * (1 - warmBoost * 0.58), 0.015, 1.85);
    // Rose-violet transition in mid-sky
    midLin[0] = clamp(midLin[0] + warmBoost * starSpec[0] * 0.24, 0, 1.65);
  }

  // Filmic tone-mapping + subtle painterly vibrance lift into sRGB (0..255)
  const toRgb = (lin: [number, number, number]): RGB => {
    const map = (v: number) => {
      const mapped = v / (0.56 + v);
      return clamp(Math.pow(mapped, 0.84), 0, 1);
    };
    let r = map(lin[0]);
    let g = map(lin[1]);
    let b = map(lin[2]);
    // Gentle chroma vibrance so skies feel painterly & luminous
    const avg = (r + g + b) / 3;
    const sat = 1.24;
    r = clamp(avg + (r - avg) * sat, 0, 1);
    g = clamp(avg + (g - avg) * sat, 0, 1);
    b = clamp(avg + (b - avg) * sat, 0, 1);
    return { r: r * 255, g: g * 255, b: b * 255 };
  };

  const zenith = toRgb(zenithLin);
  const midSky = toRgb(midLin);
  const horizon = toRgb(horizonLin);

  // Sun disc color
  const sunMax = Math.max(transmittedSun[0], transmittedSun[1], transmittedSun[2], 0.08);
  const sunDisc: RGB = {
    r: clamp(Math.pow(transmittedSun[0] / sunMax, 0.65) * 255, 40, 255),
    g: clamp(Math.pow(transmittedSun[1] / sunMax, 0.65) * 255, 35, 255),
    b: clamp(Math.pow(transmittedSun[2] / sunMax, 0.65) * 255, 35, 255),
  };

  // Forward-scattering solar aureole (crucial for Mars's iconic eerie blue sunset!)
  const aureoleLin: [number, number, number] = [
    lerp(sunDisc.r / 255, (starSpec[0] * profile.sunsetAureoleBias[0]), sunsetFactor * (0.35 + aerNorm * 0.65)),
    lerp(sunDisc.g / 255, (starSpec[1] * profile.sunsetAureoleBias[1]), sunsetFactor * (0.35 + aerNorm * 0.65)),
    lerp(sunDisc.b / 255, (starSpec[2] * profile.sunsetAureoleBias[2]), sunsetFactor * (0.35 + aerNorm * 0.65)),
  ];
  const aureoleMax = Math.max(aureoleLin[0], aureoleLin[1], aureoleLin[2], 0.1);
  const aureole: RGB = {
    r: clamp((aureoleLin[0] / aureoleMax) * 255, 0, 255),
    g: clamp((aureoleLin[1] / aureoleMax) * 255, 0, 255),
    b: clamp((aureoleLin[2] / aureoleMax) * 255, 0, 255),
  };

  const starlight: RGB = {
    r: Math.round(starSpec[0] * 255),
    g: Math.round(starSpec[1] * 255),
    b: Math.round(starSpec[2] * 255),
  };

  // Rim light on terrain ridges
  const groundRim = mixRgb(horizon, aureole, 0.45);

  // Stars appear if atmosphere is thin OR zenith is dark during twilight/sunset
  const zenithLuma = (zenith.r * 0.299 + zenith.g * 0.587 + zenith.b * 0.114) / 255;
  const starVisibility = clamp((0.46 - zenithLuma) * 2.4, 0, 0.95);

  // Live oscilloscope wave amplitudes (0.06..1.0)
  const scatMax = Math.max(midLin[0], midLin[1], midLin[2], 0.28);
  const scatteredWaves: [number, number, number] = [
    clamp(midLin[0] / scatMax, 0.05, 1),
    clamp(midLin[1] / scatMax, 0.05, 1),
    clamp(midLin[2] / scatMax, 0.05, 1),
  ];

  const peakWavelengthNm = Math.round(2897771 / clamp(params.starTempK, 2500, 14000));

  return {
    zenith,
    midSky,
    horizon,
    sunDisc,
    aureole,
    starlight,
    groundRim,
    peakWavelengthNm,
    starSpectralClass: getStarSpectralClass(params.starTempK),
    airmass,
    incomingWaves: starSpec,
    scatteredWaves,
    starVisibility,
  };
}

/**
 * Evaluates how accurately the player's atmospheric parameters match a target world
 * across both Daytime (55°) and Sunset (5°) skies.
 */
export function evaluateWorldMatch(
  params: AtmosphereParams,
  world: WorldDef,
): MatchEvaluation {
  const tempDiff = (params.starTempK - world.target.starTempK) / 1450;
  const rayDiff = (params.rayleigh - world.target.rayleigh) / 22;
  const aerDiff = (params.aerosol - world.target.aerosol) / 22;

  const paramDist = Math.sqrt(
    tempDiff * tempDiff * 0.36 + rayDiff * rayDiff * 0.32 + aerDiff * aerDiff * 0.32,
  );
  const paramScore = clamp(Math.exp(-paramDist * paramDist * 0.62), 0, 1);

  // Also compare actual rendered Day & Sunset sky colors
  const liveDay = computeSkyOptics({
    ...params,
    aerosolType: world.aerosolType,
    solarElevation: 55,
  });
  const targetDay = computeSkyOptics({
    ...world.target,
    aerosolType: world.aerosolType,
    solarElevation: 55,
  });

  const liveSunset = computeSkyOptics({
    ...params,
    aerosolType: world.aerosolType,
    solarElevation: 5,
  });
  const targetSunset = computeSkyOptics({
    ...world.target,
    aerosolType: world.aerosolType,
    solarElevation: 5,
  });

  const colorSimilarity = (a: RGB, b: RGB): number => {
    const dr = (a.r - b.r) / 255;
    const dg = (a.g - b.g) / 255;
    const db = (a.b - b.b) / 255;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db) / Math.sqrt(3);
    return clamp(1 - dist * 1.45, 0, 1);
  };

  const dayMatch =
    (colorSimilarity(liveDay.midSky, targetDay.midSky) +
      colorSimilarity(liveDay.horizon, targetDay.horizon)) *
    0.5;
  const sunsetMatch =
    (colorSimilarity(liveSunset.horizon, targetSunset.horizon) +
      colorSimilarity(liveSunset.aureole, targetSunset.aureole)) *
    0.5;

  const combined = paramScore * 0.65 + (dayMatch * 0.5 + sunsetMatch * 0.5) * 0.35;
  const percent = Math.round(clamp(combined * 100, 0, 100));

  let stars: 0 | 1 | 2 | 3 = 0;
  if (percent >= 96) stars = 3;
  else if (percent >= 92) stars = 2;
  else if (percent >= 88) stars = 1;

  // Helpful plain-English guidance pointing to the biggest discrepancy
  let hint = 'Spot on! Click Submit Sky to verify your render.';
  if (percent < 88) {
    const absTemp = Math.abs(tempDiff);
    const absRay = Math.abs(rayDiff);
    const absAer = Math.abs(aerDiff);
    if (absTemp >= absRay && absTemp >= absAer) {
      hint =
        params.starTempK < world.target.starTempK
          ? 'Starlight is too cool — slide Host-Star Temperature higher.'
          : 'Starlight is too hot — slide Host-Star Temperature lower.';
    } else if (absRay >= absAer) {
      hint =
        params.rayleigh < world.target.rayleigh
          ? 'Atmosphere is too thin — increase Rayleigh Scattering.'
          : 'Too much gas scattering — lower Rayleigh Scattering.';
    } else {
      hint =
        params.aerosol < world.target.aerosol
          ? 'Sky is too clear — add more Aerosols & Dust Haze.'
          : 'Too hazy — reduce Aerosols & Dust Haze.';
    }
  } else if (percent < 96) {
    hint = 'Great match! Fine-tune for 3 stars, or click Submit Sky now.';
  }

  return {
    percent,
    stars,
    passed: percent >= 88,
    hint,
    dayMatch: Math.round(dayMatch * 100),
    sunsetMatch: Math.round(sunsetMatch * 100),
  };
}
