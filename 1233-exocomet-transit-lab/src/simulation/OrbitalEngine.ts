import EventEmitter from 'eventemitter3';
import type {
  DebrisMote,
  DivingComet,
  GameScreen,
  GameStateSnapshot,
  LightCurveSample,
  ObservatoryPhase,
  PlanetState,
  TransitDip,
  WaterDeliveryArc,
} from '../types';
import { TUTORIAL_STEPS } from '../data/education';

export interface ShepherdWave {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

export class OrbitalEngine extends EventEmitter {
  screen: GameScreen = 'title';
  paused = false;
  speedMultiplier: 1 | 2 | 5 = 1;
  simTime = 0;

  score = 0;
  loggedComets = 0;
  h2oDelivered = 0;
  phase: ObservatoryPhase = 1;

  // Onboarding tutorial state
  tutorialActive = false;
  tutorialStepIndex = 0;
  tutorialCompleted = false;
  private triggeredWizards = new Set<string>();

  // Beta Pictoris b (outer giant shepherd planet)
  betaPicB = {
    semiMajorX: 0.72,
    tiltY: 0.085,
    angle: 0.45,
    speed: 0.24,
    x: 0.65,
    y: 0.04,
    z: 0.43,
  };
  shepherdCharge = 1.0; // 0..1 (recharges in 7s)
  shepherdWaves: ShepherdWave[] = [];

  // Inner rocky worlds
  planets: PlanetState[] = [
    {
      id: 'pic1',
      name: 'Pic-1',
      semiMajorAu: 0.25,
      orbitSpeed: 0.78,
      phase: 2.1,
      inclinationY: 0.042,
      hydration: 0,
      unlocked: true,
      x: -0.12,
      y: 0.02,
      z: 0.21,
    },
    {
      id: 'pic2',
      name: 'Pic-2',
      semiMajorAu: 0.43,
      orbitSpeed: 0.48,
      phase: 5.2,
      inclinationY: 0.06,
      hydration: 0,
      unlocked: false,
      x: 0.22,
      y: -0.03,
      z: -0.35,
    },
  ];

  // Ambient debris disk motes
  debrisMotes: DebrisMote[] = [];

  // Active diving exocomets (FEBs)
  comets: DivingComet[] = [];
  private nextCometSeq = 1;
  private spawnCooldown = 1.6;

  // Light Curve & Transit Dips
  lightCurve: LightCurveSample[] = [];
  readonly maxCurveWindowSec = 24;
  private sampleAccum = 0;
  dips: TransitDip[] = [];
  selectedDipId: string | null = null;
  currentFlux = 1.0;
  currentRedshiftKmS = 0;

  // Visual water delivery arcs
  waterArcs: WaterDeliveryArc[] = [];
  private nextArcSeq = 1;

  // Deterministic pseudo-random seed for repeatable simulation
  private rngState = 133742;

  constructor() {
    super();
    this.initDebrisDisk();
    this.seedInitialLightCurve();
    this.spawnAmbientTitleComets();
  }

