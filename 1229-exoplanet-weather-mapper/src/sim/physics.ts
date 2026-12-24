import {
  BrushTool,
  CURVE_SAMPLES,
  ECLIPSE_SAMPLES,
  LAT_CELLS,
  LON_CELLS,
  MatchResult,
  PlanetMap,
  StageConfig,
} from '../types';

export function cellIndex(lonIdx: number, latIdx: number): number {
  return latIdx * LON_CELLS + lonIdx;
}

export function createEmptyMap(baseHeat = 0.14): PlanetMap {
  const size = LON_CELLS * LAT_CELLS;
  const heat = new Float32Array(size);
  const cloud = new Float32Array(size);
  for (let lat = 0; lat < LAT_CELLS; lat++) {
    const phi = ((lat + 0.5) / LAT_CELLS - 0.5) * Math.PI;
    const cosPhi = Math.cos(phi);
    for (let lon = 0; lon < LON_CELLS; lon++) {
      const lam = ((lon + 0.5) / LON_CELLS - 0.5) * 2 * Math.PI;
      // Gentle default dayside warmth so players see a live starter sine wave immediately
      const day = Math.max(0, Math.cos(lam)) * cosPhi;
      heat[cellIndex(lon, lat)] = Math.min(1, baseHeat + day * 0.22);
      cloud[cellIndex(lon, lat)] = 0;
    }
  }
  return { heat, cloud };
}

export function cloneMap(src: PlanetMap): PlanetMap {
  return {
    heat: new Float32Array(src.heat),
    cloud: new Float32Array(src.cloud),
  };
}

/**
 * Generates the ground-truth alien weather map for each stage.
 * Longitude: -180° (left, West/Night) .. 0° (center, Substellar) .. +180° (right, East/Night)
 * Latitude:  -90° (top/North in display) .. 0° (Equator) .. +90° (bottom/South)
 */
