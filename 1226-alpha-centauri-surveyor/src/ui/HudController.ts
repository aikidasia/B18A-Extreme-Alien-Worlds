import {
  getMasteryRank,
  GLOSSARY,
  MISSIONS,
  ORBIT_TOOLS,
  PLANET_TYPES,
  TUTORIAL_STEPS,
} from '../astronomyData';
import { OrreryAudio } from '../audio';
import { OrreryScene } from '../scenes/OrreryScene';
import { SkyViewRenderer } from '../skyView';
import { saveMasteryData } from '../storage';
import {
  GlossaryKey,
  MasterySaveData,
  PlanetTypeId,
  PlottedPlanet,
  ToolId,
} from '../types';

export class HudController {
  private scene: OrreryScene;
  private audio: OrreryAudio;
  public mastery: MasterySaveData;

  private titleOverlay: HTMLElement;
  private uiRoot: HTMLElement;
  private hudRank: HTMLElement;
  private hudXpFill: HTMLElement;
  private hudYear: HTMLElement;
  private hudMissionText: HTMLElement;
  private btnViewToggle: HTMLButtonElement;
  private btnSpeedToggle: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private flareAlert: HTMLElement;
  private glossaryPopup: HTMLElement;
  private popupTitle: HTMLElement;
  private popupBody: HTMLElement;
  private popupNote: HTMLElement;

  private dockContent: HTMLElement;
  private btnToggleDock: HTMLButtonElement;
  private tabOrbit: HTMLButtonElement;
  private tabFlyby: HTMLButtonElement;
  private tabMastery: HTMLButtonElement;
  private panelOrbit: HTMLElement;
  private panelFlyby: HTMLElement;
  private panelMastery: HTMLElement;

  private btnHostA: HTMLButtonElement;
  private btnHostB: HTMLButtonElement;
  private orbitStatusChip: HTMLElement;
  private sliderRadius: HTMLInputElement;
  private sliderEcc: HTMLInputElement;
  private valRadius: HTMLElement;
  private valEcc: HTMLElement;
  private planetBtns: Record<PlanetTypeId, HTMLButtonElement>;

  private btnRouteBinary: HTMLButtonElement;
  private btnRouteGrand: HTMLButtonElement;
  private toolBtns: Record<ToolId, HTMLButtonElement>;
  private flybyTelemetry: HTMLElement;
  private flareForecast: HTMLElement;
  private missionCardList: HTMLElement;

  private tutorialModal: HTMLElement;
  private tutTitle: HTMLElement;
  private tutSteps: HTMLElement;
  private tutBody: HTMLElement;
  private tutTip: HTMLElement;
  private btnTutPrev: HTMLButtonElement;
  private btnTutNext: HTMLButtonElement;
  private tutorialStepIndex = 0;

  private skyModal: HTMLElement;
  private skyRenderer: SkyViewRenderer;
  private skyTimeSlider: HTMLInputElement;
  private skyTimeVal: HTMLElement;
  private btnSkyPlay: HTMLButtonElement;
  private skyHostStat: HTMLElement;
  private skyCompStat: HTMLElement;
  private skyNightStat: HTMLElement;
  private skyExplainer: HTMLElement;
  private skyModalTitle: HTMLElement;
  private skyPlaying = true;
  private skyLocalHour = 13.8;
  private skyRafId = 0;

  private glossaryModal: HTMLElement;
  private glossaryList: HTMLElement;

  private dockCollapsed = false;
  private popupTimer: number | null = null;

