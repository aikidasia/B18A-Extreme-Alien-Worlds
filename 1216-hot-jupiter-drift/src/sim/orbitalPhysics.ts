import EventEmitter from 'eventemitter3';
import type {
  BinaryCompanion,
  ConceptId,
  GasGiant,
  PresetId,
  RockyPlanet,
  ShockwaveVfx,
  SimParams,
  SimSnapshot,
  SparkVfx,
  SystemClassification,
  TelescopeLogEntry
} from '../types';

export const WORLD_MAX_AU = 8.4;
export const FROST_LINE_AU = 2.7;
export const INNER_CAVITY_AU = 0.058;
export const DISK_OUTER_AU = 5.9;
export const KOZAI_CRITICAL_DEG = 39.2;

export interface SimEvents {
  concept: (id: ConceptId) => void;
  scatter: (planetName: string, ejected: boolean) => void;
  halt: () => void;
  log: (entry: TelescopeLogEntry) => void;
}

export const PRESET_CONFIGS: Record<
  PresetId,
  { viscosity: number; binaryEnabled: boolean; binaryTiltDeg: number; label: string }
> = {
  gentle: {
    viscosity: 78,
    binaryEnabled: false,
    binaryTiltDeg: 15,
    label: 'Gentle Halt'
  },
  bowling: {
    viscosity: 14,
    binaryEnabled: true,
    binaryTiltDeg: 74,
    label: 'Bowling Ball'
  },
  custom: {
    viscosity: 48,
    binaryEnabled: true,
    binaryTiltDeg: 45,
    label: 'Custom Lab'
  }
};

/**
 * Solve Kepler's Equation M = E - e*sin(E) using Newton-Raphson iterations.
 */
