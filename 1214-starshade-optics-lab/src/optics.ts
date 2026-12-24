import { MISSIONS, WIZARD_CARDS } from './data';
import { ExoplanetDef, MissionDef, OpticalStage, SaveData, SimulationState, WavefrontModeKey } from './types';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedMissions: [],
  totalDiscoveries: 0,
  bestContrastExp: 4.0,
  tutorialsEnabled: true,
  muted: false,
};

const ALL_MODES: WavefrontModeKey[] = ['tip', 'tilt', 'focus', 'astig', 'coma'];

function createSeededTargets(missionIndex: number): Record<WavefrontModeKey, number> {
  // Deterministic non-zero initial aberrations so each mission feels distinct and immediately playable
  const presets: Record<WavefrontModeKey, number>[] = [
    { tip: 0.62, tilt: -0.48, focus: 0.56, astig: 0, coma: 0 },
    { tip: -0.58, tilt: 0.64, focus: -0.52, astig: 0.66, coma: 0 },
    { tip: 0.68, tilt: -0.62, focus: 0.58, astig: -0.64, coma: 0.54 },
  ];
  return { ...presets[missionIndex % presets.length] };
}

export function createInitialState(save: SaveData): SimulationState {
  const mission = MISSIONS[0];
  const state: SimulationState = {
    screen: 'title',
    missionIndex: 0,
    stage: 1,
    time: 0,
    score: 0,
    targetModes: createSeededTargets(0),
    mirrorModes: { tip: 0, tilt: 0, focus: 0, astig: 0, coma: 0 },
    wavefrontErrorNm: 320,
    strehlRatio: 0.12,
    aoLocked: false,
    coronagraphDeployed: false,
    starshadeDeployed: false,
    starshadeX: 68,
    starshadeY: -46,
    starshadeVx: 0,
    starshadeVy: 0,
    alignmentOffsetM: 82,
    contrastExp: 4.0,
    starshadeLocked: false,
    isExposing: false,
    exposureProgress: 0,
    exposureComplete: false,
    planets: clonePlanets(mission),
    discoveredCount: 0,
    selectedPlanetId: null,
    tutorialsEnabled: save.tutorialsEnabled,
    seenWizards: [],
    activeWizard: null,
    glossaryOpen: false,
    muted: save.muted,
    completedMissions: [...save.completedMissions],
    totalDiscoveries: save.totalDiscoveries,
    bestContrastExp: save.bestContrastExp,
  };
  recomputeOptics(state);
  return state;
}

export function clonePlanets(mission: MissionDef): ExoplanetDef[] {
  return mission.planets.map((p) => ({ ...p, discovered: false }));
}

export function loadMissionIntoState(state: SimulationState, missionIndex: number): void {
  const clamped = Math.max(0, Math.min(MISSIONS.length - 1, missionIndex));
  const mission = MISSIONS[clamped];
  state.missionIndex = clamped;
  state.stage = 1;
  state.screen = 'playing';
  state.targetModes = createSeededTargets(clamped);
  state.mirrorModes = { tip: 0, tilt: 0, focus: 0, astig: 0, coma: 0 };
  state.aoLocked = false;
  state.coronagraphDeployed = false;
  state.starshadeDeployed = false;
  state.starshadeX = clamped === 0 ? 64 : clamped === 1 ? -72 : 78;
  state.starshadeY = clamped === 0 ? -44 : clamped === 1 ? 52 : -62;
  state.starshadeVx = 0;
  state.starshadeVy = 0;
  state.starshadeLocked = false;
  state.isExposing = false;
  state.exposureProgress = 0;
  state.exposureComplete = false;
  state.planets = clonePlanets(mission);
  state.discoveredCount = 0;
  state.selectedPlanetId = null;
  recomputeOptics(state);

  // Trigger appropriate educational wizard if tutorials are enabled
  if (state.tutorialsEnabled) {
    if (clamped === 0 && !state.seenWizards.includes('intro_welcome')) {
      triggerWizard(state, 'intro_welcome');
    } else if (clamped === 1 && !state.seenWizards.includes('mission2_astig')) {
      triggerWizard(state, 'mission2_astig');
    } else if (clamped === 2 && !state.seenWizards.includes('mission3_coma')) {
      triggerWizard(state, 'mission3_coma');
    }
  }
}

export function triggerWizard(state: SimulationState, wizardId: string): boolean {
  if (!state.tutorialsEnabled) return false;
  if (state.seenWizards.includes(wizardId)) return false;
  const card = WIZARD_CARDS[wizardId];
  if (!card) return false;
  state.seenWizards.push(wizardId);
  state.activeWizard = card;
  return true;
}

export function dismissActiveWizard(state: SimulationState): void {
  const prevId = state.activeWizard?.id;
  state.activeWizard = null;
  // Chain intro_welcome directly to stage1_ao on first run
  if (prevId === 'intro_welcome' && state.stage === 1 && state.tutorialsEnabled) {
    triggerWizard(state, 'stage1_ao');
  }
}

