import EventEmitter from 'eventemitter3';
import { EVENT_EXPLANATIONS, TUTORIAL_STEPS } from './educationData';
import type { EduPopup, GameScreen, GameSnapshot, SpectralLine, VaporCloud } from './types';

export interface SimulationEvents {
  stateChanged: () => void;
  toast: (msg: string, tone: 'info' | 'warn' | 'success') => void;
  popup: (popup: EduPopup | null) => void;
  sfx: (name: 'chime' | 'rain' | 'prism' | 'flare' | 'surge' | 'click' | 'guide' | 'error') => void;
  resonanceBurst: (normX: number, normY: number) => void;
  rainSparks: (normX: number, normY: number, count: number) => void;
  windPulse: (normX: number, normY: number) => void;
}

function createInitialLines(): SpectralLine[] {
  return [
    {
      id: 'fe-438',
      element: 'Fe',
      wavelengthNm: 438,
      positionPct: 14,
      eveningStrength: 1,
      morningStrength: 0.92,
      disappearing: false,
      disappearTimer: 0,
      caughtFlash: 0,
    },
    {
      id: 'fe-527',
      element: 'Fe',
      wavelengthNm: 527,
      positionPct: 33,
      eveningStrength: 1,
      morningStrength: 0.92,
      disappearing: false,
      disappearTimer: 0,
      caughtFlash: 0,
    },
    {
      id: 'na-589',
      element: 'Na',
      wavelengthNm: 589,
      positionPct: 52,
      eveningStrength: 0.95,
      morningStrength: 0.95,
      disappearing: false,
      disappearTimer: 0,
      caughtFlash: 0,
    },
    {
      id: 'fe-619',
      element: 'Fe',
      wavelengthNm: 619,
      positionPct: 71,
      eveningStrength: 1,
      morningStrength: 0.92,
      disappearing: false,
      disappearTimer: 0,
      caughtFlash: 0,
    },
    {
      id: 'fe-649',
      element: 'Fe',
      wavelengthNm: 649,
      positionPct: 88,
      eveningStrength: 1,
      morningStrength: 0.92,
      disappearing: false,
      disappearTimer: 0,
      caughtFlash: 0,
    },
  ];
}

export class GameState extends EventEmitter<SimulationEvents> {
  screen: GameScreen = 'title';
  score = 0;
  phase = 1;
  detections = 0;
  targetDetections = 10;
  cloudsCondensed = 0;
  flaresCalibrated = 0;
  surgesCooled = 0;
  signal = 100;
  terminatorTempC = 1760;

  solarFlareActive = false;
  prismDrift = 0; // offset applied by flare (-75..75)
  prismUserPos = 0; // player slider correction (-100..100); net error = prismDrift + prismUserPos

  thermalSurgeActive = false;
  coolCooldown = 0;
  windPulseCooldown = 0;

  sandboxMode = false;
  paused = false;
  glossaryOpen = false;

  tutorialActive = false;
  tutorialIndex = 0;
  activePopup: EduPopup | null = null;
  private shownExplanations = new Set<string>();

  /** Probe normalized position in sky (x: 0.08..0.92, y: 0.14..0.76) */
  probe = { x: 0.34, y: 0.44, targetX: 0.34, targetY: 0.44 };

  clouds: VaporCloud[] = [];
  lines: SpectralLine[] = createInitialLines();

  private nextCloudId = 1;
  private spawnTimer = 0.8;
  private flareTimer = 16;
  private surgeTimer = 24;
  private elapsed = 0;
  private lastUiEmit = 0;

  constructor() {
    super();
    this.seedAmbientClouds();
  }

  private seedAmbientClouds(): void {
    this.clouds = [
      {
        id: this.nextCloudId++,
        x: 0.16,
        y: 0.34,
        vx: 0.042,
        vy: 0,
        state: 'vapor',
        scale: 0.96,
        condenseProgress: 0,
        rainTimer: 0,
        guidedGlow: 0,
      },
      {
        id: this.nextCloudId++,
        x: 0.42,
        y: 0.56,
        vx: 0.048,
        vy: 0,
        state: 'vapor',
        scale: 1.04,
        condenseProgress: 0,
        rainTimer: 0,
        guidedGlow: 0,
      },
      {
        id: this.nextCloudId++,
        x: 0.74,
        y: 0.40,
        vx: 0.036,
        vy: 0,
        state: 'condensing',
        scale: 1.0,
        condenseProgress: 1,
        rainTimer: 0.4,
        guidedGlow: 0,
      },
    ];
  }

  getPrismError(): number {
    return this.prismDrift + this.prismUserPos;
  }