  private rand(): number {
    // Mulberry32-style deterministic PRNG
    this.rngState = (this.rngState + 0x6d2b79f5) | 0;
    let t = Math.imul(this.rngState ^ (this.rngState >>> 15), 1 | this.rngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  private initDebrisDisk(): void {
    this.debrisMotes = [];
    const palette = [0x7dd3fc, 0xbae6fd, 0x38bdf8, 0xfde68a, 0xc4b5fd, 0xe0f2fe];
    for (let i = 0; i < 165; i++) {
      const r = 0.2 + this.rand() * 0.82;
      this.debrisMotes.push({
        radiusX: r,
        tiltY: (0.028 + r * 0.065) * (0.7 + this.rand() * 0.65),
        angle: this.rand() * Math.PI * 2,
        speed: (0.14 + (1 - r * 0.65) * 0.35) * (0.85 + this.rand() * 0.3),
        size: 1.0 + this.rand() * 2.4,
        tint: palette[Math.floor(this.rand() * palette.length)],
        alpha: 0.25 + this.rand() * 0.55,
      });
    }
  }

  private seedInitialLightCurve(): void {
    this.lightCurve = [];
    const step = 0.1;
    for (let t = -this.maxCurveWindowSec; t <= 0; t += step) {
      this.lightCurve.push({
        simTime: t,
        flux: 1.0 + (this.rand() - 0.5) * 0.0014,
        dipId: null,
      });
    }
  }

  private spawnAmbientTitleComets(): void {
    this.comets = [];
    // Spawn 2 scenic diving comets for the live animated title screen
    this.spawnComet({ willTransit: false, startT: -0.45 });
    this.spawnComet({ willTransit: false, startT: 0.15 });
  }

  startNewObservation(skipTutorial = false): void {
    this.screen = 'playing';
    this.paused = false;
    this.speedMultiplier = 1;
    this.score = 0;
    this.loggedComets = 0;
    this.h2oDelivered = 0;
    this.phase = 1;
    this.shepherdCharge = 1.0;
    this.shepherdWaves = [];
    this.waterArcs = [];
    this.dips = [];
    this.selectedDipId = null;
    this.triggeredWizards.clear();
    this.nextCometSeq = 1;

    this.planets[0].hydration = 0;
    this.planets[0].unlocked = true;
    this.planets[1].hydration = 0;
    this.planets[1].unlocked = false;

    this.comets = [];
    this.simTime = 0;
    this.seedInitialLightCurve();

    if (!skipTutorial) {
      this.tutorialActive = true;
      this.tutorialStepIndex = 0;
      this.spawnCooldown = 4.0;
      // Spawn one scenic background comet while reading step 1
      this.spawnComet({ willTransit: false, startT: -0.55 });
    } else {
      this.tutorialActive = false;
      this.tutorialCompleted = true;
      this.spawnCooldown = 1.2;
      this.spawnComet({ willTransit: true, startT: -0.22 });
    }

    this.emit('state-change');
    this.emit('tutorial-change');
  }

  advanceTutorialStep(): void {
    if (!this.tutorialActive) return;
    if (this.tutorialStepIndex === 0) {
      this.tutorialStepIndex = 1;
      // Guarantee a slow, super clear shark-fin transit comet right away!
      const tutComet = this.spawnComet({
        willTransit: true,
        startT: -0.04,
        speed: 0.085,
        isTutorial: true,
      });
      this.triggerDipForComet(tutComet);
      this.emit('tutorial-change');
      this.emit('state-change');
      return;
    }

    if (this.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
      this.tutorialStepIndex++;
      this.emit('tutorial-change');
    } else {
      this.completeTutorial();
    }
  }

  skipTutorial(): void {
    this.tutorialActive = false;
    this.tutorialCompleted = true;
    // Ensure a transiting comet is active soon so player has immediate action
    if (this.getActiveDips().length === 0) {
      this.spawnComet({ willTransit: true, startT: -0.14 });
    }
    this.emit('tutorial-change');
    this.emit('state-change');
  }

  private completeTutorial(): void {
    this.tutorialActive = false;
    this.tutorialCompleted = true;
    this.emit('tutorial-change');
    this.emit('toast', 'Tutorial complete! Keep logging shark-fin dips to hydrate Pic-1.');
    this.emit('state-change');
  }

  setPaused(p: boolean): void {
    this.paused = p;
    this.emit('state-change');
  }

  setSpeed(mult: 1 | 2 | 5): void {
    this.speedMultiplier = mult;
    this.emit('state-change');
  }

  spawnComet(opts?: {
    willTransit?: boolean;
    startT?: number;
    speed?: number;
    isTutorial?: boolean;
    fromShepherd?: boolean;
  }): DivingComet {
    const seq = this.nextCometSeq++;
    const label = `FEB-${String(seq).padStart(2, '0')}`;
    const willTransit = opts?.willTransit ?? true;
    const direction: 1 | -1 = opts?.fromShepherd
      ? this.betaPicB.x >= 0
        ? 1
        : -1
      : this.rand() > 0.5
        ? 1
        : -1;
    const speed = opts?.speed ?? (0.11 + this.rand() * 0.055);
    const redshiftKmS = Math.round(24 + this.rand() * 64);
    const h2oValue = opts?.isTutorial ? 25 : Math.round(20 + this.rand() * 14);

    const comet: DivingComet = {
      id: `comet_${seq}`,
      label,
      t: opts?.startT ?? -0.82,
      speed,
      aphelionX: 0.78 + this.rand() * 0.16,
      perihelionX: 0.06 + this.rand() * 0.05,
      tiltY: (this.rand() - 0.5) * 0.14,
      willTransit,
      direction,
      evaporation: 0,
      redshiftKmS,
      h2oValue,
      dipTriggered: false,
      logged: false,
      isTutorial: opts?.isTutorial,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
    };
    this.updateCometKinematics(comet);
    this.comets.push(comet);
    return comet;
  }

  private updateCometKinematics(c: DivingComet): void {
    // Smooth eccentric diving trajectory passing close to the star (0,0) near t = 0
    // x moves across the star along edge-on plane; z > 0 near t=0 if willTransit
    const t = c.t;
    const prevX = c.x;
    const prevY = c.y;

    // Horizontal motion: swoops inward from outer disk, crosses x=0 at t=0, loops around
    const sign = c.direction;
    c.x = sign * (-t * c.aphelionX * 1.15);
    // Vertical slight inclination (flattened edge-on)
    const distNorm = Math.abs(t);
    c.y = c.tiltY * (0.25 + distNorm * 0.9) + Math.sin(t * Math.PI) * 0.035;
    // Depth: transiting comets pass in front (z > 0) near t = 0
    c.z = c.willTransit ? Math.cos(t * Math.PI * 0.6) * 0.55 : -0.35;

    c.vx = c.x - prevX;
    c.vy = c.y - prevY;

    // Evaporation peaks near perihelion (t near 0)
    const closeness = Math.exp(-Math.pow(t / 0.34, 2));
    c.evaporation = Math.max(0.08, closeness);
  }

  private triggerDipForComet(c: DivingComet): TransitDip {
    c.dipTriggered = true;
    const dip: TransitDip = {
      id: `dip_${c.id}`,
      cometId: c.id,
      label: c.label,
      startTime: this.simTime,
      depth: 0.024 + (c.h2oValue / 35) * 0.022,
      egressDuration: c.isTutorial ? 6.5 : 4.2 + this.rand() * 2.2,
      redshiftKmS: c.redshiftKmS,
      logged: false,
      expired: false,
    };
    this.dips.push(dip);
    this.emit('dip-started', dip);
    return dip;
  }

  getActiveDips(): TransitDip[] {
    return this.dips.filter((d) => !d.logged && !d.expired);
  }

  selectDip(dipId: string | null): boolean {
    if (!dipId) {
      this.selectedDipId = null;
      this.emit('state-change');
      return false;
    }
    const dip = this.dips.find((d) => d.id === dipId && !d.logged && !d.expired);
    if (!dip) return false;
    this.selectedDipId = dip.id;

    // Tutorial step 2 -> step 3 progression
    if (this.tutorialActive && this.tutorialStepIndex === 1) {
      this.tutorialStepIndex = 2;
      this.emit('tutorial-change');
    }

    this.emit('state-change');
    return true;
  }

  selectFirstActiveDip(): boolean {
    const active = this.getActiveDips();
    if (active.length === 0) return false;
    return this.selectDip(active[0].id);
  }

  /**
   * Called when player clicks a diving comet in the orbital view.
   * Works seamlessly whether they locked the shark-fin dip first OR clicked a transiting comet directly!
   */
  handleCometClick(cometId: string): { matched: boolean; message: string } {
    const comet = this.comets.find((c) => c.id === cometId);
    if (!comet) return { matched: false, message: '' };
    if (comet.logged) {
      return { matched: false, message: `${comet.label} is already logged in your catalog!` };
    }

    // Find matching active dip for this comet
    const matchingDip = this.dips.find((d) => d.cometId === comet.id && !d.logged && !d.expired);

    if (this.selectedDipId) {
      const selectedDip = this.dips.find((d) => d.id === this.selectedDipId);
      if (selectedDip && selectedDip.cometId === comet.id) {
        this.logCometDetection(comet, selectedDip);
        return { matched: true, message: `Matched ${comet.label}!` };
      } else if (matchingDip) {
        // Player clicked another valid transiting comet — switch & log cleanly
        this.logCometDetection(comet, matchingDip);
        return { matched: true, message: `Matched ${comet.label}!` };
      } else {
        this.emit('toast', `${comet.label} is not transiting the star right now — look for the highlighted diving comet!`);
        return { matched: false, message: 'Not transiting' };
      }
    }

    // No dip selected yet: if this comet has an active dip, log it directly!
    if (matchingDip) {
      // During tutorial step 2, encourage clicking the dip first, or auto-advance cleanly
      if (this.tutorialActive && this.tutorialStepIndex === 1) {
        this.selectDip(matchingDip.id);
        this.emit('toast', `Locked ${matchingDip.label} dip! Click the comet once more to log it.`);
        return { matched: false, message: 'Locked dip' };
      }
      this.logCometDetection(comet, matchingDip);
      return { matched: true, message: `Logged ${comet.label}!` };
    }

    this.emit('toast', `${comet.label} is approaching — wait for its shark-fin dip on the Light Curve!`);
    return { matched: false, message: 'Approaching' };
  }

  matchSelectedDipDirect(): boolean {
    if (!this.selectedDipId) return false;
    const dip = this.dips.find((d) => d.id === this.selectedDipId && !d.logged && !d.expired);
    if (!dip) return false;
    const comet = this.comets.find((c) => c.id === dip.cometId);
    if (!comet) return false;
    this.logCometDetection(comet, dip);
    return true;
  }

  private logCometDetection(comet: DivingComet, dip: TransitDip): void {
    comet.logged = true;
    dip.logged = true;
    if (this.selectedDipId === dip.id) {
      this.selectedDipId = null;
    }

    this.loggedComets += 1;

    // Phase 2 spectrograph bonus for high-redshift diving comets
    const redshiftBonus = this.phase >= 2 && comet.redshiftKmS >= 50 ? 10 : 0;
    const totalH2o = comet.h2oValue + redshiftBonus;
    const points = 120 + totalH2o * 5 + (redshiftBonus > 0 ? 50 : 0);

    this.score += points;
    this.h2oDelivered += totalH2o;

    // Choose target rocky planet to hydrate
    const targetPlanet =
      this.planets[0].hydration < 100
        ? this.planets[0]
        : this.planets[1].unlocked
          ? this.planets[1]
          : this.planets[0];

    this.waterArcs.push({
      id: `arc_${this.nextArcSeq++}`,
      fromX: comet.x,
      fromY: comet.y,
      targetPlanetId: targetPlanet.id,
      progress: 0,
      h2oAmount: totalH2o,
    });

    // Apply hydration immediately so HUD & sim() reflect progress deterministically
    targetPlanet.hydration = Math.min(100, targetPlanet.hydration + totalH2o);

    const bonusText = redshiftBonus > 0 ? ` (+${redshiftBonus} Redshift Bonus!)` : '';
    this.emit(
      'toast',
      `${comet.label} Logged! +${totalH2o} H2O to ${targetPlanet.name} (Ca II +${comet.redshiftKmS} km/s)${bonusText}`,
    );
    this.emit('comet-logged', { comet, dip, totalH2o, targetPlanetId: targetPlanet.id });

    // Tutorial step 3 -> step 4
    if (this.tutorialActive && this.tutorialStepIndex === 2) {
      this.tutorialStepIndex = 3;
      this.shepherdCharge = 1.0;
      this.emit('tutorial-change');
    }

    this.checkMilestones();
    this.emit('state-change');
  }

  triggerShepherdPulse(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.shepherdCharge < 0.99) return false;

    this.shepherdCharge = 0;
    this.shepherdWaves.push({
      x: this.betaPicB.x,
      y: this.betaPicB.y,
      radius: 0.04,
      alpha: 1.0,
    });

    // Launch a shepherded swarm of icy exocomets!
    this.spawnComet({ willTransit: true, startT: -0.22, fromShepherd: true, speed: 0.115 });
    this.spawnComet({ willTransit: true, startT: -0.58, fromShepherd: true, speed: 0.125 });
    this.spawnComet({ willTransit: false, startT: -0.4, fromShepherd: true, speed: 0.14 });

    this.emit('shepherd-pulse');
    this.emit('toast', 'Beta Pictoris b Gravity Pulse! Icy exocomet swarm diving inward!');

    if (this.tutorialActive && this.tutorialStepIndex === 3) {
      this.completeTutorial();
    }

    this.emit('state-change');
    return true;
  }

  private checkMilestones(): void {
    // Phase 2: Redshifted Calcium II Spectrograph unlock at 2 logged comets
    if (this.phase === 1 && this.loggedComets >= 2 && !this.triggeredWizards.has('phase2_spectrograph')) {
      this.phase = 2;
      this.triggeredWizards.add('phase2_spectrograph');
      this.emit('wizard-trigger', 'phase2_spectrograph');
    }

    // Phase 3: Pic-1 hits 100% hydration -> unlock Pic-2
    if (this.planets[0].hydration >= 100 && !this.planets[1].unlocked) {
      this.planets[1].unlocked = true;
      this.phase = 3;
      if (!this.triggeredWizards.has('phase3_hydration')) {
        this.triggeredWizards.add('phase3_hydration');
        this.emit('wizard-trigger', 'phase3_hydration');
      }
    }

    // Phase 4: Both rocky worlds reach 100% hydration!
    if (
      this.planets[0].hydration >= 100 &&
      this.planets[1].unlocked &&
      this.planets[1].hydration >= 100 &&
      this.phase < 4
    ) {
      this.phase = 4;
      if (!this.triggeredWizards.has('phase4_complete')) {
        this.triggeredWizards.add('phase4_complete');
        this.emit('wizard-trigger', 'phase4_complete');
      }
    }
  }

  step(rawDt: number): void {
    const dt = Math.min(rawDt, 0.1);
    if (this.paused && this.screen === 'playing') return;

    const effectiveDt = this.screen === 'playing' ? dt * this.speedMultiplier : dt * 0.7;
    this.simTime += effectiveDt;

    // 1. Update debris disk motes
    for (const m of this.debrisMotes) {
      m.angle += m.speed * effectiveDt;
    }

    // 2. Update Beta Pictoris b
    this.betaPicB.angle += this.betaPicB.speed * effectiveDt;
    this.betaPicB.x = Math.cos(this.betaPicB.angle) * this.betaPicB.semiMajorX;
    this.betaPicB.y = Math.sin(this.betaPicB.angle) * this.betaPicB.tiltY;
    this.betaPicB.z = Math.sin(this.betaPicB.angle);

    // Recharge Shepherd Pulse
    if (this.screen === 'playing' && this.shepherdCharge < 1.0) {
      this.shepherdCharge = Math.min(1.0, this.shepherdCharge + effectiveDt / 7.5);
    }

    // Update shepherd wave visuals
    for (let i = this.shepherdWaves.length - 1; i >= 0; i--) {
      const w = this.shepherdWaves[i];
      w.radius += effectiveDt * 0.48;
      w.alpha -= effectiveDt * 0.75;
      if (w.alpha <= 0) this.shepherdWaves.splice(i, 1);
    }

    // 3. Update inner rocky worlds
    for (const p of this.planets) {
      p.phase += p.orbitSpeed * effectiveDt;
      p.x = Math.cos(p.phase) * p.semiMajorAu;
      p.y = Math.sin(p.phase) * p.inclinationY;
      p.z = Math.sin(p.phase);
    }

    // 4. Spawn & update diving exocomets
    if (this.screen === 'playing') {
      this.spawnCooldown -= effectiveDt;
      const activeComets = this.comets.length;
      if (this.spawnCooldown <= 0 && activeComets < 8) {
        const needsTransit = this.getActiveDips().length < 2;
        this.spawnComet({ willTransit: needsTransit || this.rand() > 0.35 });
        this.spawnCooldown = 4.6 + this.rand() * 2.4;
      }
    } else if (this.comets.length < 3) {
      this.spawnComet({ willTransit: false, startT: -0.9 });
    }

    for (let i = this.comets.length - 1; i >= 0; i--) {
      const c = this.comets[i];
      // Slow down tutorial comet near perihelion so student has plenty of time to spot & click it
      let speedFactor = 1.0;
      if (c.isTutorial && !c.logged && c.t > -0.02 && c.t < 0.25) {
        speedFactor = 0.16;
      }
      c.t += c.speed * speedFactor * effectiveDt;
      this.updateCometKinematics(c);

      // Trigger shark-fin transit dip as comet crosses in front of Beta Pictoris (t crosses -0.05)
      if (
        this.screen === 'playing' &&
        c.willTransit &&
        !c.dipTriggered &&
        c.t >= -0.05 &&
        c.t <= 0.12
      ) {
        this.triggerDipForComet(c);
      }

      if (c.t > 1.05) {
        this.comets.splice(i, 1);
      }
    }

    // 5. Compute live Shark-Fin Light Curve flux & Ca II Redshift velocity
    let fluxDrop = 0;
    let dominantDipId: string | null = null;
    let peakRedshift = 0;

    for (const dip of this.dips) {
      const age = this.simTime - dip.startTime;
      const totalWindow = 0.45 + dip.egressDuration + 3.2;

      if (age >= 0 && age < 0.45 + dip.egressDuration) {
        let localDrop = 0;
        if (age < 0.45) {
          // Sharp ingress of comet nucleus/coma
          localDrop = dip.depth * Math.pow(age / 0.45, 0.62);
        } else {
          // Gradual asymmetric shark-fin tail egress
          const egressT = age - 0.45;
          localDrop = dip.depth * Math.exp(-egressT / (dip.egressDuration * 0.36));
        }
        fluxDrop += localDrop;
        if (localDrop > 0.004 && !dip.logged) {
          dominantDipId = dip.id;
        }
        if (localDrop > 0.003) {
          peakRedshift = Math.max(peakRedshift, dip.redshiftKmS * Math.min(1, localDrop / (dip.depth * 0.55)));
        }
      }

      // Expire unlogged dips after generous window (never expire active tutorial dip)
      const comet = this.comets.find((c) => c.id === dip.cometId);
      const isTut = comet?.isTutorial;
      if (!dip.logged && !dip.expired && !isTut && age > totalWindow + 3.0) {
        dip.expired = true;
        if (this.selectedDipId === dip.id) {
          this.selectedDipId = null;
        }
      }
    }

    // Clean very old dips
    if (this.dips.length > 24) {
      this.dips = this.dips.filter((d) => this.simTime - d.startTime < this.maxCurveWindowSec + 4);
    }

    const noise = (Math.sin(this.simTime * 19.3) * 0.5 + Math.cos(this.simTime * 31.7) * 0.5) * 0.0007;
    this.currentFlux = Math.max(0.92, 1.0 - fluxDrop + noise);
    this.currentRedshiftKmS = Math.round(peakRedshift);

    // Record light curve samples at ~12 Hz sim time
    this.sampleAccum += effectiveDt;
    if (this.sampleAccum >= 0.08) {
      this.sampleAccum = 0;
      this.lightCurve.push({
        simTime: this.simTime,
        flux: this.currentFlux,
        dipId: dominantDipId,
      });
      const cutoff = this.simTime - this.maxCurveWindowSec;
      while (this.lightCurve.length > 2 && this.lightCurve[0].simTime < cutoff) {
        this.lightCurve.shift();
      }
    }

    // 6. Update H2O water delivery arcs
    for (let i = this.waterArcs.length - 1; i >= 0; i--) {
      const arc = this.waterArcs[i];
      arc.progress += dt * 1.15;
      if (arc.progress >= 1.0) {
        this.emit('water-delivered', arc);
        this.waterArcs.splice(i, 1);
      }
    }
  }

  getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      loggedComets: this.loggedComets,
      h2oDelivered: this.h2oDelivered,
      phase: this.phase,
      paused: this.paused,
      speedMultiplier: this.speedMultiplier,
      pic1Hydration: Math.round(this.planets[0].hydration),
      pic2Hydration: Math.round(this.planets[1].hydration),
      pic2Unlocked: this.planets[1].unlocked,
      activeDipCount: this.getActiveDips().length,
      selectedDipId: this.selectedDipId,
      shepherdCharge: Math.round(this.shepherdCharge * 100) / 100,
      currentRedshiftKmS: this.currentRedshiftKmS,
      tutorialActive: this.tutorialActive,
      tutorialStepIndex: this.tutorialStepIndex,
      player: {
        x: Math.round(this.betaPicB.x * 100) / 100,
        y: Math.round(this.betaPicB.y * 100) / 100,
        activeComets: this.comets.length,
      },
    };
  }
}