export function generateTargetMap(stageId: number): PlanetMap {
  const size = LON_CELLS * LAT_CELLS;
  const heat = new Float32Array(size);
  const cloud = new Float32Array(size);

  for (let lat = 0; lat < LAT_CELLS; lat++) {
    const latDeg = ((lat + 0.5) / LAT_CELLS - 0.5) * 180; // -90..+90
    const latRad = (latDeg * Math.PI) / 180;

    for (let lon = 0; lon < LON_CELLS; lon++) {
      const lonDeg = ((lon + 0.5) / LON_CELLS - 0.5) * 360; // -180..+180
      const idx = cellIndex(lon, lat);

      if (stageId === 1) {
        // Stage 1: HD-189b — Tidally locked hot Jupiter with +35° East jet-stream hotspot
        const dLon = wrapDeg(lonDeg - 35);
        const hotspot = Math.exp(-(dLon * dLon) / (2 * 48 * 48)) * Math.exp(-(latDeg * latDeg) / (2 * 42 * 42));
        const dayWarm = Math.max(0, Math.cos(((lonDeg - 15) * Math.PI) / 180)) * Math.cos(latRad) * 0.32;
        heat[idx] = clamp01(0.12 + dayWarm + hotspot * 0.72);
        cloud[idx] = 0;
      } else if (stageId === 2) {
        // Stage 2: Kepler-7b — Eastward hotspot (+30°) + reflective western morning cloud deck (-85° to -15°)
        const dLon = wrapDeg(lonDeg - 30);
        const hotspot = Math.exp(-(dLon * dLon) / (2 * 44 * 44)) * Math.exp(-(latDeg * latDeg) / (2 * 40 * 40));
        const dayWarm = Math.max(0, Math.cos(((lonDeg - 10) * Math.PI) / 180)) * Math.cos(latRad) * 0.35;
        heat[idx] = clamp01(0.14 + dayWarm + hotspot * 0.68);

        const cLon = wrapDeg(lonDeg + 68); // centered at -68° (morning/west)
        const cloudDeck = Math.exp(-(cLon * cLon) / (2 * 38 * 38)) * Math.exp(-(latDeg * latDeg) / (2 * 52 * 52));
        cloud[idx] = clamp01(cloudDeck * 0.95);
      } else if (stageId === 3) {
        // Stage 3: WASP-43b — Intense compact +22° East hotspot, very cold nightside, patchy morning clouds
        const dLon = wrapDeg(lonDeg - 22);
        const hotspot = Math.exp(-(dLon * dLon) / (2 * 38 * 38)) * Math.exp(-(latDeg * latDeg) / (2 * 36 * 36));
        const dayWarm = Math.max(0, Math.cos((lonDeg * Math.PI) / 180)) * Math.cos(latRad) * 0.25;
        heat[idx] = clamp01(0.06 + dayWarm + hotspot * 0.8);

        const cLon = wrapDeg(lonDeg + 85); // centered at -85° morning terminator
        const cloudDeck = Math.exp(-(cLon * cLon) / (2 * 42 * 42)) * Math.exp(-(latDeg * latDeg) / (2 * 58 * 58));
        cloud[idx] = clamp01(cloudDeck * 0.85);
      } else {
        // Stage 4: HD-209b — Tight equatorial jet hotspot (+28° East) + polar cloud caps (north & south)
        const dLon = wrapDeg(lonDeg - 28);
        const eqJet = Math.exp(-(dLon * dLon) / (2 * 42 * 42)) * Math.exp(-(latDeg * latDeg) / (2 * 24 * 24));
        const dayWarm = Math.max(0, Math.cos(((lonDeg - 12) * Math.PI) / 180)) * Math.cos(latRad) * 0.28;
        heat[idx] = clamp01(0.08 + dayWarm + eqJet * 0.78);

        // Polar cloud caps + subtle morning cloud band
        const polar = Math.max(0, (Math.abs(latDeg) - 36) / 36);
        const cLon = wrapDeg(lonDeg + 65);
        const morningCloud = Math.exp(-(cLon * cLon) / (2 * 35 * 35)) * 0.65;
        cloud[idx] = clamp01(polar * 0.92 + morningCloud * 0.55);
      }
    }
  }

  return { heat, cloud };
}

