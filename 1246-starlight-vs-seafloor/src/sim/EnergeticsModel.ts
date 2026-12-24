import EventEmitter from 'eventemitter3';
import { MISSIONS } from '../data/astrobiology';
import { ScreenMode, SimulationState, ThermalStatus, WorldMission, ZoneId } from '../types';

export interface SimEvents {
  stateChanged: (state: SimulationState) => void;
  thermalAlertTriggered: (state: SimulationState) => void;
  missionCompleted: (mission: WorldMission, state: SimulationState) => void;
  forestMilestone: (state: SimulationState) => void;
  worldChanged: (mission: WorldMission, state: SimulationState) => void;
}

const SURFACE_TIERS = [
  'Sterile / Dark',
  'Algal Film',
  'Moss & Shrubs',
  'Twilight Groves',
  'Complex Forest'
];

const VENT_TIERS = [
  'Dormant Vent',
  'Microbial Mats',
  'Tube-Worm Grazers',
  'Abyssal Oasis'
];

const ICE_TIERS = [
  'Frozen / Inert',
  'Radiolytic Microbes',
  'Rich Oxidant Crust'
];

export class EnergeticsModel extends EventEmitter<SimEvents> {
  public state: SimulationState;
  private wasThermalAlert = false;
  private forestMilestoneFired = false;

  constructor() {
    super();
    const first = MISSIONS[0];
    this.state = this.buildInitialState(first, 'title', 0, []);
    this.recomputeImmediate();
  }

  public get currentMission(): WorldMission {
    return MISSIONS[this.state.missionIndex] ?? MISSIONS[0];
  }

  private buildInitialState(
    mission: WorldMission,
    screen: ScreenMode,
    score: number,
    completedMissions: string[]
  ): SimulationState {
    return {
      screen,
      missionIndex: mission.index,
      missionId: mission.id,
      missionName: `${mission.name} — ${mission.subtitle}`,
      score,
      completedMissions: [...completedMissions],
      surfaceW: mission.initialSurfaceW,
      ventsW: mission.initialVentsW,
      iceW: mission.initialIceW,
      subsurfaceW: mission.initialVentsW + mission.initialIceW,
      totalW: mission.initialSurfaceW + mission.initialVentsW + mission.initialIceW,
      powerRatio: 0,
      fulcrumAngleDeg: 0,
      thermalStability: mission.initialVentsW > mission.safeVentLimitW ? 46 : 96,
      thermalStatus: mission.initialVentsW > mission.safeVentLimitW ? 'critical' : 'stable',
      thermalMessage: 'Ocean temperatures are balanced and safe for life.',
      surfaceTier: 0,
      ventsTier: 0,
      iceTier: 0,
      surfaceTierLabel: SURFACE_TIERS[0],
      ventsTierLabel: VENT_TIERS[0],
      iceTierLabel: ICE_TIERS[0],
      biosphereLabel: 'Dormant World',
      goalsCompleted: 0,
      goalsTotal: mission.goals.length,
      missionComplete: false,
      labReportPublished: false,
      activeZone: null
    };
  }

  public startGame(): void {
    this.state.screen = 'playing';
    this.recomputeImmediate();
    this.emit('stateChanged', this.state);
  }

  public selectMission(index: number): void {
    const clamped = Math.max(0, Math.min(MISSIONS.length - 1, index));
    const mission = MISSIONS[clamped];
    this.wasThermalAlert = false;
    this.state = this.buildInitialState(
      mission,
      this.state.screen === 'title' ? 'playing' : this.state.screen,
      this.state.score,
      this.state.completedMissions
    );
    this.recomputeImmediate();
    this.emit('worldChanged', mission, this.state);
    this.emit('stateChanged', this.state);
  }

  public setZoneWattage(zone: ZoneId, watts: number): void {
    const m = this.currentMission;
    if (zone === 'surface' && m.surfaceUnlocked) {
      this.state.surfaceW = Math.max(0, Math.min(m.maxSurfaceW, Math.round(watts)));
    } else if (zone === 'vents' && m.ventsUnlocked) {
      this.state.ventsW = Math.max(0, Math.min(m.maxVentsW, Math.round(watts * 100) / 100));
    } else if (zone === 'ice' && m.iceUnlocked) {
      this.state.iceW = Math.max(0, Math.min(m.maxIceW, Math.round(watts * 1000) / 1000));
    }
    this.state.activeZone = zone;
    this.recomputeImmediate();
    this.emit('stateChanged', this.state);
  }

