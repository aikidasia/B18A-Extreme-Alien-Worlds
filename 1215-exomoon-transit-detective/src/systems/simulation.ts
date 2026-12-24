import type {
  AnomalyFeature,
  CaseResult,
  EpochAnalysis,
  EpochData,
  SineFitResult,
  StarSystemCase,
  VerdictType
} from '../types';

export interface LightCurvePoint {
  timeHours: number;
  flux: number;
  cleanFlux: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Smooth limb-darkened U-shaped transit profile centered at `centerHours`.
 * Returns flux dip (0 outside transit, negative inside transit).
 */
export function evaluateTransitDip(
  timeHours: number,
  centerHours: number,
  durationHours: number,
  depth: number
): number {
  const halfDur = durationHours * 0.5;
  const dist = Math.abs(timeHours - centerHours);
  if (dist >= halfDur) return 0;
  const u = dist / halfDur; // 0 at center, 1 at ingress/egress
  // Flat-ish limb-darkened bottom with smooth ingress/egress walls
  const ingressWidth = 0.22;
  if (u > 1 - ingressWidth) {
    const k = (1 - u) / ingressWidth; // 0 at edge, 1 at shoulder
    const smooth = k * k * (3 - 2 * k);
    return -depth * 0.88 * smooth;
  }
  // Subtle quadratic limb darkening across the stellar disk
  const limb = 1 - 0.12 * (u * u);
  return -depth * limb;
}

/**
 * Evaluates a single Gaussian anomaly feature (starspot bump/dip or moon shoulder dip).
 */
export function evaluateFeature(timeHours: number, feature: AnomalyFeature): number {
  const dt = (timeHours - feature.timeHours) / feature.widthHours;
  return feature.depth * Math.exp(-0.5 * dt * dt);
}

/**
 * Generates the photometric light curve for an epoch.
 * Masked starspots are suppressed in `flux` so the player sees the cleaned curve!
 */
export function generateLightCurve(
  sys: StarSystemCase,
  epoch: EpochData,
  maskedFeatureIds: string[] = [],
  numPoints = 181
): LightCurvePoint[] {
  const rand = mulberry32(epoch.noiseSeed * 7919 + 17);
  const points: LightCurvePoint[] = [];
  const tMin = -5.0;
  const tMax = 5.0;
  const centerHours = epoch.trueOCMinutes / 60;
  const maskedSet = new Set(maskedFeatureIds);

  for (let i = 0; i < numPoints; i++) {
    const timeHours = tMin + (i / (numPoints - 1)) * (tMax - tMin);
    const transitDip = evaluateTransitDip(
      timeHours,
      centerHours,
      sys.transitDurationHours,
      sys.transitDepth
    );

    let featureDelta = 0;
    let cleanDelta = 0;
    for (const f of epoch.features) {
      const val = evaluateFeature(timeHours, f);
      if (f.kind === 'shoulder') {
        featureDelta += val;
        cleanDelta += val;
      } else {
        // Starspot: only included in observed flux if NOT masked
        if (!maskedSet.has(f.id)) {
          featureDelta += val;
        }
      }
    }

    // Approximate Gaussian photon noise via Box-Muller
    const u1 = Math.max(1e-6, rand());
    const u2 = rand();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const noise = z * epoch.noiseLevel;

    points.push({
      timeHours,
      flux: 1.0 + transitDip + featureDelta + noise,
      cleanFlux: 1.0 + transitDip + cleanDelta
    });
  }

  return points;
}

/**
 * Fits a sinusoidal model y(e) = A*sin(w*e) + B*cos(w*e) + C to marked O-C points
 * across candidate periods P in [2.5, 6.5] epochs.
 */
export function fitSineWave(points: Array<{ epoch: number; ocMin: number }>): SineFitResult {
  if (points.length < 3) {
    return {
      valid: false,
      amplitudeMin: 0,
      periodEpochs: 4,
      phaseRad: 0,
      offsetMin: 0,
      rSquared: 0,
      rmsScatterMin: 0
    };
  }

  const n = points.length;
  const meanY = points.reduce((s, p) => s + p.ocMin, 0) / n;
  const ssTot = points.reduce((s, p) => s + (p.ocMin - meanY) ** 2, 0);
  const rmsScatterMin = Math.sqrt(points.reduce((s, p) => s + p.ocMin ** 2, 0) / n);

  if (ssTot < 1.5) {
    return {
      valid: true,
      amplitudeMin: 0,
      periodEpochs: 4,
      phaseRad: 0,
      offsetMin: meanY,
      rSquared: 0,
      rmsScatterMin
    };
  }

  let bestR2 = -1;
  let bestAmp = 0;
  let bestPeriod = 4;
  let bestPhase = 0;
  let bestOffset = meanY;

  for (let period = 2.6; period <= 6.2; period += 0.15) {
    const w = (2 * Math.PI) / period;
    // Solve 3x3 normal equations for [A, B, C] where y = A*sin + B*cos + C
    let s11 = 0, s12 = 0, s13 = 0;
    let s22 = 0, s23 = 0, s33 = n;
    let b1 = 0, b2 = 0, b3 = 0;

    for (const p of points) {
      const sn = Math.sin(w * p.epoch);
      const cs = Math.cos(w * p.epoch);
      s11 += sn * sn;
      s12 += sn * cs;
      s13 += sn;
      s22 += cs * cs;
      s23 += cs;
      b1 += sn * p.ocMin;
      b2 += cs * p.ocMin;
      b3 += p.ocMin;
    }

    const sol = solve3x3(
      [
        [s11 + 1e-5, s12, s13],
        [s12, s22 + 1e-5, s23],
        [s13, s23, s33 + 1e-5]
      ],
      [b1, b2, b3]
    );
    if (!sol) continue;

    const [A, B, C] = sol;
    let ssRes = 0;
    for (const p of points) {
      const pred = A * Math.sin(w * p.epoch) + B * Math.cos(w * p.epoch) + C;
      ssRes += (p.ocMin - pred) ** 2;
    }

    const amp = Math.hypot(A, B);
    // Penalize absurdly large unphysical fits when few points exist
    if (amp > 28) continue;

    const r2 = Math.max(0, 1 - ssRes / ssTot);
    if (r2 > bestR2) {
      bestR2 = r2;
      bestAmp = amp;
      bestPeriod = period;
      bestPhase = Math.atan2(B, A);
      bestOffset = C;
    }
  }

  return {
    valid: true,
    amplitudeMin: bestAmp,
    periodEpochs: bestPeriod,
    phaseRad: bestPhase,
    offsetMin: bestOffset,
    rSquared: Math.max(0, Math.min(1, bestR2)),
    rmsScatterMin
  };
}

function solve3x3(m: number[][], b: number[]): [number, number, number] | null {
  const a = [
    [m[0][0], m[0][1], m[0][2], b[0]],
    [m[1][0], m[1][1], m[1][2], b[1]],
    [m[2][0], m[2][1], m[2][2], b[2]]
  ];

  for (let col = 0; col < 3; col++) {
    let pivot = col;
    for (let row = col + 1; row < 3; row++) {
      if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
    }
    if (Math.abs(a[pivot][col]) < 1e-9) return null;
    [a[col], a[pivot]] = [a[pivot], a[col]];

    const div = a[col][col];
    for (let j = col; j < 4; j++) a[col][j] /= div;

    for (let row = 0; row < 3; row++) {
      if (row === col) continue;
      const factor = a[row][col];
      for (let j = col; j < 4; j++) {
        a[row][j] -= factor * a[col][j];
      }
    }
  }
  return [a[0][3], a[1][3], a[2][3]];
}

export function evaluateCaseVerdict(
  sys: StarSystemCase,
  verdict: VerdictType,
  analyses: Record<number, EpochAnalysis>
): CaseResult {
  const correct = verdict === sys.correctVerdict;
  const verdictPoints = correct ? 500 : 0;

  let totalErr = 0;
  let markedCount = 0;
  let starspotsTotal = 0;
  let starspotsFound = 0;
  let shouldersTotal = 0;
  let shouldersFound = 0;

  for (const ep of sys.epochs) {
    const an = analyses[ep.epochIndex];
    if (an && an.markedOCMinutes !== null) {
      markedCount++;
      totalErr += Math.abs(an.markedOCMinutes - ep.trueOCMinutes);
    }
    for (const f of ep.features) {
      if (f.kind === 'starspot') {
        starspotsTotal++;
        if (an?.maskedFeatureIds.includes(f.id)) starspotsFound++;
      } else {
        shouldersTotal++;
        if (an?.taggedShoulderIds.includes(f.id)) shouldersFound++;
      }
    }
  }

  const avgTimingErrorMin = markedCount > 0 ? totalErr / markedCount : 25;
  const coverageRatio = markedCount / sys.epochs.length;
  // Precision score: full 300 if all 6 marked within <= 3.5 min average error
  const accuracyFactor = Math.max(0, Math.min(1, 1 - Math.max(0, avgTimingErrorMin - 2.5) / 14));
  const timingPoints = Math.round(300 * coverageRatio * accuracyFactor);

  const totalFeatures = starspotsTotal + shouldersTotal;
  const foundFeatures = starspotsFound + shouldersFound;
  const featurePoints =
    totalFeatures > 0 ? Math.round(200 * (foundFeatures / totalFeatures)) : Math.round(200 * coverageRatio);

  const score = verdictPoints + timingPoints + featurePoints;

  return {
    caseId: sys.id,
    verdict,
    correct,
    score,
    verdictPoints,
    timingPoints,
    featurePoints,
    avgTimingErrorMin: Math.round(avgTimingErrorMin * 10) / 10,
    starspotsFound,
    starspotsTotal,
    shouldersFound,
    shouldersTotal
  };
}
