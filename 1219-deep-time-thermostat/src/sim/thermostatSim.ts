import { ERA_EVENTS } from '../data/education';
import {
  ActivePerturbation,
  EraEvent,
  ExperimentId,
  HabitabilityStatus,
  HistoryPoint,
  SimulationSnapshot,
} from '../types';

export interface SimCallbacks {
  onEraEvent?: (event: EraEvent) => void;
  onCrisis?: (type: 'snowball' | 'greenhouse') => void;
  onVictory?: () => void;
  onWarningStateChange?: (status: HabitabilityStatus) => void;
}

const MAX_TIME_GYR = 5.0; // 0.0 = 4.5 Ga, 4.5 = Present Day, 5.0 = +0.5 Ga
const GYR_PER_SIM_SEC_AT_1X = 0.038; // ~131s at 1x, ~26s at 5x
const CRISIS_LIMIT_SEC = 7.0;

export class ThermostatSim {
  private timeGyr = 0.0;
  private co2PAL = 360.0; // High early CO2 keeps Faint Young Sun ~16°C
  private tempC = 16.0;
  private iceFraction = 0.08;
  private volcanicSlider = 1.0;
  private weatheringSlider = 1.0;
  private autoFeedback = true;
  private timeSpeed = 1;
  private paused = false;

  private score = 0;
  private totalSimTime = 0;
  private habitableSimTime = 0;
  private tempSum = 0;
  private tempSamples = 0;

  private crisisTimerSec = 0;
  private crisisType: 'none' | 'snowball' | 'greenhouse' = 'none';
  private lastStatus: HabitabilityStatus = 'habitable';

  private activePerturbations: ActivePerturbation[] = [];
  private unlockedTerms = new Set<string>(['faint-young-sun', 'greenhouse-effect']);
  private triggeredEvents = new Set<string>();
  private history: HistoryPoint[] = [];
  private historySampleAccum = 0;

