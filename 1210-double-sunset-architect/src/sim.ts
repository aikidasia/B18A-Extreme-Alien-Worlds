import {
  BINARY_PRESETS,
  PLANET_TEMPLATES,
  TOOL_UNLOCKS,
} from './education';
import {
  BinaryPreset,
  ConceptId,
  OrbitZone,
  PlacementPreview,
  Planet,
  PlanetKind,
  PresetId,
  StarState,
  TelemetryPoint,
  ToolId,
  VisualEffect,
} from './types';

export interface SimCallbacks {
  onConceptTrigger?: (concept: ConceptId) => void;
  onEclipseStart?: (primary: boolean) => void;
  onChaoticWarning?: (planet: Planet) => void;
  onPlanetEjected?: (planet: Planet) => void;
  onPlanetPlaced?: (planet: Planet) => void;
  onResearchTick?: (amount: number) => void;
}

const PLANET_NAMES: Record<PlanetKind, string[]> = {
  rocky: ['Aurelia', 'Solara', 'Terran-II', 'Cinder', 'Ochre', 'Veridian', 'Kestrel'],
  gas: ['Kepler-16b', 'Zephyrus', 'Borealis', 'Aether', 'Helios-IV', 'Saffron', 'Nimbus'],
  ice: ['Glacies', 'Frostfall', 'Crystalline', 'Nivea', 'Cryo-IX', 'Boreal', 'Vespera'],
};

export class OrbitalSimulation {
  preset: BinaryPreset = BINARY_PRESETS[0];
  separationAU: number = BINARY_PRESETS[0].separationAU;

  starA: StarState;
  starB: StarState;
  binaryAngle = 0.35;
  binaryAngularSpeed = 1.0;

  planets: Planet[] = [];
  selectedPlanetId: number | null = null;
  private nextPlanetId = 1;
  private nextEffectId = 1;
  private nameCounters: Record<PlanetKind, number> = { rocky: 0, gas: 0, ice: 0 };

  effects: VisualEffect[] = [];
  telemetry: TelemetryPoint[] = [];
  private telemetrySampleAccum = 0;

  simTime = 0;
  speed = 1;
  paused = false;

  // Economy & progression
  researchPoints = 25;
  stellarData = 0;
  unlockedPresets: Set<PresetId> = new Set(['kepler16']);
  unlockedTools: Set<ToolId> = new Set();
  discoveredConcepts: Set<ConceptId> = new Set(['barycenter', 'kepler_16b']);

  totalPlanetsPlaced = 0;
  totalEclipsesObserved = 0;
  totalEjections = 0;
  bestStableCount = 0;

  // Visual toggles
  showStabilityZones = true;
  showHabitableZone = false;

  // Eclipse state
  eclipseActive = false;
  eclipseDepth = 0; // 0..0.45
  eclipsePrimary = true;
  private prevEclipseActive = false;

  // Preview state while dragging/hovering
  preview: PlacementPreview = {
    active: false,
    worldX: 0,
    worldY: 0,
    kind: 'gas',
    zone: 'p-type',
    orbitRadiusAU: 1.0,
    estTempK: 270,
    inHabitableZone: false,
  };

