import { BANDS, MOLECULES } from './data';
import type { AnomalyHint, BandId, ExoplanetMission, GameState, MoleculeId } from './types';

function gaussian(x: number, center: number, width: number): number {
  const z = (x - center) / width;
  return Math.exp(-0.5 * z * z);
}

/** Effective haze opacity (0..1) for the active band & haze bank state */
export function getEffectiveHazeOpacity(band: BandId, hazeBankActive: boolean): number {
  const cfg = BANDS[band];
  return hazeBankActive ? cfg.hazeBankPenalty : cfg.baseHazeOpacity;
}

/**
 * Evaluates a single molecule's clean reference template amplitude (0..1)
 * at wavelength `um`.
 */
export function evaluateMoleculeTemplate(moleculeId: MoleculeId, um: number): number {
  const mol = MOLECULES[moleculeId];
  let sum = 0;
  for (const peak of mol.peaks) {
    sum += peak.strength * gaussian(um, peak.wavelengthUm, peak.widthUm);
  }
  return Math.min(1, sum);
}

/**
 * Evaluates the live transmission spectrum (normalized 0..1 transit depth)
 * at wavelength `um` for the current mission and instrument conditions.
 */
export function evaluateLiveSpectrum(
  mission: ExoplanetMission,
  state: GameState,
  um: number,
  timeSec: number,
): number {
  const haze = getEffectiveHazeOpacity(state.band, state.hazeBankActive);
  // Transparency factor: 0 = completely obscured by flat cloud deck, 1 = crystal clear
  const clarity = Math.max(0.04, 1 - haze * 0.96);

  // Instrument drift shifts wavelengths slightly & adds noise
  const driftFactor = Math.max(0, (100 - state.calibration) / 100);
  const wavelengthShift = driftFactor * 0.18 * Math.sin(timeSec * 1.4);

  // Sum molecular absorption peaks present on this planet
  let signal = 0;
  for (const molId of mission.targetMolecules) {
    const val = evaluateMoleculeTemplate(molId, um + wavelengthShift);
    signal = Math.max(signal, val * 0.84) + val * 0.14;
  }
  signal = Math.min(1, signal);

  // Flat cloud deck continuum floor: high haze raises the baseline and squashes peaks
  const flatCloudFloor = 0.22 + haze * 0.26;
  let value = flatCloudFloor + signal * clarity * 0.68;

  // Gentle live photon shot noise + calibration jitter
  const baseNoise =
    (Math.sin(um * 37.3 + timeSec * 5.2) * 0.5 +
      Math.cos(um * 83.1 - timeSec * 3.7) * 0.5) *
    (mission.decoyNoise * 0.45 + driftFactor * 0.14);
  value += baseNoise;

  // Stellar flare channel flooding (if active and not shielded)
  if (state.flarePhase === 'active') {
    if (state.shieldActive) {
      value += Math.sin(um * 18 + timeSec * 14) * 0.03;
    } else {
      const surge = 0.36 + 0.16 * Math.sin(um * 11 + timeSec * 22);
      value = Math.min(0.99, value + surge);
    }
  } else if (state.flarePhase === 'warning') {
    value += Math.sin(um * 25 + timeSec * 12) * 0.025;
  }

  return Math.max(0.05, Math.min(0.98, value));
}

/**
 * Returns how strongly `moleculeId` is visible in the active band right now (0..1).
 */
export function getMoleculeBandVisibility(
  moleculeId: MoleculeId,
  band: BandId,
  hazeBankActive: boolean,
): number {
  const bandCfg = BANDS[band];
  const mol = MOLECULES[moleculeId];
  let bestPeak = 0;
  for (const peak of mol.peaks) {
    if (peak.wavelengthUm >= bandCfg.minUm && peak.wavelengthUm <= bandCfg.maxUm) {
      bestPeak = Math.max(bestPeak, peak.strength);
    }
  }
  const haze = getEffectiveHazeOpacity(band, hazeBankActive);
  const clarity = Math.max(0.04, 1 - haze * 0.96);
  return bestPeak * clarity;
}

/**
 * Spectral Anomaly Detector (Hint Wizard):
 * Finds the clearest unidentified molecular spike and gives plain K-12 guidance.
 */
export function computeAnomalyHint(
  mission: ExoplanetMission,
  state: GameState,
): AnomalyHint | null {
  const remaining = mission.targetMolecules.filter(
    (m) => !state.matchedMolecules.includes(m),
  );
  if (remaining.length === 0) return null;

  const needsCalibration = state.calibration < 60;

  // First check if any remaining molecule has a strong clear peak in the CURRENT band
  let bestMol: MoleculeId = remaining[0];
  let bestBand: BandId = state.band;
  let bestVis = -1;
  let bestPeakUm = 3.0;

  const bandsToSearch: BandId[] = [state.band, 'mid_ir', 'near_ir'];

  for (const molId of remaining) {
    for (const b of bandsToSearch) {
      const vis = getMoleculeBandVisibility(molId, b, state.hazeBankActive);
      // Slight preference for staying in current band if already very clear
      const score = vis + (b === state.band && vis >= 0.45 ? 0.15 : 0);
      if (score > bestVis) {
        bestVis = score;
        bestMol = molId;
        bestBand = b;
        const bCfg = BANDS[b];
        const peaksInBand = MOLECULES[molId].peaks.filter(
          (p) => p.wavelengthUm >= bCfg.minUm && p.wavelengthUm <= bCfg.maxUm,
        );
        if (peaksInBand.length > 0) {
          peaksInBand.sort((a, c) => c.strength - a.strength);
          bestPeakUm = peaksInBand[0].wavelengthUm;
        }
      }
    }
  }

  const molCfg = MOLECULES[bestMol];
  const bandCfg = BANDS[bestBand];
  const needsBandSwitch = bestBand !== state.band;

  let message: string;
  if (needsCalibration) {
    message = `Instrument drift is making peaks fuzzy! Tap CALIBRATE first, then look near ${bestPeakUm.toFixed(1)} μm in ${bandCfg.label} for ${molCfg.formula} (${molCfg.name}).`;
  } else if (needsBandSwitch) {
    message = `Haze is hiding this gas in ${BANDS[state.band].label}. Switch to ${bandCfg.label} (${bandCfg.rangeLabel}) — there is a strong ${molCfg.formula} (${molCfg.name}) spike near ${bestPeakUm.toFixed(1)} μm!`;
  } else {
    message = `Anomaly detected near ${bestPeakUm.toFixed(1)} μm! Try selecting ${molCfg.formula} (${molCfg.name}) to see if its dotted fingerprint lines up, then press LOCK MATCH.`;
  }

  return {
    moleculeId: bestMol,
    recommendedBand: bestBand,
    peakWavelengthUm: bestPeakUm,
    message,
    needsBandSwitch,
    needsCalibration,
  };
}
