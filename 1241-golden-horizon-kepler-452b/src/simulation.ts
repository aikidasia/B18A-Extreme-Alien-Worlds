import type { ClimateState, ZonePhase } from './types';

export const MIN_AGE_GYR = 4.5;
export const MAX_AGE_GYR = 10.0;
export const PLANET_ORBIT_AU = 1.046; // Kepler-452b actual semi-major axis (~1.046 AU)
export const RADIATOR_COST = 35;
export const MAGNETIC_COST = 18;
export const MAGNETIC_DURATION = 5.0;
export const MAGNETIC_COOLDOWN = 8.0;
export const RESONANT_ACTIVE_DURATION = 1.45;

export interface SimCallbacks {
  onConceptTriggered?: (conceptId: string) => void;
  onMilestone?: (ageGyr: number) => void;
  onCmeSpawn?: () => void;
  onCmeDeflected?: (byResonant: boolean) => void;
  onCmeImpact?: () => void;
  onGameEnd?: (victory: boolean) => void;
}

/**
 * Realistic G-type main-sequence brightening curve:
 * 4.5 Gyr -> 1.00 L_sun (Earth present)
 * 6.0 Gyr -> 1.20 L_sun (Kepler-452b present)
 * 8.0 Gyr -> 1.56 L_sun
 * 10.0 Gyr -> 2.15 L_sun (approaching subgiant turnoff)
 */
export function computeLuminosity(ageGyr: number): number {
  const t = Math.max(0, ageGyr - MIN_AGE_GYR);
  return 1.0 + 0.115 * t + 0.0172 * t * t;
}

export function computeHabitableZone(luminosity: number) {
  const sqrtL = Math.sqrt(Math.max(0.5, luminosity));
  return {
    hzInnerRunawayAU: 0.84 * sqrtL,
    hzMoistEdgeAU: 0.96 * sqrtL,
    hzOptimalAU: 1.15 * sqrtL,
    hzOuterAU: 1.55 * sqrtL
  };
}

let nextEntityId = 1;

export function createInitialClimateState(skipTutorial = false): ClimateState {
  const lum = computeLuminosity(MIN_AGE_GYR);
  const hz = computeHabitableZone(lum);
  const state: ClimateState = {
    screen: 'title',
    ageGyr: MIN_AGE_GYR,
    luminosity: lum,
    ...hz,
    planetOrbitAU: PLANET_ORBIT_AU,

    albedoPct: 32,
    vaporRetentionPct: 50,

    radiators: 0,
    maxRadiators: 5,
    radiatorOverdrive: false,
    energy: 65,
    maxEnergy: 100,

    magneticTimer: 0,
    magneticCooldown: 0,
    resonantCharge: 100,
    resonantActiveTimer: 0,

    incomingHeat: 50,
    coolingPower: 50,
    balanceDelta: 0,
    surfaceTempK: 288,
    surfaceTempC: 15,
    vaporLayer: 0.08,
    oceanPct: 100,
    zonePhase: 'temperate',

    paused: false,
    speedMultiplier: 1,
    modalPaused: false,

    cmes: [],
    shockwaves: [],
    cmeSpawnTimer: 10,
    cmesDeflected: 0,
    cmesHit: 0,
    peakTempC: 15,
    score: 0,
    milestonesReached: [],
    seenConcepts: [],
    tutorialComplete: skipTutorial,
    tutorialStep: 0,
    alertText: '',
    alertKind: 'info',
    alertTimer: 0,
    elapsedSimSeconds: 0
  };
  recomputeThermalBalance(state);
  return state;
}

