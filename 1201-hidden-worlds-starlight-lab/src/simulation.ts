import type {
  ImagingControls,
  InstrumentId,
  MicrolensingControls,
  RadialControls,
  StarTarget,
  TransitControls,
  UpgradeId,
} from './types';

export interface SignalEvaluation {
  matchPct: number; // 0..100
  locked: boolean;
  statusText: string;
  hintText: string;
  isWrongInstrument: boolean;
  planetVisibility: number; // 0..1 for imaging
  measuredValueLabel: string;
}

// Deterministic pseudo-random noise so curves shimmer smoothly without chaotic jumping
export function hashNoise(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return (x - Math.floor(x)) * 2 - 1;
}

export function isInstrumentRelevant(target: StarTarget, inst: InstrumentId): boolean {
  return target.primaryInstrument === inst || target.secondaryInstrument === inst;
}

/**
 * Compute transit flux at orbital phase phi in [0, 1) (0.5 = mid-transit).
 * Returns normalized flux around 1.0 (e.g. 0.985 during dip).
 */
export function computeTransitFlux(target: StarTarget, phase: number): number {
  if (!isInstrumentRelevant(target, 'transit')) {
    return 1.0;
  }
  const depth = target.transitDepthPct / 100;
  const dist = Math.abs(phase - 0.5);

  if (target.isFalsePositive && target.falsePositiveKind === 'starspot') {
    // Slow rolling sinusoidal modulation from rotating starspots (not a crisp flat-bottom U)
    return 1.0 - depth * 0.55 * (0.5 + 0.5 * Math.cos((phase - 0.5) * Math.PI * 2));
  }

  if (target.isFalsePositive && target.falsePositiveKind === 'eclipsing_binary') {
    // Sharp V-shaped primary eclipse at 0.5 + shallower V-shaped secondary eclipse at 0.0/1.0
    const primaryV = dist < 0.085 ? depth * (1 - dist / 0.085) : 0;
    const secDist = Math.min(phase, 1 - phase);
    const secondaryV = secDist < 0.07 ? depth * 0.42 * (1 - secDist / 0.07) : 0;
    return 1.0 - primaryV - secondaryV;
  }

  // Real exoplanet: crisp flat-bottomed U-shaped dip (ingress/egress + flat floor)
  const halfWidth = 0.088;
  const flatHalf = 0.056;
  if (dist <= flatHalf) {
    return 1.0 - depth;
  }
  if (dist < halfWidth) {
    const t = (dist - flatHalf) / (halfWidth - flatHalf);
    // Smooth cosine limb darkening ingress/egress
    const smooth = 0.5 * (1 + Math.cos(t * Math.PI));
    return 1.0 - depth * smooth;
  }
  return 1.0;
}

/**
 * Compute Radial Velocity (m/s) at time t (in days).
 */
export function computeRadialVelocity(
  periodDays: number,
  amplitudeMs: number,
  phaseDeg: number,
  tDays: number,
): number {
  if (periodDays <= 0 || amplitudeMs <= 0) return 0;
  const rad = (2 * Math.PI * tDays) / periodDays + (phaseDeg * Math.PI) / 180;
  return amplitudeMs * Math.sin(rad);
}

/**
 * Compute Paczynski Gravitational Microlensing magnification curve + planetary caustic spike.
 */
export function computeMicrolensingMag(target: StarTarget, day: number): {
  totalMag: number;
  baseMag: number;
  anomalyMag: number;
} {
  if (!isInstrumentRelevant(target, 'microlensing')) {
    return { totalMag: 1.0, baseMag: 1.0, anomalyMag: 0 };
  }
  const t0 = target.lensPeakDay;
  const tE = Math.max(2, target.lensTimescaleDays);
  const u0 = target.isRogueLens ? 0.28 : 0.35;
  const tau = (day - t0) / tE;
  const u = Math.sqrt(u0 * u0 + tau * tau);
  const baseMag = (u * u + 2) / (u * Math.sqrt(u * u + 4));

  if (target.isRogueLens) {
    // Rogue world IS the short sharp single-lens flash itself
    return { totalMag: baseMag, baseMag: 1.0, anomalyMag: baseMag - 1.0 };
  }

  // Planetary caustic perturbation riding on the host star's smooth lens curve
  const dt = day - target.lensAnomalyDay;
  const sigma = 1.45;
  const anomalyMag = target.lensAnomalyStrength * 1.45 * Math.exp(-(dt * dt) / (2 * sigma * sigma));
  return {
    totalMag: baseMag + anomalyMag,
    baseMag,
    anomalyMag,
  };
}

