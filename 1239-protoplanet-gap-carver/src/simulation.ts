import type { DustParticle, MissionConfig, Protoplanet } from './types';

export const RING_BINS = 140;
export const MIN_DISK_R = 0.08;
export const MAX_DISK_R = 0.96;
export const PARTICLE_COUNT = 2600;

const PLANET_LETTERS = ['b', 'c', 'd', 'e', 'f', 'g'];

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function binToRadius(index: number): number {
  const t = index / (RING_BINS - 1);
  return MIN_DISK_R + t * (MAX_DISK_R - MIN_DISK_R);
}

export function radiusToBin(r: number): number {
  const t = (r - MIN_DISK_R) / (MAX_DISK_R - MIN_DISK_R);
  return Math.max(0, Math.min(RING_BINS - 1, Math.round(t * (RING_BINS - 1))));
}

export function planetGapHalfWidth(p: Protoplanet): number {
  return 0.022 + 0.026 * Math.pow(p.massMj, 0.36) * Math.pow(p.radiusNorm, 0.42);
}

export function planetGapDepth(p: Protoplanet): number {
  return Math.min(0.95, 0.54 + 0.21 * Math.log1p(p.massMj));
}

export function keplerOmega(r: number): number {
  return 0.24 / Math.pow(Math.max(0.12, r), 1.35);
}

export class DiskSimulation {
  mission: MissionConfig;
  baselineProfile = new Float32Array(RING_BINS);
  targetProfile = new Float32Array(RING_BINS);
  currentProfile = new Float32Array(RING_BINS);
  desiredProfile = new Float32Array(RING_BINS);
  protoplanets: Protoplanet[] = [];
  particles: DustParticle[] = [];

  nextPlanetId = 1;
  elapsed = 0;
  timeScale = 1;
  matchPercent = 0;
  maxCpdPercent = 0;

  // Dynamic Dust Storm Drift state
  stormTimer = 0;
  stormIntensity = 0; // 0..1
  stormActive = false;
  stormHoldSeconds = 0;
  missionCompleted = false;

  // Callbacks for audio / educational triggers
  onGapCleared?: (planet: Protoplanet) => void;
  onCpdMilestone?: (planet: Protoplanet) => void;
  onStormStart?: () => void;
  onMissionComplete?: () => void;

  private cpdMilestoneNotified = false;

  constructor(mission: MissionConfig) {
    this.mission = mission;
    this.initParticles();
    this.loadMission(mission, false);
  }