  private callbacks: SimCallbacks;
  private finished = false;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.recordHistoryPoint();
  }

  public reset(): void {
    this.timeGyr = 0.0;
    this.co2PAL = 360.0;
    this.tempC = 16.2;
    this.iceFraction = 0.08;
    this.volcanicSlider = 1.0;
    this.weatheringSlider = 1.0;
    this.autoFeedback = true;
    this.timeSpeed = 1;
    this.paused = false;
    this.score = 0;
    this.totalSimTime = 0;
    this.habitableSimTime = 0;
    this.tempSum = 0;
    this.tempSamples = 0;
    this.crisisTimerSec = 0;
    this.crisisType = 'none';
    this.lastStatus = 'habitable';
    this.activePerturbations = [];
    this.unlockedTerms = new Set<string>(['faint-young-sun', 'greenhouse-effect']);
    this.triggeredEvents = new Set<string>();
    this.history = [];
    this.historySampleAccum = 0;
    this.finished = false;
    this.recordHistoryPoint();
  }

  public stabilizeRecovery(): void {
    // Give the player a clean recovery option from a tipping point if they want to continue
    this.crisisTimerSec = 0;
    this.crisisType = 'none';
    this.finished = false;
    const lum = this.computeSolarLuminosity(this.timeGyr);
    // Solve approximate CO2 PAL for ~16°C at current luminosity
    const targetTempOffset = 16 - (-18 + (lum - 1.0) * 78);
    const idealLog = Math.max(-2.5, Math.min(7.2, (targetTempOffset - 33) / 5.4));
    this.co2PAL = Math.max(0.05, Math.min(1800, Math.exp(idealLog)));
    this.tempC = 16.0;
    this.iceFraction = 0.08;
    this.volcanicSlider = 1.0;
    this.weatheringSlider = 1.0;
    this.activePerturbations = [];
    this.paused = false;
  }

  public setVolcanicSlider(val: number): void {
    this.volcanicSlider = Math.max(0.2, Math.min(2.5, Number(val.toFixed(2))));
  }

  public setWeatheringSlider(val: number): void {
    this.weatheringSlider = Math.max(0.4, Math.min(2.2, Number(val.toFixed(2))));
  }

  public setAutoFeedback(enabled: boolean): void {
    this.autoFeedback = enabled;
  }

  public setTimeSpeed(speed: number): void {
    this.timeSpeed = speed;
    if (speed > 0) this.paused = false;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public scrubTo(targetGyr: number): void {
    const clamped = Math.max(0, Math.min(MAX_TIME_GYR - 0.01, targetGyr));
    this.timeGyr = clamped;
    this.finished = false;
    this.crisisTimerSec = 0;
    this.crisisType = 'none';
    this.activePerturbations = [];

    // Adjust CO2 smoothly to a realistic baseline for that era so scrubbing feels intuitive
    const lum = this.computeSolarLuminosity(clamped);
    // At lum=0.70 -> ~360 PAL; at lum=1.0 -> ~1.1 PAL; at lum=1.045 -> ~0.25 PAL
    const targetCo2 = Math.exp(((1.0 - lum) * 78) / 4.0);
    this.co2PAL = Math.max(0.12, Math.min(900, targetCo2));
    this.tempC = this.computeEquilibriumTemp(lum, this.co2PAL, 0.08, 0);
    this.iceFraction = this.computeTargetIce(this.tempC);

    // Mark earlier events as triggered so scrubbing forward doesn't spam old popups
    this.triggeredEvents.clear();
    for (const ev of ERA_EVENTS) {
      if (ev.triggerGyr < clamped - 0.05) {
        this.triggeredEvents.add(ev.id);
        for (const t of ev.unlocksTerms) this.unlockedTerms.add(t);
      }
    }
    this.history = [];
    this.recordHistoryPoint();
  }

  public triggerExperiment(id: ExperimentId): void {
    if (id === 'supervolcano') {
      this.activePerturbations.push({
        id: `exp-volcano-${Date.now()}`,
        name: 'Supervolcano Surge',
        description: 'Flood basalts pump 2.2× volcanic CO₂ into the atmosphere.',
        remainingSimSec: 9,
        totalSimSec: 9,
        volcanicMult: 2.2,
        weatheringMult: 1.0,
        tempOffsetC: 6,
        accentColor: '#fb923c',
      });
      this.unlockedTerms.add('volcanic-outgassing');
    } else if (id === 'uplift') {
      this.activePerturbations.push({
        id: `exp-uplift-${Date.now()}`,
        name: 'Mountain Uplift',
        description: 'Fresh exposed silicate rock boosts CO₂ rain weathering to 1.8×.',
        remainingSimSec: 9,
        totalSimSec: 9,
        volcanicMult: 1.0,
        weatheringMult: 1.8,
        tempOffsetC: -3,
        accentColor: '#34d399',
      });
      this.unlockedTerms.add('silicate-weathering');
    } else if (id === 'asteroid') {
      this.activePerturbations.push({
        id: `exp-asteroid-${Date.now()}`,
        name: 'Asteroid Dust Chill',
        description: 'Impact dust dims sunlight briefly, testing Ice-Albedo recovery.',
        remainingSimSec: 8,
        totalSimSec: 8,
        volcanicMult: 1.0,
        weatheringMult: 1.0,
        tempOffsetC: -13,
        accentColor: '#38bdf8',
      });
      this.unlockedTerms.add('albedo');
    }
  }

  public step(realDtSeconds: number): void {
    if (this.paused || this.finished || this.timeSpeed <= 0) return;

    const dt = Math.min(realDtSeconds, 0.1) * this.timeSpeed;
    if (dt <= 0) return;

    // 1. Advance Deep Time
    this.timeGyr = Math.min(MAX_TIME_GYR, this.timeGyr + dt * GYR_PER_SIM_SEC_AT_1X);

    // 2. Check Era Events
    for (const ev of ERA_EVENTS) {
      if (!this.triggeredEvents.has(ev.id) && this.timeGyr >= ev.triggerGyr) {
        this.triggeredEvents.add(ev.id);
        for (const term of ev.unlocksTerms) {
          this.unlockedTerms.add(term);
        }
        if (ev.perturbation) {
          this.activePerturbations.push({
            id: ev.id,
            name: ev.title,
            description: ev.subtitle,
            remainingSimSec: ev.perturbation.durationSimSec,
            totalSimSec: ev.perturbation.durationSimSec,
            volcanicMult: ev.perturbation.volcanicMult,
            weatheringMult: ev.perturbation.weatheringMult,
            tempOffsetC: ev.perturbation.tempOffsetC,
            accentColor: ev.perturbation.accentColor,
          });
        }
        this.callbacks.onEraEvent?.(ev);
        break; // Trigger at most one event per frame
      }
    }

    // 3. Update Active Perturbations
    let eventVolcMult = 1.0;
    let eventWeathMult = 1.0;
    let eventTempOffset = 0.0;
    for (let i = this.activePerturbations.length - 1; i >= 0; i--) {
      const p = this.activePerturbations[i];
      p.remainingSimSec -= dt;
      if (p.remainingSimSec <= 0) {
        this.activePerturbations.splice(i, 1);
      } else {
        // Smooth ease-out near end of perturbation
        const fade = Math.min(1, p.remainingSimSec / 1.5);
        eventVolcMult *= 1 + (p.volcanicMult - 1) * fade;
        eventWeathMult *= 1 + (p.weatheringMult - 1) * fade;
        eventTempOffset += p.tempOffsetC * fade;
      }
    }

    // 4. Compute Fluxes (Carbonate-Silicate Cycle)
    const lum = this.computeSolarLuminosity(this.timeGyr);
    const outgasFlux = this.volcanicSlider * eventVolcMult;
    const weatheringFlux = this.computeWeatheringFlux(this.tempC, this.co2PAL, eventWeathMult);

    // 5. Update Atmospheric CO2 (logarithmic response so early high-CO2 and modern low-CO2 both feel responsive)
    const netFlux = outgasFlux - weatheringFlux;
    const co2RateOfChange = netFlux * 0.24; // fractional log-change per sim second
    const nextLogCo2 = Math.log(this.co2PAL) + co2RateOfChange * dt;
    this.co2PAL = Math.max(0.03, Math.min(2500, Math.exp(nextLogCo2)));

    // 6. Update Ice-Albedo & Surface Temperature
    const targetIce = this.computeTargetIce(this.tempC);
    this.iceFraction += (targetIce - this.iceFraction) * Math.min(1, dt * 0.65);

    const eqTemp = this.computeEquilibriumTemp(lum, this.co2PAL, this.iceFraction, eventTempOffset);
    this.tempC += (eqTemp - this.tempC) * Math.min(1, dt * 0.85);

    // 7. Track Habitability, Score, and Crisis Timers
    this.totalSimTime += dt;
    this.tempSum += this.tempC * dt;
    this.tempSamples += dt;

    const status = this.computeStatus(this.tempC);
    if (status !== this.lastStatus) {
      this.lastStatus = status;
      this.callbacks.onWarningStateChange?.(status);
    }

    if (this.tempC >= 0 && this.tempC <= 50) {
      this.habitableSimTime += dt;
      // Sweet spot bonus near 15°C
      const distFromIdeal = Math.abs(this.tempC - 15);
      const quality = Math.max(0.35, 1.0 - distFromIdeal / 40);
      this.score += dt * 18 * quality;
      this.crisisTimerSec = Math.max(0, this.crisisTimerSec - dt * 1.5);
      if (this.crisisTimerSec === 0) this.crisisType = 'none';
    } else if (this.tempC < -12) {
      this.crisisType = 'snowball';
      this.crisisTimerSec += dt;
      if (this.crisisTimerSec >= CRISIS_LIMIT_SEC) {
        this.finished = true;
        this.callbacks.onCrisis?.('snowball');
      }
    } else if (this.tempC > 62) {
      this.crisisType = 'greenhouse';
      this.crisisTimerSec += dt;
      if (this.crisisTimerSec >= CRISIS_LIMIT_SEC) {
        this.finished = true;
        this.callbacks.onCrisis?.('greenhouse');
      }
    } else {
      // Mildly outside 0-50°C (e.g. -5°C or 55°C): slow crisis buildup
      this.crisisType = this.tempC < 0 ? 'snowball' : 'greenhouse';
      this.crisisTimerSec += dt * 0.35;
      if (this.crisisTimerSec >= CRISIS_LIMIT_SEC) {
        this.finished = true;
        this.callbacks.onCrisis?.(this.crisisType);
      }
    }

    // 8. Record History for Sparkline
    this.historySampleAccum += dt;
    if (this.historySampleAccum >= 0.45) {
      this.historySampleAccum = 0;
      this.recordHistoryPoint();
    }

    // 9. Victory at +0.5 Ga (5.0 Billion Years!)
    if (this.timeGyr >= MAX_TIME_GYR && !this.finished) {
      this.finished = true;
      this.score += 250;
      this.recordHistoryPoint();
      this.callbacks.onVictory?.();
    }
  }

  public getSnapshot(): SimulationSnapshot {
    const lum = this.computeSolarLuminosity(this.timeGyr);
    let eventVolcMult = 1.0;
    let eventWeathMult = 1.0;
    for (const p of this.activePerturbations) {
      const fade = Math.min(1, p.remainingSimSec / 1.5);
      eventVolcMult *= 1 + (p.volcanicMult - 1) * fade;
      eventWeathMult *= 1 + (p.weatheringMult - 1) * fade;
    }

    const outgasFlux = this.volcanicSlider * eventVolcMult;
    const weatheringFlux = this.computeWeatheringFlux(this.tempC, this.co2PAL, eventWeathMult);
    const netCo2Flux = outgasFlux - weatheringFlux;
    const balanceTilt = Math.max(-1, Math.min(1, netCo2Flux / 1.35));
    const status = this.computeStatus(this.tempC);

    return {
      timeGyr: this.timeGyr,
      displayAgeLabel: this.formatAgeLabel(this.timeGyr),
      eraName: this.getEraName(this.timeGyr),
      solarLuminosity: lum,
      solarLuminosityPct: Math.round(lum * 100),
      co2PAL: this.co2PAL,
      co2Ppm: Math.round(this.co2PAL * 280),
      tempC: this.tempC,
      iceFraction: this.iceFraction,
      albedo: 0.29 + this.iceFraction * 0.36,
      volcanicSlider: this.volcanicSlider,
      weatheringSlider: this.weatheringSlider,
      autoFeedback: this.autoFeedback,
      outgasFlux,
      weatheringFlux,
      netCo2Flux,
      balanceTilt,
      status,
      statusLabel: this.getStatusLabel(status),
      timeSpeed: this.timeSpeed,
      paused: this.paused,
      score: Math.round(this.score),
      habitablePercent:
        this.totalSimTime > 0.01 ? Math.round((this.habitableSimTime / this.totalSimTime) * 100) : 100,
      avgTempC: this.tempSamples > 0.01 ? this.tempSum / this.tempSamples : this.tempC,
      crisisTimerSec: this.crisisTimerSec,
      crisisType: this.crisisType,
      activePerturbations: this.activePerturbations.map((p) => ({ ...p })),
      unlockedTerms: Array.from(this.unlockedTerms),
      triggeredEvents: Array.from(this.triggeredEvents),
      history: this.history,
    };
  }

  private computeSolarLuminosity(timeGyr: number): number {
    // Standard Gough solar evolution: 0.70 at t=0 (4.5 Ga), 1.00 at t=4.5 (Present), ~1.048 at t=5.0 (+0.5 Ga)
    return 1.0 / (1.0 + 0.4285 * ((4.5 - timeGyr) / 4.5));
  }

  private computeWeatheringFlux(tempC: number, co2PAL: number, eventMult: number): number {
    let feedbackFactor = 1.0;
    if (this.autoFeedback) {
      // Negative feedback: hotter -> faster rain/weathering; colder -> slower; below 0°C -> frozen & nearly stops!
      const tempFactor = Math.exp((tempC - 16.0) / 13.5);
      const freezeCutoff = tempC < 0 ? Math.max(0.06, 1.0 + tempC / 14.0) : 1.0;
      const co2Assist = Math.pow(Math.max(0.05, co2PAL), 0.08);
      feedbackFactor = Math.max(0.05, Math.min(3.4, tempFactor * freezeCutoff * co2Assist));
    }
    return this.weatheringSlider * eventMult * feedbackFactor;
  }

  private computeTargetIce(tempC: number): number {
    if (tempC >= 18) return 0.04;
    if (tempC <= -12) return 0.96;
    // Smooth S-curve between -12°C and 18°C
    const norm = (18 - tempC) / 30;
    return 0.04 + 0.92 * (norm * norm * (3 - 2 * norm));
  }

  private computeEquilibriumTemp(
    lum: number,
    co2PAL: number,
    iceFraction: number,
    eventTempOffset: number
  ): number {
    // Calibrated energy balance:
    // At lum=1.0, co2PAL=1.0, ice=0.08 -> ~15.4°C
    // At lum=0.70, co2PAL=360, ice=0.08 -> ~16.0°C
    // At lum=0.70, co2PAL=1.0 -> deeply frozen (< -15°C)
    const solarForcing = (lum - 1.0) * 78.0;
    const greenhouseForcing = 4.0 * Math.log(Math.max(0.03, co2PAL));
    const albedoCooling = (iceFraction - 0.08) * -26.0;
    // Water vapor positive feedback kicks in gently above 38°C
    const baseTemp = 15.5 + solarForcing + greenhouseForcing + albedoCooling + eventTempOffset;
    const vaporBoost = baseTemp > 38 ? (baseTemp - 38) * 0.35 : 0;
    return Math.max(-45, Math.min(95, baseTemp + vaporBoost));
  }

  private computeStatus(tempC: number): HabitabilityStatus {
    if (tempC < 0) return 'snowball';
    if (tempC < 6) return 'cold-risk';
    if (tempC <= 42) return 'habitable';
    if (tempC <= 50) return 'hot-risk';
    return 'greenhouse';
  }

  private getStatusLabel(status: HabitabilityStatus): string {
    switch (status) {
      case 'snowball':
        return 'SNOWBALL EARTH';
      case 'cold-risk':
        return 'FREEZE WARNING';
      case 'habitable':
        return 'HABITABLE OCEANS';
      case 'hot-risk':
        return 'HEAT WARNING';
      case 'greenhouse':
        return 'RUNAWAY GREENHOUSE';
    }
  }

  private formatAgeLabel(timeGyr: number): string {
    const yearsBeforePresent = 4.5 - timeGyr;
    if (Math.abs(yearsBeforePresent) < 0.05) return 'Present Day';
    if (yearsBeforePresent > 0) return `${yearsBeforePresent.toFixed(2)} Ga Ago`;
    return `+${Math.abs(yearsBeforePresent).toFixed(2)} Ga Future`;
  }

  private getEraName(timeGyr: number): string {
    if (timeGyr < 0.7) return 'Hadean / Early Archean';
    if (timeGyr < 2.0) return 'Archean Eon';
    if (timeGyr < 3.5) return 'Proterozoic Eon';
    if (timeGyr < 4.0) return 'Neoproterozoic';
    if (timeGyr < 4.42) return 'Phanerozoic Eon';
    if (timeGyr < 4.58) return 'Modern Earth';
    return 'Far Future Earth';
  }

  private recordHistoryPoint(): void {
    const lum = this.computeSolarLuminosity(this.timeGyr);
    this.history.push({
      timeGyr: this.timeGyr,
      tempC: this.tempC,
      co2PAL: this.co2PAL,
      luminosityPct: lum * 100,
    });
    if (this.history.length > 160) {
      this.history.shift();
    }
  }
}