export function wrapDeg(deg: number): number {
  let d = ((deg + 180) % 360 + 360) % 360 - 180;
  return d;
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Computes the sub-observer longitude in degrees for orbital phase alpha in [0, 1).
 * alpha = 0.0 -> Transit (180° nightside faces Earth)
 * alpha = 0.25 -> East quadrature (+90° evening limb faces Earth)
 * alpha = 0.50 -> Secondary Eclipse (0° substellar point faces Earth, then goes behind star)
 * alpha = 0.75 -> West quadrature (-90° morning limb faces Earth)
 */
export function phaseToSubObserverLonDeg(alpha: number): number {
  return wrapDeg((0.5 - alpha) * 360);
}

/**
 * Computes infrared flux for a given orbital phase alpha in [0, 1).
 * Includes secondary eclipse occultation between alpha = 0.455 and 0.545.
 */
export function computeFluxAtPhase(map: PlanetMap, alpha: number, fineEclipseSlice: boolean): number {
  const obsLonRad = (phaseToSubObserverLonDeg(alpha) * Math.PI) / 180;

  // Secondary eclipse occultation geometry:
  // Ingress: 0.455 .. 0.488 (star limb sweeps from x = +1 to x = -1 across planet disk)
  // Full eclipse: 0.488 .. 0.512
  // Egress: 0.512 .. 0.545 (star limb uncovers from x = +1 to x = -1)
  const inIngress = alpha >= 0.455 && alpha < 0.488;
  const inFullEclipse = alpha >= 0.488 && alpha <= 0.512;
  const inEgress = alpha > 0.512 && alpha <= 0.545;

  if (inFullEclipse) {
    return 0.0;
  }

  let sweepX = 2; // disk coordinate in [-1, 1]
  if (inIngress) {
    const t = (alpha - 0.455) / (0.488 - 0.455); // 0..1
    sweepX = 1 - 2 * t; // +1 down to -1 (occults cells with diskX > sweepX)
  } else if (inEgress) {
    const t = (alpha - 0.512) / (0.545 - 0.512); // 0..1
    sweepX = 1 - 2 * t; // +1 down to -1 (uncovers cells with diskX > sweepX)
  }

  let weightedFlux = 0;
  let totalWeight = 0;

  for (let lat = 0; lat < LAT_CELLS; lat++) {
    const phi = ((lat + 0.5) / LAT_CELLS - 0.5) * Math.PI;
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);
    const latWeight = cosPhi * cosPhi;

    for (let lon = 0; lon < LON_CELLS; lon++) {
      const lam = ((lon + 0.5) / LON_CELLS - 0.5) * 2 * Math.PI;
      const dLam = lam - obsLonRad;
      const cosDLam = Math.cos(dLam);
      if (cosDLam <= 0) continue;

      const vis = cosDLam * latWeight;
      totalWeight += vis;

      // Check eclipse limb occultation
      let occultFactor = 1.0;
      if (inIngress || inEgress) {
        // Projected disk X coordinate of this surface cell
        const diskX = Math.sin(dLam) * cosPhi;
        // Slight curved star limb tilt so latitude affects ingress/egress timing!
        const limbCurve = fineEclipseSlice ? 0.28 * sinPhi * sinPhi : 0.0;
        const effectiveX = diskX + (inIngress ? limbCurve : -limbCurve);

        if (inIngress) {
          // Soft edge over 0.14 disk units for smooth curve
          occultFactor = clamp01((sweepX - effectiveX) / 0.18 + 0.5);
        } else {
          occultFactor = clamp01((effectiveX - sweepX) / 0.18 + 0.5);
        }
      }

      const idx = cellIndex(lon, lat);
      const h = map.heat[idx];
      const c = map.cloud[idx];
      // Clouds block deep thermal emission on cooler/morning zones
      const emissivity = 0.06 + h * (1 - 0.58 * c);
      weightedFlux += vis * occultFactor * emissivity;
    }
  }

  return totalWeight > 0 ? weightedFlux / totalWeight : 0;
}

export function computePhaseCurve(map: PlanetMap, fineEclipseSlice = false): Float32Array {
  const curve = new Float32Array(CURVE_SAMPLES);
  for (let i = 0; i < CURVE_SAMPLES; i++) {
    const alpha = i / (CURVE_SAMPLES - 1);
    curve[i] = computeFluxAtPhase(map, alpha, fineEclipseSlice);
  }
  return curve;
}

export function computeEclipseSliceCurve(map: PlanetMap): Float32Array {
  const curve = new Float32Array(ECLIPSE_SAMPLES);
  for (let i = 0; i < ECLIPSE_SAMPLES; i++) {
    const t = i / (ECLIPSE_SAMPLES - 1);
    const alpha = 0.445 + t * (0.555 - 0.445);
    curve[i] = computeFluxAtPhase(map, alpha, true);
  }
  return curve;
}

/**
 * Computes atmospheric jitter level [0..1] from Adaptive Optics sliders in Stage 3 & 4.
 */
export function computeAoJitter(stage: StageConfig, freq: number, damp: number): number {
  if (!stage.hasAdaptiveOptics) return 0;
  const df = (freq - stage.aoTargetFreq) / 45;
  const dd = (damp - stage.aoTargetDamp) / 45;
  const dist = Math.sqrt(df * df + dd * dd);
  return clamp01(dist);
}

/**
 * Adds lively atmospheric scintillation noise to the displayed observed curve when AO jitter > 0.
 */
