import { BadgeId, SimParams, SimSnapshot, StormCell } from './types';

export const LAT_BANDS = 36;
const DEG2RAD = Math.PI / 180;
const ORBIT_BASE_PERIOD = 16; // seconds per simulated year at 1x speed

export function createDefaultParams(): SimParams {
  return {
    axialTilt: 23.5,
    eccentricity: 0.05,
    oceanCapacity: 0.65,
    ringDensity: 0.0,
    hasMoon: true,
    speed: 1,
    paused: false,
  };
}

export class ClimateSimulation {
  public params: SimParams;
  public snapshot: SimSnapshot;
  public elapsedSimTime = 0;

  // Internal trackers for milestone/badge holds
  private holdTimers: Record<BadgeId, number> = {
    temperate_haven: 0,
    equatorial_ice: 0,
    polar_summer: 0,
    moon_stabilized: 0,
    ring_shade: 0,
    flare_survivor: 0,
  };
  private flareMinHabitability = 100;
  private wobblePhase1 = 0.7;
  private wobblePhase2 = 2.1;
  private flareTimer = 20; // seconds until first flare warning

  constructor(initial?: Partial<SimParams>) {
    this.params = { ...createDefaultParams(), ...initial };
    const bandTemps = new Array<number>(LAT_BANDS).fill(14);
    const bandShadows = new Array<number>(LAT_BANDS).fill(0);

    // Seed realistic initial temperature curve for 23.5° Earth-like world
    for (let i = 0; i < LAT_BANDS; i++) {
      const latDeg = -87.5 + (i / (LAT_BANDS - 1)) * 175;
      bandTemps[i] = 26 * Math.cos(latDeg * DEG2RAD) - 10 * Math.pow(Math.abs(latDeg) / 90, 1.5);
    }

    this.snapshot = {
      orbitalAngle: 0.4,
      orbitalDistance: 1.0,
      orbitalYear: 1,
      dayOfYear: 23,
      seasonLabel: 'N. Spring',
      spinAngle: 0,
      moonAngle: 0.5,
      effectiveTilt: this.params.axialTilt,
      wobbleOffset: 0,
      wobbleActive: false,
      bandTemps,
      bandShadows,
      northPoleTemp: -10,
      equatorTemp: 25,
      southPoleTemp: -12,
      globalAvgTemp: 14,
      habitablePercent: 68,
      stabilityScore: 76,
      tempGradient: 35,
      stormIntensity: 0,
      storms: this.createInitialStorms(),
      flarePhase: 'calm',
      flareStrength: 0,
      flareCooldown: this.flareTimer,
      flaresSurvived: 0,
    };

    this.computeDerivedMetrics();
  }

  private createInitialStorms(): StormCell[] {
    return [
      { latDeg: 34, lonRad: 0.4, radius: 0.17, spin: 0, intensity: 0, clockwise: false },
      { latDeg: -38, lonRad: 2.3, radius: 0.19, spin: 1.2, intensity: 0, clockwise: true },
      { latDeg: 18, lonRad: 4.1, radius: 0.15, spin: 2.4, intensity: 0, clockwise: false },
      { latDeg: -22, lonRad: 5.2, radius: 0.16, spin: 3.6, intensity: 0, clockwise: true },
    ];
  }

  public reset(): void {
    this.params = createDefaultParams();
    this.elapsedSimTime = 0;
    this.flareTimer = 22;
    this.flareMinHabitability = 100;
    this.snapshot.orbitalAngle = 0.4;
    this.snapshot.orbitalYear = 1;
    this.snapshot.wobbleOffset = 0;
    this.snapshot.wobbleActive = false;
    this.snapshot.flarePhase = 'calm';
    this.snapshot.flareStrength = 0;
    this.snapshot.flareCooldown = this.flareTimer;
    this.snapshot.stormIntensity = 0;
    for (let i = 0; i < LAT_BANDS; i++) {
      const latDeg = -87.5 + (i / (LAT_BANDS - 1)) * 175;
      this.snapshot.bandTemps[i] =
        26 * Math.cos(latDeg * DEG2RAD) - 10 * Math.pow(Math.abs(latDeg) / 90, 1.5);
      this.snapshot.bandShadows[i] = 0;
    }
    this.computeDerivedMetrics();
  }

  public triggerFlareNow(): void {
    if (this.snapshot.flarePhase === 'calm') {
      this.flareTimer = 0.05;
    }
  }

