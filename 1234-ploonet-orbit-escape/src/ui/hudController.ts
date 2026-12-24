import { GLOSSARY_CONCEPTS, getConceptById } from '../data/glossary';
import { SCENARIOS } from '../data/scenarios';
import { SoundManager } from '../audio/soundManager';
import { OrbitalSimulation } from '../sim/orbitalPhysics';
import { PuzzleKind, SaveData, TutorialStep } from '../types';

export interface HudCallbacks {
  onStartScenario: (index: number) => void;
  onRetry: () => void;
  onReturnToMenu: () => void;
  onBurnDirection: (dir: 'prograde' | 'retrograde' | 'outward' | 'inward') => void;
  onShepherdRings: () => void;
  onSwitchMoon: () => void;
  onSetWarp: (warp: number) => void;
  onSolvePuzzle: () => void;
  onPauseForModal: (paused: boolean) => void;
  onConceptSeen: (conceptId: string) => void;
}

export class HudController {
  private sim: OrbitalSimulation;
  private sound: SoundManager;
  private save: SaveData;
  private cb: HudCallbacks;

  private selectedTitleScenario = 0;
  private toastTimeout: number | null = null;
  private activeTutorialIdx = -1;
  private shownTutorialIds = new Set<string>();
  private conceptQueue: string[] = [];
  private modalOpen = false;
  private puzzleCounter = 0;
  private isTouchDevice = false;

  // DOM elements
  private topHud!: HTMLElement;
  private bottomHud!: HTMLElement;
  private titleScreen!: HTMLElement;
  private titleGrid!: HTMLElement;
  private conceptModal!: HTMLElement;
  private puzzleModal!: HTMLElement;
  private glossaryModal!: HTMLElement;
  private endModal!: HTMLElement;
  private wizardBanner!: HTMLElement;
  private flareAlert!: HTMLElement;
  private toastBanner!: HTMLElement;

  constructor(sim: OrbitalSimulation, sound: SoundManager, save: SaveData, cb: HudCallbacks) {
    this.sim = sim;
    this.sound = sound;
    this.save = save;
    this.cb = cb;
    this.selectedTitleScenario = Math.min(save.selectedScenario, SCENARIOS.length - 1);
    this.isTouchDevice = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;

    this.bindElements();
    this.populateGlossary();
    this.renderTitleScenarios();
    this.bindListeners();
    this.updateMuteButton();
    this.updateControlHint();
  }

  private el<T extends HTMLElement = HTMLElement>(id: string): T {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing HUD element #${id}`);
    return node as T;
  }

  private bindElements(): void {
    this.topHud = this.el('top-hud');
    this.bottomHud = this.el('bottom-hud');
    this.titleScreen = this.el('title-screen');
    this.titleGrid = this.el('title-scenario-grid');
    this.conceptModal = this.el('concept-modal');
    this.puzzleModal = this.el('puzzle-modal');
    this.glossaryModal = this.el('glossary-modal');
    this.endModal = this.el('end-modal');
    this.wizardBanner = this.el('wizard-banner');
    this.flareAlert = this.el('flare-alert');
    this.toastBanner = this.el('toast-banner');
  }

  private updateControlHint(): void {
    const hint = this.el('dock-hint');
    hint.textContent = this.isTouchDevice
      ? 'Drag from the moon to aim a burn arrow, or tap thruster buttons.'
      : 'Drag from the moon to aim a burn, or use W/S/A/D & thruster buttons.';
  }