export function recomputeThermalBalance(state: ClimateState): void {
  state.luminosity = computeLuminosity(state.ageGyr);
  const hz = computeHabitableZone(state.luminosity);
  state.hzInnerRunawayAU = hz.hzInnerRunawayAU;
  state.hzMoistEdgeAU = hz.hzMoistEdgeAU;
  state.hzOptimalAU = hz.hzOptimalAU;
  state.hzOuterAU = hz.hzOuterAU;

  // Stellar flux at Kepler-452b's orbit relative to Earth today
  const flux = state.luminosity / (state.planetOrbitAU * state.planetOrbitAU);
  const albedo = state.albedoPct / 100;
  const retention = state.vaporRetentionPct / 100; // higher retention = more greenhouse warmth, less direct evaporation

  // Incoming absorbed stellar heat (scaled nicely around 50..130)
  const absorbedFlux = flux * (1 - albedo);
  // Water-vapor greenhouse amplification as planet warms
  const greenhouseBoost = 0.65 + retention * 0.42 + state.vaporLayer * 0.24;
  state.incomingHeat = absorbedFlux * 78 * greenhouseBoost;

  // Planetary cooling: baseline radiative cooling + thermal radiator satellites + overdrive
  const radPerUnit = state.radiatorOverdrive && state.energy > 1 ? 10.5 : 6.6;
  const radiatorCooling = state.radiators * radPerUnit;
  const albedoCoolingBonus = Math.max(0, state.albedoPct - 25) * 0.32;
  state.coolingPower = 42.5 + radiatorCooling + albedoCoolingBonus;

  // Positive balanceDelta = net heating; negative = net cooling
  state.balanceDelta = state.incomingHeat - state.coolingPower;
}

export function triggerConceptOnce(
  state: ClimateState,
  conceptId: string,
  callbacks: SimCallbacks
): boolean {
  if (state.seenConcepts.includes(conceptId)) return false;
  state.seenConcepts.push(conceptId);
  callbacks.onConceptTriggered?.(conceptId);
  return true;
}

export function setAlert(
  state: ClimateState,
  text: string,
  kind: 'warning' | 'info' = 'info',
  duration = 3.5
): void {
  state.alertText = text;
  state.alertKind = kind;
  state.alertTimer = duration;
}

export function deployRadiator(state: ClimateState): boolean {
  if (state.radiators >= state.maxRadiators) return false;
  if (state.energy < RADIATOR_COST) return false;
  state.energy = Math.max(0, state.energy - RADIATOR_COST);
  state.radiators += 1;
  state.score += 120;
  setAlert(state, `Thermal Radiator #${state.radiators} deployed in orbit!`, 'info', 2.8);
  recomputeThermalBalance(state);
  return true;
}

export function toggleRadiatorOverdrive(state: ClimateState): boolean {
  if (state.radiators === 0) {
    setAlert(state, 'Deploy at least one Thermal Radiator first!', 'warning', 2.5);
    return false;
  }
  state.radiatorOverdrive = !state.radiatorOverdrive;
  setAlert(
    state,
    state.radiatorOverdrive ? 'Radiator Cooling Boost ENGAGED' : 'Radiator Cooling Boost OFF',
    'info',
    2.2
  );
  recomputeThermalBalance(state);
  return true;
}

export function triggerMagneticPulse(state: ClimateState): boolean {
  if (state.magneticCooldown > 0 || state.energy < MAGNETIC_COST) return false;
  state.energy = Math.max(0, state.energy - MAGNETIC_COST);
  state.magneticTimer = MAGNETIC_DURATION;
  state.magneticCooldown = MAGNETIC_COOLDOWN;
  state.shockwaves.push({
    id: nextEntityId++,
    kind: 'magnetic',
    radiusNorm: 0.05,
    alpha: 0.95
  });
  setAlert(state, 'Magnetosphere reinforced! Water stripping reduced.', 'info', 2.4);
  return true;
}

export function triggerResonantFlash(state: ClimateState, callbacks: SimCallbacks): boolean {
  if (state.resonantCharge < 100) return false;
  state.resonantCharge = 0;
  state.resonantActiveTimer = RESONANT_ACTIVE_DURATION;
  state.shockwaves.push({
    id: nextEntityId++,
    kind: 'resonant',
    radiusNorm: 0.02,
    alpha: 1.0
  });

  // Immediately check incoming CMEs in the deflection window (progress 0.48..1.04)
  let deflectedAny = false;
  for (const cme of state.cmes) {
    if (cme.state === 'incoming' && cme.progress >= 0.45 && cme.progress <= 1.06) {
      cme.state = 'deflected';
      cme.resolvedTimer = 0.85;
      state.cmesDeflected += 1;
      state.energy = Math.min(state.maxEnergy, state.energy + 18);
      state.score += 250;
      deflectedAny = true;
      callbacks.onCmeDeflected?.(true);
    }
  }

  if (deflectedAny) {
    setAlert(state, 'Golden Resonant Flash deflected the Solar Ejection! +18 Energy', 'info', 3.0);
  } else {
    setAlert(state, 'Resonant Shockwave rippled across atmospheric shields!', 'info', 2.0);
  }
  return true;
}

