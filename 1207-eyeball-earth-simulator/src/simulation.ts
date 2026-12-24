import { MISSIONS, TUTORIAL_STEPS } from './content';
import {
  ClimateControls,
  ClimateTelemetry,
  MissionConfig,
  SaveProgress,
  SimOutcome,
  SolarFlareState,
} from './types';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface SimCallbacks {
  onConceptTrigger: (conceptId: string) => void;
  onFlareStart: () => void;
  onWarningPulse: () => void;
  onMedalUnlocked: (medalId: string) => void;
  onOutcome: (outcome: SimOutcome) => void;
  onTutorialChanged: () => void;
}

export class ClimateSimulation {
  mission: MissionConfig = MISSIONS[0];
  controls: ClimateControls = { ...MISSIONS[0].defaultControls };
  telemetry: ClimateTelemetry;
  flare: SolarFlareState;

  stabilityTimer = 0;
  elapsedTime = 0;
  tutorialIndex = -1; // -1 = inactive, 0..3 = active steps
  score = 0;
  ended = false;

  private freezeConceptTimer = 0;
  private warningCooldown = 0;
  private save: SaveProgress;
  private cb: SimCallbacks;

  constructor(save: SaveProgress, callbacks: SimCallbacks) {
    this.save = save;
    this.cb = callbacks;
    this.telemetry = this.createInitialTelemetry();
    this.flare = this.createInitialFlare(this.mission);
    this.loadMission(MISSIONS[0].id, !save.tutorialCompleted);
  }

  private createInitialTelemetry(): ClimateTelemetry {
    return {
      dayTemp: 62,
      nightTemp: -72,
      twilightTemp: 12,
      atmosphereStability: 94,
      habitability: 45,
      solarFlux: 1.0,
      iceCoverage: 0.42,
      thermalAlert: false,
      freezeAlert: false,
      thriving: false,
    };
  }

  private createInitialFlare(m: MissionConfig): SolarFlareState {
    const [minI, maxI] = m.flareInterval;
    return {
      active: false,
      warning: false,
      timeUntilNext: (minI + maxI) * 0.52,
      remaining: 0,
      duration: 7.5,
      peakIntensity: m.flareStrength,
      currentIntensity: 0,
      survivedCount: 0,
      minHabDuringFlare: 100,
    };
  }

  loadMission(missionId: string, enableTutorial = false): void {
    const found = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0];
    this.mission = found;
    this.controls = { ...found.defaultControls };
    this.stabilityTimer = 0;
    this.elapsedTime = 0;
    this.ended = false;
    this.freezeConceptTimer = 0;
    this.warningCooldown = 0;
    this.flare = this.createInitialFlare(found);
    this.tutorialIndex = enableTutorial && found.id === 'aurelia' ? 0 : -1;

    // Snap initial telemetry close to starting controls
    const eq = this.computeTargets(0);
    this.telemetry = {
      dayTemp: eq.dayTemp,
      nightTemp: eq.nightTemp,
      twilightTemp: eq.twilightTemp,
      atmosphereStability: 92,
      habitability: eq.habitability,
      solarFlux: eq.solarFlux,
      iceCoverage: eq.iceCoverage,
      thermalAlert: eq.dayTemp > 82 || eq.twilightTemp > 36,
      freezeAlert: eq.nightTemp < -65,
      thriving: eq.habitability >= found.targetHabitability,
    };