export function applyAdaptiveOpticsNoise(
  cleanCurve: Float32Array,
  jitter: number,
  timeSec: number,
): Float32Array {
  if (jitter <= 0.04) return cleanCurve;
  const noisy = new Float32Array(cleanCurve.length);
  const amp = jitter * 0.14;
  for (let i = 0; i < cleanCurve.length; i++) {
    const w1 = Math.sin(i * 1.7 + timeSec * 14.0);
    const w2 = Math.cos(i * 3.1 - timeSec * 19.3) * 0.6;
    const w3 = Math.sin(i * 5.3 + timeSec * 9.7) * 0.35;
    noisy[i] = clamp01(cleanCurve[i] + (w1 + w2 + w3) * amp);
  }
  return noisy;
}

/**
 * Smooth Gaussian brush paint with seamless longitude wrapping at ±180°.
 */
export function paintOnMap(
  map: PlanetMap,
  lonNorm: number,
  latNorm: number,
  tool: BrushTool,
  brushSizeLevel: number,
  strength = 0.24,
): void {
  const radiusLon = brushSizeLevel === 1 ? 2.1 : brushSizeLevel === 2 ? 3.8 : 6.0;
  const radiusLat = brushSizeLevel === 1 ? 1.3 : brushSizeLevel === 2 ? 2.2 : 3.4;

  const centerLon = lonNorm * LON_CELLS;
  const centerLat = latNorm * LAT_CELLS;

  for (let lat = 0; lat < LAT_CELLS; lat++) {
    const dLat = (lat + 0.5 - centerLat) / radiusLat;
    if (Math.abs(dLat) > 2.2) continue;

    for (let lon = 0; lon < LON_CELLS; lon++) {
      let rawDLon = lon + 0.5 - centerLon;
      if (rawDLon > LON_CELLS / 2) rawDLon -= LON_CELLS;
      if (rawDLon < -LON_CELLS / 2) rawDLon += LON_CELLS;
      const dLon = rawDLon / radiusLon;
      if (Math.abs(dLon) > 2.2) continue;

      const distSq = dLon * dLon + dLat * dLat;
      if (distSq > 4.2) continue;

      const falloff = Math.exp(-distSq * 1.15) * strength;
      const idx = cellIndex(lon, lat);

      if (tool === 'heat') {
        map.heat[idx] = clamp01(map.heat[idx] + falloff);
      } else if (tool === 'cool') {
        map.heat[idx] = clamp01(map.heat[idx] - falloff);
      } else if (tool === 'cloud') {
        map.cloud[idx] = clamp01(map.cloud[idx] + falloff * 1.15);
      } else if (tool === 'clearCloud') {
        map.cloud[idx] = clamp01(map.cloud[idx] - falloff * 1.25);
      }
    }
  }
}

/**
 * Evaluates match accuracy (0..100%) and generates an encouraging, specific K-12 astronomy hint.
 */