  private rpTickAccum = 0;
  private warningSoundAccum = 0;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.starA = this.makeStarState(this.preset.starA, 0);
    this.starB = this.makeStarState(this.preset.starB, Math.PI);
    this.recomputeBinaryParams();
    this.updateStarPositions();
    // Seed initial telemetry flatline so graph looks alive immediately
    for (let i = 0; i < 60; i++) {
      this.telemetry.push({
        time: -6 + i * 0.1,
        flux: 1.0,
        eclipseActive: false,
        selectedTempK: 270,
      });
    }
  }

  private makeStarState(spec: BinaryPreset['starA'], angle: number): StarState {
    return { spec, x: 0, y: 0, orbitRadius: 0, angle };
  }

  setPreset(id: PresetId): boolean {
    const found = BINARY_PRESETS.find((p) => p.id === id);
    if (!found) return false;
    this.preset = found;
    this.separationAU = found.separationAU;
    this.starA.spec = found.starA;
    this.starB.spec = found.starB;
    this.planets = [];
    this.selectedPlanetId = null;
    this.effects = [];
    this.recomputeBinaryParams();
    this.updateStarPositions();
    return true;
  }

  setSeparationAU(sepAU: number): void {
    const clamped = Math.max(this.preset.minSepAU, Math.min(this.preset.maxSepAU, sepAU));
    this.separationAU = clamped;
    this.recomputeBinaryParams();
    this.updateStarPositions();

    // Re-evaluate existing planets' zones when separation changes
    for (const p of this.planets) {
      if (p.ejected) continue;
      const evalZone = this.classifyPoint(p.x, p.y);
      if (evalZone.zone === 'chaotic' && p.zone !== 'chaotic') {
        p.zone = 'chaotic';
        p.hostStar = undefined;
        this.callbacks.onConceptTrigger?.('chaotic_zone');
      } else if (evalZone.zone !== 'chaotic' && p.zone === 'chaotic' && p.stability > 35) {
        p.zone = evalZone.zone;
        p.hostStar = evalZone.hostStar;
        p.orbitRadius = evalZone.orbitRadiusAU;
      }
    }
  }

  recomputeBinaryParams(): void {
    const mA = this.starA.spec.mass;
    const mB = this.starB.spec.mass;
    const mTot = mA + mB;
    this.starA.orbitRadius = (this.separationAU * mB) / mTot;
    this.starB.orbitRadius = (this.separationAU * mA) / mTot;
    // Visual-friendly Keplerian angular speed
    this.binaryAngularSpeed = 1.18 * Math.sqrt(mTot / Math.pow(Math.max(0.2, this.separationAU), 1.35));
  }

  private updateStarPositions(): void {
    this.starA.angle = this.binaryAngle;
    this.starB.angle = this.binaryAngle + Math.PI;
    this.starA.x = Math.cos(this.starA.angle) * this.starA.orbitRadius;
    this.starA.y = Math.sin(this.starA.angle) * this.starA.orbitRadius;
    this.starB.x = Math.cos(this.starB.angle) * this.starB.orbitRadius;
    this.starB.y = Math.sin(this.starB.angle) * this.starB.orbitRadius;
  }

  getStabilityRadii(): {
    pTypeMinAU: number;
    pTypeMaxAU: number;
    sTypeEnabled: boolean;
    sTypeAMaxAU: number;
    sTypeBMaxAU: number;
    starAMinAU: number;
    starBMinAU: number;
    hzInnerAU: number;
    hzOuterAU: number;
  } {
    const mA = this.starA.spec.mass;
    const mB = this.starB.spec.mass;
    const mu = mB / (mA + mB);
    const D = this.separationAU;

    // Holman & Wiegert inspired critical radii tuned for clear K-12 readability
    const pTypeMinAU = Math.max(0.48, D * (1.42 + 0.35 * mu));
    const pTypeMaxAU = Math.max(2.35, D * 2.55 + 1.45);

    const sTypeEnabled = D >= 0.72;
    const starAMinAU = Math.max(0.14, this.starA.spec.radiusPx / this.getDynamicScalePxPerAU() + 0.08);
    const starBMinAU = Math.max(0.12, this.starB.spec.radiusPx / this.getDynamicScalePxPerAU() + 0.07);
    const sTypeAMaxAU = sTypeEnabled ? Math.max(starAMinAU + 0.14, D * (0.34 - 0.18 * mu)) : 0;
    const sTypeBMaxAU = sTypeEnabled ? Math.max(starBMinAU + 0.12, D * (0.34 - 0.18 * (1 - mu))) : 0;

    // Combined luminosity Habitable Zone (250K - 320K for rocky albedo 0.3)
    const lTot = this.starA.spec.luminosity + this.starB.spec.luminosity;
    const hzCenter = Math.sqrt(lTot) * 1.18;
    const hzInnerAU = Math.max(pTypeMinAU * 0.85, hzCenter * 0.78);
    const hzOuterAU = hzCenter * 1.32;

    return {
      pTypeMinAU,
      pTypeMaxAU,
      sTypeEnabled,
      sTypeAMaxAU,
      sTypeBMaxAU,
      starAMinAU,
      starBMinAU,
      hzInnerAU,
      hzOuterAU,
    };
  }

  getDynamicScalePxPerAU(): number {
    // Keep the whole system comfortably framed when separation slider moves
    const baseScale = this.preset.worldScalePxPerAU;
    const ratio = this.preset.separationAU / Math.max(0.18, this.separationAU);
    return Math.max(54, Math.min(170, baseScale * Math.pow(ratio, 0.42)));
  }

  classifyPoint(xAU: number, yAU: number): {
    zone: OrbitZone;
    orbitRadiusAU: number;
    hostStar?: 'A' | 'B';
  } {
    const radii = this.getStabilityRadii();
    const distOrigin = Math.hypot(xAU, yAU);
    const distA = Math.hypot(xAU - this.starA.x, yAU - this.starA.y);
    const distB = Math.hypot(xAU - this.starB.x, yAU - this.starB.y);

    if (radii.sTypeEnabled) {
      if (distA >= radii.starAMinAU * 0.85 && distA <= radii.sTypeAMaxAU) {
        return { zone: 's-type-a', orbitRadiusAU: Math.max(radii.starAMinAU, distA), hostStar: 'A' };
      }
      if (distB >= radii.starBMinAU * 0.85 && distB <= radii.sTypeBMaxAU) {
        return { zone: 's-type-b', orbitRadiusAU: Math.max(radii.starBMinAU, distB), hostStar: 'B' };
      }
    }

    if (distOrigin >= radii.pTypeMinAU) {
      return { zone: 'p-type', orbitRadiusAU: Math.min(radii.pTypeMaxAU + 0.6, distOrigin) };
    }

    return { zone: 'chaotic', orbitRadiusAU: Math.max(0.2, distOrigin) };
  }

  computeTemperatureK(xAU: number, yAU: number, kind: PlanetKind, includeEclipse = true): number {
    const tpl = PLANET_TEMPLATES[kind];
    const dA = Math.max(0.12, Math.hypot(xAU - this.starA.x, yAU - this.starA.y));
    const dB = Math.max(0.12, Math.hypot(xAU - this.starB.x, yAU - this.starB.y));

    let fluxA = this.starA.spec.luminosity / (dA * dA);
    let fluxB = this.starB.spec.luminosity / (dB * dB);

    // Check if one star occults the other from this planet's viewpoint OR global eclipse
    if (includeEclipse && this.eclipseActive) {
      if (this.eclipsePrimary) {
        fluxA *= 1 - this.eclipseDepth * 0.7;
      } else {
        fluxB *= 1 - this.eclipseDepth * 0.7;
      }
    }

    const totalFlux = Math.max(0.015, fluxA + fluxB);
    const tEq = 315 * Math.pow(1 - tpl.albedo, 0.25) * Math.pow(totalFlux, 0.25);
    return Math.max(45, Math.min(1250, tEq));
  }

  updatePreview(active: boolean, worldX: number, worldY: number, kind: PlanetKind): void {
    this.preview.active = active;
    if (!active) return;
    this.preview.worldX = worldX;
    this.preview.worldY = worldY;
    this.preview.kind = kind;
    const c = this.classifyPoint(worldX, worldY);
    this.preview.zone = c.zone;
    this.preview.orbitRadiusAU = c.orbitRadiusAU;
    this.preview.hostStar = c.hostStar;
    const temp = this.computeTemperatureK(worldX, worldY, kind, false);
    this.preview.estTempK = temp;
    this.preview.inHabitableZone = temp >= 248 && temp <= 322;
  }

  placePlanet(xAU: number, yAU: number, kind: PlanetKind): Planet | null {
    // Prevent placing directly inside a star core
    const distA = Math.hypot(xAU - this.starA.x, yAU - this.starA.y);
    const distB = Math.hypot(xAU - this.starB.x, yAU - this.starB.y);
    if (distA < 0.1 || distB < 0.1) return null;

    // Limit max active planets to keep screen legible
    if (this.planets.length >= 12) {
      const oldest = this.planets[0];
      if (oldest) this.removePlanet(oldest.id);
    }

    const cls = this.classifyPoint(xAU, yAU);
    const mTot = this.starA.spec.mass + this.starB.spec.mass;

    let orbitAngle = Math.atan2(yAU, xAU);
    let angularSpeed = 0.75;
    let vx = 0;
    let vy = 0;
    let periodDays = 229;

    if (cls.zone === 's-type-a') {
      orbitAngle = Math.atan2(yAU - this.starA.y, xAU - this.starA.x);
      angularSpeed = 1.6 * Math.sqrt(this.starA.spec.mass / Math.pow(Math.max(0.14, cls.orbitRadiusAU), 1.5));
      periodDays = Math.round(365.25 * Math.sqrt(Math.pow(cls.orbitRadiusAU, 3) / this.starA.spec.mass));
    } else if (cls.zone === 's-type-b') {
      orbitAngle = Math.atan2(yAU - this.starB.y, xAU - this.starB.x);
      angularSpeed = 1.6 * Math.sqrt(this.starB.spec.mass / Math.pow(Math.max(0.12, cls.orbitRadiusAU), 1.5));
      periodDays = Math.round(365.25 * Math.sqrt(Math.pow(cls.orbitRadiusAU, 3) / this.starB.spec.mass));
    } else {
      orbitAngle = Math.atan2(yAU, xAU);
      angularSpeed = 1.05 * Math.sqrt(mTot / Math.pow(Math.max(0.35, cls.orbitRadiusAU), 1.5));
      periodDays = Math.round(365.25 * Math.sqrt(Math.pow(cls.orbitRadiusAU, 3) / mTot));
      const vMag = angularSpeed * cls.orbitRadiusAU;
      vx = -Math.sin(orbitAngle) * vMag;
      vy = Math.cos(orbitAngle) * vMag;
    }

    const namePool = PLANET_NAMES[kind];
    const nameIdx = this.nameCounters[kind] % namePool.length;
    this.nameCounters[kind]++;
    const suffix = this.nameCounters[kind] > namePool.length ? `-${Math.ceil(this.nameCounters[kind] / namePool.length)}` : '';

    const initTemp = this.computeTemperatureK(xAU, yAU, kind, false);
    const inHZ = initTemp >= 248 && initTemp <= 322;

    const planet: Planet = {
      id: this.nextPlanetId++,
      name: `${namePool[nameIdx]}${suffix}`,
      kind,
      zone: cls.zone,
      hostStar: cls.hostStar,
      x: xAU,
      y: yAU,
      vx,
      vy,
      orbitRadius: cls.orbitRadiusAU,
      orbitAngle,
      angularSpeed,
      eccentricity: cls.zone === 'chaotic' ? 0.25 : 0.03,
      stability: cls.zone === 'chaotic' ? 58 : 98,
      chaoticTimer: 0,
      ejected: false,
      tempK: initTemp,
      inHabitableZone: inHZ,
      orbitalPeriodDays: Math.max(8, periodDays),
      ageSeconds: 0,
      rpEarned: 0,
      trail: [{ x: xAU, y: yAU }],
      tempHistory: Array(48).fill(initTemp),
      heatWavePulse: 0,
      warningFlash: cls.zone === 'chaotic' ? 1 : 0,
    };

    this.planets.push(planet);
    this.selectedPlanetId = planet.id;
    this.totalPlanetsPlaced++;

    this.spawnEffect({
      kind: 'ripple',
      x: xAU,
      y: yAU,
      duration: 0.75,
      color: cls.zone === 'chaotic' ? '#ff5449' : '#47e5ff',
      maxRadiusAU: 0.45,
    });

    this.callbacks.onPlanetPlaced?.(planet);

    if (cls.zone === 'p-type') {
      this.triggerConcept('p_type');
    } else if (cls.zone === 's-type-a' || cls.zone === 's-type-b') {
      this.triggerConcept('s_type');
    } else if (cls.zone === 'chaotic') {
      this.triggerConcept('chaotic_zone');
    }

    if (inHZ && this.showHabitableZone) {
      this.triggerConcept('habitable_zone');
    }

    return planet;
  }

  removePlanet(id: number): void {
    this.planets = this.planets.filter((p) => p.id !== id);
    if (this.selectedPlanetId === id) {
      this.selectedPlanetId = this.planets.length > 0 ? this.planets[this.planets.length - 1].id : null;
    }
  }

  selectPlanetAt(xAU: number, yAU: number, hitRadiusAU: number): Planet | null {
    let best: Planet | null = null;
    let bestDist = hitRadiusAU;
    for (const p of this.planets) {
      if (p.ejected) continue;
      const d = Math.hypot(p.x - xAU, p.y - yAU);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    if (best) {
      this.selectedPlanetId = best.id;
    }
    return best;
  }

  getSelectedPlanet(): Planet | null {
    if (this.selectedPlanetId == null) return null;
    return this.planets.find((p) => p.id === this.selectedPlanetId) ?? null;
  }

  unlockPreset(id: PresetId): boolean {
    if (this.unlockedPresets.has(id)) return true;
    const preset = BINARY_PRESETS.find((p) => p.id === id);
    if (!preset || this.researchPoints < preset.unlockCost) return false;
    this.researchPoints -= preset.unlockCost;
    this.unlockedPresets.add(id);
    return true;
  }

  unlockTool(id: ToolId): boolean {
    if (this.unlockedTools.has(id)) return true;
    const tool = TOOL_UNLOCKS.find((t) => t.id === id);
    if (!tool || this.researchPoints < tool.cost) return false;
    this.researchPoints -= tool.cost;
    this.unlockedTools.add(id);
    if (id === 'habitable_zone') {
      this.showHabitableZone = true;
      this.triggerConcept('habitable_zone');
    }
    if (id === 'spectrometer') {
      this.triggerConcept('light_curve');
    }
    return true;
  }

  private triggerConcept(id: ConceptId): void {
    if (this.discoveredConcepts.has(id)) return;
    this.discoveredConcepts.add(id);
    this.callbacks.onConceptTrigger?.(id);
  }

  spawnEffect(opts: Omit<VisualEffect, 'id' | 'age'>): void {
    this.effects.push({
      id: this.nextEffectId++,
      age: 0,
      ...opts,
    });
    if (this.effects.length > 48) {
      this.effects.shift();
    }
  }

  step(realDt: number): void {
    const dt = Math.min(0.05, Math.max(0, realDt));
    if (this.paused) {
      // Still gently fade visual effects while paused
      this.updateEffects(dt * 0.4);
      return;
    }

    const simDt = dt * this.speed;
    this.simTime += simDt;

    // 1. Advance twin stars
    this.binaryAngle = (this.binaryAngle + this.binaryAngularSpeed * simDt) % (Math.PI * 2);
    this.updateStarPositions();

    // 2. Detect edge-on eclipsing binary alignment along X-axis (y ≈ 0)
    // Observer telescope looks from +X toward the barycenter
    const alignSin = Math.abs(Math.sin(this.binaryAngle));
    const eclipseThreshold = 0.16;
    if (alignSin < eclipseThreshold) {
      const factor = 1 - alignSin / eclipseThreshold;
      const smooth = factor * factor * (3 - 2 * factor);
      // Primary eclipse when Star B (smaller cyan) transits in front of Star A (amber) or vice versa
      this.eclipsePrimary = Math.cos(this.binaryAngle) < 0;
      const maxDip = this.eclipsePrimary ? 0.34 : 0.19;
      this.eclipseDepth = smooth * maxDip;
      this.eclipseActive = smooth > 0.25;
    } else {
      this.eclipseActive = false;
      this.eclipseDepth = 0;
    }

    if (this.eclipseActive && !this.prevEclipseActive) {
      this.totalEclipsesObserved++;
      this.spawnEffect({
        kind: 'eclipse_wave',
        x: 0,
        y: 0,
        duration: 1.2,
        color: this.eclipsePrimary ? '#ffb347' : '#47e5ff',
        maxRadiusAU: 2.2,
      });
      this.callbacks.onEclipseStart?.(this.eclipsePrimary);
      if (this.planets.length > 0) {
        this.triggerConcept('eclipsing_binary');
      }
    }
    this.prevEclipseActive = this.eclipseActive;

    // 3. Update planets
    let stableCount = 0;
    let hasChaoticWarning = false;
    let rpGainedThisStep = 0;

    for (const p of this.planets) {
      p.ageSeconds += simDt;
      const tpl = PLANET_TEMPLATES[p.kind];

      if (p.zone === 'p-type') {
        p.orbitAngle += p.angularSpeed * simDt;
        // Subtle 2-star gravitational perturbation wobble
        const wobble = 1 + 0.018 * Math.sin(2 * (p.orbitAngle - this.binaryAngle));
        const r = p.orbitRadius * wobble;
        p.x = Math.cos(p.orbitAngle) * r;
        p.y = Math.sin(p.orbitAngle) * r;
        p.stability = Math.min(100, p.stability + simDt * 4);
        p.warningFlash = Math.max(0, p.warningFlash - dt * 3);
        stableCount++;
      } else if (p.zone === 's-type-a' || p.zone === 's-type-b') {
        const host = p.zone === 's-type-a' ? this.starA : this.starB;
        p.orbitAngle += p.angularSpeed * simDt;
        const wobble = 1 + 0.022 * Math.sin(p.orbitAngle - this.binaryAngle);
        const r = p.orbitRadius * wobble;
        p.x = host.x + Math.cos(p.orbitAngle) * r;
        p.y = host.y + Math.sin(p.orbitAngle) * r;
        p.stability = Math.min(100, p.stability + simDt * 4);
        p.warningFlash = Math.max(0, p.warningFlash - dt * 3);
        stableCount++;
      } else {
        // Chaotic Expulsion Zone: genuine 2-star gravitational instability + resonant slingshot!
        hasChaoticWarning = true;
        p.chaoticTimer += simDt;
        p.warningFlash = 0.55 + 0.45 * Math.sin(this.simTime * 12);

        const G_CHAOS = 2.4;
        const dxA = this.starA.x - p.x;
        const dyA = this.starA.y - p.y;
        const rA2 = dxA * dxA + dyA * dyA + 0.045;
        const invRA3 = 1 / (rA2 * Math.sqrt(rA2));

        const dxB = this.starB.x - p.x;
        const dyB = this.starB.y - p.y;
        const rB2 = dxB * dxB + dyB * dyB + 0.045;
        const invRB3 = 1 / (rB2 * Math.sqrt(rB2));

        let ax = G_CHAOS * (this.starA.spec.mass * dxA * invRA3 + this.starB.spec.mass * dxB * invRB3);
        let ay = G_CHAOS * (this.starA.spec.mass * dyA * invRA3 + this.starB.spec.mass * dyB * invRB3);

        // Resonant destabilizing outward kick as instability escalates
        const distOrigin = Math.max(0.15, Math.hypot(p.x, p.y));
        const kickStrength = p.chaoticTimer > 2.2 ? 1.55 + (p.chaoticTimer - 2.2) * 0.9 : 0.45;
        ax += (p.x / distOrigin) * kickStrength;
        ay += (p.y / distOrigin) * kickStrength;

        p.vx += ax * simDt;
        p.vy += ay * simDt;
        p.x += p.vx * simDt;
        p.y += p.vy * simDt;

        p.stability = Math.max(0, p.stability - simDt * 18);

        if (p.stability <= 0 && !p.ejected && distOrigin > 2.6) {
          p.ejected = true;
          p.ejectReason = 'Slingshotted into interstellar space by chaotic twin-star gravity!';
          this.totalEjections++;
          this.spawnEffect({
            kind: 'warning_burst',
            x: p.x,
            y: p.y,
            duration: 1.0,
            color: '#ff4b3e',
            label: 'EJECTED!',
            maxRadiusAU: 0.7,
          });
          this.callbacks.onPlanetEjected?.(p);
        } else if (p.chaoticTimer > 5.8 && !p.ejected) {
          // Force strong outward slingshot so chaotic planets reliably eject
          p.vx = (p.x / distOrigin) * 3.2;
          p.vy = (p.y / distOrigin) * 3.2;
          p.stability = 0;
        }
      }

      // Thermal update (real-time temperature swings + heat waves)
      const targetTemp = this.computeTemperatureK(p.x, p.y, p.kind, true);
      const prevTemp = p.tempK;
      const blend = Math.min(1, simDt * (0.85 / Math.max(0.06, tpl.thermalInertia * 2.2)));
      p.tempK = p.tempK + (targetTemp - p.tempK) * blend;
      p.inHabitableZone = p.tempK >= 248 && p.tempK <= 322;

      // Trigger visual thermal heat-wave when temperature spikes rapidly
      if (p.tempK - prevTemp > 4.5 * simDt && p.heatWavePulse <= 0.05) {
        p.heatWavePulse = 1.0;
        this.spawnEffect({
          kind: 'heatwave',
          x: p.x,
          y: p.y,
          duration: 0.85,
          color: '#ff8a3d',
          maxRadiusAU: 0.32,
        });
      } else {
        p.heatWavePulse = Math.max(0, p.heatWavePulse - dt * 1.4);
      }

      // Record orbital trail
      const lastPt = p.trail[p.trail.length - 1];
      if (!lastPt || Math.hypot(p.x - lastPt.x, p.y - lastPt.y) > 0.045) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 75) p.trail.shift();
      }

      // Earn Research Points & Stellar Data from stable planets
      if (p.zone !== 'chaotic' && !p.ejected) {
        const hzBonus = p.inHabitableZone && this.unlockedTools.has('habitable_zone') ? 1.5 : 1.0;
        const kindBonus = p.tempK >= tpl.idealTempMinK && p.tempK <= tpl.idealTempMaxK ? 1.25 : 1.0;
        const rpDelta = tpl.rpPerSecond * hzBonus * kindBonus * simDt;
        p.rpEarned += rpDelta;
        rpGainedThisStep += rpDelta;
      }
    }

    // Remove far-ejected planets
    const beforeCount = this.planets.length;
    this.planets = this.planets.filter((p) => !p.ejected || Math.hypot(p.x, p.y) < 5.2);
    if (this.planets.length !== beforeCount && this.selectedPlanetId != null) {
      if (!this.planets.some((p) => p.id === this.selectedPlanetId)) {
        this.selectedPlanetId = this.planets.length > 0 ? this.planets[0].id : null;
      }
    }

    if (stableCount > this.bestStableCount) {
      this.bestStableCount = stableCount;
    }

    if (rpGainedThisStep > 0) {
      this.researchPoints += rpGainedThisStep;
      this.stellarData += rpGainedThisStep * 12;
      this.rpTickAccum += rpGainedThisStep;
      if (this.rpTickAccum >= 6) {
        const burst = Math.floor(this.rpTickAccum);
        this.rpTickAccum -= burst;
        this.callbacks.onResearchTick?.(burst);
        const anchor = this.planets.find((p) => p.zone !== 'chaotic');
        if (anchor) {
          this.spawnEffect({
            kind: 'rp_float',
            x: anchor.x,
            y: anchor.y,
            duration: 1.25,
            color: '#63ffd6',
            label: `+${burst} RP`,
          });
        }
      }
    }

    if (hasChaoticWarning) {
      this.warningSoundAccum += dt;
      if (this.warningSoundAccum >= 1.1) {
        this.warningSoundAccum = 0;
        const w = this.planets.find((p) => p.zone === 'chaotic');
        if (w) this.callbacks.onChaoticWarning?.(w);
      }
    } else {
      this.warningSoundAccum = 0.8;
    }

    // 4. Sample telemetry ring buffer
    this.telemetrySampleAccum += simDt;
    if (this.telemetrySampleAccum >= 0.09) {
      this.telemetrySampleAccum = 0;
      const sel = this.getSelectedPlanet() ?? this.planets[0] ?? null;
      const selTemp = sel ? sel.tempK : this.computeTemperatureK(1.0, 0, 'rocky', true);
      if (sel) {
        sel.tempHistory.push(sel.tempK);
        if (sel.tempHistory.length > 56) sel.tempHistory.shift();
      }
      this.telemetry.push({
        time: this.simTime,
        flux: 1.0 - this.eclipseDepth,
        eclipseActive: this.eclipseActive,
        selectedTempK: selTemp,
      });
      if (this.telemetry.length > 72) this.telemetry.shift();
    }

    this.updateEffects(dt);
  }

  private updateEffects(dt: number): void {
    for (const fx of this.effects) {
      fx.age += dt;
    }
    this.effects = this.effects.filter((fx) => fx.age < fx.duration);
  }
}
