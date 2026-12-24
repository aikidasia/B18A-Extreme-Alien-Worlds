import EventEmitter from 'eventemitter3';
import {
  DebrisParticle,
  GiantPlanetState,
  MoonState,
  NeighborPlanetState,
  OrbitalElements,
  ScenarioConfig,
  ScreenState,
  SimSnapshot,
  SolarFlareState,
  Vec2
} from '../types';

export const STAR_RADIUS = 34;
export const SYSTEM_ESCAPE_RADIUS = 560;

export interface SimEvents {
  'moon-escaped': (moon: MoonState) => void;
  'moon-ploonet': (moon: MoonState) => void;
  'moon-lost': (moon: MoonState, reason: string) => void;
  'gravity-assist': (moon: MoonState, planetName: string, bonusFuel: number) => void;
  'ring-shepherded': (count: number, points: number) => void;
  'flare-warning': () => void;
  'flare-pulse': () => void;
  'sensors-restored': (bonusPoints: number) => void;
  'burn-applied': (moon: MoonState, dvMag: number) => void;
  'mission-victory': () => void;
  'mission-gameover': (reason: string) => void;
  'debris-shed': () => void;
}

export class OrbitalSimulation extends EventEmitter<SimEvents> {
  public scenario: ScenarioConfig;
  public scenarioIndex = 0;
  public screen: ScreenState = 'title';
  public elapsed = 0;
  public score = 0;
  public fuel = 100;
  public maxFuel = 100;
  public timeWarp = 1;
  public paused = false;
  public selectedMoonId = '';

  public giant!: GiantPlanetState;
  public neighbor!: NeighborPlanetState;
  public moons: MoonState[] = [];
  public debris: DebrisParticle[] = [];
  public flare!: SolarFlareState;

  public ringsShepherded = 0;
  public flybysCompleted = 0;
  public puzzlesSolved = 0;
  public burnsPerformed = 0;
  public endReason = '';

  private nextDebrisId = 1;
  private trailTick = 0;

  constructor(scenario: ScenarioConfig, index: number) {
    super();
    this.scenario = scenario;
    this.scenarioIndex = index;
    this.reset(scenario, index, 'title');
  }