export function evaluateMatch(
  playerMap: PlanetMap,
  targetMap: PlanetMap,
  playerCurve: Float32Array,
  targetCurve: Float32Array,
  stage: StageConfig,
  aoJitter: number,
): MatchResult {
  // 1. Phase Curve RMSE (excluding full eclipse zero points)
  let sqErr = 0;
  let count = 0;
  let maxErr = 0;
  let maxErrIdx = 0;
  let maxErrSign = 0; // +1 means model too high, -1 means model too low

  for (let i = 0; i < CURVE_SAMPLES; i++) {
    const alpha = i / (CURVE_SAMPLES - 1);
    if (alpha >= 0.488 && alpha <= 0.512) continue;
    const diff = playerCurve[i] - targetCurve[i];
    sqErr += diff * diff;
    count++;
    if (Math.abs(diff) > maxErr) {
      maxErr = Math.abs(diff);
      maxErrIdx = i;
      maxErrSign = diff > 0 ? 1 : -1;
    }
  }

  const rmse = Math.sqrt(sqErr / Math.max(1, count));
  const curveAccuracy = clamp01(1 - rmse / 0.24) * 100;

  // 2. Spatial map similarity (heat + clouds when unlocked)
  let heatErr = 0;
  let cloudErr = 0;
  const total = LON_CELLS * LAT_CELLS;
  for (let i = 0; i < total; i++) {
    heatErr += Math.abs(playerMap.heat[i] - targetMap.heat[i]);
    cloudErr += Math.abs(playerMap.cloud[i] - targetMap.cloud[i]);
  }
  const meanHeatErr = heatErr / total;
  const meanCloudErr = cloudErr / total;
  const spatialErr = stage.unlocksClouds ? meanHeatErr * 0.62 + meanCloudErr * 0.38 : meanHeatErr;
  const spatialAccuracy = clamp01(1 - spatialErr / 0.42) * 100;

  // 3. Stage 4 Eclipse Slice accuracy
  let eclipseAccuracy = curveAccuracy;
  if (stage.hasEclipseSlicer) {
    const pSlice = computeEclipseSliceCurve(playerMap);
    const tSlice = computeEclipseSliceCurve(targetMap);
    let eSq = 0;
    for (let i = 0; i < ECLIPSE_SAMPLES; i++) {
      const d = pSlice[i] - tSlice[i];
      eSq += d * d;
    }
    const eRmse = Math.sqrt(eSq / ECLIPSE_SAMPLES);
    eclipseAccuracy = clamp01(1 - eRmse / 0.22) * 100;
  }

  // Blend accuracies
  let rawAcc = stage.hasEclipseSlicer
    ? curveAccuracy * 0.5 + eclipseAccuracy * 0.25 + spatialAccuracy * 0.25
    : curveAccuracy * 0.72 + spatialAccuracy * 0.28;

  // If AO is not yet locked on Stage 3+, cap accuracy below 85% so players must tune AO mirrors!
  if (stage.hasAdaptiveOptics && aoJitter > 0.14) {
    rawAcc = Math.min(rawAcc, 82);
  }

  const accuracy = Math.round(clamp01(rawAcc / 100) * 100);

  // Build dynamic educational hint
  let hint = '';
  if (stage.hasAdaptiveOptics && aoJitter > 0.14) {
    hint =
      'Earth’s atmosphere is scrambling the signal! Adjust the AO Mirror Freq and Damping sliders below the Oscilloscope until AO LOCKED turns green.';
  } else if (accuracy >= stage.targetAccuracy) {
    hint = 'Spot-on inversion! Click "Lock In Discovery" to record your exoplanet weather map.';
  } else {
    const errAlpha = maxErrIdx / (CURVE_SAMPLES - 1);
    const errLon = Math.round(phaseToSubObserverLonDeg(errAlpha));
    const regionName =
      errLon > 15 && errLon < 110
        ? `East of noon (around +${errLon}°)`
        : errLon < -15 && errLon > -110
          ? `the Morning/West side (around ${errLon}°)`
          : Math.abs(errLon) <= 15
            ? 'near the Substellar Point (0°)'
            : 'the Nightside (±180°)';

    if (maxErrSign < 0) {
      hint = `Your orange Model Curve is too LOW around Phase ${errAlpha.toFixed(2)}. Try painting more Heat + on ${regionName}!`;
    } else if (stage.unlocksClouds && errLon < -15 && errLon > -120) {
      hint = `Your orange Model Curve is too BRIGHT on the morning side (Phase ${errAlpha.toFixed(2)}). Try adding reflective Cloud + between -100° and -30°!`;
    } else if (stage.hasEclipseSlicer && eclipseAccuracy < curveAccuracy - 6) {
      hint =
        'Check the Eclipse Slicer! Concentrate the Heat + closer to the equator (0° latitude) and paint Cloud + caps near the top and bottom poles.';
    } else {
      hint = `Your orange Model Curve is too HIGH around Phase ${errAlpha.toFixed(2)}. Try using Cool - on ${regionName}!`;
    }
  }

  return {
    accuracy,
    curveAccuracy: Math.round(curveAccuracy),
    spatialAccuracy: Math.round(spatialAccuracy),
    eclipseAccuracy: Math.round(eclipseAccuracy),
    hint,
  };
}