  private initParticles(): void {
    const rand = seededRandom(12392026);
    this.particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Slightly denser in inner-mid disk
      const u = rand();
      const r = MIN_DISK_R + 0.03 + Math.pow(u, 0.85) * (MAX_DISK_R - MIN_DISK_R - 0.05);
      this.particles.push({
        r,
        baseR: r,
        theta: rand() * Math.PI * 2,
        size: 1.0 + rand() * 1.9,
        brightness: 0.42 + rand() * 0.58,
        driftPhase: rand() * Math.PI * 2,
      });
    }
  }

  loadMission(mission: MissionConfig, isDemo = false): void {
    this.mission = mission;
    this.protoplanets = [];
    this.nextPlanetId = 1;
    this.elapsed = 0;
    this.stormTimer = 0;
    this.stormIntensity = 0;
    this.stormActive = false;
    this.stormHoldSeconds = 0;
    this.missionCompleted = false;
    this.cpdMilestoneNotified = false;

    // Build smooth baseline dust emission profile (ALMA Band 6 continuum)
    for (let i = 0; i < RING_BINS; i++) {
      const r = binToRadius(i);
      const innerFade = Math.min(1, Math.max(0, (r - MIN_DISK_R) / 0.09));
      const outerFade = Math.min(1, Math.max(0, (MAX_DISK_R - r) / 0.14));
      const radialSlope = 1.0 - 0.34 * ((r - MIN_DISK_R) / (MAX_DISK_R - MIN_DISK_R));
      const base = Math.max(0.05, innerFade * outerFade * radialSlope * 0.92);
      this.baselineProfile[i] = base;
      this.currentProfile[i] = base;
      this.desiredProfile[i] = base;
    }

    // Build Target ALMA Profile from mission targetGaps
    for (let i = 0; i < RING_BINS; i++) {
      const r = binToRadius(i);
      let val = this.baselineProfile[i];
      for (const gap of mission.targetGaps) {
        const d = (r - gap.radiusNorm) / gap.halfWidth;
        const trough = Math.exp(-0.5 * d * d) * gap.depth;
        // Bright dust pressure-bump ridges flanking the gap
        const dOuter = (Math.abs(r - gap.radiusNorm) - gap.halfWidth * 1.55) / (gap.halfWidth * 0.65);
        const ridge = Math.exp(-0.5 * dOuter * dOuter) * 0.16 * gap.depth;
        val = val * (1 - trough) + ridge * this.baselineProfile[i];
      }
      this.targetProfile[i] = Math.max(0.02, Math.min(1.12, val));
    }

    // Reset particle positions cleanly
    for (const pt of this.particles) {
      pt.r = pt.baseR;
    }

    if (isDemo) {
      // Live animated HL Tauri title screen showcase
      this.addProtoplanet(0.32, 0.8, 1.8);
      this.addProtoplanet(0.66, 3.6, 2.6);
      // Pre-warm carving so title screen immediately looks iconic
      for (let k = 0; k < 45; k++) {
        this.step(0.08, true);
      }
    } else {
      this.recomputeMatch();
    }
  }

  addProtoplanet(radiusNorm: number, angleRad = 0, massMj = 1.6): Protoplanet | null {
    if (this.protoplanets.length >= this.mission.maxPlanets) {
      return null;
    }
    const clampedR = Math.max(0.14, Math.min(0.89, radiusNorm));
    const clampedMass = Math.max(0.2, Math.min(10.0, massMj));
    const idx = this.protoplanets.length;
    const letter = PLANET_LETTERS[idx] ?? `p${idx + 1}`;
    const planet: Protoplanet = {
      id: this.nextPlanetId++,
      name: `${this.mission.starName} ${letter}`,
      radiusNorm: clampedR,
      angle: angleRad,
      massMj: clampedMass,
      cpdProgress: 0.08,
      omega: keplerOmega(clampedR),
      moonPhase: angleRad * 2,
      age: 0,
      clearedChimePlayed: false,
    };
    this.protoplanets.push(planet);
    return planet;
  }

  removeProtoplanet(id: number): boolean {
    const before = this.protoplanets.length;
    this.protoplanets = this.protoplanets.filter((p) => p.id !== id);
    return this.protoplanets.length < before;
  }

  clearProtoplanets(): void {
    this.protoplanets = [];
    this.stormHoldSeconds = 0;
  }

  moveProtoplanet(id: number, radiusNorm: number, angleRad?: number): void {
    const p = this.protoplanets.find((item) => item.id === id);
    if (!p) return;
    p.radiusNorm = Math.max(0.14, Math.min(0.89, radiusNorm));
    p.omega = keplerOmega(p.radiusNorm);
    if (angleRad !== undefined) {
      p.angle = angleRad;
    }
  }

  setProtoplanetMass(id: number, massMj: number): void {
    const p = this.protoplanets.find((item) => item.id === id);
    if (!p) return;
    p.massMj = Math.max(0.2, Math.min(10.0, Math.round(massMj * 10) / 10));
  }

  step(rawDt: number, isDemo = false): void {
    const dt = Math.min(0.05, Math.max(0, rawDt)) * this.timeScale;
    if (dt <= 0) return;

    this.elapsed += dt;

    // 1. Update Dust Storm Drift wave (when enabled for mission)
    if (this.mission.hasDustStorm && !isDemo) {
      this.stormTimer += dt;
      // Cycle: 6s calm -> 10s active storm wave -> repeat
      const cyclePos = this.stormTimer % 16;
      const wasActive = this.stormActive;
      this.stormActive = cyclePos >= 5.0;
      const targetIntensity = this.stormActive
        ? Math.sin(((cyclePos - 5.0) / 11.0) * Math.PI)
        : 0;
      this.stormIntensity += (targetIntensity - this.stormIntensity) * Math.min(1, dt * 2.5);
      if (this.stormActive && !wasActive) {
        this.onStormStart?.();
      }
    } else {
      this.stormActive = false;
      this.stormIntensity = 0;
    }

    // 2. Orbit protoplanets & accrete Circumplanetary Moon-Disks
    let maxCpd = 0;
    for (const p of this.protoplanets) {
      p.age += dt;
      p.omega = keplerOmega(p.radiusNorm);
      p.angle = (p.angle + p.omega * dt) % (Math.PI * 2);
      p.moonPhase = (p.moonPhase + (2.4 + p.massMj * 0.25) * dt) % (Math.PI * 2);

      // CPD growth scales with mass and time spent clearing dust
      const cpdCap = Math.min(1.0, 0.22 + 0.16 * p.massMj);
      const growthRate = (0.045 + 0.022 * Math.sqrt(p.massMj)) * dt;
      if (p.cpdProgress < cpdCap) {
        p.cpdProgress = Math.min(cpdCap, p.cpdProgress + growthRate);
      } else {
        p.cpdProgress = Math.max(cpdCap, p.cpdProgress - 0.03 * dt);
      }

      if (p.cpdProgress > maxCpd) maxCpd = p.cpdProgress;

      if (!isDemo && !p.clearedChimePlayed && p.age > 1.4) {
        p.clearedChimePlayed = true;
        this.onGapCleared?.(p);
      }
      if (!isDemo && !this.cpdMilestoneNotified && p.cpdProgress >= 0.48) {
        this.cpdMilestoneNotified = true;
        this.onCpdMilestone?.(p);
      }
    }
    this.maxCpdPercent = Math.round(maxCpd * 100);

    // 3. Compute desired radial dust profile from all protoplanets
    for (let i = 0; i < RING_BINS; i++) {
      const r = binToRadius(i);
      let val = this.baselineProfile[i];
      for (const p of this.protoplanets) {
        const hw = planetGapHalfWidth(p);
        // Dust storm slightly narrows/fills low-mass planet gaps unless mass is tuned high
        const stormFillFactor =
          this.stormIntensity > 0.01
            ? Math.max(0.58, 1.0 - (this.stormIntensity * 0.44) / Math.pow(p.massMj + 0.4, 0.55))
            : 1.0;
        const depth = planetGapDepth(p) * stormFillFactor;
        const d = (r - p.radiusNorm) / hw;
        const trough = Math.exp(-0.5 * d * d) * depth;

        const dEdge = (Math.abs(r - p.radiusNorm) - hw * 1.55) / (hw * 0.65);
        const ridge = Math.exp(-0.5 * dEdge * dEdge) * 0.16 * depth;

        val = val * (1 - trough) + ridge * this.baselineProfile[i];
      }
      this.desiredProfile[i] = Math.max(0.02, Math.min(1.15, val));
    }

    // Smoothly evolve currentProfile toward desiredProfile
    const evolveRate = Math.min(1, dt * 1.85);
    for (let i = 0; i < RING_BINS; i++) {
      this.currentProfile[i] += (this.desiredProfile[i] - this.currentProfile[i]) * evolveRate;
    }

    // 4. Update orbiting dust particles (Keplerian shear + gap clearing push + storm drift)
    const stormDrift = this.stormIntensity * 0.026 * dt;
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      pt.theta += keplerOmega(pt.r) * dt;
      if (pt.theta > Math.PI * 2) pt.theta -= Math.PI * 2;

      // Gentle elastic pull back to baseR (or inward during storm)
      let targetR = pt.baseR;
      if (stormDrift > 0) {
        pt.r -= stormDrift;
        if (pt.r < MIN_DISK_R + 0.02) {
          pt.r = MAX_DISK_R - 0.02;
        }
      }

      // Push particles out of carved protoplanet lanes onto bright ring ridges
      for (let j = 0; j < this.protoplanets.length; j++) {
        const p = this.protoplanets[j];
        const hw = planetGapHalfWidth(p);
        const dr = pt.r - p.radiusNorm;
        const absDr = Math.abs(dr);
        if (absDr < hw * 1.45) {
          const pushDir = dr >= 0 ? 1 : -1;
          const strength = (1 - absDr / (hw * 1.45)) * (0.09 + 0.03 * Math.sqrt(p.massMj));
          pt.r += pushDir * strength * dt;
        }
      }

      // Gentle return toward baseR if no planet occupies that zone
      const bin = radiusToBin(pt.r);
      if (this.currentProfile[bin] > 0.45 && stormDrift === 0) {
        pt.r += (targetR - pt.r) * 0.35 * dt;
      }

      if (pt.r < MIN_DISK_R + 0.015) pt.r = MIN_DISK_R + 0.015;
      if (pt.r > MAX_DISK_R - 0.015) pt.r = MAX_DISK_R - 0.015;
    }

    // 5. Evaluate ALMA Match % and Mission Completion
    if (!isDemo) {
      this.recomputeMatch();
      this.checkMissionCompletion(dt);
    }
  }

  private recomputeMatch(): void {
    const startBin = radiusToBin(0.14);
    const endBin = radiusToBin(0.90);

    let weightedError = 0;
    let totalWeight = 0;

    for (let i = startBin; i <= endBin; i++) {
      const target = this.targetProfile[i];
      const current = this.currentProfile[i];
      const base = this.baselineProfile[i];
      // Weight gap regions higher so matching the actual annular gaps drives the score
      const isGapZone = base - target > 0.14 ? 2.6 : 1.0;
      weightedError += Math.abs(current - target) * isGapZone;
      totalWeight += isGapZone * Math.max(0.25, base);
    }

    const normErr = totalWeight > 0 ? weightedError / totalWeight : 1;
    // Map normalized error cleanly into 0..100%
    const rawScore = Math.max(0, Math.min(100, (1 - normErr * 1.45) * 100));
    this.matchPercent = Math.round(rawScore);
  }

  private checkMissionCompletion(dt: number): void {
    if (this.missionCompleted) return;
    if (this.protoplanets.length === 0) {
      this.stormHoldSeconds = 0;
      return;
    }

    const meetsMatch = this.matchPercent >= this.mission.targetMatchPercent;
    const meetsCpd =
      this.mission.requireCpdPercent === undefined ||
      this.maxCpdPercent >= this.mission.requireCpdPercent;

    if (meetsMatch && meetsCpd) {
      const requiredHold = this.mission.stormHoldSeconds ?? 1.2;
      this.stormHoldSeconds += dt;
      if (this.stormHoldSeconds >= requiredHold) {
        this.missionCompleted = true;
        this.onMissionComplete?.();
      }
    } else {
      this.stormHoldSeconds = Math.max(0, this.stormHoldSeconds - dt * 0.7);
    }
  }
}