export function stepEpochForward(state: ClimateState, callbacks: SimCallbacks): void {
  if (state.screen !== 'playing') return;
  const targetAge = Math.min(MAX_AGE_GYR, Math.round((state.ageGyr + 0.25) * 100) / 100);
  const deltaAge = targetAge - state.ageGyr;
  if (deltaAge <= 0) return;

  state.ageGyr = targetAge;
  // Grant a fair energy & charge step so epoch-stepping feels rewarding
  state.energy = Math.min(state.maxEnergy, state.energy + 14);
  state.resonantCharge = Math.min(100, state.resonantCharge + 28);
  recomputeThermalBalance(state);

  // Apply a controlled 2.2-second thermal/ocean equilibration step
  applyThermalStep(state, 2.2, callbacks);
  checkMilestonesAndConcepts(state, callbacks);
  checkWinLoss(state, callbacks);
}

function applyThermalStep(state: ClimateState, dt: number, callbacks: SimCallbacks): void {
  recomputeThermalBalance(state);

  // Target temperature based on balanceDelta (equilibrium at 0 -> 288 K / 15 °C)
  const targetTempK = Math.max(235, Math.min(430, 288 + state.balanceDelta * 2.15));
  const lerpRate = Math.min(1, dt * 0.72);
  state.surfaceTempK += (targetTempK - state.surfaceTempK) * lerpRate;
  state.surfaceTempC = state.surfaceTempK - 273.15;
  if (state.surfaceTempC > state.peakTempC) {
    state.peakTempC = state.surfaceTempC;
  }

  // Classify climate zone phase
  let phase: ZonePhase = 'temperate';
  if (state.surfaceTempC < -8) {
    phase = 'cool';
  } else if (state.surfaceTempC >= 85) {
    phase = 'runaway';
  } else if (state.surfaceTempC >= 55) {
    phase = 'moist_greenhouse';
  } else if (state.surfaceTempC >= 35) {
    phase = 'warm';
  }
  state.zonePhase = phase;

  // Vapor layer rises rapidly in Moist Greenhouse (> 50 °C)
  const targetVapor =
    state.surfaceTempC <= 25
      ? 0.08
      : Math.min(1, 0.08 + ((state.surfaceTempC - 25) / 68) * 0.92);
  state.vaporLayer += (targetVapor - state.vaporLayer) * Math.min(1, dt * 0.6);

  // Ocean evaporation & upper-atmosphere water loss
  // Magnetic shield & vapor retention slow water stripping
  const shieldFactor = state.magneticTimer > 0 ? 0.45 : 1.0;
  const retentionFactor = 1.15 - (state.vaporRetentionPct / 100) * 0.45;
  let oceanLossPerSec = 0;
  if (state.surfaceTempC > 52) {
    const excess = state.surfaceTempC - 52;
    oceanLossPerSec = (0.35 + excess * 0.075) * shieldFactor * retentionFactor;
  } else if (state.surfaceTempC > 36) {
    oceanLossPerSec = (state.surfaceTempC - 36) * 0.015 * shieldFactor * retentionFactor;
  }

  // Slight ocean condensation recovery if kept cool & temperate with radiators
  if (state.surfaceTempC >= 2 && state.surfaceTempC <= 28 && state.oceanPct < 100) {
    state.oceanPct = Math.min(100, state.oceanPct + dt * 0.22);
  } else {
    state.oceanPct = Math.max(0, state.oceanPct - oceanLossPerSec * dt);
  }

  // Contextual moist-greenhouse alert
  if (state.zonePhase === 'moist_greenhouse' && state.alertTimer <= 0) {
    setAlert(state, 'Moist Greenhouse active! Raise Albedo or deploy Radiators.', 'warning', 3.0);
  }

  // Trigger Moist Greenhouse concept card when crossing threshold
  if (state.surfaceTempC >= 54) {
    triggerConceptOnce(state, 'moist_greenhouse', callbacks);
  }
}