  public applyLabPreset(presetId: string): void {
    const m = this.currentMission;
    const preset = m.presets?.find((p) => p.id === presetId);
    if (!preset) return;
    this.state.surfaceW = Math.min(m.maxSurfaceW, preset.surfaceW);
    this.state.ventsW = Math.min(m.maxVentsW, preset.ventsW);
    this.state.iceW = Math.min(m.maxIceW, preset.iceW);
    this.state.labReportPublished = false;
    this.recomputeImmediate();
    this.emit('stateChanged', this.state);
  }

  public publishLabReport(): void {
    if (!this.currentMission.isLab) return;
    this.state.labReportPublished = true;
    this.recomputeImmediate();
    this.emit('stateChanged', this.state);
  }

  public setActiveZone(zone: ZoneId | null): void {
    if (this.state.activeZone !== zone) {
      this.state.activeZone = zone;
      this.emit('stateChanged', this.state);
    }
  }

  public step(dtSeconds: number): void {
    const dt = Math.min(0.1, Math.max(0.001, dtSeconds));
    const m = this.currentMission;

    // Effective safe vent limit increases slightly with radiolytic ice circulation
    const effectiveSafeLimit = m.safeVentLimitW + this.state.iceW * m.iceCoolingFactor;
    const overload = Math.max(0, this.state.ventsW - effectiveSafeLimit);

    let targetStability = 98;
    if (overload > 0) {
      targetStability = Math.max(12, 95 - overload * 62);
    } else if (this.state.ventsW > effectiveSafeLimit * 0.85) {
      targetStability = 84;
    }

    // Smooth thermal inertia
    const rate = targetStability < this.state.thermalStability ? 2.4 : 3.2;
    this.state.thermalStability += (targetStability - this.state.thermalStability) * Math.min(1, dt * rate);
    this.state.thermalStability = Math.round(this.state.thermalStability * 10) / 10;

    // Smooth fulcrum angle damping
    const targetAngle = this.computeTargetFulcrumAngle();
    this.state.fulcrumAngleDeg += (targetAngle - this.state.fulcrumAngleDeg) * Math.min(1, dt * 7);

    this.evaluateTiersAndGoals();
    this.emit('stateChanged', this.state);
  }

  private computeTargetFulcrumAngle(): number {
    const s = this.state.surfaceW;
    const sub = this.state.subsurfaceW;
    if (s <= 0.001 && sub <= 0.001) return 0;
    if (s <= 0.001) return 22; // tilts right toward subsurface
    if (sub <= 0.001) return -25; // tilts left toward starlight
    const logRatio = Math.log10(s / sub); // e.g., ratio 1000 -> +3, ratio 1 -> 0, ratio 0.1 -> -1
    const angle = -Math.max(-25, Math.min(25, logRatio * 9.5));
    return angle;
  }

  private recomputeImmediate(): void {
    this.state.subsurfaceW = Math.round((this.state.ventsW + this.state.iceW) * 1000) / 1000;
    this.state.totalW = Math.round((this.state.surfaceW + this.state.subsurfaceW) * 1000) / 1000;
    this.state.powerRatio =
      this.state.subsurfaceW > 0.0001
        ? Math.round((this.state.surfaceW / this.state.subsurfaceW) * 10) / 10
        : this.state.surfaceW > 0
          ? 9999
          : 0;

    this.state.fulcrumAngleDeg = this.computeTargetFulcrumAngle();

    // Update target stability slightly right away so immediate sliders feel responsive
    const m = this.currentMission;
    const effectiveSafeLimit = m.safeVentLimitW + this.state.iceW * m.iceCoolingFactor;
    const overload = Math.max(0, this.state.ventsW - effectiveSafeLimit);
    const targetStability = overload > 0 ? Math.max(12, 95 - overload * 62) : 96;
    this.state.thermalStability =
      Math.round((this.state.thermalStability * 0.55 + targetStability * 0.45) * 10) / 10;

    this.evaluateTiersAndGoals();
  }