  public reset(scenario: ScenarioConfig, index: number, screen: ScreenState = 'playing'): void {
    this.scenario = scenario;
    this.scenarioIndex = index;
    this.screen = screen;
    this.elapsed = 0;
    this.score = 0;
    this.fuel = scenario.fuelBudget;
    this.maxFuel = scenario.fuelBudget;
    this.timeWarp = 1;
    this.paused = false;
    this.ringsShepherded = 0;
    this.flybysCompleted = 0;
    this.puzzlesSolved = 0;
    this.burnsPerformed = 0;
    this.endReason = '';
    this.nextDebrisId = 1;
    this.trailTick = 0;

    // Initialize migrating Hot Jupiter
    const r0 = scenario.giantStartRadius;
    const ang0 = scenario.giantStartAngle;
    const vCircular = Math.sqrt(scenario.starMass / r0);
    const hill0 = this.computeHillRadius(r0, scenario.giantMass, scenario.starMass);
    this.giant = {
      x: Math.cos(ang0) * r0,
      y: Math.sin(ang0) * r0,
      vx: -Math.sin(ang0) * vCircular,
      vy: Math.cos(ang0) * vCircular,
      mass: scenario.giantMass,
      orbitRadius: r0,
      minOrbitRadius: scenario.giantMinRadius,
      migrationRate: scenario.giantMigrationRate,
      angle: ang0,
      angularSpeed: vCircular / r0,
      hillRadius: hill0,
      rocheRadius: 34,
      visualRadius: 22
    };

    // Initialize optional neighbor planet for gravity assists
    if (scenario.neighbor) {
      const nr = scenario.neighbor.orbitRadius;
      const na = scenario.neighbor.startAngle;
      const nv = Math.sqrt(scenario.starMass / nr);
      this.neighbor = {
        enabled: true,
        name: scenario.neighbor.name,
        x: Math.cos(na) * nr,
        y: Math.sin(na) * nr,
        mass: scenario.neighbor.mass,
        orbitRadius: nr,
        angle: na,
        angularSpeed: nv / nr,
        assistRadius: scenario.neighbor.assistRadius,
        visualRadius: 17
      };
    } else {
      this.neighbor = {
        enabled: false,
        name: '',
        x: 9999,
        y: 9999,
        mass: 0,
        orbitRadius: 9999,
        angle: 0,
        angularSpeed: 0,
        assistRadius: 0,
        visualRadius: 0
      };
    }

    // Initialize moons orbiting the migrating Hot Jupiter
    this.moons = scenario.moons.map((m) => {
      const localAngle = m.angleOffset;
      const mr = m.orbitAroundGiant;
      const vLocal = Math.sqrt(scenario.giantMass / mr) * 0.96;
      const mx = this.giant.x + Math.cos(localAngle) * mr;
      const my = this.giant.y + Math.sin(localAngle) * mr;
      const mvx = this.giant.vx - Math.sin(localAngle) * vLocal;
      const mvy = this.giant.vy + Math.cos(localAngle) * vLocal;

      const moon: MoonState = {
        id: m.id,
        name: m.name,
        textureKey: m.textureKey,
        x: mx,
        y: my,
        vx: mvx,
        vy: mvy,
        radius: 10,
        status: 'bound',
        lockTimer: 0,
        lockRequired: m.lockRequired,
        trail: [{ x: mx, y: my }],
        elements: this.computeOrbitalElements(mx, my, mvx, mvy),
        escapedOnce: false,
        flybyBoosted: false,
        debrisShedCooldown: 2.5
      };
      return moon;
    });

    this.selectedMoonId = this.moons[0]?.id ?? '';

    // Initialize debris fragments if enabled
    this.debris = [];
    if (scenario.debrisEnabled && scenario.initialDebrisCount > 0) {
      for (let i = 0; i < scenario.initialDebrisCount; i++) {
        const ang = (i / scenario.initialDebrisCount) * Math.PI * 2 + 0.25;
        const dist = this.giant.rocheRadius + 14 + (i % 4) * 9;
        const vLoc = Math.sqrt(this.giant.mass / dist) * (0.92 + (i % 3) * 0.06);
        this.debris.push({
          id: this.nextDebrisId++,
          x: this.giant.x + Math.cos(ang) * dist,
          y: this.giant.y + Math.sin(ang) * dist,
          vx: this.giant.vx - Math.sin(ang) * vLoc,
          vy: this.giant.vy + Math.cos(ang) * vLoc,
          shepherded: false,
          ringOrbitRadius: 34 + (i % 5) * 4.5,
          ringAngle: ang,
          ringHost: 'giant',
          size: 4 + (i % 3) * 1.4,
          rotation: ang
        });
      }
    }

    // Initialize solar flare system
    this.flare = {
      enabled: scenario.solarFlareInterval > 0,
      nextFlareIn: scenario.solarFlareInterval > 0 ? Math.max(9, scenario.solarFlareInterval * 0.65) : 9999,
      interval: scenario.solarFlareInterval,
      warningTimer: 0,
      waveRadius: 0,
      maxWaveRadius: 520,
      sensorsOffline: false,
      offlineTimer: 0
    };
  }

  public computeHillRadius(planetOrbitRadius: number, planetMass: number, starMass: number): number {
    // Scaled slightly for crisp visual clarity on 2D screen while staying true to R_H ∝ a * (m / 3M)^(1/3)
    return planetOrbitRadius * Math.cbrt(planetMass / (3 * starMass)) * 1.28;
  }

  public getSelectedMoon(): MoonState | undefined {
    return this.moons.find((m) => m.id === this.selectedMoonId) ?? this.moons[0];
  }

  public selectNextMoon(): MoonState | undefined {
    if (this.moons.length <= 1) return this.getSelectedMoon();
    const idx = this.moons.findIndex((m) => m.id === this.selectedMoonId);
    const next = this.moons[(idx + 1) % this.moons.length];
    this.selectedMoonId = next.id;
    return next;
  }

  public selectMoonById(id: string): void {
    if (this.moons.some((m) => m.id === id)) {
      this.selectedMoonId = id;
    }
  }