  isPrismAligned(): boolean {
    return Math.abs(this.getPrismError()) <= 14;
  }

  startNewGame(skipTutorial = false): void {
    this.screen = 'playing';
    this.score = 0;
    this.phase = 1;
    this.detections = 0;
    this.cloudsCondensed = 0;
    this.flaresCalibrated = 0;
    this.surgesCooled = 0;
    this.signal = 100;
    this.terminatorTempC = 1760;
    this.solarFlareActive = false;
    this.prismDrift = 0;
    this.prismUserPos = 0;
    this.thermalSurgeActive = false;
    this.coolCooldown = 0;
    this.windPulseCooldown = 0;
    this.sandboxMode = false;
    this.paused = false;
    this.glossaryOpen = false;
    this.shownExplanations.clear();
    this.probe = { x: 0.32, y: 0.44, targetX: 0.32, targetY: 0.44 };
    this.lines = createInitialLines();
    this.clouds = [
      {
        id: this.nextCloudId++,
        x: 0.2,
        y: 0.42,
        vx: 0.055,
        vy: 0,
        state: 'vapor',
        scale: 1.0,
        condenseProgress: 0,
        rainTimer: 0,
        guidedGlow: 0,
      },
      {
        id: this.nextCloudId++,
        x: 0.38,
        y: 0.54,
        vx: 0.058,
        vy: 0,
        state: 'vapor',
        scale: 0.94,
        condenseProgress: 0,
        rainTimer: 0,
        guidedGlow: 0,
      },
    ];
    this.spawnTimer = 2.2;
    this.flareTimer = 14;
    this.surgeTimer = 20;
    this.elapsed = 0;

    if (!skipTutorial) {
      this.tutorialActive = true;
      this.tutorialIndex = 0;
      this.showPopup(TUTORIAL_STEPS[0]);
    } else {
      this.tutorialActive = false;
      this.activePopup = null;
      this.emit('popup', null);
    }

    this.emit('stateChanged');
  }

  continueSandbox(): void {
    this.sandboxMode = true;
    this.screen = 'playing';
    this.paused = false;
    this.signal = Math.max(this.signal, 85);
    this.emit('toast', 'Free Observation Mode active — keep exploring WASP-76b!', 'info');
    this.emit('stateChanged');
  }

  showPopup(popup: EduPopup): void {
    this.activePopup = popup;
    this.paused = true;
    this.emit('popup', popup);
    this.emit('stateChanged');
  }

  advancePopup(): void {
    this.emit('sfx', 'click');
    if (this.tutorialActive) {
      this.tutorialIndex += 1;
      if (this.tutorialIndex < TUTORIAL_STEPS.length) {
        this.showPopup(TUTORIAL_STEPS[this.tutorialIndex]);
        return;
      }
      this.tutorialActive = false;
    }
    this.activePopup = null;
    if (!this.glossaryOpen) {
      this.paused = false;
    }
    this.emit('popup', null);
    this.emit('stateChanged');
  }

  skipTutorial(): void {
    this.emit('sfx', 'click');
    this.tutorialActive = false;
    this.activePopup = null;
    if (!this.glossaryOpen) {
      this.paused = false;
    }
    this.emit('popup', null);
    this.emit('stateChanged');
  }

  setGlossaryOpen(open: boolean): void {
    this.glossaryOpen = open;
    if (open) {
      this.paused = true;
    } else if (!this.activePopup) {
      this.paused = false;
    }
    this.emit('stateChanged');
  }

  setProbeTarget(normX: number, normY: number): void {
    this.probe.targetX = Math.max(0.08, Math.min(0.92, normX));
    this.probe.targetY = Math.max(0.14, Math.min(0.76, normY));
  }

  moveProbeBy(dx: number, dy: number): void {
    this.setProbeTarget(this.probe.targetX + dx, this.probe.targetY + dy);
  }

  triggerWindPulse(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.windPulseCooldown > 0) return;

    this.windPulseCooldown = 1.4;
    this.emit('sfx', 'guide');
    this.emit('windPulse', this.probe.x, this.probe.y);

    let boosted = 0;
    for (const c of this.clouds) {
      if (c.state !== 'vapor') continue;
      const dist = Math.hypot(c.x - this.probe.x, c.y - this.probe.y);
      if (dist < 0.32) {
        c.vx = Math.min(0.24, c.vx + 0.11);
        c.vy += (0.45 - c.y) * 0.14;
        c.guidedGlow = 1.0;
        boosted++;
      }
    }