  public step(realDt: number): {
    unlockedBadges: BadgeId[];
    flareStarted: boolean;
    flareEnded: boolean;
    stormStarted: boolean;
    wobbleStarted: boolean;
  } {
    const dt = Math.min(realDt, 0.05) * (this.params.paused ? 0 : this.params.speed);
    const prevFlarePhase = this.snapshot.flarePhase;
    const prevStormActive = this.snapshot.stormIntensity > 0.35;
    const prevWobbleActive = this.snapshot.wobbleActive;

    const unlockedBadges: BadgeId[] = [];
    if (dt <= 0) {
      return {
        unlockedBadges,
        flareStarted: false,
        flareEnded: false,
        stormStarted: false,
        wobbleStarted: false,
      };
    }

    this.elapsedSimTime += dt;

    // 1. Orbital mechanics (Kepler's 2nd law approximation)
    const e = this.params.eccentricity;
    const perihelionOffset = Math.PI * 0.45; // Near Northern Summer for vivid asymmetric seasons
    const r = (1 - e * e) / (1 + e * Math.cos(this.snapshot.orbitalAngle - perihelionOffset));
    this.snapshot.orbitalDistance = r;

    const baseOmega = (Math.PI * 2) / ORBIT_BASE_PERIOD;
    // Angular velocity scales with 1 / r^2
    const omega = (baseOmega * Math.sqrt(1 - e * e)) / (r * r);
    const prevAngle = this.snapshot.orbitalAngle;
    this.snapshot.orbitalAngle = (this.snapshot.orbitalAngle + omega * dt) % (Math.PI * 2);
    if (this.snapshot.orbitalAngle < prevAngle) {
      this.snapshot.orbitalYear += 1;
    }

    this.snapshot.dayOfYear = Math.floor((this.snapshot.orbitalAngle / (Math.PI * 2)) * 365) + 1;
    this.snapshot.spinAngle = (this.snapshot.spinAngle + dt * 0.55) % (Math.PI * 2);
    this.snapshot.moonAngle = (this.snapshot.moonAngle + dt * 1.15) % (Math.PI * 2);

    // Season label (Northern Hemisphere reference)
    const a = this.snapshot.orbitalAngle;
    if (a < Math.PI * 0.25 || a >= Math.PI * 1.75) {
      this.snapshot.seasonLabel = 'N. Spring';
    } else if (a < Math.PI * 0.75) {
      this.snapshot.seasonLabel = 'N. Summer';
    } else if (a < Math.PI * 1.25) {
      this.snapshot.seasonLabel = 'N. Autumn';
    } else {
      this.snapshot.seasonLabel = 'N. Winter';
    }

    // 2. Chaotic Obliquity Wobble when Giant Moon is absent
    const shouldWobble = !this.params.hasMoon && this.params.axialTilt >= 30;
    this.snapshot.wobbleActive = shouldWobble;
    if (shouldWobble) {
      this.wobblePhase1 += dt * 0.62;
      this.wobblePhase2 += dt * 1.07;
      const amp = 8 + (this.params.axialTilt / 90) * 10;
      const targetOffset =
        Math.sin(this.wobblePhase1) * amp * 0.65 + Math.cos(this.wobblePhase2) * amp * 0.35;
      this.snapshot.wobbleOffset += (targetOffset - this.snapshot.wobbleOffset) * Math.min(1, dt * 1.6);
    } else {
      this.snapshot.wobbleOffset += (0 - this.snapshot.wobbleOffset) * Math.min(1, dt * 2.5);
      if (Math.abs(this.snapshot.wobbleOffset) < 0.05) this.snapshot.wobbleOffset = 0;
    }
    this.snapshot.effectiveTilt = Math.max(
      0,
      Math.min(90, this.params.axialTilt + this.snapshot.wobbleOffset),
    );

    // 3. Periodic Stellar Flare Cycle
    let flareEnded = false;
    if (this.snapshot.flarePhase === 'calm') {
      this.flareTimer -= dt;
      this.snapshot.flareCooldown = Math.max(0, this.flareTimer);
      this.snapshot.flareStrength = Math.max(0, this.snapshot.flareStrength - dt * 1.5);
      if (this.flareTimer <= 0) {
        this.snapshot.flarePhase = 'warning';
        this.flareTimer = 2.6;
      }
    } else if (this.snapshot.flarePhase === 'warning') {
      this.flareTimer -= dt;
      this.snapshot.flareCooldown = 0;
      this.snapshot.flareStrength = Math.min(0.25, this.snapshot.flareStrength + dt * 0.15);
      if (this.flareTimer <= 0) {
        this.snapshot.flarePhase = 'active';
        this.flareTimer = 5.5;
        this.flareMinHabitability = this.snapshot.habitablePercent;
      }
    } else {
      // active flare
      this.flareTimer -= dt;
      this.snapshot.flareCooldown = 0;
      const pulse = 0.85 + 0.15 * Math.sin(this.elapsedSimTime * 9);
      this.snapshot.flareStrength = Math.min(1, pulse);
      this.flareMinHabitability = Math.min(this.flareMinHabitability, this.snapshot.habitablePercent);
      if (this.flareTimer <= 0) {
        this.snapshot.flarePhase = 'calm';
        this.flareTimer = 26;
        flareEnded = true;
        if (this.flareMinHabitability >= 42) {
          this.snapshot.flaresSurvived += 1;
          unlockedBadges.push('flare_survivor');
        }
      }
    }

    // 4. Latitudinal Energy Balance Model
    const tiltRad = this.snapshot.effectiveTilt * DEG2RAD;
    const sinDec = Math.sin(tiltRad) * Math.sin(this.snapshot.orbitalAngle);
    const cosDec = Math.sqrt(Math.max(0, 1 - sinDec * sinDec));
    const decRad = Math.asin(sinDec);

    // Stellar flux scales as 1 / r^2, plus flare radiation spike
    const flareMultiplier =
      this.snapshot.flarePhase === 'active'
        ? 1 + 0.44 * this.snapshot.flareStrength
        : this.snapshot.flarePhase === 'warning'
          ? 1 + 0.08 * this.snapshot.flareStrength
          : 1.0;
    const solarFlux = (1 / (r * r)) * flareMultiplier;

    // Thermal inertia from ocean heat capacity (0.1 = fast swings, 1.0 = slow buffered oceans)
    const thermalRate = 1.65 - this.params.oceanCapacity * 1.28; // 0.37 to 1.52

    // Meridional heat diffusion increases with oceans + super-storms
    const baseDiff = 0.14 + this.params.oceanCapacity * 0.16;
    const stormDiff = this.snapshot.stormIntensity * 0.42;
    const diffusion = baseDiff + stormDiff;

    const prevTemps = this.snapshot.bandTemps.slice();
    const ringD = this.params.ringDensity;

    for (let i = 0; i < LAT_BANDS; i++) {
      const latDeg = -87.5 + (i / (LAT_BANDS - 1)) * 175;
      const latRad = latDeg * DEG2RAD;
      const sinLat = Math.sin(latRad);
      const cosLat = Math.cos(latRad);

      // Daily-average insolation factor Q(lat, dec)
      const tanProd = -Math.tan(latRad) * Math.tan(decRad);
      let H: number;
      if (tanProd <= -1) {
        H = Math.PI; // 24-hour polar day
      } else if (tanProd >= 1) {
        H = 0; // 24-hour polar night
      } else {
        H = Math.acos(tanProd);
      }
      const dailyQ = (H * sinLat * sinDec + cosLat * cosDec * Math.sin(H)) / Math.PI;

      // Planetary Ring shadow band (casts shadow onto winter hemisphere & near equator at equinox)
      let shadow = 0;
      if (ringD > 0.01) {
        const absDecDeg = Math.abs(decRad / DEG2RAD);
        if (absDecDeg < 8) {
          // Equinox: narrow equatorial shadow band
          const dist = Math.abs(latDeg);
          shadow = Math.max(0, 1 - dist / 18) * 0.65 * ringD;
        } else {
          // Shadow falls on winter hemisphere (opposite sign to declination)
          const shadowCenter = -Math.sign(decRad) * Math.min(62, 12 + absDecDeg * 0.65);
          const shadowWidth = 18 + ringD * 14;
          const dist = Math.abs(latDeg - shadowCenter);
          if (dist < shadowWidth) {
            shadow = Math.cos((dist / shadowWidth) * (Math.PI / 2)) * 0.58 * ringD;
          }
        }
      }
      this.snapshot.bandShadows[i] = shadow;

      // Ice-albedo feedback: freezing bands reflect more sunlight
      const curT = prevTemps[i];
      const iceFactor = Math.max(0, Math.min(1, (-curT + 2) / 18));
      const albedo = 0.24 + iceFactor * 0.34; // 0.24 open ocean/land -> 0.58 bright ice

      // Effective absorbed energy -> equilibrium target temperature (°C)
      const absorbed = dailyQ * solarFlux * (1 - shadow) * (1 - albedo);
      // Calibrated so Earth-like (23.5°, e=0.05, ocean=0.65) averages ~14°C,
      // Equator ~25°C, Poles ~-14°C..+4°C, and 85° tilt bakes summer pole to ~+60°C & freezes equator below 0°C
      const targetTemp = -58 + Math.pow(Math.max(0, absorbed), 0.86) * 212;

      // Latitudinal heat diffusion with neighbors
      const leftT = prevTemps[Math.max(0, i - 1)];
      const rightT = prevTemps[Math.min(LAT_BANDS - 1, i + 1)];
      const laplacian = (leftT + rightT) * 0.5 - curT;

      const dT = ((targetTemp - curT) * thermalRate + laplacian * diffusion * 3.4) * dt;
      this.snapshot.bandTemps[i] = Math.max(-75, Math.min(95, curT + dT));
    }

    this.computeDerivedMetrics();

    // 5. Super-Storm dynamics driven by pole-equator temperature gradient
    const targetStorm = Math.max(0, Math.min(1, (this.snapshot.tempGradient - 42) / 36));
    this.snapshot.stormIntensity += (targetStorm - this.snapshot.stormIntensity) * Math.min(1, dt * 1.4);

    for (const s of this.snapshot.storms) {
      s.intensity = this.snapshot.stormIntensity;
      s.lonRad = (s.lonRad + dt * (0.28 + s.intensity * 0.85)) % (Math.PI * 2);
      s.spin += dt * (s.clockwise ? 1 : -1) * (1.8 + s.intensity * 4.5);
    }

    // 6. Check Badge Milestone Hold Conditions
    const s = this.snapshot;
    const p = this.params;

    const checkHold = (id: BadgeId, condition: boolean, requiredSec: number) => {
      if (condition) {
        this.holdTimers[id] += dt;
        if (this.holdTimers[id] >= requiredSec) {
          unlockedBadges.push(id);
        }
      } else {
        this.holdTimers[id] = Math.max(0, this.holdTimers[id] - dt * 0.5);
      }
    };

    checkHold('temperate_haven', s.habitablePercent >= 62 && !s.wobbleActive, 4.0);
    checkHold(
      'equatorial_ice',
      s.effectiveTilt >= 68 && s.equatorTemp <= 0 && Math.max(s.northPoleTemp, s.southPoleTemp) >= 22,
      2.5,
    );
    checkHold('polar_summer', Math.max(s.northPoleTemp, s.southPoleTemp) >= 35, 2.0);
    checkHold('moon_stabilized', p.hasMoon && p.axialTilt >= 45, 3.0);
    checkHold('ring_shade', p.ringDensity >= 0.4 && s.habitablePercent >= 48, 3.0);

    return {
      unlockedBadges,
      flareStarted: prevFlarePhase !== 'active' && s.flarePhase === 'active',
      flareEnded,
      stormStarted: !prevStormActive && s.stormIntensity > 0.35,
      wobbleStarted: !prevWobbleActive && s.wobbleActive,
    };
  }