  constructor(scene: OrreryScene, audio: OrreryAudio, initialMastery: MasterySaveData) {
    this.scene = scene;
    this.audio = audio;
    this.mastery = initialMastery;

    const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
    this.titleOverlay = $('title-overlay');
    this.uiRoot = $('ui-root');
    this.hudRank = $('hud-rank');
    this.hudXpFill = $('hud-xp-fill');
    this.hudYear = $('hud-year');
    this.hudMissionText = $('hud-mission-text');
    this.btnViewToggle = $('btn-view-toggle');
    this.btnSpeedToggle = $('btn-speed-toggle');
    this.btnMute = $('btn-mute');

    this.flareAlert = $('flare-alert');
    this.glossaryPopup = $('glossary-popup');
    this.popupTitle = $('popup-term-title');
    this.popupBody = $('popup-term-body');
    this.popupNote = $('popup-term-note');

    this.dockContent = $('dock-content');
    this.btnToggleDock = $('btn-toggle-dock');
    this.tabOrbit = $('tab-orbit');
    this.tabFlyby = $('tab-flyby');
    this.tabMastery = $('tab-mastery');
    this.panelOrbit = $('panel-orbit');
    this.panelFlyby = $('panel-flyby');
    this.panelMastery = $('panel-mastery');

    this.btnHostA = $('btn-host-a');
    this.btnHostB = $('btn-host-b');
    this.orbitStatusChip = $('orbit-status-chip');
    this.sliderRadius = $('slider-radius');
    this.sliderEcc = $('slider-ecc');
    this.valRadius = $('val-radius');
    this.valEcc = $('val-ecc');
    this.planetBtns = {
      terrestrial: $('btn-planet-terrestrial'),
      superearth: $('btn-planet-superearth'),
      iceworld: $('btn-planet-iceworld'),
    };

    this.btnRouteBinary = $('btn-route-binary');
    this.btnRouteGrand = $('btn-route-grand');
    this.toolBtns = {
      standard: $('btn-tool-standard'),
      slingshot: $('btn-tool-slingshot'),
      solarsail: $('btn-tool-solarsail'),
    };
    this.flybyTelemetry = $('flyby-telemetry');
    this.flareForecast = $('flare-forecast');
    this.missionCardList = $('mission-card-list');

    this.tutorialModal = $('tutorial-card');
    this.tutTitle = $('tut-title');
    this.tutSteps = $('tut-steps');
    this.tutBody = $('tut-body');
    this.tutTip = $('tut-tip');
    this.btnTutPrev = $('btn-tut-prev');
    this.btnTutNext = $('btn-tut-next');

    this.skyModal = $('skyview-modal');
    this.skyRenderer = new SkyViewRenderer($<HTMLCanvasElement>('skyview-canvas'));
    this.skyTimeSlider = $('sky-time-slider');
    this.skyTimeVal = $('sky-time-val');
    this.btnSkyPlay = $('btn-sky-play');
    this.skyHostStat = $('sky-host-stat');
    this.skyCompStat = $('sky-comp-stat');
    this.skyNightStat = $('sky-night-stat');
    this.skyExplainer = $('sky-explainer');
    this.skyModalTitle = $('sky-modal-title');

    this.glossaryModal = $('glossary-modal');
    this.glossaryList = $('glossary-list');

    this.bindEvents();
    this.refreshUI();
  }