  public step(rawDt: number): void {
    if (this.paused) return;
    const effectiveWarp = this.screen === 'title' ? 0.65 : this.timeWarp;
    const dt = Math.min(rawDt, 0.05) * effectiveWarp;
    if (dt <= 0) return;

    const subSteps = 4;
    const h = dt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      this.subStep(h);
    }

    this.elapsed += dt;
    this.trailTick += dt;

    if (this.trailTick >= 0.09) {
      this.trailTick = 0;
      for (const m of this.moons) {
        if (m.status === 'lost') continue;
        m.trail.push({ x: m.x, y: m.y });
        if (m.trail.length > 90) {
          m.trail.shift();
        }
      }
    }

    if (this.screen === 'playing') {
      this.updateSolarFlares(dt);
      this.checkMissionEnd();
    }
  }

  private subStep(h: number): void {
    // 1. Advance migrating Hot Jupiter inward along its spiral
    if (this.giant.orbitRadius > this.giant.minOrbitRadius) {
      this.giant.orbitRadius = Math.max(
        this.giant.minOrbitRadius,
        this.giant.orbitRadius - this.giant.migrationRate * h
      );
    }
    const vGiant = Math.sqrt(this.scenario.starMass / this.giant.orbitRadius);
    this.giant.angularSpeed = vGiant / this.giant.orbitRadius;
    this.giant.angle += this.giant.angularSpeed * h;
    this.giant.x = Math.cos(this.giant.angle) * this.giant.orbitRadius;
    this.giant.y = Math.sin(this.giant.angle) * this.giant.orbitRadius;
    this.giant.vx = -Math.sin(this.giant.angle) * vGiant;
    this.giant.vy = Math.cos(this.giant.angle) * vGiant;
    this.giant.hillRadius = this.computeHillRadius(
      this.giant.orbitRadius,
      this.giant.mass,
      this.scenario.starMass
    );

    // 2. Advance neighbor planet if enabled
    if (this.neighbor.enabled) {
      this.neighbor.angle += this.neighbor.angularSpeed * h;
      this.neighbor.x = Math.cos(this.neighbor.angle) * this.neighbor.orbitRadius;
      this.neighbor.y = Math.sin(this.neighbor.angle) * this.neighbor.orbitRadius;
    }

    // 3. Velocity-Verlet integration for each moon
    for (const moon of this.moons) {
      if (moon.status === 'lost') continue;

      if (moon.status === 'ploonet') {
        // Locked Ploonets follow pure stellar two-body orbit smoothly without getting destabilized again
        const a1 = this.computeAcceleration(moon.x, moon.y, true);
        const nx = moon.x + moon.vx * h + 0.5 * a1.x * h * h;
        const ny = moon.y + moon.vy * h + 0.5 * a1.y * h * h;
        const a2 = this.computeAcceleration(nx, ny, true);
        moon.x = nx;
        moon.y = ny;
        moon.vx += 0.5 * (a1.x + a2.x) * h;
        moon.vy += 0.5 * (a1.y + a2.y) * h;
        moon.elements = this.computeOrbitalElements(moon.x, moon.y, moon.vx, moon.vy);
        continue;
      }

      const a1 = this.computeAcceleration(moon.x, moon.y, false);
      const nx = moon.x + moon.vx * h + 0.5 * a1.x * h * h;
      const ny = moon.y + moon.vy * h + 0.5 * a1.y * h * h;
      const a2 = this.computeAcceleration(nx, ny, false);

      moon.x = nx;
      moon.y = ny;
      moon.vx += 0.5 * (a1.x + a2.x) * h;
      moon.vy += 0.5 * (a1.y + a2.y) * h;
      moon.elements = this.computeOrbitalElements(moon.x, moon.y, moon.vx, moon.vy);

      if (this.screen !== 'playing') continue;

      // Check Hill Sphere escape
      if (moon.elements.hillRatio > 1.05) {
        if (!moon.escapedOnce) {
          moon.escapedOnce = true;
          moon.status = 'escaping';
          this.score += 150;
          this.emit('moon-escaped', moon);
        }
      } else if (!moon.escapedOnce) {
        moon.status = 'bound';
      }

      // Check Gravity Assist flyby near neighbor planet
      if (this.neighbor.enabled && moon.escapedOnce && !moon.flybyBoosted) {
        const dx = moon.x - this.neighbor.x;
        const dy = moon.y - this.neighbor.y;
        const d = Math.hypot(dx, dy);
        if (d < this.neighbor.assistRadius && d > this.neighbor.visualRadius + moon.radius) {
          moon.flybyBoosted = true;
          const bonusFuel = 18;
          this.fuel = Math.min(this.maxFuel, this.fuel + bonusFuel);
          this.flybysCompleted += 1;
          this.score += 250;
          this.emit('gravity-assist', moon, this.neighbor.name, bonusFuel);
        }
      }

      // Tidal debris shedding when passing close to Hot Jupiter Roche Zone
      if (this.scenario.debrisEnabled) {
        moon.debrisShedCooldown = Math.max(0, moon.debrisShedCooldown - h);
        if (
          moon.elements.distanceToGiant < this.giant.rocheRadius * 1.65 &&
          moon.debrisShedCooldown <= 0 &&
          this.debris.length < 28
        ) {
          moon.debrisShedCooldown = 1.4;
          const jitterA = Math.atan2(moon.y - this.giant.y, moon.x - this.giant.x) + (Math.random() - 0.5) * 0.4;
          this.debris.push({
            id: this.nextDebrisId++,
            x: moon.x + Math.cos(jitterA) * 10,
            y: moon.y + Math.sin(jitterA) * 10,
            vx: moon.vx * 0.94 + (Math.random() - 0.5) * 12,
            vy: moon.vy * 0.94 + (Math.random() - 0.5) * 12,
            shepherded: false,
            ringOrbitRadius: 34 + (this.debris.length % 6) * 4.5,
            ringAngle: jitterA,
            ringHost: 'giant',
            size: 4 + (this.debris.length % 3) * 1.2,
            rotation: jitterA
          });
          this.emit('debris-shed');
        }
      }

      // Check collisions & system ejection
      if (moon.elements.distanceToStar < STAR_RADIUS + moon.radius * 0.6) {
        moon.status = 'lost';
        moon.lostReason = `${moon.name} plunged into the host star! Use +v Prograde burns to raise your orbit's closest point (periapsis).`;
        this.emit('moon-lost', moon, moon.lostReason);
        continue;
      }
      if (moon.elements.distanceToGiant < this.giant.visualRadius + moon.radius * 0.6) {
        moon.status = 'lost';
        moon.lostReason = `${moon.name} collided with the Hot Jupiter! Burn outward or prograde to clear the giant's Hill Sphere.`;
        this.emit('moon-lost', moon, moon.lostReason);
        continue;
      }
      if (moon.elements.distanceToStar > SYSTEM_ESCAPE_RADIUS) {
        moon.status = 'lost';
        moon.lostReason = `${moon.name} was flung into interstellar space! Use -v Retrograde burns to slow down and stay bound to the star.`;
        this.emit('moon-lost', moon, moon.lostReason);
        continue;
      }

      // Check Ploonet Safe Orbit Zone stabilization
      const inBand =
        moon.escapedOnce &&
        moon.elements.isBoundToStar &&
        moon.elements.distanceToStar >= this.scenario.targetMinRadius &&
        moon.elements.distanceToStar <= this.scenario.targetMaxRadius &&
        moon.elements.semiMajorAxis >= this.scenario.targetMinRadius * 0.94 &&
        moon.elements.semiMajorAxis <= this.scenario.targetMaxRadius * 1.06 &&
        moon.elements.eccentricity <= this.scenario.targetMaxEccentricity &&
        moon.elements.hillRatio > 1.15;

      if (inBand) {
        moon.status = 'stabilizing';
        moon.lockTimer += h;
        if (moon.lockTimer >= moon.lockRequired) {
          moon.status = 'ploonet';
          moon.lockTimer = moon.lockRequired;
          this.score += 500 + Math.round(this.fuel * 2);
          this.emit('moon-ploonet', moon);
        }
      } else if (moon.escapedOnce) {
        moon.status = 'escaping';
        moon.lockTimer = Math.max(0, moon.lockTimer - h * 0.55);
      }
    }

    // 4. Advance debris particles
    for (const d of this.debris) {
      d.rotation += h * 1.6;
      if (d.shepherded) {
        const omega = 1.9 * (38 / Math.max(d.ringOrbitRadius, 24));
        d.ringAngle += omega * h;
        d.x = this.giant.x + Math.cos(d.ringAngle) * d.ringOrbitRadius;
        d.y = this.giant.y + Math.sin(d.ringAngle) * d.ringOrbitRadius;
      } else {
        const a = this.computeAcceleration(d.x, d.y, false);
        d.vx += a.x * h;
        d.vy += a.y * h;
        d.x += d.vx * h;
        d.y += d.vy * h;
        // Softly keep unshepherded debris near the giant's vicinity so it doesn't vanish offscreen instantly
        const dx = d.x - this.giant.x;
        const dy = d.y - this.giant.y;
        const dist = Math.hypot(dx, dy);
        if (dist < this.giant.visualRadius + 5) {
          const nx = dx / Math.max(dist, 1);
          const ny = dy / Math.max(dist, 1);
          d.x = this.giant.x + nx * (this.giant.visualRadius + 6);
          d.y = this.giant.y + ny * (this.giant.visualRadius + 6);
        }
      }
    }
  }

  public computeAcceleration(x: number, y: number, starOnly: boolean): Vec2 {
    // Star at (0, 0)
    const r2Star = x * x + y * y + 120;
    const rStar = Math.sqrt(r2Star);
    let ax = (-this.scenario.starMass * x) / (r2Star * rStar);
    let ay = (-this.scenario.starMass * y) / (r2Star * rStar);

    if (!starOnly) {
      // Migrating Hot Jupiter pull
      const dxG = x - this.giant.x;
      const dyG = y - this.giant.y;
      const r2G = dxG * dxG + dyG * dyG + 85;
      const rG = Math.sqrt(r2G);
      ax += (-this.giant.mass * dxG) / (r2G * rG);
      ay += (-this.giant.mass * dyG) / (r2G * rG);

      // Neighbor planet pull
      if (this.neighbor.enabled) {
        const dxN = x - this.neighbor.x;
        const dyN = y - this.neighbor.y;
        const r2N = dxN * dxN + dyN * dyN + 95;
        const rN = Math.sqrt(r2N);
        ax += (-this.neighbor.mass * dxN) / (r2N * rN);
        ay += (-this.neighbor.mass * dyN) / (r2N * rN);
      }
    }

    return { x: ax, y: ay };
  }

  public computeOrbitalElements(x: number, y: number, vx: number, vy: number): OrbitalElements {
    const mu = this.scenario.starMass;
    const r = Math.hypot(x, y);
    const v2 = vx * vx + vy * vy;
    const energy = 0.5 * v2 - mu / Math.max(r, 1);
    const hAng = x * vy - y * vx;

    const isBound = energy < -1;
    let a = isBound ? -mu / (2 * energy) : 9999;
    if (!Number.isFinite(a) || a > 9999) a = 9999;

    const eTerm = 1 + (2 * energy * hAng * hAng) / (mu * mu);
    const e = eTerm > 0 ? Math.sqrt(eTerm) : 0;

    const periapsis = isBound ? a * (1 - e) : r;
    const apoapsis = isBound ? a * (1 + e) : 9999;

    const dGiant = Math.hypot(x - this.giant.x, y - this.giant.y);
    const hillRatio = dGiant / Math.max(this.giant.hillRadius, 1);

    return {
      semiMajorAxis: a,
      eccentricity: Math.min(e, 1.99),
      apoapsis,
      periapsis,
      distanceToStar: r,
      distanceToGiant: dGiant,
      hillRatio,
      isBoundToStar: isBound
    };
  }

  /**
   * Apply a delta-v thruster impulse to the selected moon.
   */
  public applyBurn(dvx: number, dvy: number): boolean {
    if (this.screen !== 'playing') return false;
    const moon = this.getSelectedMoon();
    if (!moon || moon.status === 'lost' || moon.status === 'ploonet') return false;

    const dvMag = Math.hypot(dvx, dvy);
    if (dvMag < 0.5) return false;

    const fuelCost = dvMag * 0.42;
    if (this.fuel <= 0.1) return false;

    const scale = fuelCost > this.fuel ? this.fuel / fuelCost : 1;
    moon.vx += dvx * scale;
    moon.vy += dvy * scale;
    this.fuel = Math.max(0, this.fuel - fuelCost * scale);
    this.burnsPerformed += 1;
    moon.elements = this.computeOrbitalElements(moon.x, moon.y, moon.vx, moon.vy);

    this.emit('burn-applied', moon, dvMag * scale);
    return true;
  }

  /**
   * Apply a directional thruster impulse: prograde, retrograde, radialOut, radialIn.
   */
  public applyDirectionalBurn(dir: 'prograde' | 'retrograde' | 'outward' | 'inward', magnitude = 16): boolean {
    const moon = this.getSelectedMoon();
    if (!moon) return false;

    if (dir === 'prograde' || dir === 'retrograde') {
      const speed = Math.hypot(moon.vx, moon.vy) || 1;
      const sign = dir === 'prograde' ? 1 : -1;
      return this.applyBurn((moon.vx / speed) * magnitude * sign, (moon.vy / speed) * magnitude * sign);
    } else {
      const dist = Math.hypot(moon.x, moon.y) || 1;
      const sign = dir === 'outward' ? 1 : -1;
      return this.applyBurn((moon.x / dist) * magnitude * sign, (moon.y / dist) * magnitude * sign);
    }
  }

  /**
   * Shepherd unshepherded debris fragments into a shimmering planetary ring around the Hot Jupiter.
   */
  public shepherdRings(): number {
    if (this.screen !== 'playing' || !this.scenario.debrisEnabled) return 0;
    let count = 0;
    for (const d of this.debris) {
      if (d.shepherded) continue;
      d.shepherded = true;
      d.ringAngle = Math.atan2(d.y - this.giant.y, d.x - this.giant.x);
      d.ringOrbitRadius = 31 + (this.ringsShepherded % 6) * 4.2;
      this.ringsShepherded += 1;
      count += 1;
    }
    if (count > 0) {
      const pts = count * 45;
      this.score += pts;
      this.emit('ring-shepherded', count, pts);
    }
    return count;
  }

  public getUnshepherdedDebrisCount(): number {
    let n = 0;
    for (const d of this.debris) {
      if (!d.shepherded) n++;
    }
    return n;
  }

  /**
   * Predict future orbit path of a moon (optionally with a preview delta-v burn).
   */
  public predictTrajectory(moon: MoonState, previewDv?: Vec2, steps = 120, dtStep = 0.085): Vec2[] {
    const points: Vec2[] = [];
    let x = moon.x;
    let y = moon.y;
    let vx = moon.vx + (previewDv?.x ?? 0);
    let vy = moon.vy + (previewDv?.y ?? 0);

    let gRad = this.giant.orbitRadius;
    let gAng = this.giant.angle;
    let nAng = this.neighbor.angle;

    for (let i = 0; i < steps; i++) {
      // Advance phantom giant & neighbor
      if (gRad > this.giant.minOrbitRadius) {
        gRad = Math.max(this.giant.minOrbitRadius, gRad - this.giant.migrationRate * dtStep);
      }
      const vg = Math.sqrt(this.scenario.starMass / gRad);
      gAng += (vg / gRad) * dtStep;
      const gx = Math.cos(gAng) * gRad;
      const gy = Math.sin(gAng) * gRad;

      const r2S = x * x + y * y + 120;
      const rS = Math.sqrt(r2S);
      let ax = (-this.scenario.starMass * x) / (r2S * rS);
      let ay = (-this.scenario.starMass * y) / (r2S * rS);

      if (moon.status !== 'ploonet') {
        const dxG = x - gx;
        const dyG = y - gy;
        const r2G = dxG * dxG + dyG * dyG + 85;
        const rG = Math.sqrt(r2G);
        ax += (-this.giant.mass * dxG) / (r2G * rG);
        ay += (-this.giant.mass * dyG) / (r2G * rG);

        if (this.neighbor.enabled) {
          nAng += this.neighbor.angularSpeed * dtStep;
          const nx = Math.cos(nAng) * this.neighbor.orbitRadius;
          const ny = Math.sin(nAng) * this.neighbor.orbitRadius;
          const dxN = x - nx;
          const dyN = y - ny;
          const r2N = dxN * dxN + dyN * dyN + 95;
          const rN = Math.sqrt(r2N);
          ax += (-this.neighbor.mass * dxN) / (r2N * rN);
          ay += (-this.neighbor.mass * dyN) / (r2N * rN);
        }
      }

      vx += ax * dtStep;
      vy += ay * dtStep;
      x += vx * dtStep;
      y += vy * dtStep;

      if (i % 2 === 0) {
        points.push({ x, y });
      }
      if (rS < STAR_RADIUS || rS > SYSTEM_ESCAPE_RADIUS) break;
    }

    return points;
  }

  private updateSolarFlares(dt: number): void {
    if (!this.flare.enabled) return;

    if (this.flare.waveRadius > 0) {
      this.flare.waveRadius += 230 * dt;
      if (this.flare.waveRadius >= this.flare.maxWaveRadius) {
        this.flare.waveRadius = 0;
      }
    }

    if (this.flare.sensorsOffline) {
      this.flare.offlineTimer -= dt;
      if (this.flare.offlineTimer <= 0) {
        // Auto-recover after timeout even if player didn't open puzzle
        this.flare.sensorsOffline = false;
        this.flare.offlineTimer = 0;
        this.emit('sensors-restored', 0);
      }
      return;
    }

    if (this.flare.warningTimer > 0) {
      this.flare.warningTimer -= dt;
      if (this.flare.warningTimer <= 0) {
        this.flare.waveRadius = STAR_RADIUS;
        this.flare.sensorsOffline = true;
        this.flare.offlineTimer = 14;
        this.flare.nextFlareIn = this.flare.interval;
        this.emit('flare-pulse');
      }
      return;
    }

    this.flare.nextFlareIn -= dt;
    if (this.flare.nextFlareIn <= 0) {
      this.flare.warningTimer = 2.6;
      this.emit('flare-warning');
    }
  }

  public solveDiagnosticPuzzle(): void {
    if (!this.flare.sensorsOffline) return;
    this.flare.sensorsOffline = false;
    this.flare.offlineTimer = 0;
    this.puzzlesSolved += 1;
    const bonus = 175;
    this.score += bonus;
    this.emit('sensors-restored', bonus);
  }

  private checkMissionEnd(): void {
    const saved = this.moons.filter((m) => m.status === 'ploonet').length;
    const lost = this.moons.filter((m) => m.status === 'lost');

    if (saved === this.moons.length && this.moons.length > 0) {
      this.screen = 'victory';
      this.paused = true;
      this.score += 300;
      this.emit('mission-victory');
      return;
    }

    if (lost.length > 0) {
      this.screen = 'gameover';
      this.paused = true;
      this.endReason = lost[0].lostReason ?? `${lost[0].name} was lost from the system.`;
      this.emit('mission-gameover', this.endReason);
    }
  }

  public getSnapshot(): SimSnapshot {
    const sel = this.getSelectedMoon();
    const ploonetsSaved = this.moons.filter((m) => m.status === 'ploonet').length;
    const activeLives = this.moons.filter((m) => m.status !== 'lost').length;
    return {
      screen: this.screen,
      scenarioIndex: this.scenarioIndex,
      scenarioName: this.scenario.name,
      score: Math.round(this.score),
      lives: activeLives,
      fuel: Math.round(this.fuel),
      maxFuel: this.maxFuel,
      ploonetsSaved,
      totalMoons: this.moons.length,
      ringsShepherded: this.ringsShepherded,
      flybysCompleted: this.flybysCompleted,
      puzzlesSolved: this.puzzlesSolved,
      sensorsOffline: this.flare.sensorsOffline,
      timeWarp: this.timeWarp,
      paused: this.paused,
      selectedMoonId: this.selectedMoonId,
      player: sel
        ? {
            x: Math.round(sel.x * 10) / 10,
            y: Math.round(sel.y * 10) / 10,
            vx: Math.round(sel.vx * 10) / 10,
            vy: Math.round(sel.vy * 10) / 10,
            status: sel.status
          }
        : null
    };
  }
}
