import { computeMetrics, detectResonance } from '../data/systems';
import type { BuilderPlanet, PairStability, StabilityReport } from '../types';

const SOLAR_MASS_IN_EARTHS = 332946;

/**
 * Computes real-time orbital stability for the System Builder using
 * mutual Hill radius spacing (Gladman 1993 / Chambers et al. 1996).
 */
export function evaluateSystemStability(
  planets: BuilderPlanet[],
  diskMassBudget: number
): StabilityReport {
  const sorted = [...planets].sort((a, b) => a.distanceAU - b.distanceAU);
  const diskMassUsed = sorted.reduce((sum, p) => sum + p.massEarth, 0);

  const metrics = computeMetrics(
    sorted.map((p) => ({
      distanceAU: p.distanceAU,
      massEarth: p.massEarth,
      radiusEarth: p.radiusEarth,
      periodDays: Math.pow(p.distanceAU, 1.5) * 365.25,
    }))
  );

  if (sorted.length === 0) {
    return {
      overall: 'empty',
      score: 0,
      diskMassUsed: 0,
      diskMassBudget,
      metrics,
      pairs: [],
      headline: 'Empty Protoplanetary Disk',
      advice: 'Tap anywhere on the blueprint rings to place your first planet!',
    };
  }

  const pairs: PairStability[] = [];
  let minDelta = Infinity;
  let unstableCount = 0;
  let tightCount = 0;

  for (let i = 0; i < sorted.length - 1; i++) {
    const p1 = sorted[i];
    const p2 = sorted[i + 1];
    const a1 = p1.distanceAU;
    const a2 = p2.distanceAU;

    const massRatio = (p1.massEarth + p2.massEarth) / (3 * SOLAR_MASS_IN_EARTHS);
    const mutualHillRadius = Math.cbrt(massRatio) * ((a1 + a2) * 0.5);
    const delta = (a2 - a1) / Math.max(1e-6, mutualHillRadius);
    minDelta = Math.min(minDelta, delta);

    const periodRatio = Math.pow(a2 / Math.max(0.005, a1), 1.5);
    const resonanceLabel = detectResonance(periodRatio);

    let status: 'stable' | 'tight' | 'unstable' = 'stable';
    if (delta < 4.5) {
      status = 'unstable';
      unstableCount++;
    } else if (delta < 9.5) {
      status = 'tight';
      tightCount++;
    }

    pairs.push({
      innerIndex: i,
      outerIndex: i + 1,
      mutualHillDelta: Number(delta.toFixed(1)),
      periodRatio: Number(periodRatio.toFixed(2)),
      resonanceLabel,
      status,
    });
  }

  const overBudget = diskMassUsed > diskMassBudget + 0.01;

  if (overBudget) {
    return {
      overall: 'unstable',
      score: 18,
      diskMassUsed,
      diskMassBudget,
      metrics,
      pairs,
      headline: 'Disk Mass Exceeded!',
      advice: `Your planets need ${Math.round(diskMassUsed)} M⊕, but your early disk only holds ${Math.round(diskMassBudget)} M⊕. Raise Disk Mass or remove a heavy planet.`,
    };
  }

  if (unstableCount > 0) {
    return {
      overall: 'unstable',
      score: Math.max(10, Math.round(minDelta * 8)),
      diskMassUsed,
      diskMassBudget,
      metrics,
      pairs,
      headline: 'Unstable Orbits — Collision Risk!',
      advice: `Neighboring planets are too close (Δ = ${minDelta.toFixed(1)} Hill radii). Drag them farther apart—giant planets need much wider clearance!`,
    };
  }

  if (tightCount > 0) {
    return {
      overall: 'caution',
      score: Math.min(82, Math.round(52 + minDelta * 3)),
      diskMassUsed,
      diskMassBudget,
      metrics,
      pairs,
      headline: 'Tight Packing — Borderline Stable',
      advice: `Closest pair is Δ = ${minDelta.toFixed(1)} Hill radii. Spread them slightly wider (Δ ≥ 10) for guaranteed 10-million-year stability.`,
    };
  }

  const resonanceBonus = metrics.resonances.length > 0 ? ' Bonus: Orbital resonance detected!' : '';
  return {
    overall: 'stable',
    score: sorted.length === 1 ? 85 : Math.min(100, Math.round(84 + Math.min(16, minDelta))),
    diskMassUsed,
    diskMassBudget,
    metrics,
    pairs,
    headline: 'Stable Orbital Architecture!',
    advice:
      sorted.length === 1
        ? 'Add more planets to test spacing regularity and build a complete star system.'
        : `All adjacent orbits are safely separated (min Δ = ${minDelta.toFixed(1)}).${resonanceBonus} Hit "Run Stability Test" to verify!`,
  };
}