  private evaluateTiersAndGoals(): void {
    const s = this.state;
    const m = this.currentMission;

    // Thermal status
    let status: ThermalStatus = 'stable';
    let msg = 'Seafloor vent heat is balanced and safe for life.';
    if (s.thermalStability < 48) {
      status = 'critical';
      msg = 'CRITICAL HEAT! Vent plumes are boiling the seafloor — lower Vent Wattage now!';
    } else if (s.thermalStability < 72) {
      status = 'warning';
      msg = 'Thermal Alert! Vents are running hot — dial back Vent Wattage or boost Ice circulation.';
    }
    s.thermalStatus = status;
    s.thermalMessage = msg;

    const isAlertNow = status === 'warning' || status === 'critical';
    if (isAlertNow && !this.wasThermalAlert && s.screen === 'playing') {
      this.wasThermalAlert = true;
      this.emit('thermalAlertTriggered', s);
    } else if (!isAlertNow) {
      this.wasThermalAlert = false;
    }

    // Surface Complexity Tier
    let sTier = 0;
    if (s.surfaceW >= 260) sTier = 4;
    else if (s.surfaceW >= 110) sTier = 3;
    else if (s.surfaceW >= 35) sTier = 2;
    else if (s.surfaceW >= 8) sTier = 1;
    s.surfaceTier = sTier;
    s.surfaceTierLabel = SURFACE_TIERS[sTier];

    // Ice Crust Tier
    let iTier = 0;
    if (s.iceW >= 0.12) iTier = 2;
    else if (s.iceW >= 0.04) iTier = 1;
    s.iceTier = iTier;
    s.iceTierLabel = ICE_TIERS[iTier];

    // Hydrothermal Vent Tier (penalized if critically overheating, boosted by ice oxidants)
    const oxidantBonus = s.iceW >= 0.06 ? 0.25 : 0;
    const effectiveVentW = s.ventsW + oxidantBonus;
    let vTier = 0;
    if (s.thermalStability < 38) {
      vTier = s.ventsW > 0.05 ? 1 : 0; // Too hot for grazers!
    } else if (effectiveVentW >= 1.05) {
      vTier = 3;
    } else if (effectiveVentW >= 0.45) {
      vTier = 2;
    } else if (effectiveVentW >= 0.08) {
      vTier = 1;
    }
    s.ventsTier = vTier;
    s.ventsTierLabel = VENT_TIERS[vTier];

    // Overall Biosphere Label
    if (sTier >= 4) {
      s.biosphereLabel = 'Complex Forest Biosphere';
    } else if (sTier >= 3 && vTier >= 2) {
      s.biosphereLabel = 'Dual-Biome Food Web';
    } else if (sTier >= 3) {
      s.biosphereLabel = 'Sunlit Grove Ecosystem';
    } else if (vTier >= 2 || sTier >= 2) {
      s.biosphereLabel = 'Simple Grazers & Mats';
    } else if (vTier >= 1 || iTier >= 1 || sTier >= 1) {
      s.biosphereLabel = 'Microbial Mats';
    } else {
      s.biosphereLabel = 'Dormant World';
    }

    if (sTier >= 4 && !this.forestMilestoneFired && s.screen === 'playing') {
      this.forestMilestoneFired = true;
      this.emit('forestMilestone', s);
    }

    // Goals
    let doneCount = 0;
    for (const g of m.goals) {
      if (g.check(s)) doneCount++;
    }
    s.goalsCompleted = doneCount;
    s.goalsTotal = m.goals.length;

    const allDone = doneCount === m.goals.length && m.goals.length > 0;
    if (allDone && !s.missionComplete && s.screen === 'playing') {
      s.missionComplete = true;
      if (!s.completedMissions.includes(m.id)) {
        s.completedMissions.push(m.id);
        s.score += 250;
      }
      this.emit('missionCompleted', m, s);
    }
  }
}