  private computeDerivedMetrics(): void {
    const temps = this.snapshot.bandTemps;
    // South Pole: indices 0..2, North Pole: indices 33..35, Equator: indices 16..19
    const south = (temps[0] + temps[1] + temps[2]) / 3;
    const north = (temps[LAT_BANDS - 1] + temps[LAT_BANDS - 2] + temps[LAT_BANDS - 3]) / 3;
    const mid = Math.floor(LAT_BANDS / 2);
    const eq = (temps[mid - 2] + temps[mid - 1] + temps[mid] + temps[mid + 1]) / 4;

    let areaSum = 0;
    let weightedTemp = 0;
    let habitableArea = 0;

    for (let i = 0; i < LAT_BANDS; i++) {
      const latDeg = -87.5 + (i / (LAT_BANDS - 1)) * 175;
      const w = Math.cos(latDeg * DEG2RAD);
      areaSum += w;
      weightedTemp += temps[i] * w;
      if (temps[i] >= 0 && temps[i] <= 38) {
        habitableArea += w;
      }
    }

    const habPct = (habitableArea / areaSum) * 100;
    const grad = Math.max(Math.abs(north - eq), Math.abs(south - eq), Math.abs(north - south));

    // Stability penalizes chaotic wobble, extreme flares without buffering, and extreme gradients
    let stability = habPct * 0.72 + Math.max(0, 28 - grad * 0.32);
    if (this.snapshot.wobbleActive) stability -= 22;
    if (this.snapshot.flarePhase === 'active') {
      stability -= (1 - this.params.oceanCapacity) * 14;
    }

    this.snapshot.northPoleTemp = north;
    this.snapshot.equatorTemp = eq;
    this.snapshot.southPoleTemp = south;
    this.snapshot.globalAvgTemp = weightedTemp / areaSum;
    this.snapshot.habitablePercent = Math.max(0, Math.min(100, habPct));
    this.snapshot.tempGradient = grad;
    this.snapshot.stabilityScore = Math.max(0, Math.min(100, stability));
  }
}