  private bindListeners(): void {
    this.el('btn-start-game').addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('ui_click');
      this.cb.onStartScenario(this.selectedTitleScenario);
    });

    this.el('btn-title-glossary').addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.play('ui_click');
      this.openGlossary();
    });

    this.el('btn-glossary').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.openGlossary();
    });

    this.el('btn-glossary-close').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.glossaryModal.classList.add('hidden');
      this.modalOpen = false;
      if (this.sim.screen === 'playing') this.cb.onPauseForModal(false);
    });

    this.el('btn-mute').addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.toggleMute();
      this.updateMuteButton();
    });

    this.el('btn-retry').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.cb.onRetry();
    });

    this.el('btn-menu').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.cb.onReturnToMenu();
    });

    this.el('btn-prograde').addEventListener('click', () => this.cb.onBurnDirection('prograde'));
    this.el('btn-retrograde').addEventListener('click', () => this.cb.onBurnDirection('retrograde'));
    this.el('btn-rad-out').addEventListener('click', () => this.cb.onBurnDirection('outward'));
    this.el('btn-rad-in').addEventListener('click', () => this.cb.onBurnDirection('inward'));
    this.el('btn-shepherd').addEventListener('click', () => this.cb.onShepherdRings());
    this.el('btn-switch-moon').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.cb.onSwitchMoon();
    });

    document.querySelectorAll<HTMLButtonElement>('.warp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.play('ui_click');
        const warp = Number(btn.dataset.warp ?? '1');
        this.cb.onSetWarp(warp);
        this.syncWarpButtons(warp === 0 ? 0 : warp);
      });
    });

    this.el('btn-wizard-next').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.wizardBanner.classList.add('hidden');
    });

    this.el('btn-concept-close').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.conceptModal.classList.add('hidden');
      this.modalOpen = false;
      if (this.conceptQueue.length > 0) {
        const nextId = this.conceptQueue.shift()!;
        this.showConceptPopup(nextId);
      } else if (this.sim.screen === 'playing') {
        this.cb.onPauseForModal(false);
      }
    });

    this.el('btn-reboot-sensors').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.openDiagnosticPuzzle();
    });

    this.el('btn-puzzle-cancel').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.puzzleModal.classList.add('hidden');
      this.modalOpen = false;
      if (this.sim.screen === 'playing') this.cb.onPauseForModal(false);
    });

    this.el('btn-end-menu').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.endModal.classList.add('hidden');
      this.cb.onReturnToMenu();
    });

    this.el('btn-end-retry').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.endModal.classList.add('hidden');
      this.cb.onRetry();
    });

    this.el('btn-end-next').addEventListener('click', () => {
      this.sound.play('ui_click');
      this.endModal.classList.add('hidden');
      const nextIdx = (this.sim.scenarioIndex + 1) % SCENARIOS.length;
      this.cb.onStartScenario(nextIdx);
    });
  }

  public updateMuteButton(): void {
    this.el('btn-mute').textContent = this.sound.isMuted() ? 'SFX: OFF' : 'SFX: ON';
  }

  public renderTitleScenarios(): void {
    this.titleGrid.innerHTML = '';
    SCENARIOS.forEach((sc, idx) => {
      const card = document.createElement('div');
      const cleared = this.save.completedScenarios.includes(sc.id);
      card.className = `scenario-card${idx === this.selectedTitleScenario ? ' selected' : ''}`;
      card.innerHTML = `
        <div class="scenario-num">
          <span>Mission ${idx + 1}</span>
          <span>${cleared ? '✓ SAVED' : ''}</span>
        </div>
        <div class="scenario-name">${sc.name.replace(/^\d+\.\s*/, '')}</div>
        <div class="scenario-tag">${sc.shortTag}</div>
      `;
      card.addEventListener('click', () => {
        this.sound.unlockAndStartBgm();
        this.sound.play('ui_click');
        this.selectedTitleScenario = idx;
        this.renderTitleScenarios();
      });
      this.titleGrid.appendChild(card);
    });
  }

  public showTitle(): void {
    this.renderTitleScenarios();
    this.titleScreen.classList.remove('hidden');
    this.topHud.classList.add('hidden');
    this.bottomHud.classList.add('hidden');
    this.wizardBanner.classList.add('hidden');
    this.flareAlert.classList.add('hidden');
    this.endModal.classList.add('hidden');
    this.conceptModal.classList.add('hidden');
    this.puzzleModal.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleScreen.classList.add('hidden');
    this.endModal.classList.add('hidden');
    this.puzzleModal.classList.add('hidden');
    this.flareAlert.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.bottomHud.classList.remove('hidden');

    this.el('hud-mission-title').textContent = this.sim.scenario.name;
    this.el('hud-mission-goal').textContent = this.sim.scenario.goalText;

    const multiMoon = this.sim.moons.length > 1;
    this.el('btn-switch-moon').classList.toggle('hidden', !multiMoon);
    this.el('btn-shepherd').classList.toggle('hidden', !this.sim.scenario.debrisEnabled);

    this.syncWarpButtons(1);
    this.shownTutorialIds.clear();
    this.activeTutorialIdx = -1;
    this.wizardBanner.classList.add('hidden');

    // Trigger tutorial start step if present (non-blocking interactive banner)
    this.triggerTutorial('start');

    // For scenarios 2+, automatically introduce new concepts via educational popups
    if (this.sim.scenarioIndex > 0) {
      const unseen = this.sim.scenario.conceptsToIntroduce.filter(
        (cid) => !this.save.seenConcepts.includes(cid)
      );
      if (unseen.length > 0) {
        this.conceptQueue = unseen.slice(1);
        this.showConceptPopup(unseen[0]);
      }
    }
  }

  public triggerTutorial(trigger: TutorialStep['trigger']): void {
    const steps = this.sim.scenario.tutorialSteps;
    if (!steps) return;
    const match = steps.find((s) => s.trigger === trigger && !this.shownTutorialIds.has(s.id));
    if (!match) return;
    this.shownTutorialIds.add(match.id);
    this.el('wizard-step-tag').textContent = match.tag;
    this.el('wizard-msg').textContent = match.message;
    this.wizardBanner.classList.remove('hidden');
  }

  public showConceptPopup(conceptId: string): void {
    const entry = getConceptById(conceptId);
    if (!entry) return;
    this.cb.onConceptSeen(conceptId);
    this.el('wizard-step-tag').textContent = `NEW CONCEPT • ${entry.term.toUpperCase()}`;
    this.el('wizard-msg').textContent = entry.plainDefinition;
    this.wizardBanner.classList.remove('hidden');
  }

  public showToast(msg: string, tone: 'ok' | 'warn' | 'danger' = 'ok', durationMs = 3000): void {
    this.toastBanner.textContent = msg;
    this.toastBanner.className = `toast-banner${tone === 'warn' ? ' warn' : tone === 'danger' ? ' danger' : ''}`;
    this.toastBanner.classList.remove('hidden');
    if (this.toastTimeout !== null) window.clearTimeout(this.toastTimeout);
    this.toastTimeout = window.setTimeout(() => {
      this.toastBanner.classList.add('hidden');
      this.toastTimeout = null;
    }, durationMs);
  }

  public syncWarpButtons(activeWarp: number): void {
    document.querySelectorAll<HTMLButtonElement>('.warp-btn').forEach((btn) => {
      const w = Number(btn.dataset.warp ?? '1');
      btn.classList.toggle('active', w === activeWarp);
    });
  }

  public sync(): void {
    if (this.sim.screen !== 'playing') return;

    this.el('hud-score').textContent = `${Math.round(this.sim.score)}`;
    const fuelPct = Math.round((this.sim.fuel / Math.max(this.sim.maxFuel, 1)) * 100);
    this.el('hud-fuel').textContent = `${fuelPct}%`;
    this.el('hud-fuel-bar').style.width = `${fuelPct}%`;

    const saved = this.sim.moons.filter((m) => m.status === 'ploonet').length;
    this.el('hud-ploonets').textContent = `${saved}/${this.sim.moons.length}`;

    // Shepherd button badge
    if (this.sim.scenario.debrisEnabled) {
      const freeDebris = this.sim.getUnshepherdedDebrisCount();
      const btn = this.el<HTMLButtonElement>('btn-shepherd');
      btn.textContent = freeDebris > 0 ? `Shepherd (${freeDebris})` : 'Rings Formed';
      btn.disabled = freeDebris === 0;
    }

    // Solar flare offline bar
    this.flareAlert.classList.toggle('hidden', !this.sim.flare.sensorsOffline);

    // Telemetry card for selected moon
    const moon = this.sim.getSelectedMoon();
    if (moon) {
      this.el('tele-moon-name').textContent = moon.name;
      const badge = this.el('tele-status');
      badge.className = `status-badge ${moon.status}`;
      if (moon.status === 'bound') badge.textContent = 'BOUND TO GIANT';
      else if (moon.status === 'escaping') badge.textContent = 'ESCAPING MOON';
      else if (moon.status === 'stabilizing') badge.textContent = 'LOCKING ORBIT';
      else if (moon.status === 'ploonet') badge.textContent = 'PLOONET SAVED!';
      else badge.textContent = 'LOST';

      const smaAU = moon.elements.isBoundToStar ? (moon.elements.semiMajorAxis / 280).toFixed(2) + ' AU' : 'ESCAPE';
      this.el('tele-sma').textContent = this.sim.flare.sensorsOffline ? '---' : smaAU;
      this.el('tele-ecc').textContent = this.sim.flare.sensorsOffline ? '---' : moon.elements.eccentricity.toFixed(2);
      this.el('tele-hill').textContent = `${moon.elements.hillRatio.toFixed(2)}× R_H`;
      this.el('tele-rings').textContent = `${this.sim.ringsShepherded}`;

      const lockPct = Math.min(100, Math.round((moon.lockTimer / Math.max(moon.lockRequired, 0.1)) * 100));
      this.el('tele-lock-bar').style.width = `${lockPct}%`;

      const hint = this.el('tele-hint');
      if (moon.status === 'ploonet') {
        hint.textContent = 'Stable Ploonet orbit locked! Independent world born.';
      } else if (moon.status === 'stabilizing') {
        hint.textContent = `Hold steady in the green zone! Orbital lock: ${lockPct}%`;
      } else if (moon.status === 'bound') {
        hint.textContent = 'Inside Hill Sphere. Wait for migration shrink or burn +v Prograde.';
      } else if (moon.elements.eccentricity > this.sim.scenario.targetMaxEccentricity) {
        hint.textContent = `Orbit stretched (e=${moon.elements.eccentricity.toFixed(2)}). Smooth it below ${this.sim.scenario.targetMaxEccentricity}!`;
      } else {
        hint.textContent = 'Steer into the green Ploonet Zone to begin orbital lock.';
      }
    }
  }

  public showEndScreen(victory: boolean, reason?: string): void {
    this.flareAlert.classList.add('hidden');
    this.puzzleModal.classList.add('hidden');
    this.wizardBanner.classList.add('hidden');

    const tag = this.el('end-tag');
    const title = this.el('end-title');
    const body = this.el('end-body');
    const stats = this.el('end-stats');
    const nextBtn = this.el('btn-end-next');

    if (victory) {
      tag.textContent = 'MISSION ACCOMPLISHED • PLOONET BORN';
      tag.style.color = 'var(--emerald)';
      title.textContent = `${this.sim.scenario.name} Complete!`;
      body.textContent =
        'Outstanding astrodynamics! You guided the escaping exomoon(s) past the shrinking Hill Sphere onto a safe, low-eccentricity Ploonet orbit.';
      nextBtn.classList.remove('hidden');
      nextBtn.textContent =
        this.sim.scenarioIndex < SCENARIOS.length - 1 ? 'Next Scenario →' : 'Play Scenario 1';
    } else {
      tag.textContent = 'ORBITAL LOSS • SIMULATION ENDED';
      tag.style.color = 'var(--coral)';
      title.textContent = 'Moon Lost from Safe Orbit';
      body.textContent = reason || 'The moon drifted out of the safe zone.';
      nextBtn.classList.add('hidden');
    }

    stats.innerHTML = `
      <strong>Science Score:</strong> ${Math.round(this.sim.score)} pts &nbsp;|&nbsp;
      <strong>Remaining Δv Fuel:</strong> ${Math.round(this.sim.fuel)}/${this.sim.maxFuel}<br/>
      <strong>Gravity Assists:</strong> ${this.sim.flybysCompleted} &nbsp;|&nbsp;
      <strong>Rings Shepherded:</strong> ${this.sim.ringsShepherded} &nbsp;|&nbsp;
      <strong>Sensor Reboots:</strong> ${this.sim.puzzlesSolved}
    `;

    this.endModal.classList.remove('hidden');
  }

  public openGlossary(): void {
    this.glossaryModal.classList.remove('hidden');
    this.modalOpen = true;
    if (this.sim.screen === 'playing') this.cb.onPauseForModal(true);
  }

  private populateGlossary(): void {
    const list = this.el('glossary-list');
    list.innerHTML = '';
    for (const c of GLOSSARY_CONCEPTS) {
      const div = document.createElement('div');
      div.className = 'glossary-entry';
      div.innerHTML = `
        <div class="glossary-term">${c.term}</div>
        <div class="glossary-def">${c.plainDefinition}</div>
        <div class="glossary-def" style="color:var(--cyan); margin-top:4px; font-size:12.5px;">${c.realWorldConnection}</div>
      `;
      list.appendChild(div);
    }
  }

  public openDiagnosticPuzzle(): void {
    if (!this.sim.flare.sensorsOffline) return;
    const kinds: PuzzleKind[] = ['frequency', 'nodes', 'antenna'];
    const kind = kinds[this.puzzleCounter % kinds.length];
    this.puzzleCounter += 1;

    this.modalOpen = true;
    this.cb.onPauseForModal(true);
    this.puzzleModal.classList.remove('hidden');

    const title = this.el('puzzle-title');
    const desc = this.el('puzzle-desc');
    const content = this.el('puzzle-content');
    content.innerHTML = '';

    if (kind === 'frequency') {
      title.textContent = 'Radio Frequency Calibration';
      desc.textContent =
        'The solar flare shifted our telemetry receiver. Tune the amber carrier wave into the green target band to restore orbit prediction!';
      const targetMin = 56;
      const targetMax = 76;
      let current = 22;

      const bar = document.createElement('div');
      bar.className = 'freq-bar';
      const targetEl = document.createElement('div');
      targetEl.className = 'freq-target';
      targetEl.style.left = `${targetMin}%`;
      targetEl.style.width = `${targetMax - targetMin}%`;
      const cursorEl = document.createElement('div');
      cursorEl.className = 'freq-cursor';
      cursorEl.style.left = `${current}%`;
      bar.appendChild(targetEl);
      bar.appendChild(cursorEl);

      const readout = document.createElement('div');
      readout.style.fontFamily = 'var(--font-mono)';
      readout.style.fontSize = '13px';
      readout.style.textAlign = 'center';
      readout.textContent = `Carrier: ${current} MHz  |  Target: ${targetMin}–${targetMax} MHz`;

      const controls = document.createElement('div');
      controls.style.display = 'flex';
      controls.style.gap = '8px';
      controls.style.justifyContent = 'center';

      const shift = (delta: number) => {
        this.sound.play('ui_click');
        current = Math.max(5, Math.min(95, current + delta));
        cursorEl.style.left = `${current}%`;
        readout.textContent = `Carrier: ${current} MHz  |  Target: ${targetMin}–${targetMax} MHz`;
      };

      const btnDown = document.createElement('button');
      btnDown.className = 'btn btn-sm';
      btnDown.textContent = '-12 MHz';
      btnDown.onclick = () => shift(-12);

      const btnUp = document.createElement('button');
      btnUp.className = 'btn btn-sm';
      btnUp.textContent = '+15 MHz';
      btnUp.onclick = () => shift(15);

      const btnLock = document.createElement('button');
      btnLock.className = 'btn btn-sm btn-emerald';
      btnLock.textContent = 'Lock Signal';
      btnLock.onclick = () => {
        if (current >= targetMin && current <= targetMax) {
          this.completePuzzle();
        } else {
          this.sound.play('puzzle_fail');
          this.showToast('Adjust carrier into the green band first!', 'warn', 1800);
        }
      };

      controls.append(btnDown, btnUp, btnLock);
      content.append(bar, readout, controls);
    } else if (kind === 'nodes') {
      title.textContent = 'Power Bus Routing';
      desc.textContent =
        'Solar radiation tripped the observatory relays. Toggle all 3 sensor power buses to ONLINE to reboot orbital tracking.';
      const states = [false, true, false];
      const names = ['GYRO-A', 'OPTIC-B', 'NAV-C'];

      const grid = document.createElement('div');
      grid.className = 'node-grid';

      const renderNodes = () => {
        grid.innerHTML = '';
        states.forEach((on, i) => {
          const b = document.createElement('button');
          b.className = `power-node${on ? ' on' : ''}`;
          b.innerHTML = `<span>${names[i]}</span><span style="font-size:11px;">${on ? 'ONLINE' : 'OFFLINE'}</span>`;
          b.onclick = () => {
            this.sound.play('ui_click');
            states[i] = !states[i];
            renderNodes();
            if (states.every(Boolean)) {
              this.completePuzzle();
            }
          };
          grid.appendChild(b);
        });
      };

      renderNodes();
      content.appendChild(grid);
    } else {
      title.textContent = 'Deep-Space Antenna Alignment';
      desc.textContent =
        'Re-align the dish azimuth to 180° (pointing away from the solar flare) so our orbital computer clears static.';
      let deg = 90;
      const readout = document.createElement('div');
      readout.style.fontFamily = 'var(--font-mono)';
      readout.style.fontSize = '18px';
      readout.style.textAlign = 'center';
      readout.style.color = 'var(--amber)';
      readout.textContent = `Dish Azimuth: ${deg}°  (Target: 180°)`;

      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.gap = '8px';
      row.style.justifyContent = 'center';

      const rotate = (d: number) => {
        this.sound.play('ui_click');
        deg = (deg + d + 360) % 360;
        readout.textContent = `Dish Azimuth: ${deg}°  (Target: 180°)`;
        if (deg === 180) {
          this.completePuzzle();
        }
      };

      const b1 = document.createElement('button');
      b1.className = 'btn btn-sm';
      b1.textContent = '↺ -45°';
      b1.onclick = () => rotate(-45);

      const b2 = document.createElement('button');
      b2.className = 'btn btn-sm';
      b2.textContent = '↻ +45°';
      b2.onclick = () => rotate(45);

      row.append(b1, b2);
      content.append(readout, row);
    }
  }

  private completePuzzle(): void {
    this.sound.play('puzzle_ok');
    this.puzzleModal.classList.add('hidden');
    this.modalOpen = false;
    this.cb.onSolvePuzzle();
    if (this.sim.screen === 'playing') {
      this.cb.onPauseForModal(false);
    }
  }

  public isModalOpen(): boolean {
    return this.modalOpen;
  }
}