function checkMilestonesAndConcepts(state: ClimateState, callbacks: SimCallbacks): void {
  // Habitable zone inner edge approaching Kepler-452b (~5.2 Gyr)
  if (state.ageGyr >= 5.15) {
    triggerConceptOnce(state, 'habitable_zone', callbacks);
  }
  // Radiator introduction when player has enough energy (~5.5 Gyr or 45+ energy)
  if (state.ageGyr >= 5.55 && state.radiators === 0 && state.energy >= RADIATOR_COST) {
    triggerConceptOnce(state, 'radiators', callbacks);
  }
  // 6.0 Gyr: Kepler-452b's real age today!
  const milestones = [6.0, 7.5, 9.0, 10.0];
  for (const m of milestones) {
    if (state.ageGyr >= m && !state.milestonesReached.includes(m)) {
      state.milestonesReached.push(m);
      state.score += 300;
      callbacks.onMilestone?.(m);
      if (m === 6.0) {
        triggerConceptOnce(state, 'luminosity', callbacks);
        setAlert(state, '6.0 Gyr Reached — Kepler-452b’s Present Age (1.5 B yrs ahead of Earth)!', 'info', 4.0);
      } else if (m === 7.5) {
        setAlert(state, '7.5 Gyr Milestone — Aged-Sun Moist-Greenhouse Horizon!', 'info', 3.8);
      } else if (m === 9.0) {
        setAlert(state, '9.0 Gyr Milestone — Final Billion Years to the Golden Horizon!', 'info', 3.8);
      }
    }
  }
}

function checkWinLoss(state: ClimateState, callbacks: SimCallbacks): void {
  if (state.screen !== 'playing') return;
  if (state.oceanPct <= 0.01) {
    state.oceanPct = 0;
    state.screen = 'gameover';
    callbacks.onGameEnd?.(false);
    return;
  }
  if (state.ageGyr >= MAX_AGE_GYR) {
    state.ageGyr = MAX_AGE_GYR;
    // Bonus score for remaining ocean lifespan
    state.score += Math.round(state.oceanPct * 15);
    state.screen = 'victory';
    callbacks.onGameEnd?.(true);
  }
}