function solveKepler(M: number, e: number): number {
  const mNorm = ((M % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  let E = e < 0.8 ? mNorm : Math.PI;
  for (let i = 0; i < 6; i++) {
    const f = E - e * Math.sin(E) - mNorm;
    const fp = 1 - e * Math.cos(E);
    E -= f / Math.max(fp, 0.05);
  }
  return E;
}

/**
 * Convert orbital elements (a, e, omega, M) to 2D heliocentric Cartesian position in AU.
 */
function elementsToPosition(a: number, e: number, omega: number, M: number): { x: number; y: number; r: number } {
  const E = solveKepler(M, e);
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const sqrtOneMinusE2 = Math.sqrt(Math.max(0.0001, 1 - e * e));
  const xOrb = a * (cosE - e);
  const yOrb = a * sqrtOneMinusE2 * sinE;
  const cosW = Math.cos(omega);
  const sinW = Math.sin(omega);
  const x = xOrb * cosW - yOrb * sinW;
  const y = xOrb * sinW + yOrb * cosW;
  return { x, y, r: Math.hypot(x, y) };
}

export class OrbitalSimulation {
  public readonly events = new EventEmitter<SimEvents>();

  public timeMyr = 0;
  public diskAngle = 0;
  public params: SimParams;
  public giant!: GasGiant;
  public rocky: RockyPlanet[] = [];
  public binary!: BinaryCompanion;
  public shockwaves: ShockwaveVfx[] = [];
  public sparks: SparkVfx[] = [];
  public log: TelescopeLogEntry[] = [];
  public discoveredConcepts = new Set<ConceptId>();

  private nextLogId = 1;
  private trailTimer = 0;
  private type2Triggered = false;
  private kozaiTriggered = false;
  private scatterTriggered = false;

  constructor(initialPreset: PresetId = 'gentle') {
    const cfg = PRESET_CONFIGS[initialPreset];
    this.params = {
      viscosity: cfg.viscosity,
      binaryEnabled: cfg.binaryEnabled,
      binaryTiltDeg: cfg.binaryTiltDeg,
      speed: 1,
      paused: false,
      preset: initialPreset
    };
    this.reset(initialPreset, false);
  }

  public reset(preset?: PresetId, clearDiscovered = false): void {
    if (preset) {
      const cfg = PRESET_CONFIGS[preset];
      this.params.preset = preset;
      this.params.viscosity = cfg.viscosity;
      this.params.binaryEnabled = cfg.binaryEnabled;
      this.params.binaryTiltDeg = cfg.binaryTiltDeg;
    }

    if (clearDiscovered) {
      this.discoveredConcepts.clear();
    }

    this.timeMyr = 0;
    this.trailTimer = 0;
    this.shockwaves = [];
    this.sparks = [];
    this.log = [];
    this.type2Triggered = false;
    this.kozaiTriggered = false;
    this.scatterTriggered = false;

    const giantPos = elementsToPosition(4.65, 0.03, 0.3, 0.9);
    this.giant = {
      name: 'Hyperion-J',
      a: 4.65,
      e: 0.03,
      omega: 0.3,
      meanAnomaly: 0.9,
      x: giantPos.x,
      y: giantPos.y,
      vx: 0,
      vy: 0,
      haltedAtEdge: false,
      crossedFrostLine: false,
      isHotJupiter: false,
      heat: 0,
      migrationRate: 0,
      kozaiPhase: 0,
      trail: []
    };

    const rockyDefs = [
      { id: 'pyra', name: 'Pyra', a: 0.48, M: 0.6, color: '#f08c55', accent: '#ffd2a8', radiusPx: 5.2 },
      { id: 'gaia', name: 'Gaia-Prime', a: 1.04, M: 2.7, color: '#4ecdc4', accent: '#b8f7f0', radiusPx: 6.4 },
      { id: 'ares', name: 'Ares-IV', a: 1.68, M: 4.5, color: '#e06c58', accent: '#ffb29f', radiusPx: 5.5 }
    ];

    this.rocky = rockyDefs.map((d) => {
      const pos = elementsToPosition(d.a, 0.02, 0.0, d.M);
      return {
        id: d.id,
        name: d.name,
        color: d.color,
        accentColor: d.accent,
        radiusPx: d.radiusPx,
        a: d.a,
        e: 0.02,
        omega: 0,
        meanAnomaly: d.M,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        status: 'stable',
        initialA: d.a,
        encounterCooldown: 0,
        trail: [],
        heat: 0
      };
    });

    this.binary = {
      name: 'Solis-B',
      a: 7.55,
      meanAnomaly: 5.3,
      x: 7.55 * Math.cos(5.3),
      y: 7.55 * Math.sin(5.3),
      tiltDeg: this.params.binaryTiltDeg,
      enabled: this.params.binaryEnabled
    };

    this.addLog(
      'Observatory Online',
      `Tracking Hyperion-J at 4.65 AU (${PRESET_CONFIGS[this.params.preset].label}).`,
      'info'
    );
  }

  public setViscosity(val: number): void {
    this.params.viscosity = Math.max(0, Math.min(100, Math.round(val)));
  }

  public setBinary(enabled: boolean, tiltDeg?: number): void {
    this.params.binaryEnabled = enabled;
    this.binary.enabled = enabled;
    if (typeof tiltDeg === 'number') {
      this.params.binaryTiltDeg = Math.max(0, Math.min(85, Math.round(tiltDeg)));
      this.binary.tiltDeg = this.params.binaryTiltDeg;
    }
  }

  public setSpeed(speed: 1 | 2 | 4): void {
    this.params.speed = speed;
  }

  private addLog(title: string, detail: string, kind: 'info' | 'milestone' | 'warning'): void {
    const entry: TelescopeLogEntry = {
      id: this.nextLogId++,
      timeMyr: this.timeMyr,
      title,
      detail,
      kind
    };
    this.log.unshift(entry);
    if (this.log.length > 14) {
      this.log.pop();
    }
    this.events.emit('log', entry);
  }

  private triggerConcept(id: ConceptId): void {
    if (!this.discoveredConcepts.has(id)) {
      this.discoveredConcepts.add(id);
      this.events.emit('concept', id);
    }
  }

  /**
   * Advance the simulation by real-time delta seconds (scaled by speed when not paused).
   * Pass `forceActive = true` for background title-screen animation or deterministic sim() calls.
   */
  public step(dtSeconds: number, forceActive = false): void {
    const clampedDt = Math.min(dtSeconds, 0.05);
    if (this.params.paused && !forceActive) {
      this.updateVfx(clampedDt);
      return;
    }

    const simDt = clampedDt * (forceActive ? 1 : this.params.speed);
    const subSteps = 3;
    const subDt = simDt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      this.stepPhysics(subDt, forceActive);
    }

    this.updateVfx(clampedDt);
  }

  private stepPhysics(dt: number, ambientTitleOnly: boolean): void {
    // 1 real second at 1x speed = 0.08 Myr of protoplanetary evolution
    const dMyr = dt * 0.08;
    if (!ambientTitleOnly) {
      this.timeMyr += dMyr;
    }

    // Swirl the amber protoplanetary gas disk
    const viscNorm = this.params.viscosity / 100;
    this.diskAngle += dt * (0.18 + viscNorm * 0.28);

    // Update binary companion position (visually inclined ellipse in renderer)
    this.binary.enabled = this.params.binaryEnabled;
    this.binary.tiltDeg = this.params.binaryTiltDeg;
    this.binary.meanAnomaly += dt * 0.14;
    const tiltRad = (this.binary.tiltDeg * Math.PI) / 180;
    const yScale = Math.max(0.18, Math.cos(tiltRad));
    this.binary.x = this.binary.a * Math.cos(this.binary.meanAnomaly);
    this.binary.y = this.binary.a * Math.sin(this.binary.meanAnomaly) * yScale;

    // --- GAS GIANT DYNAMICS ---
    const g = this.giant;
    const prevX = g.x;
    const prevY = g.y;

    // Type-II viscous inward migration (active when outside inner cavity)
    let daDt = 0;
    if (!ambientTitleOnly) {
      if (g.a > INNER_CAVITY_AU + 0.004) {
        // Viscous drift slows smoothly near the inner disk cavity edge
        const edgeFactor = Math.min(1, (g.a - INNER_CAVITY_AU) / 0.18);
        const speedFactor = 0.015 + viscNorm * 0.24;
        // Scale proportionally to sqrt(a) so crossing from 4.6 AU to 0.06 AU takes ~16-24s at 1x high viscosity
        daDt = -speedFactor * Math.sqrt(Math.max(0.08, g.a)) * edgeFactor;
      }

      // Kozai-Lidov Eccentricity Pumping (when binary enabled & tilt > 39.2°)
      let deDt = 0;
      if (this.binary.enabled && this.binary.tiltDeg > KOZAI_CRITICAL_DEG) {
        const cosI = Math.cos(tiltRad);
        // Theoretical Kozai-Lidov max eccentricity: e_max = sqrt(1 - (5/3)*cos^2(i))
        const eMaxRaw = Math.sqrt(Math.max(0, 1 - (5 / 3) * cosI * cosI));
        const targetE = Math.min(0.91, eMaxRaw * 0.96);
        // Stronger pumping when disk viscosity is lower (thick gas resists tilting/pumping)
        const pumpRate = (0.16 + 0.22 * (1 - viscNorm)) * (this.binary.tiltDeg - KOZAI_CRITICAL_DEG) / 45;
        // Oscillate slightly around high eccentricity so the giant plunges repeatedly
        g.kozaiPhase += dt * (0.45 + 0.25 * (1 - viscNorm));
        const oscTarget = targetE * (0.78 + 0.22 * Math.sin(g.kozaiPhase));
        if (g.a > 0.22) {
          deDt += (oscTarget - g.e) * pumpRate * 1.35;
        }
        // Slow apsidal precession so the plunging needle sweeps across different angles
        g.omega += dt * 0.16;
      } else {
        // Gas disk damps eccentricity back toward circular
        const dampRate = 0.08 + viscNorm * 0.42;
        deDt -= g.e * dampRate;
      }

      // High-eccentricity tidal friction when perihelion dives close to the star (q < 0.22 AU)
      const perihelion = g.a * (1 - g.e);
      if (perihelion < 0.26 && g.e > 0.25) {
        const tidalStrength = Math.pow(Math.max(0, (0.26 - perihelion) / 0.22), 1.6);
        daDt -= tidalStrength * 0.22 * Math.min(g.a, 2.5);
        deDt -= tidalStrength * 0.085;
      }

      g.a = Math.max(INNER_CAVITY_AU, g.a + daDt * dt);
      g.e = Math.max(0.01, Math.min(0.91, g.e + deDt * dt));
      g.migrationRate = Math.abs(daDt);
    }

    // Visual angular speed (Keplerian-inspired, compressed so both outer & inner orbits look lively at 60fps)
    const giantOmega = 1.9 / Math.pow(Math.max(0.09, g.a), 0.72);
    g.meanAnomaly += giantOmega * dt;

    const gPos = elementsToPosition(g.a, g.e, g.omega, g.meanAnomaly);
    g.x = gPos.x;
    g.y = gPos.y;
    g.vx = (g.x - prevX) / Math.max(dt, 0.0001);
    g.vy = (g.y - prevY) / Math.max(dt, 0.0001);

    // Roasting glow when giant gets closer than Mercury (0.39 AU)
    const targetHeat = gPos.r < 0.45 ? Math.min(1, (0.45 - gPos.r) / 0.36) : 0;
    g.heat += (targetHeat - g.heat) * Math.min(1, dt * 4);

    // Milestone & educational triggers
    if (!ambientTitleOnly) {
      if (!this.type2Triggered && g.a < 4.15 && viscNorm >= 0.2) {
        this.type2Triggered = true;
        this.addLog('Type-II Gap Carved', 'Hyperion-J cleared a lane in the amber disk and began spiraling inward.', 'info');
        this.triggerConcept('type2_migration');
      }

      if (!g.crossedFrostLine && g.a <= FROST_LINE_AU) {
        g.crossedFrostLine = true;
        this.addLog('Frost Line Crossed', 'Hyperion-J migrated inside 2.7 AU into the warm inner system.', 'milestone');
        this.triggerConcept('frost_line');
      }

      if (!this.kozaiTriggered && this.binary.enabled && this.binary.tiltDeg > KOZAI_CRITICAL_DEG && g.e >= 0.34) {
        this.kozaiTriggered = true;
        this.addLog(
          'Kozai-Lidov Resonance',
          `Solis-B (${this.binary.tiltDeg}° tilt) stretched Hyperion-J to e = ${g.e.toFixed(2)}!`,
          'warning'
        );
        this.triggerConcept('kozai_lidov');
      }

      if (!g.haltedAtEdge && g.a <= 0.11) {
        g.haltedAtEdge = true;
        g.isHotJupiter = true;
        this.addLog(
          'Hot Jupiter Formed!',
          `Hyperion-J halted near the inner disk edge at ${g.a.toFixed(2)} AU (roasting closer than Mercury!).`,
          'milestone'
        );
        this.events.emit('halt');
        this.triggerConcept('inner_edge_halt');
      }
    }

    // --- INNER ROCKY PLANETS DYNAMICS & SCATTERING ---
    for (const p of this.rocky) {
      if (p.encounterCooldown > 0) {
        p.encounterCooldown = Math.max(0, p.encounterCooldown - dt);
      }

      if (p.status === 'engulfed') {
        continue;
      }

      if (p.status === 'ejected') {
        // Hyperbolic escape flight out of the solar system
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        continue;
      }

      // Bound Keplerian orbit
      const pOmega = 1.9 / Math.pow(Math.max(0.14, p.a), 0.72);
      p.meanAnomaly += pOmega * dt;
      const prevPx = p.x;
      const prevPy = p.y;
      const pPos = elementsToPosition(p.a, p.e, p.omega, p.meanAnomaly);
      p.x = pPos.x;
      p.y = pPos.y;
      p.vx = (p.x - prevPx) / Math.max(dt, 0.0001);
      p.vy = (p.y - prevPy) / Math.max(dt, 0.0001);

      // Check close encounter with migrating Gas Giant
      if (!ambientTitleOnly && p.encounterCooldown <= 0) {
        const dx = p.x - g.x;
        const dy = p.y - g.y;
        const dist = Math.hypot(dx, dy);
        // Encounter Hill-sphere visual threshold (larger when giant is plunging fast)
        const hillRadius = 0.28 + g.e * 0.28;

        if (dist < hillRadius) {
          this.resolveEncounter(p, g, dx, dy, dist);
        }
      }

      // Check if scattered planet plunges into the host star
      if (!ambientTitleOnly && pPos.r < 0.085 && p.status === 'scattered') {
        p.status = 'engulfed';
        this.spawnBurst(p.x, p.y, '#ff6b35', 14);
        this.addLog(`${p.name} Engulfed!`, `${p.name}'s scattered orbit plunged straight into Solis-A.`, 'warning');
        this.events.emit('scatter', p.name, true);
      }
    }

    // Record glowing trails
    this.trailTimer += dt;
    if (this.trailTimer >= 0.045) {
      this.trailTimer = 0;
      g.trail.push({ x: g.x, y: g.y, alpha: 1 });
      if (g.trail.length > 72) g.trail.shift();

      for (const p of this.rocky) {
        if (p.status === 'engulfed') continue;
        const r = Math.hypot(p.x, p.y);
        if (r < WORLD_MAX_AU * 1.4) {
          p.trail.push({ x: p.x, y: p.y, alpha: 1 });
          if (p.trail.length > 42) p.trail.shift();
        }
      }
    }
  }

  private resolveEncounter(p: RockyPlanet, g: GasGiant, dx: number, dy: number, dist: number): void {
    p.encounterCooldown = 1.4;
    const nx = dx / Math.max(dist, 0.001);
    const ny = dy / Math.max(dist, 0.001);

    // Contrast: Low-eccentricity Type-II disk migration gently nudges/shepherds rocky worlds;
    // High-eccentricity Kozai-Lidov giant acts as a violent cosmic bowling ball!
    if (g.e >= 0.24) {
      // Bowling-ball gravitational slingshot!
      const alreadyScattered = p.status === 'scattered';
      const severe = alreadyScattered || g.e >= 0.45;

      this.spawnBurst(p.x, p.y, p.color, severe ? 18 : 11);

      if (severe) {
        p.status = 'ejected';
        const escapeSpeed = 2.6 + g.e * 2.2;
        // Fling outward away from the giant & star
        const outAngle = Math.atan2(p.y + ny * 0.7, p.x + nx * 0.7);
        p.vx = Math.cos(outAngle) * escapeSpeed;
        p.vy = Math.sin(outAngle) * escapeSpeed;
        this.addLog(
          `${p.name} Ejected!`,
          `Hyperion-J's high-eccentricity plunge flung ${p.name} out of the star system!`,
          'warning'
        );
        this.events.emit('scatter', p.name, true);
      } else {
        p.status = 'scattered';
        p.e = Math.min(0.76, p.e + 0.36 + g.e * 0.25);
        p.a = Math.max(0.32, Math.min(3.2, p.a * (1.15 + Math.abs(nx) * 0.35)));
        p.omega += 0.8;
        this.addLog(
          `${p.name} Scattered!`,
          `Close encounter knocked ${p.name} into a wild eccentric orbit (e = ${p.e.toFixed(2)}).`,
          'warning'
        );
        this.events.emit('scatter', p.name, false);
      }

      if (!this.scatterTriggered) {
        this.scatterTriggered = true;
        this.triggerConcept('scattering');
      }
    } else {
      // Gentle disk-damped Type-II passage: resonant shepherding / mild perturbation
      if (p.status === 'stable') {
        p.status = 'perturbed';
        p.e = Math.min(0.16, p.e + 0.06);
        // Gentle outward or inward resonant nudge
        p.a = Math.max(0.28, p.a * (p.a < g.a ? 0.92 : 1.09));
        this.spawnBurst(p.x, p.y, '#f7c96b', 7);
        this.addLog(
          `${p.name} Resonant Nudge`,
          `Calm disk-damped giant gently nudged ${p.name} without ejecting it.`,
          'info'
        );
      }
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    this.shockwaves.push({
      x,
      y,
      age: 0,
      maxAge: 0.75,
      color,
      maxRadiusPx: 46
    });
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (i % 2) * 0.2;
      const spd = 0.65 + ((i * 37) % 100) / 70;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        age: 0,
        maxAge: 0.55 + (i % 3) * 0.15,
        color,
        size: 2.2 + (i % 3) * 0.9
      });
    }
  }

  private updateVfx(dt: number): void {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].age += dt;
      if (this.shockwaves[i].age >= this.shockwaves[i].maxAge) {
        this.shockwaves.splice(i, 1);
      }
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.age += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      if (sp.age >= sp.maxAge) {
        this.sparks.splice(i, 1);
      }
    }
  }

  public getClassification(): SystemClassification {
    const g = this.giant;
    const lostCount = this.rocky.filter((p) => p.status === 'ejected' || p.status === 'engulfed').length;
    const scatteredCount = this.rocky.filter((p) => p.status === 'scattered').length;

    if (g.isHotJupiter && lostCount >= 2) {
      return {
        label: 'Hot Jupiter · Cleared System',
        subtitle: 'Violent migration cleared the inner rocky worlds',
        tone: 'crimson'
      };
    }
    if (g.isHotJupiter) {
      return {
        label: 'Hot Jupiter · Gentle Halt',
        subtitle: 'Giant parked safely at the inner magnetic disk edge',
        tone: 'emerald'
      };
    }
    if (g.e >= 0.4 && (lostCount > 0 || scatteredCount > 0)) {
      return {
        label: 'Kozai-Lidov Bowling Ball',
        subtitle: 'High-eccentricity plunges scattering inner worlds!',
        tone: 'crimson'
      };
    }
    if (g.a < FROST_LINE_AU) {
      return {
        label: 'Warm Migrating Giant',
        subtitle: 'Inside the Frost Line and drifting starward',
        tone: 'amber'
      };
    }
    if (this.params.viscosity < 10 && (!this.params.binaryEnabled || this.params.binaryTiltDeg <= KOZAI_CRITICAL_DEG)) {
      return {
        label: 'Stable Outer Giant',
        subtitle: 'Like our Solar System — giant stays beyond Frost Line',
        tone: 'cyan'
      };
    }
    return {
      label: 'Protoplanetary Disk System',
      subtitle: 'Giant planet carving a Type-II lane beyond the Frost Line',
      tone: 'amber'
    };
  }

  public getSnapshot(): SimSnapshot {
    const g = this.giant;
    const periodYr = Math.pow(Math.max(0.01, g.a), 1.5);
    const perihelionAu = g.a * (1 - g.e);
    let zone = 'Outer Icy Zone';
    if (g.a <= 0.12) zone = 'Roasting Hot Jupiter';
    else if (g.a <= 0.45) zone = 'Closer than Mercury';
    else if (g.a <= FROST_LINE_AU) zone = 'Inner Rocky Zone';

    return {
      timeMyr: this.timeMyr,
      params: { ...this.params },
      giant: {
        a: g.a,
        e: g.e,
        periodYr,
        perihelionAu,
        zone,
        haltedAtEdge: g.haltedAtEdge,
        isHotJupiter: g.isHotJupiter,
        heat: g.heat
      },
      rocky: this.rocky.map((p) => ({
        id: p.id,
        name: p.name,
        a: p.a,
        e: p.e,
        status: p.status,
        color: p.color
      })),
      classification: this.getClassification(),
      discoveredCount: this.discoveredConcepts.size,
      totalConcepts: 5,
      log: this.log.slice(0, 6)
    };
  }
}