    if (boosted > 0) {
      this.score += 15 * boosted;
      this.emit('toast', `Jet-stream boosted ${boosted} iron-vapor cloud${boosted > 1 ? 's' : ''} toward the terminator!`, 'info');
    } else {
      this.emit('toast', 'Move probe closer to golden vapor clouds to guide them!', 'info');
    }
    this.emit('stateChanged');
  }

  setPrismUserPos(val: number): void {
    this.prismUserPos = Math.max(-100, Math.min(100, val));
    if (this.solarFlareActive && this.isPrismAligned()) {
      this.solarFlareActive = false;
      this.prismDrift = 0;
      this.prismUserPos = 0;
      this.flaresCalibrated += 1;
      this.score += 150;
      this.signal = Math.min(100, this.signal + 8);
      this.emit('sfx', 'prism');
      this.emit('resonanceBurst', 0.5, 0.45);
      this.emit('toast', 'Optical prism recalibrated! +150 pts — Spectrum locked!', 'success');
    }
    this.emit('stateChanged');
  }

  nudgePrism(delta: number): void {
    this.setPrismUserPos(this.prismUserPos + delta);
  }

  activateThermalVent(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.coolCooldown > 0) return;

    this.coolCooldown = 2.0;
    this.terminatorTempC = Math.max(1660, this.terminatorTempC - 260);
    this.emit('sfx', 'guide');

    if (this.thermalSurgeActive && this.terminatorTempC < 1960) {
      this.thermalSurgeActive = false;
      this.surgesCooled += 1;
      this.score += 140;
      this.signal = Math.min(100, this.signal + 7);
      this.emit('sfx', 'chime');
      this.emit('resonanceBurst', 0.52, 0.46);
      this.emit('toast', 'Terminator cooled to optimal iron-rain window! +140 pts', 'success');
    } else {
      this.emit('toast', `Radiative cooling active — Terminator at ${Math.round(this.terminatorTempC)}°C`, 'info');
    }
    this.emit('stateChanged');
  }

  triggerSolarFlare(force = false): void {
    if (this.solarFlareActive && !force) return;
    this.solarFlareActive = true;
    const sign = Math.random() < 0.5 ? -1 : 1;
    this.prismDrift = sign * (45 + Math.round(Math.random() * 28));
    this.prismUserPos = 0;
    this.emit('sfx', 'flare');
    this.emit('toast', 'PEAK SOLAR FLARE! Recalibrate the Prism slider to center!', 'warn');

    if (!this.shownExplanations.has('solarFlare')) {
      this.shownExplanations.add('solarFlare');
      this.showPopup(EVENT_EXPLANATIONS.solarFlare);
    }
    this.emit('stateChanged');
  }

  triggerThermalSurge(force = false): void {
    if (this.thermalSurgeActive && !force) return;
    this.thermalSurgeActive = true;
    this.terminatorTempC = 2240;
    this.emit('sfx', 'surge');
    this.emit('toast', 'THERMAL SURGE! Click "Cool Terminator" to restore iron rain!', 'warn');

    if (!this.shownExplanations.has('thermalSurge')) {
      this.shownExplanations.add('thermalSurge');
      this.showPopup(EVENT_EXPLANATIONS.thermalSurge);
    }
    this.emit('stateChanged');
  }

  clickSpectralLine(lineId: string): void {
    if (this.screen !== 'playing' || this.paused) return;

    const line = this.lines.find((l) => l.id === lineId);
    if (!line) return;

    if (this.solarFlareActive && !this.isPrismAligned()) {
      this.emit('sfx', 'error');
      this.emit('toast', 'Solar flare distortion! Recalibrate the Prism slider first!', 'warn');
      return;
    }

    if (line.element !== 'Fe') {
      this.emit('sfx', 'error');
      this.emit(
        'toast',
        `${line.element} (${line.wavelengthNm} nm) stays gaseous at 1,500°C—look for disappearing Fe (Iron) lines!`,
        'warn'
      );
      return;
    }

    if (!line.disappearing) {
      this.emit('sfx', 'click');
      this.emit(
        'toast',
        `Fe ${line.wavelengthNm} nm is still strong—wait for iron rain to make a Fe line glow & vanish!`,
        'info'
      );
      return;
    }

    // Successful spectroscopic catch!
    line.disappearing = false;
    line.disappearTimer = 0;
    line.morningStrength = 0.92;
    line.caughtFlash = 1.1;

    this.detections += 1;
    this.score += 200;
    this.signal = Math.min(100, this.signal + 5);

    this.emit('sfx', 'chime');
    this.emit('resonanceBurst', 0.68, 0.42);
    this.emit('rainSparks', 0.72, 0.48, 22);
    this.emit(
      'toast',
      `Confirmed! Fe ${line.wavelengthNm} nm vanished overnight as molten iron rain! (+200 pts)`,
      'success'
    );

    this.checkPhaseAndVictory();
    this.emit('stateChanged');
  }

  private checkPhaseAndVictory(): void {
    if (this.sandboxMode) return;

    if (this.phase === 1 && this.detections >= 3) {
      this.phase = 2;
      this.flareTimer = 3.0;
      if (!this.shownExplanations.has('resonanceMilestone')) {
        this.shownExplanations.add('resonanceMilestone');
        this.showPopup(EVENT_EXPLANATIONS.resonanceMilestone);
      }
    } else if (this.phase === 2 && this.detections >= 7) {
      this.phase = 3;
      this.surgeTimer = 3.0;
      this.emit('toast', 'Phase 3: Atmospheric Extremes — watch for Thermal Surges!', 'info');
    }

    if (this.detections >= this.targetDetections) {
      this.screen = 'victory';
      this.paused = true;
      this.emit('sfx', 'chime');
      this.emit('stateChanged');
    }
  }

  private triggerDisappearingFeLine(): void {
    const candidates = this.lines.filter((l) => l.element === 'Fe' && !l.disappearing);
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    pick.disappearing = true;
    pick.disappearTimer = 14.0;
    pick.morningStrength = 0.16;

    if (!this.shownExplanations.has('firstRain')) {
      this.shownExplanations.add('firstRain');
      this.showPopup(EVENT_EXPLANATIONS.firstRain);
    }
  }

  step(dt: number): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += safeDt;

    // Even on title screen, drift ambient clouds gently for a live animated world
    if (this.screen === 'title') {
      for (const c of this.clouds) {
        c.x += c.vx * safeDt;
        if (c.x > 0.5 && c.state === 'vapor') {
          c.state = 'condensing';
          c.condenseProgress = 1;
        }
        if (c.state === 'condensing') {
          c.rainTimer -= safeDt;
          if (c.rainTimer <= 0) {
            c.rainTimer = 0.25;
            this.emit('rainSparks', c.x, c.y + 0.05, 4);
          }
        }
        if (c.x > 1.12) {
          c.x = -0.08;
          c.y = 0.22 + Math.random() * 0.44;
          c.state = 'vapor';
          c.condenseProgress = 0;
        }
      }
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    // Smooth probe movement toward target
    const lerp = 1 - Math.exp(-8.5 * safeDt);
    this.probe.x += (this.probe.targetX - this.probe.x) * lerp;
    this.probe.y += (this.probe.targetY - this.probe.y) * lerp;

    // Cooldowns
    if (this.coolCooldown > 0) this.coolCooldown = Math.max(0, this.coolCooldown - safeDt);
    if (this.windPulseCooldown > 0) this.windPulseCooldown = Math.max(0, this.windPulseCooldown - safeDt);

    // Temperature dynamics
    if (this.thermalSurgeActive) {
      this.terminatorTempC = Math.min(2340, this.terminatorTempC + 24 * safeDt);
      this.signal = Math.max(0, this.signal - 2.2 * safeDt);
    } else {
      const targetTemp = 1750 + Math.sin(this.elapsed * 0.6) * 35;
      this.terminatorTempC += (targetTemp - this.terminatorTempC) * (1 - Math.exp(-0.9 * safeDt));
    }

    // Solar flare penalty if left uncalibrated
    if (this.solarFlareActive && !this.isPrismAligned()) {
      this.signal = Math.max(0, this.signal - 2.4 * safeDt);
    }

    // Spawn new iron-vapor clouds on scorching dayside
    this.spawnTimer -= safeDt;
    if (this.spawnTimer <= 0 && this.clouds.length < 6) {
      this.spawnTimer = this.phase === 1 ? 3.8 : this.phase === 2 ? 3.2 : 2.7;
      this.clouds.push({
        id: this.nextCloudId++,
        x: -0.05,
        y: 0.2 + Math.random() * 0.44,
        vx: 0.055 + Math.random() * 0.024 + (this.phase - 1) * 0.008,
        vy: (Math.random() - 0.5) * 0.02,
        state: 'vapor',
        scale: 0.88 + Math.random() * 0.26,
        condenseProgress: 0,
        rainTimer: 0,
        guidedGlow: 0,
      });
    }

    // Update clouds + probe aerodynamic guidance
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const c = this.clouds[i];
      if (c.guidedGlow > 0) c.guidedGlow = Math.max(0, c.guidedGlow - safeDt * 1.4);

      // Probe gentle wake steering when flying near a vapor cloud
      if (c.state === 'vapor') {
        const dx = c.x - this.probe.x;
        const dy = c.y - this.probe.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.17) {
          c.vx = Math.min(0.19, c.vx + 0.065 * safeDt);
          c.vy += (this.probe.y - c.y) * 0.35 * safeDt;
          c.guidedGlow = Math.max(c.guidedGlow, 0.55);
        }
      }

      c.x += c.vx * safeDt;
      c.y += c.vy * safeDt;
      c.vy *= Math.exp(-1.8 * safeDt);
      c.y = Math.max(0.16, Math.min(0.72, c.y));

      // Crossing the Evening Terminator (x >= 0.50)
      if (c.state === 'vapor' && c.x >= 0.5) {
        if (this.terminatorTempC <= 2050) {
          c.state = 'condensing';
          c.condenseProgress = 0.01;
          c.rainTimer = 0.05;
          this.cloudsCondensed += 1;
          this.score += 50;
          this.emit('sfx', 'rain');
          this.emit('rainSparks', c.x, c.y + 0.04, 14);
          this.triggerDisappearingFeLine();
        } else {
          // Too hot due to thermal surge — stays vaporized!
          c.state = 'evaporated';
          c.vx *= 1.25;
          this.signal = Math.max(0, this.signal - 4);
          this.emit('toast', 'Terminator too hot (>2,050°C)! Iron failed to condense—cool the terminator!', 'warn');
        }
      }

      if (c.state === 'condensing') {
        c.condenseProgress = Math.min(1, c.condenseProgress + safeDt * 1.6);
        c.rainTimer -= safeDt;
        if (c.rainTimer <= 0) {
          c.rainTimer = 0.16;
          this.emit('rainSparks', c.x, c.y + 0.05, 5);
        }
      }

      if (c.x > 1.12) {
        this.clouds.splice(i, 1);
      }
    }

    // Update spectral lines
    for (const line of this.lines) {
      if (line.caughtFlash > 0) {
        line.caughtFlash = Math.max(0, line.caughtFlash - safeDt);
      }
      if (line.disappearing) {
        line.disappearTimer -= safeDt;
        if (line.disappearTimer <= 0) {
          line.disappearing = false;
          line.morningStrength = 0.92;
          this.signal = Math.max(0, this.signal - 7);
          this.emit('toast', `Missed Fe ${line.wavelengthNm} nm window — watch for the next condensing cloud!`, 'warn');
        }
      }
    }

    // Dynamic event timers (Phase 2+ Solar Flares, Phase 3+ Thermal Surges)
    if (this.phase >= 2 && !this.solarFlareActive) {
      this.flareTimer -= safeDt;
      if (this.flareTimer <= 0) {
        this.flareTimer = this.phase >= 3 ? 17 : 20;
        this.triggerSolarFlare();
      }
    }

    if (this.phase >= 3 && !this.thermalSurgeActive) {
      this.surgeTimer -= safeDt;
      if (this.surgeTimer <= 0) {
        this.surgeTimer = 21;
        this.triggerThermalSurge();
      }
    }

    // Check game over
    if (this.signal <= 0 && !this.sandboxMode) {
      this.signal = 0;
      this.screen = 'gameover';
      this.paused = true;
      this.emit('sfx', 'error');
      this.emit('stateChanged');
      return;
    }

    // Throttled UI refresh (~10 Hz)
    if (this.elapsed - this.lastUiEmit >= 0.1) {
      this.lastUiEmit = this.elapsed;
      this.emit('stateChanged');
    }
  }

  getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      score: Math.round(this.score),
      lives: Math.max(0, Math.ceil(this.signal / 34)),
      phase: this.phase,
      detections: this.detections,
      targetDetections: this.targetDetections,
      cloudsCondensed: this.cloudsCondensed,
      flaresCalibrated: this.flaresCalibrated,
      surgesCooled: this.surgesCooled,
      signal: Math.round(this.signal),
      terminatorTempC: Math.round(this.terminatorTempC),
      solarFlareActive: this.solarFlareActive,
      prismDrift: Math.round(this.prismDrift),
      prismUserPos: Math.round(this.prismUserPos),
      thermalSurgeActive: this.thermalSurgeActive,
      sandboxMode: this.sandboxMode,
      paused: this.paused,
      tutorialActive: this.tutorialActive,
      player: { x: Number(this.probe.x.toFixed(3)), y: Number(this.probe.y.toFixed(3)) },
    };
  }
}