export function getActiveMission(state: SimulationState): MissionDef {
  return MISSIONS[state.missionIndex] ?? MISSIONS[0];
}

/**
 * Evaluates a normalized 2D Zernike-like wavefront surface at (nx, ny) in [-1, 1]
 * for a given set of modal coefficients.
 */
export function evaluateSurfaceHeight(
  modes: Record<WavefrontModeKey, number>,
  nx: number,
  ny: number
): number {
  const r2 = nx * nx + ny * ny;
  const tip = modes.tip * nx;
  const tilt = modes.tilt * ny;
  const focus = modes.focus * (2 * r2 - 1) * 0.72;
  const astig = modes.astig * (nx * nx - ny * ny) * 0.78;
  const coma = modes.coma * (3 * r2 - 2) * nx * 0.55;
  return tip + tilt + focus + astig + coma;
}

/**
 * Maps a click/drag on the 5x5 deformable mirror actuator grid (nx, ny in [-1,1])
 * into an intuitive correction nudge on the active Zernike modes.
 */
export function applyMirrorGridNudge(
  state: SimulationState,
  nx: number,
  ny: number,
  deltaStrength: number
): void {
  const mission = getActiveMission(state);
  const r2 = nx * nx + ny * ny;
  // Determine residual sign at this actuator point so clicking pulls it toward flat!
  const targetH = evaluateSurfaceHeight(state.targetModes, nx, ny);
  const mirrorH = evaluateSurfaceHeight(state.mirrorModes, nx, ny);
  const residual = targetH - mirrorH;
  const dir = Math.sign(residual) || 1;
  const step = Math.min(Math.abs(residual), deltaStrength) * dir;

  if (mission.activeModes.includes('tip')) {
    state.mirrorModes.tip = clamp(state.mirrorModes.tip + step * nx * 0.75, -1, 1);
  }
  if (mission.activeModes.includes('tilt')) {
    state.mirrorModes.tilt = clamp(state.mirrorModes.tilt + step * ny * 0.75, -1, 1);
  }
  if (mission.activeModes.includes('focus')) {
    state.mirrorModes.focus = clamp(state.mirrorModes.focus + step * (2 * r2 - 1) * 0.6, -1, 1);
  }
  if (mission.activeModes.includes('astig')) {
    state.mirrorModes.astig = clamp(state.mirrorModes.astig + step * (nx * nx - ny * ny) * 0.65, -1, 1);
  }
  if (mission.activeModes.includes('coma')) {
    state.mirrorModes.coma = clamp(state.mirrorModes.coma + step * (3 * r2 - 2) * nx * 0.55, -1, 1);
  }
  recomputeOptics(state);
}

export function recomputeOptics(state: SimulationState): void {
  const mission = getActiveMission(state);

  // Subtle dynamic turbulence ripple around target modes (smaller when AO is locked)
  const turbScale = state.aoLocked ? 0.015 : mission.turbulenceStrength * 0.08;
  let sumSq = 0;
  let activeCount = 0;

  for (const key of ALL_MODES) {
    if (!mission.activeModes.includes(key)) continue;
    activeCount++;
    const wobble =
      Math.sin(state.time * (1.7 + activeCount * 0.53) + activeCount * 1.9) * turbScale;
    const diff = state.targetModes[key] + wobble - state.mirrorModes[key];
    sumSq += diff * diff;
  }

  const rmsNormalized = activeCount > 0 ? Math.sqrt(sumSq / activeCount) : 0;
  // Scale to realistic nanometers (0..450 nm)
  state.wavefrontErrorNm = Math.round(clamp(rmsNormalized * 380, 4, 480) * 10) / 10;

  // Maréchal approximation for Strehl Ratio at lambda = 550nm
  const phaseRad = (2 * Math.PI * state.wavefrontErrorNm) / 550;
  state.strehlRatio = clamp(Math.exp(-(phaseRad * phaseRad) * 0.42), 0.04, 0.99);

  // Starshade alignment offset (in meters at 50,000 km separation)
  state.alignmentOffsetM =
    Math.round(Math.hypot(state.starshadeX, state.starshadeY) * 10) / 10;

  // Compute Contrast Ratio exponent (10^-contrastExp):
  // Baseline naked telescope ~ 10^-3.6
  // Adaptive Optics adds up to +2.2 orders of magnitude (to ~10^-5.8)
  let exp = 3.6 + state.strehlRatio * 2.2;

  // Internal Coronagraph Mask adds +1.5 orders when AO is decent
  if (state.coronagraphDeployed) {
    exp += 0.6 + state.strehlRatio * 0.95;
  }

  // Formation-Flying Petal Starshade adds up to +3.0 orders when aligned within ~2 meters!
  if (state.starshadeDeployed) {
    // Gaussian shadow profile of the 50,000 km Starshade umbra
    const alignFactor = Math.exp(-Math.pow(state.alignmentOffsetM / 18, 1.65));
    const ultraFineBonus = state.alignmentOffsetM < 3.5 ? (1 - state.alignmentOffsetM / 3.5) * 0.55 : 0;
    exp += alignFactor * 2.55 + ultraFineBonus;
  }

  state.contrastExp = Math.round(clamp(exp, 3.6, 10.25) * 100) / 100;
  if (state.contrastExp > state.bestContrastExp) {
    state.bestContrastExp = state.contrastExp;
  }

  // Stage lock checks
  state.aoLocked = state.wavefrontErrorNm <= mission.targetWavefrontNm;
  state.starshadeLocked =
    state.coronagraphDeployed &&
    state.starshadeDeployed &&
    state.contrastExp >= mission.targetContrastExp &&
    state.alignmentOffsetM <= 3.5;
}