export function evaluateInstrument(
  target: StarTarget,
  inst: InstrumentId,
  transit: TransitControls,
  radial: RadialControls,
  imaging: ImagingControls,
  micro: MicrolensingControls,
  upgrades: UpgradeId[],
): SignalEvaluation {
  const relevant = isInstrumentRelevant(target, inst);
  const hasDenoise = upgrades.includes('denoise_boost');
  const hasSpectro = upgrades.includes('spectro_lock');
  const hasAO = upgrades.includes('adaptive_optics');

  if (!relevant) {
    return {
      matchPct: 12,
      locked: false,
      statusText: 'NO SIGNAL DETECTED',
      hintText: `This instrument cannot detect ${target.starName}'s hidden world. Try switching to another console!`,
      isWrongInstrument: true,
      planetVisibility: 0,
      measuredValueLabel: 'Flat baseline',
    };
  }

  if (inst === 'transit') {
    const periodErr = Math.abs(transit.periodFold - target.orbitalPeriodDays);
    const periodTolerance = hasDenoise ? 0.42 : 0.3;
    const periodScore = Math.max(0, 1 - periodErr / 2.2);
    const denoiseScore = Math.min(1, (transit.denoise + (hasDenoise ? 22 : 0)) / 78);
    const rawMatch = (periodScore * 0.72 + denoiseScore * 0.28) * 100;
    const matchPct = Math.round(Math.min(100, Math.max(0, rawMatch)));
    const locked = periodErr <= periodTolerance && transit.denoise >= (hasDenoise ? 35 : 52);

    let hint = 'Raise Noise Filter to calm static, then tune Period Fold until dips align at center.';
    if (transit.denoise < (hasDenoise ? 35 : 52)) {
      hint = 'Increase Noise Filter to clear telescope photon static.';
    } else if (periodErr > periodTolerance) {
      hint =
        transit.periodFold < target.orbitalPeriodDays
          ? 'Folded dips are misaligned—try a slightly LONGER orbital period.'
          : 'Folded dips are misaligned—try a slightly SHORTER orbital period.';
    } else if (target.isFalsePositive) {
      hint =
        target.falsePositiveKind === 'starspot'
          ? 'Notice the rolling sine wave (not a flat U-dip)! Flag this as a False Positive.'
          : 'Notice the sharp V-shaped primary & secondary eclipses! Flag this as a False Positive.';
    } else {
      hint = 'Crisp flat-bottomed U-dip locked! Confirm your exoplanet discovery.';
    }

    return {
      matchPct: locked ? Math.max(matchPct, 92) : Math.min(matchPct, 84),
      locked,
      statusText: locked
        ? target.isFalsePositive
          ? 'ANOMALY RESOLVED — INSPECT SHAPE'
          : 'TRANSIT SIGNAL LOCKED'
        : 'TUNING PHOTOMETER...',
      hintText: hint,
      isWrongInstrument: false,
      planetVisibility: 0,
      measuredValueLabel: `Dip: ${target.transitDepthPct.toFixed(2)}% | P ≈ ${transit.periodFold.toFixed(1)}d`,
    };
  }

  if (inst === 'radial') {
    const pTol = hasSpectro ? 0.5 : 0.36;
    const aTol = hasSpectro ? 28 : 20;
    const phTol = hasSpectro ? 34 : 24;

    const pErr = Math.abs(radial.periodMatch - target.orbitalPeriodDays);
    const aErr = Math.abs(radial.amplitudeMatch - target.rvAmplitudeMs);
    let phDiff = Math.abs(radial.phaseShift - target.rvPhaseDeg) % 360;
    if (phDiff > 180) phDiff = 360 - phDiff;

    const pScore = Math.max(0, 1 - pErr / 3.0);
    const aScore = Math.max(0, 1 - aErr / 110);
    const phScore = Math.max(0, 1 - phDiff / 120);

    const matchPct = Math.round((pScore * 0.42 + aScore * 0.32 + phScore * 0.26) * 100);
    const locked = pErr <= pTol && aErr <= aTol && phDiff <= phTol;

    let hint = 'Match the amber dashed curve to the cyan starlight wobble dots.';
    if (pErr > pTol) {
      hint =
        radial.periodMatch < target.orbitalPeriodDays
          ? 'Your wave cycles too fast—increase Period (days).'
          : 'Your wave cycles too slow—decrease Period (days).';
    } else if (aErr > aTol) {
      hint =
        radial.amplitudeMatch < target.rvAmplitudeMs
          ? 'Wobble peaks are taller—increase Wobble Speed (m/s).'
          : 'Wobble peaks are shorter—decrease Wobble Speed (m/s).';
    } else if (phDiff > phTol) {
      hint = 'Period & height look great! Slide Phase Shift to align the peaks left/right.';
    } else {
      hint = 'Doppler wobble locked! Confirm the planet’s gravitational signature.';
    }

    return {
      matchPct: locked ? Math.max(matchPct, 93) : Math.min(matchPct, 84),
      locked,
      statusText: locked ? 'DOPPLER WOBBLE LOCKED' : 'ALIGNING SPECTRAL MODEL...',
      hintText: hint,
      isWrongInstrument: false,
      planetVisibility: 0,
      measuredValueLabel: `K ≈ ${Math.round(radial.amplitudeMatch)} m/s | P ≈ ${radial.periodMatch.toFixed(1)}d`,
    };
  }

  if (inst === 'imaging') {
    const centerDist = Math.hypot(imaging.maskX, imaging.maskY);
    const alignScore = Math.max(0, 1 - centerDist / 0.22);
    const radErr = Math.abs(imaging.maskRadius - target.imagingOptimalMask);
    const radScore = Math.max(0, 1 - radErr / 0.16);
    const expNorm = imaging.exposure / 100;
    const expErr = Math.abs(expNorm - target.imagingOptimalExposure);
    const expScore = Math.max(0, 1 - expErr / 0.45);

    const aoBonus = hasAO ? 0.16 : 0;
    const planetVisibility = Math.min(
      1,
      Math.max(0, alignScore * 0.55 + radScore * 0.25 + expScore * 0.2 + aoBonus - (centerDist > 0.14 ? 0.35 : 0)),
    );

    const readyToClick = planetVisibility >= 0.76;
    const locked = readyToClick && imaging.planetClicked;
    const matchPct = locked
      ? 98
      : Math.round(Math.min(84, planetVisibility * 84));

    let hint = 'Drag the dark Coronagraph Mask directly onto the bright star center!';
    if (centerDist > 0.08) {
      hint = 'Center the circular Coronagraph Mask right over the host star to kill its glare.';
    } else if (radErr > 0.07) {
      hint =
        imaging.maskRadius < target.imagingOptimalMask
          ? 'Starlight is still leaking—slightly enlarge Mask Radius.'
          : 'Mask is too huge and may hide the planet—reduce Mask Radius.';
    } else if (expNorm < target.imagingOptimalExposure - 0.14) {
      hint = 'Glare suppressed! Raise Infrared Exposure to bring out the faint glowing planet.';
    } else if (!imaging.planetClicked) {
      hint = 'Planet spotted in the field! Tap or click directly on the glowing exoplanet to lock!';
    } else {
      hint = 'Direct optical lock acquired! Confirm your photographed exoplanet.';
    }

    return {
      matchPct,
      locked,
      statusText: locked
        ? 'DIRECT IMAGING LOCKED'
        : readyToClick
          ? 'FAINT PLANET VISIBLE — TAP TO LOCK'
          : 'ADJUSTING CORONAGRAPH...',
      hintText: hint,
      isWrongInstrument: false,
      planetVisibility,
      measuredValueLabel: `Glare Cut: ${Math.round(alignScore * 99.9)}% | Exp: ${Math.round(imaging.exposure)}%`,
    };
  }

  // Microlensing
  const targetFocusDay = target.isRogueLens ? target.lensPeakDay : target.lensAnomalyDay;
  const timeErr = Math.abs(micro.timeWindow - targetFocusDay);
  const timeScore = Math.max(0, 1 - timeErr / 24);
  const optimalZoom = target.isRogueLens ? 18 : 26;
  const zoomErr = Math.abs(micro.zoomSpan - optimalZoom);
  const zoomScore = Math.max(0, 1 - zoomErr / 28);
  const sensScore = Math.min(1, (micro.sensitivity + (hasDenoise ? 18 : 0)) / 75);

  const matchPct = Math.round((timeScore * 0.5 + zoomScore * 0.25 + sensScore * 0.25) * 100);
  const locked = timeErr <= (hasDenoise ? 5.5 : 4.2) && micro.zoomSpan <= optimalZoom + 12 && micro.sensitivity >= (hasDenoise ? 45 : 60);

  let hint = 'Scrub Time Window to center the brightening flash, then zoom in on the sharp spike.';
  if (timeErr > 5) {
    hint =
      micro.timeWindow < targetFocusDay
        ? 'Scrub Time Window LATER (to the right) to center the gravity-lens peak.'
        : 'Scrub Time Window EARLIER (to the left) to center the gravity-lens peak.';
  } else if (micro.zoomSpan > optimalZoom + 12) {
    hint = 'Narrow the Time Zoom slider to inspect the brief planetary caustic spike clearly.';
  } else if (micro.sensitivity < (hasDenoise ? 45 : 60)) {
    hint = 'Increase Anomaly Detector Sensitivity to lock onto the sharp magnification spike.';
  } else {
    hint = target.isRogueLens
      ? 'Isolated rogue-world microlensing flash locked! Confirm your discovery.'
      : 'Planetary caustic anomaly locked! Confirm this distant lensed exoplanet.';
  }

  return {
    matchPct: locked ? Math.max(matchPct, 94) : Math.min(matchPct, 84),
    locked,
    statusText: locked ? 'MICROLENSING SPIKE LOCKED' : 'SCANNING GRAVITY CURVE...',
    hintText: hint,
    isWrongInstrument: false,
    planetVisibility: 0,
    measuredValueLabel: `Day ${micro.timeWindow.toFixed(0)} ± ${(micro.zoomSpan / 2).toFixed(0)}d`,
  };
}