    if (found.greenhouseUnlocked && !this.save.seenConcepts.includes('greenhouse')) {
      this.cb.onConceptTrigger('greenhouse');
    }
    this.cb.onTutorialChanged();
  }

  advanceTutorial(): void {
    if (this.tutorialIndex < 0) return;
    if (this.tutorialIndex === 0) {
      this.tutorialIndex = 1;
      if (!this.save.seenConcepts.includes('tidally_locked')) {
        this.cb.onConceptTrigger('tidally_locked');
      }
    } else if (this.tutorialIndex < TUTORIAL_STEPS.length - 1) {
      this.tutorialIndex++;
    } else {
      this.tutorialIndex = -1;
      this.save.tutorialCompleted = true;
    }
    this.cb.onTutorialChanged();
  }

  setControls(partial: Partial<ClimateControls>): void {
    if (typeof partial.oceanCurrents === 'number') {
      this.controls.oceanCurrents = clamp(Math.round(partial.oceanCurrents), 0, 100);
    }
    if (typeof partial.cloudAlbedo === 'number') {
      this.controls.cloudAlbedo = clamp(Math.round(partial.cloudAlbedo), 0, 100);
    }
    if (typeof partial.greenhouse === 'number' && this.mission.greenhouseUnlocked) {
      this.controls.greenhouse = clamp(Math.round(partial.greenhouse), 0, 100);
    }

    // Check interactive tutorial completion criteria
    if (this.tutorialIndex === 1 && this.controls.oceanCurrents >= 50) {
      this.tutorialIndex = 2;
      this.cb.onTutorialChanged();
    } else if (this.tutorialIndex === 2 && this.controls.cloudAlbedo >= 44) {
      this.tutorialIndex = 3;
      this.cb.onTutorialChanged();
    }
  }

  triggerSolarFlare(): void {
    if (this.flare.active) return;
    this.flare.warning = false;
    this.flare.active = true;
    this.flare.duration = 7.5;
    this.flare.remaining = this.flare.duration;
    this.flare.peakIntensity = this.mission.flareStrength;
    this.flare.minHabDuringFlare = this.telemetry.habitability;
    this.cb.onFlareStart();
    if (!this.save.seenConcepts.includes('solar_flare')) {
      this.cb.onConceptTrigger('solar_flare');
    }
  }

  private computeTargets(flareIntensity: number) {
    const ocean = this.controls.oceanCurrents / 100; // 0..1
    const clouds = this.controls.cloudAlbedo / 100;  // 0..1
    const gh = this.controls.greenhouse / 100;       // 0..1

    const solarFlux = this.mission.baseFlux + flareIntensity;
    // Substellar clouds reflect incoming stellar radiation (high albedo widens inner habitable zone)
    const absorbedFlux = solarFlux * (1.0 - clouds * 0.44);
    // Greenhouse gas blanket shifts global warmth
    const ghShift = (gh - 0.48) * 52;

    // Day-side substellar pupil temperature (°C)
    // Higher ocean currents carry heat away from day side; higher clouds cool it dramatically.
    const dayTemp = clamp(
      -8 + absorbedFlux * 114 - ocean * 40 + ghShift * 0.72,
      -45,
      155,
    );

    // Night-side antistellar glacier temperature (°C)
    // Needs strong ocean heat transport + greenhouse blanket to stay above -65°C freeze-out threshold.
    const nightTemp = clamp(
      -106 + ocean * 68 + absorbedFlux * 22 + ghShift * 0.62 - clouds * 6,
      -140,
      35,
    );

    // Golden twilight terminator ring temperature (°C) — ideal is ~18°C (10°C..26°C)
    const twilightTemp = clamp(
      -34 + absorbedFlux * 66 + (ocean - 0.5) * 14 + ghShift * 0.85,
      -70,
      95,
    );

    // Habitability score (0..100)
    // 1. Twilight temperature closeness to 18°C
    const tempDist = Math.abs(twilightTemp - 18);
    const tempScore = clamp(100 - tempDist * 3.1, 0, 100);

    // 2. Day/night health (penalize extreme boiling day > 88°C, night freeze < -65°C, or chaotic over-mixing > 88%)
    let balancePenalty = 0;
    if (nightTemp < -65) balancePenalty += (-65 - nightTemp) * 1.4;
    if (dayTemp > 86) balancePenalty += (dayTemp - 86) * 1.1;
    if (ocean > 0.86) balancePenalty += (ocean - 0.86) * 120; // current turbulence destabilizes ring
    if (ocean < 0.25) balancePenalty += (0.25 - ocean) * 70;

    // 3. Atmospheric stability factor
    const atmosFactor = clamp(this.telemetry ? this.telemetry.atmosphereStability / 100 : 1, 0.2, 1);

    const habitability = clamp((tempScore - balancePenalty) * (0.45 + 0.55 * atmosFactor), 0, 100);

    // Visual ice coverage on dark side (0.18 = recessed healthy glaciers, 0.85 = snowball freeze-out)
    const iceCoverage = clamp(0.55 - (nightTemp + 50) * 0.0085 - (twilightTemp - 5) * 0.004, 0.14, 0.9);

    return {
      solarFlux,
      dayTemp,
      nightTemp,
      twilightTemp,
      habitability,
      iceCoverage,
    };
  }

  step(dt: number, paused: boolean): void {
    if (paused || this.ended) return;
    const clampedDt = Math.min(dt, 0.1);
    this.elapsedTime += clampedDt;
    this.warningCooldown = Math.max(0, this.warningCooldown - clampedDt);

    // Update solar flare cycle (delay flares during early tutorial steps 0..2 so player learns calmly)
    const allowFlares = this.tutorialIndex < 0 || this.tutorialIndex >= 3;
    if (allowFlares) {
      if (this.flare.active) {
        this.flare.remaining -= clampedDt;
        const progress = 1 - clamp(this.flare.remaining / this.flare.duration, 0, 1);
        // Smooth bell curve flare profile
        const envelope = Math.sin(progress * Math.PI);
        this.flare.currentIntensity = this.flare.peakIntensity * Math.pow(envelope, 0.75);
        this.flare.minHabDuringFlare = Math.min(
          this.flare.minHabDuringFlare,
          this.telemetry.habitability,
        );

        if (this.flare.remaining <= 0) {
          this.flare.active = false;
          this.flare.currentIntensity = 0;
          this.flare.survivedCount++;
          this.save.flaresSurvived++;
          const [minI, maxI] = this.mission.flareInterval;
          this.flare.timeUntilNext = lerp(minI, maxI, Math.random());

          if (this.flare.minHabDuringFlare >= 70) {
            this.unlockMedal('flare_defender');
          }
        }
      } else {
        this.flare.timeUntilNext -= clampedDt;
        this.flare.warning = this.flare.timeUntilNext <= 3.0;
        if (this.flare.timeUntilNext <= 0) {
          this.triggerSolarFlare();
        }
      }
    } else {
      this.flare.warning = false;
      this.flare.currentIntensity = 0;
    }

    // Smoothly approach climate equilibrium
    const targets = this.computeTargets(this.flare.currentIntensity);
    const rate = 1 - Math.exp(-clampedDt * 2.4);

    this.telemetry.solarFlux = targets.solarFlux;
    this.telemetry.dayTemp = lerp(this.telemetry.dayTemp, targets.dayTemp, rate);
    this.telemetry.nightTemp = lerp(this.telemetry.nightTemp, targets.nightTemp, rate);
    this.telemetry.twilightTemp = lerp(this.telemetry.twilightTemp, targets.twilightTemp, rate);
    this.telemetry.iceCoverage = lerp(this.telemetry.iceCoverage, targets.iceCoverage, rate);

    // Atmospheric stability dynamics (Freeze-out on cold night side or thermal escape on scorching day side)
    let atmosDelta = 0;
    const isFreezingOut = this.telemetry.nightTemp < -65;
    const isRunawayHeat = this.telemetry.dayTemp > 96 || this.telemetry.twilightTemp > 44;

    if (isFreezingOut) {
      const severity = clamp((-65 - this.telemetry.nightTemp) / 35, 0.2, 2.2);
      atmosDelta -= severity * 4.2;
      // Only trigger freeze-out educational popup after tutorial step 0
      if (this.tutorialIndex !== 0) {
        this.freezeConceptTimer += clampedDt;
        if (this.freezeConceptTimer > 1.8 && !this.save.seenConcepts.includes('freeze_out')) {
          this.cb.onConceptTrigger('freeze_out');
        }
      }
    } else {
      this.freezeConceptTimer = Math.max(0, this.freezeConceptTimer - clampedDt);
    }

    if (isRunawayHeat) {
      const severity = clamp(
        Math.max((this.telemetry.dayTemp - 96) / 30, (this.telemetry.twilightTemp - 44) / 20),
        0.2,
        2.2,
      );
      atmosDelta -= severity * 4.4;
    }

    if (!isFreezingOut && !isRunawayHeat) {
      atmosDelta += 3.2; // Steady atmospheric recovery when balanced
    }

    // Protect player from dying during tutorial steps 0..2
    const minAtmos = this.tutorialIndex >= 0 && this.tutorialIndex < 3 ? 28 : 0;
    this.telemetry.atmosphereStability = clamp(
      this.telemetry.atmosphereStability + atmosDelta * clampedDt,
      minAtmos,
      100,
    );

    // Recompute smoothed habitability with updated atmosphere stability
    const freshTargets = this.computeTargets(this.flare.currentIntensity);
    this.telemetry.habitability = lerp(
      this.telemetry.habitability,
      freshTargets.habitability,
      rate,
    );

    this.telemetry.thermalAlert = this.telemetry.dayTemp > 84 || this.telemetry.twilightTemp > 34 || this.flare.active;
    this.telemetry.freezeAlert = isFreezingOut || this.telemetry.twilightTemp < 2;
    this.telemetry.thriving =
      this.telemetry.habitability >= this.mission.targetHabitability &&
      !isFreezingOut &&
      !isRunawayHeat;

    if ((isFreezingOut || isRunawayHeat) && this.warningCooldown <= 0 && this.tutorialIndex !== 0) {
      this.warningCooldown = 4.5;
      this.cb.onWarningPulse();
    }

    // Track lifetime best habitability & Golden Sunset Harmony medal
    if (this.telemetry.habitability > this.save.bestHabitability) {
      this.save.bestHabitability = Math.round(this.telemetry.habitability);
    }
    if (this.telemetry.habitability >= 95) {
      this.unlockMedal('golden_balance');
    }

    // Stability target timer
    if (this.telemetry.habitability >= this.mission.targetHabitability) {
      this.stabilityTimer = Math.min(
        this.mission.targetDuration,
        this.stabilityTimer + clampedDt,
      );
      this.score += Math.round(this.telemetry.habitability * clampedDt * 1.5);
    } else {
      // Gentle decay so brief solar flares feel tense without erasing all progress
      this.stabilityTimer = Math.max(0, this.stabilityTimer - clampedDt * 0.35);
    }

    // Victory check
    if (this.stabilityTimer >= this.mission.targetDuration) {
      this.ended = true;
      this.score += 1000;
      if (this.tutorialIndex >= 0) {
        this.tutorialIndex = -1;
        this.save.tutorialCompleted = true;
        this.cb.onTutorialChanged();
      }
      const newMedals: string[] = [];
      if (!this.save.completedMissions.includes(this.mission.id)) {
        this.save.completedMissions.push(this.mission.id);
      }
      if (!this.save.unlockedLogs.includes(this.mission.logId)) {
        this.save.unlockedLogs.push(this.mission.logId);
      }
      if (this.unlockMedal(this.mission.medalId)) {
        newMedals.push(this.mission.medalId);
      }
      if (this.save.unlockedLogs.length >= 3 && this.unlockMedal('deep_space_scholar')) {
        newMedals.push('deep_space_scholar');
      }
      this.cb.onOutcome({
        type: 'victory',
        missionId: this.mission.id,
        newMedals,
        unlockedLogId: this.mission.logId,
      });
      return;
    }

    // Atmospheric collapse check
    if (this.telemetry.atmosphereStability <= 0) {
      this.ended = true;
      const froze = this.telemetry.nightTemp < -65;
      this.cb.onOutcome({
        type: 'collapse',
        missionId: this.mission.id,
        reason: froze
          ? 'Atmospheric Freeze-Out! The frozen night side dropped below -65°C for too long, causing atmospheric gases to freeze into glaciers.'
          : 'Thermal Runaway Collapse! Intense heat overwhelmed the day side and boiled the twilight ring.',
        advice: froze
          ? 'Next attempt: Increase Ocean Heat Currents to carry warm water into the dark hemisphere, and keep Greenhouse Balance supportive.'
          : 'Next attempt: Raise Cloud Albedo to reflect excess red-dwarf radiation—especially during Solar Flares!',
        newMedals: [],
      });
    }
  }

  private unlockMedal(medalId: string): boolean {
    if (this.save.unlockedMedals.includes(medalId)) return false;
    this.save.unlockedMedals.push(medalId);
    this.cb.onMedalUnlocked(medalId);
    return true;
  }
}