export function stepSimulation(
  state: SimulationState,
  dt: number,
  thrusterInput: { x: number; y: number }
): {
  exposureJustFinished: boolean;
  stageAutoAdvanced: OpticalStage | null;
} {
  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  state.time += safeDt;

  let exposureJustFinished = false;
  let stageAutoAdvanced: OpticalStage | null = null;

  if (state.screen !== 'playing') {
    recomputeOptics(state);
    return { exposureJustFinished, stageAutoAdvanced };
  }

  const mission = getActiveMission(state);

  // Orbit planets smoothly
  for (const p of state.planets) {
    p.angleRad = (p.angleRad + p.angularSpeed * safeDt) % (Math.PI * 2);
  }

  // Stage 2 Starshade thruster physics + gentle orbital drift
  if (state.starshadeDeployed && !state.exposureComplete) {
    const thrustAccel = 95;
    state.starshadeVx += thrusterInput.x * thrustAccel * safeDt;
    state.starshadeVy += thrusterInput.y * thrustAccel * safeDt;

    // Gentle orbital drift in Stage 2 (paused during exposure or when locked & no input)
    if (state.stage === 2 && !state.starshadeLocked && !state.activeWizard) {
      const driftX = Math.sin(state.time * 0.55) * mission.driftStrength;
      const driftY = Math.cos(state.time * 0.43) * mission.driftStrength;
      state.starshadeX += driftX * safeDt;
      state.starshadeY += driftY * safeDt;
    }

    // Smooth space damping for responsive fine positioning
    const damping = Math.exp(-5.5 * safeDt);
    state.starshadeVx *= damping;
    state.starshadeVy *= damping;

    state.starshadeX = clamp(state.starshadeX + state.starshadeVx * safeDt, -110, 110);
    state.starshadeY = clamp(state.starshadeY + state.starshadeVy * safeDt, -110, 110);
  }

  // Stage 3 Long-Exposure integration
  if (state.stage === 3 && state.isExposing && !state.exposureComplete) {
    state.exposureProgress = clamp(
      state.exposureProgress + safeDt / mission.exposureDurationSec,
      0,
      1
    );
    if (state.exposureProgress >= 1) {
      state.isExposing = false;
      state.exposureComplete = true;
      exposureJustFinished = true;
    }
  }

  recomputeOptics(state);
  return { exposureJustFinished, stageAutoAdvanced };
}

export function advanceToStage(state: SimulationState, targetStage: OpticalStage): boolean {
  if (targetStage === 2 && state.stage === 1) {
    state.stage = 2;
    state.score += 250;
    triggerWizard(state, 'stage2_starshade');
    return true;
  }
  if (targetStage === 3 && state.stage === 2) {
    state.stage = 3;
    state.score += 350;
    triggerWizard(state, 'stage3_capture');
    return true;
  }
  return false;
}

export function tagPlanet(state: SimulationState, planetId: string): ExoplanetDef | null {
  if (!state.exposureComplete) return null;
  const planet = state.planets.find((p) => p.id === planetId);
  if (!planet) return null;
  state.selectedPlanetId = planet.id;
  if (!planet.discovered) {
    planet.discovered = true;
    state.discoveredCount = state.planets.filter((p) => p.discovered).length;
    state.totalDiscoveries += 1;
    state.score += 400;
    if (state.discoveredCount >= state.planets.length) {
      const mission = getActiveMission(state);
      if (!state.completedMissions.includes(mission.id)) {
        state.completedMissions.push(mission.id);
      }
      state.score += 500;
    }
  }
  return planet;
}

export function autoAlignCurrentStage(state: SimulationState): void {
  const mission = getActiveMission(state);
  if (state.stage === 1) {
    for (const key of mission.activeModes) {
      state.mirrorModes[key] = state.targetModes[key];
    }
  } else if (state.stage === 2) {
    state.coronagraphDeployed = true;
    state.starshadeDeployed = true;
    state.starshadeX = 0;
    state.starshadeY = 0;
    state.starshadeVx = 0;
    state.starshadeVy = 0;
  }
  recomputeOptics(state);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