  private bindEvents(): void {
    const $ = (id: string) => document.getElementById(id);

    $('btn-start-game')?.addEventListener('click', () => this.startGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) this.startGame();
    });

    this.btnViewToggle.addEventListener('click', () => {
      this.audio.play('click');
      const next = this.scene.viewScale === 'binary' ? 'system' : 'binary';
      this.scene.setViewScale(next);
      this.refreshUI();
    });

    this.btnSpeedToggle.addEventListener('click', () => {
      this.audio.play('click');
      const speeds = [1, 3, 0];
      const idx = speeds.indexOf(this.scene.timeScale);
      this.scene.timeScale = speeds[(idx + 1) % speeds.length];
      this.refreshUI();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'Audio';
      this.btnMute.classList.toggle('active', !muted);
    });

    $('btn-open-glossary')?.addEventListener('click', () => {
      this.audio.play('click');
      this.openGlossaryModal();
    });
    $('btn-close-glossary')?.addEventListener('click', () => {
      this.audio.play('click');
      this.glossaryModal.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
    });

    $('btn-open-tutorial')?.addEventListener('click', () => {
      this.audio.play('click');
      this.openTutorial(0);
    });
    $('btn-tut-skip')?.addEventListener('click', () => this.closeTutorial());
    this.btnTutPrev.addEventListener('click', () => {
      this.audio.play('click');
      if (this.tutorialStepIndex > 0) this.openTutorial(this.tutorialStepIndex - 1);
    });
    this.btnTutNext.addEventListener('click', () => {
      this.audio.play('click');
      if (this.tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
        this.openTutorial(this.tutorialStepIndex + 1);
      } else {
        this.closeTutorial();
      }
    });

    $('btn-dismiss-popup')?.addEventListener('click', () => {
      this.audio.play('click');
      this.glossaryPopup.classList.add('hidden');
    });

    // Dock tabs
    this.tabOrbit.addEventListener('click', () => this.setTab('orbit'));
    this.tabFlyby.addEventListener('click', () => this.setTab('flyby'));
    this.tabMastery.addEventListener('click', () => this.setTab('mastery'));

    this.btnToggleDock.addEventListener('click', () => {
      this.audio.play('click');
      this.dockCollapsed = !this.dockCollapsed;
      this.dockContent.classList.toggle('hidden', this.dockCollapsed);
      this.btnToggleDock.textContent = this.dockCollapsed ? 'Show' : 'Hide';
    });

    // Orbit controls
    this.btnHostA.addEventListener('click', () => {
      this.audio.play('click');
      this.scene.draftHost = 'A';
      this.scene.draftRadiusAU = 1.25;
      this.refreshUI();
    });
    this.btnHostB.addEventListener('click', () => {
      this.audio.play('click');
      this.scene.draftHost = 'B';
      this.scene.draftRadiusAU = 0.8;
      this.refreshUI();
    });

    (['terrestrial', 'superearth', 'iceworld'] as PlanetTypeId[]).forEach((pt) => {
      this.planetBtns[pt].addEventListener('click', () => {
        if (this.mastery.xp < PLANET_TYPES[pt].unlockXP) {
          this.audio.play('warn');
          return;
        }
        this.audio.play('click');
        this.scene.draftPlanetType = pt;
        this.refreshUI();
      });
    });

    this.sliderRadius.addEventListener('input', () => {
      this.scene.draftRadiusAU = parseFloat(this.sliderRadius.value);
      this.refreshUI();
    });
    this.sliderEcc.addEventListener('input', () => {
      this.scene.draftEccentricity = parseFloat(this.sliderEcc.value);
      this.refreshUI();
    });

    $('btn-deploy-planet')?.addEventListener('click', () => {
      this.scene.deployDraftPlanet();
      this.refreshUI();
    });

    $('btn-open-skyview')?.addEventListener('click', () => this.openSkyView());
    $('btn-quick-skyview')?.addEventListener('click', () => this.openSkyView());
    $('btn-close-skyview')?.addEventListener('click', () => this.closeSkyView());

    this.skyTimeSlider.addEventListener('input', () => {
      this.skyLocalHour = parseFloat(this.skyTimeSlider.value);
      this.skyPlaying = false;
      this.btnSkyPlay.textContent = 'Play Day Cycle';
      this.btnSkyPlay.classList.remove('active');
      this.renderSkyFrame();
    });

    this.btnSkyPlay.addEventListener('click', () => {
      this.audio.play('click');
      this.skyPlaying = !this.skyPlaying;
      this.btnSkyPlay.textContent = this.skyPlaying ? 'Pause Day Cycle' : 'Play Day Cycle';
      this.btnSkyPlay.classList.toggle('active', this.skyPlaying);
    });

    // Flyby controls
    this.btnRouteBinary.addEventListener('click', () => {
      this.audio.play('click');
      this.scene.draftRoute = 'binary';
      this.refreshUI();
    });
    this.btnRouteGrand.addEventListener('click', () => {
      this.audio.play('click');
      this.scene.draftRoute = 'grand';
      this.scene.setViewScale('system');
      this.refreshUI();
    });

    (['standard', 'slingshot', 'solarsail'] as ToolId[]).forEach((tool) => {
      this.toolBtns[tool].addEventListener('click', () => {
        if (this.mastery.xp < ORBIT_TOOLS[tool].unlockXP) {
          this.audio.play('warn');
          return;
        }
        this.audio.play('click');
        this.scene.draftTool = tool;
        this.refreshUI();
      });
    });

    $('btn-launch-probe')?.addEventListener('click', () => {
      this.scene.launchProbe();
      this.refreshUI();
    });

    const triggerShield = () => {
      this.scene.activatePulseShield();
      this.refreshUI();
    };
    $('btn-shield-probe')?.addEventListener('click', triggerShield);
    $('btn-pulse-shield')?.addEventListener('click', triggerShield);
  }

  public startGame(): void {
    if (this.scene.isPlaying) return;
    this.audio.unlockAndStartBgm();
    this.audio.play('chime');
    this.scene.isPlaying = true;
    this.titleOverlay.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');

    if (!this.mastery.tutorialDone) {
      this.openTutorial(0);
    } else {
      this.triggerGlossary('barycenter');
    }
    this.refreshUI();
  }

  public setTab(tab: 'orbit' | 'flyby' | 'mastery'): void {
    this.audio.play('click');
    this.scene.activeTab = tab;
    this.dockCollapsed = false;
    this.dockContent.classList.remove('hidden');
    this.btnToggleDock.textContent = 'Hide';
    this.tabOrbit.classList.toggle('active', tab === 'orbit');
    this.tabFlyby.classList.toggle('active', tab === 'flyby');
    this.tabMastery.classList.toggle('active', tab === 'mastery');
    this.panelOrbit.classList.toggle('hidden', tab !== 'orbit');
    this.panelFlyby.classList.toggle('hidden', tab !== 'flyby');
    this.panelMastery.classList.toggle('hidden', tab !== 'mastery');
    if (tab === 'flyby') {
      this.triggerGlossary('delta_v');
    }
    this.refreshUI();
  }

  public openTutorial(step: number): void {
    this.tutorialStepIndex = step;
    const item = TUTORIAL_STEPS[step];
    this.tutTitle.textContent = item.title;
    this.tutBody.textContent = item.body;
    this.tutTip.textContent = item.tip;
    this.tutSteps.innerHTML = TUTORIAL_STEPS.map(
      (_, i) =>
        `<div class="step-pill ${i < step ? 'done' : i === step ? 'current' : ''}"></div>`,
    ).join('');
    this.btnTutPrev.disabled = step === 0;
    this.btnTutNext.textContent =
      step === TUTORIAL_STEPS.length - 1 ? 'Start Exploring!' : 'Next Step';
    this.glossaryPopup.classList.add('hidden');
    if (window.innerHeight < 540) {
      this.dockCollapsed = true;
      this.dockContent.classList.add('hidden');
      this.btnToggleDock.textContent = 'Show';
    }
    this.tutorialModal.classList.remove('hidden');
  }

  private closeTutorial(): void {
    this.audio.play('click');
    this.tutorialModal.classList.add('hidden');
    if (this.dockCollapsed) {
      this.dockCollapsed = false;
      this.dockContent.classList.remove('hidden');
      this.btnToggleDock.textContent = 'Hide';
    }
    if (!this.mastery.tutorialDone) {
      this.mastery.tutorialDone = true;
      void saveMasteryData(this.mastery);
      this.triggerGlossary('barycenter');
    }
  }

  public triggerGlossary(key: GlossaryKey, force = false): void {
    if (!force && this.mastery.discoveredTerms.includes(key)) return;
    if (!this.mastery.discoveredTerms.includes(key)) {
      this.mastery.discoveredTerms.push(key);
      void saveMasteryData(this.mastery);
    }
    if (!this.tutorialModal.classList.contains('hidden')) return;
    const term = GLOSSARY[key];
    this.popupTitle.textContent = term.title;
    this.popupBody.textContent = term.plainDefinition;
    this.popupNote.textContent = `Real-World Connection: ${term.realWorldNote}`;
    this.glossaryPopup.classList.remove('hidden');
    this.audio.play('chime', 0.55);

    if (this.popupTimer !== null) window.clearTimeout(this.popupTimer);
    this.popupTimer = window.setTimeout(() => {
      this.glossaryPopup.classList.add('hidden');
    }, 10500);
  }

  public openGlossaryModal(): void {
    const keys = Object.keys(GLOSSARY) as GlossaryKey[];
    this.glossaryList.innerHTML = keys
      .map((k) => {
        const t = GLOSSARY[k];
        return `<div class="glossary-item">
          <h4>${t.title}</h4>
          <p>${t.plainDefinition}</p>
          <small>Real-World Science: ${t.realWorldNote}</small>
        </div>`;
      })
      .join('');
    this.uiRoot.classList.add('hidden');
    this.glossaryModal.classList.remove('hidden');
  }

  public openSkyView(): void {
    this.audio.play('chime');
    this.triggerGlossary('twin_beacons');
    this.mastery.skyViewsOpenedCount += 1;
    this.completeMission('open_sky_view');
    this.uiRoot.classList.add('hidden');
    this.skyModal.classList.remove('hidden');
    this.renderSkyFrame();
    this.startSkyLoop();
  }

  private closeSkyView(): void {
    this.audio.play('click');
    this.skyModal.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');
    if (this.skyRafId) {
      cancelAnimationFrame(this.skyRafId);
      this.skyRafId = 0;
    }
  }

  private startSkyLoop(): void {
    if (this.skyRafId) cancelAnimationFrame(this.skyRafId);
    const tick = () => {
      if (this.skyModal.classList.contains('hidden')) return;
      if (this.skyPlaying) {
        this.skyLocalHour = (this.skyLocalHour + 0.045) % 24;
        this.skyTimeSlider.value = this.skyLocalHour.toFixed(1);
      }
      this.renderSkyFrame();
      this.skyRafId = requestAnimationFrame(tick);
    };
    this.skyRafId = requestAnimationFrame(tick);
  }

  private renderSkyFrame(): void {
    const targetPlanet: PlottedPlanet =
      this.scene.planets[this.scene.planets.length - 1] ?? {
        id: 'preview',
        name: `Preview World (${this.scene.draftHost === 'A' ? 'Rigil Kentaurus' : 'Toliman'})`,
        host: this.scene.draftHost,
        planetType: this.scene.draftPlanetType,
        semiMajorAU: this.scene.draftRadiusAU,
        eccentricity: this.scene.draftEccentricity,
        angleRad: 0,
        stability: this.scene.getDraftStability(),
        angularSpeed: 1,
      };

    this.skyModalTitle.textContent = `Twin-Beacon Sky · ${targetPlanet.name}`;
    const hrs = Math.floor(this.skyLocalHour);
    const mins = Math.floor((this.skyLocalHour - hrs) * 60);
    this.skyTimeVal.textContent = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')} Local`;

    const stats = this.skyRenderer.render(
      targetPlanet,
      this.skyLocalHour,
      this.scene.binaryPhaseRad,
    );
    this.skyHostStat.textContent = stats.hostLabel;
    this.skyCompStat.textContent = stats.companionLabel;
    this.skyNightStat.textContent = stats.nightBrightnessLabel;
    this.skyExplainer.textContent = stats.explainer;
  }

  public addXp(amount: number): void {
    const prevRank = getMasteryRank(this.mastery.xp).rank;
    this.mastery.xp += amount;
    const newRank = getMasteryRank(this.mastery.xp).rank;
    if (newRank !== prevRank) {
      this.audio.play('mastery');
    }
    void saveMasteryData(this.mastery);
    this.refreshUI();
  }

  public completeMission(id: string): void {
    if (this.mastery.completedMissions.includes(id)) return;
    const def = MISSIONS.find((m) => m.id === id);
    if (!def) return;
    this.mastery.completedMissions.push(id);
    this.addXp(def.xpReward);
    this.audio.play('mastery');
  }

  public handlePlanetDeployed(pl: PlottedPlanet): void {
    this.mastery.planetsPlottedCount += 1;
    this.addXp(pl.stability === 'habitable' ? 35 : 20);
    if (pl.host === 'A' && pl.stability === 'habitable') {
      this.completeMission('plot_cen_a');
    }
    if (pl.host === 'B') {
      this.completeMission('plot_cen_b');
    }
    this.refreshUI();
  }

  public handleProbeCompleted(route: 'binary' | 'grand'): void {
    this.mastery.flybysCompletedCount += 1;
    this.addXp(route === 'grand' ? 50 : 30);
    if (route === 'binary') this.completeMission('flyby_binary');
    if (route === 'grand') this.completeMission('flyby_grand');
    this.refreshUI();
  }

  public handleFlareShielded(): void {
    this.mastery.flaresShieldedCount += 1;
    this.addXp(30);
    this.completeMission('survive_flare');
    this.refreshUI();
  }

  public refreshUI(): void {
    const { rank, pct } = getMasteryRank(this.mastery.xp);
    this.hudRank.textContent = `${rank} · ${this.mastery.xp} XP`;
    this.hudXpFill.style.width = `${Math.min(100, Math.round(pct))}%`;
    this.hudYear.textContent = `Yr ${this.scene.year.toFixed(1)}`;

    this.btnViewToggle.textContent =
      this.scene.viewScale === 'binary' ? 'Full System' : 'Inner Binary';
    this.btnViewToggle.classList.toggle('active', this.scene.viewScale === 'system');
    this.btnSpeedToggle.textContent =
      this.scene.timeScale === 0 ? 'Paused' : `${this.scene.timeScale}×`;

    // Next incomplete mission banner
    const nextMission = MISSIONS.find((m) => !this.mastery.completedMissions.includes(m.id));
    this.hudMissionText.innerHTML = nextMission
      ? `<strong>Goal:</strong> ${nextMission.description}`
      : `<strong>All Missions Complete!</strong> You mastered Alpha Centauri!`;

    // Flare alert visibility
    const hasActiveFlare = this.scene.flares.length > 0 || this.scene.flareWarningTimer > 0;
    this.flareAlert.classList.toggle('hidden', !hasActiveFlare);

    // Orbit controls sync
    this.btnHostA.classList.toggle('active', this.scene.draftHost === 'A');
    this.btnHostB.classList.toggle('active', this.scene.draftHost === 'B');
    this.sliderRadius.value = this.scene.draftRadiusAU.toFixed(2);
    this.sliderEcc.value = this.scene.draftEccentricity.toFixed(2);
    this.valRadius.textContent = `${this.scene.draftRadiusAU.toFixed(2)} AU`;
    this.valEcc.textContent = this.scene.draftEccentricity.toFixed(2);

    const stab = this.scene.getDraftStability();
    this.orbitStatusChip.className = `status-chip ${
      stab === 'habitable'
        ? 'status-stable'
        : stab === 'safe'
          ? 'status-warn'
          : 'status-danger'
    }`;
    this.orbitStatusChip.textContent =
      stab === 'habitable'
        ? 'Habitable S-Type'
        : stab === 'safe'
          ? 'Safe S-Type Orbit'
          : 'Unstable! Too Close to Partner';

    // Planet unlock buttons
    (['terrestrial', 'superearth', 'iceworld'] as PlanetTypeId[]).forEach((pt) => {
      const spec = PLANET_TYPES[pt];
      const unlocked = this.mastery.xp >= spec.unlockXP;
      const btn = this.planetBtns[pt];
      btn.classList.toggle('locked', !unlocked);
      btn.classList.toggle('active', unlocked && this.scene.draftPlanetType === pt);
      btn.textContent = unlocked ? spec.label : `${spec.label} (${spec.unlockXP} XP)`;
    });

    // Flyby controls sync
    this.btnRouteBinary.classList.toggle('active', this.scene.draftRoute === 'binary');
    this.btnRouteGrand.classList.toggle('active', this.scene.draftRoute === 'grand');

    (['standard', 'slingshot', 'solarsail'] as ToolId[]).forEach((t) => {
      const spec = ORBIT_TOOLS[t];
      const unlocked = this.mastery.xp >= spec.unlockXP;
      const btn = this.toolBtns[t];
      btn.classList.toggle('locked', !unlocked);
      btn.classList.toggle('active', unlocked && this.scene.draftTool === t);
      btn.textContent = unlocked ? spec.label : `${spec.label} (${spec.unlockXP} XP)`;
    });

    const activeTool = ORBIT_TOOLS[this.scene.draftTool];
    this.flybyTelemetry.textContent = `Speed: ${activeTool.speedC}c · Δv: ${activeTool.deltaV} km/s`;
    this.flareForecast.className = `status-chip ${
      hasActiveFlare ? 'status-danger' : 'status-stable'
    }`;
    this.flareForecast.textContent = hasActiveFlare
      ? 'Proxima Flare: ACTIVE!'
      : 'Proxima Flare: Calm';

    // Missions list
    this.missionCardList.innerHTML = MISSIONS.map((m) => {
      const done = this.mastery.completedMissions.includes(m.id);
      return `<div class="mission-item ${done ? 'done' : ''}">
        <div>
          <strong>${done ? '✓ ' : ''}${m.title}</strong><br />
          <span style="color:#c7c1d6;font-size:12px;">${m.description}</span>
        </div>
        <span style="color:${done ? '#44e5a0' : '#ffca57'};font-weight:700;white-space:nowrap;">+${m.xpReward} XP</span>
      </div>`;
    }).join('');
  }
}