export function stepSimulation(
  state: ClimateState,
  rawDt: number,
  callbacks: SimCallbacks
): void {
  const dt = Math.min(0.1, Math.max(0, rawDt));

  // Always animate visual shockwaves & alert fade smoothly
  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.radiusNorm += dt * (sw.kind === 'resonant' ? 1.05 : 0.7);
    sw.alpha = Math.max(0, 1 - sw.radiusNorm);
    if (sw.radiusNorm >= 1) {
      state.shockwaves.splice(i, 1);
    }
  }
  if (state.alertTimer > 0) {
    state.alertTimer = Math.max(0, state.alertTimer - dt);
    if (state.alertTimer === 0) {
      state.alertText = '';
    }
  }

  if (state.screen !== 'playing' || state.paused || state.modalPaused) {
    return;
  }

  const simDt = dt * state.speedMultiplier;
  state.elapsedSimSeconds += simDt;

  // Advance stellar age smoothly: ~0.048 Gyr per second at 1x (~115s full run, faster with 2x or +0.25 Gyr step)
  state.ageGyr = Math.min(MAX_AGE_GYR, state.ageGyr + simDt * 0.048);

  // Energy regeneration scales gently with stellar luminosity; overdrive draws energy
  const energyIncome = 4.2 + (state.luminosity - 1.0) * 3.8;
  const overdriveDrain = state.radiatorOverdrive && state.radiators > 0 ? 5.2 + state.radiators * 0.8 : 0;
  state.energy = Math.max(0, Math.min(state.maxEnergy, state.energy + (energyIncome - overdriveDrain) * simDt));
  if (state.energy <= 0.5 && state.radiatorOverdrive) {
    state.radiatorOverdrive = false;
    setAlert(state, 'Energy low — Radiator Cooling Boost paused.', 'warning', 2.4);
  }

  // Cooldowns & Resonant charge
  if (state.magneticTimer > 0) state.magneticTimer = Math.max(0, state.magneticTimer - simDt);
  if (state.magneticCooldown > 0) state.magneticCooldown = Math.max(0, state.magneticCooldown - simDt);
  if (state.resonantActiveTimer > 0) state.resonantActiveTimer = Math.max(0, state.resonantActiveTimer - simDt);
  state.resonantCharge = Math.min(100, state.resonantCharge + simDt * 12.5);

  // Passive score for sustaining liquid oceans
  state.score += Math.round(simDt * (state.oceanPct * 0.14));

  // Thermal & ocean update
  applyThermalStep(state, simDt, callbacks);

  // Solar Ejection (CME) spawning & travel
  state.cmeSpawnTimer -= simDt;
  if (state.cmeSpawnTimer <= 0 && state.ageGyr >= 4.75) {
    const intensity = 0.8 + (state.luminosity - 1.0) * 0.7;
    state.cmes.push({
      id: nextEntityId++,
      progress: 0.05,
      speed: 0.17 + Math.min(0.08, (state.luminosity - 1.0) * 0.05),
      strength: intensity,
      state: 'incoming',
      resolvedTimer: 0
    });
    // Next CME interval shortens slightly as star ages
    state.cmeSpawnTimer = Math.max(7.5, 13.5 - (state.ageGyr - MIN_AGE_GYR) * 0.9);
    callbacks.onCmeSpawn?.();
    setAlert(state, 'Solar Ejection incoming! Trigger Resonant Flash [Space] as it nears!', 'warning', 3.4);
    triggerConceptOnce(state, 'solar_ejection', callbacks);
  }

  for (let i = state.cmes.length - 1; i >= 0; i--) {
    const cme = state.cmes[i];
    if (cme.state === 'incoming') {
      cme.progress += cme.speed * simDt;

      // Active resonant shockwave deflects incoming CMEs in range
      if (state.resonantActiveTimer > 0 && cme.progress >= 0.45 && cme.progress <= 1.06) {
        cme.state = 'deflected';
        cme.resolvedTimer = 0.85;
        state.cmesDeflected += 1;
        state.energy = Math.min(state.maxEnergy, state.energy + 18);
        state.score += 250;
        callbacks.onCmeDeflected?.(true);
        setAlert(state, 'Solar Ejection deflected by Resonant Shockwave! +18 Energy', 'info', 2.6);
        continue;
      }

      // Impact with Kepler-452b at progress >= 0.96
      if (cme.progress >= 0.96) {
        if (state.magneticTimer > 0) {
          cme.state = 'deflected';
          cme.resolvedTimer = 0.7;
          state.cmesDeflected += 1;
          state.oceanPct = Math.max(0, state.oceanPct - 1.4 * cme.strength);
          state.score += 110;
          callbacks.onCmeDeflected?.(false);
          setAlert(state, 'Magnetic Shield absorbed most of the Solar Ejection!', 'info', 2.5);
        } else {
          cme.state = 'impacted';
          cme.resolvedTimer = 0.7;
          state.cmesHit += 1;
          const oceanDmg = 6.5 * cme.strength;
          state.oceanPct = Math.max(0, state.oceanPct - oceanDmg);
          state.surfaceTempK = Math.min(430, state.surfaceTempK + 8.5 * cme.strength);
          state.surfaceTempC = state.surfaceTempK - 273.15;
          callbacks.onCmeImpact?.();
          setAlert(state, `Solar Ejection stripped ${oceanDmg.toFixed(1)}% ocean water! Use Resonant Flash next time.`, 'warning', 3.4);
        }
      }
    } else {
      cme.resolvedTimer -= dt;
      if (cme.resolvedTimer <= 0) {
        state.cmes.splice(i, 1);
      }
    }
  }

  checkMilestonesAndConcepts(state, callbacks);
  checkWinLoss(state, callbacks);
}
