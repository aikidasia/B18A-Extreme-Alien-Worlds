import {
  CONCEPT_POPUPS,
  DISCOVERY_LOGS,
  MEDALS,
  MISSIONS,
  TUTORIAL_STEPS,
} from './content';
import { ClimateSimulation } from './simulation';
import { ClimateControls, SaveProgress, SimOutcome } from './types';

export interface UiHandlers {
  onStart: () => void;
  onSliderChange: (partial: Partial<ClimateControls>, norm: number) => void;
  onTutorialNext: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onConceptDismiss: () => void;
  onSelectMission: (missionId: string) => void;
  onRetryMission: () => void;
  onLogsOpen: (open: boolean) => void;
  onButtonClick: () => void;
}

type ArchiveTab = 'worlds' | 'medals' | 'logs' | 'glossary';

export class GameUI {
  private titleOverlay = document.getElementById('title-overlay')!;
  private uiRoot = document.getElementById('ui-root')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnTitleMute = document.getElementById('btn-title-mute') as HTMLButtonElement;

  private hudMissionName = document.getElementById('hud-mission-name')!;
  private hudMissionBadge = document.getElementById('hud-mission-badge')!;
  private hudStabilityText = document.getElementById('hud-stability-text')!;
  private hudStabilityFill = document.getElementById('hud-stability-fill')!;
  private hudMedalCount = document.getElementById('hud-medal-count')!;

  private btnLogs = document.getElementById('btn-logs') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private eventBanner = document.getElementById('event-banner')!;
  private eventBannerText = document.getElementById('event-banner-text')!;

  private valHab = document.getElementById('val-habitability')!;
  private barHab = document.getElementById('bar-habitability')!;
  private valTwilight = document.getElementById('val-twilight-temp')!;
  private barTwilight = document.getElementById('bar-twilight-temp')!;
  private valDayNight = document.getElementById('val-day-night')!;
  private barDayNight = document.getElementById('bar-day-night')!;
  private valAtmos = document.getElementById('val-atmos')!;
  private barAtmos = document.getElementById('bar-atmos')!;

  private tutorialCard = document.getElementById('tutorial-card')!;
  private tutStepLabel = document.getElementById('tut-step-label')!;
  private tutStepBody = document.getElementById('tut-step-body')!;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

  private cardOcean = document.getElementById('card-ocean')!;
  private cardClouds = document.getElementById('card-clouds')!;
  private cardGreenhouse = document.getElementById('card-greenhouse')!;

  private sliderOcean = document.getElementById('slider-ocean') as HTMLInputElement;
  private sliderClouds = document.getElementById('slider-clouds') as HTMLInputElement;
  private sliderGreenhouse = document.getElementById('slider-greenhouse') as HTMLInputElement;
  private outOcean = document.getElementById('out-ocean')!;
  private outClouds = document.getElementById('out-clouds')!;
  private outGreenhouse = document.getElementById('out-greenhouse')!;
  private hintGreenhouse = document.getElementById('hint-greenhouse')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptKicker = document.getElementById('concept-kicker')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptVocab = document.getElementById('concept-vocab')!;
  private conceptRealWorld = document.getElementById('concept-realworld')!;
  private btnConceptOk = document.getElementById('btn-concept-ok') as HTMLButtonElement;

  private outcomeModal = document.getElementById('outcome-modal')!;
  private outcomeKicker = document.getElementById('outcome-kicker')!;
  private outcomeTitle = document.getElementById('outcome-title')!;
  private outcomeMedalBox = document.getElementById('outcome-medal-box')!;
  private outcomeMedalIcon = document.getElementById('outcome-medal-icon')!;
  private outcomeMedalName = document.getElementById('outcome-medal-name')!;
  private outcomeMedalDesc = document.getElementById('outcome-medal-desc')!;
  private outcomeBody = document.getElementById('outcome-body')!;
  private outcomeScience = document.getElementById('outcome-science')!;
  private btnOutcomeSecondary = document.getElementById('btn-outcome-secondary') as HTMLButtonElement;
  private btnOutcomePrimary = document.getElementById('btn-outcome-primary') as HTMLButtonElement;

  private logsModal = document.getElementById('logs-modal')!;
  private logsContent = document.getElementById('logs-content')!;
  private btnLogsClose = document.getElementById('btn-logs-close') as HTMLButtonElement;
  private tabBtns: Record<ArchiveTab, HTMLButtonElement> = {
    worlds: document.getElementById('tab-worlds') as HTMLButtonElement,
    medals: document.getElementById('tab-medals') as HTMLButtonElement,
    logs: document.getElementById('tab-logs') as HTMLButtonElement,
    glossary: document.getElementById('tab-glossary') as HTMLButtonElement,
  };

  private activeTab: ArchiveTab = 'worlds';
  private handlers: UiHandlers;
  private currentOutcome: SimOutcome | null = null;
  private lastSim: ClimateSimulation | null = null;
  private lastSave: SaveProgress | null = null;

  constructor(handlers: UiHandlers) {
    this.handlers = handlers;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.handlers.onStart());
    this.btnTitleMute.addEventListener('click', () => this.handlers.onToggleMute());

    this.sliderOcean.addEventListener('input', () => {
      const val = Number(this.sliderOcean.value);
      this.handlers.onSliderChange({ oceanCurrents: val }, val / 100);
    });
    this.sliderClouds.addEventListener('input', () => {
      const val = Number(this.sliderClouds.value);
      this.handlers.onSliderChange({ cloudAlbedo: val }, val / 100);
    });
    this.sliderGreenhouse.addEventListener('input', () => {
      const val = Number(this.sliderGreenhouse.value);
      this.handlers.onSliderChange({ greenhouse: val }, val / 100);
    });

    this.btnTutNext.addEventListener('click', () => {
      this.handlers.onButtonClick();
      this.handlers.onTutorialNext();
    });

    this.btnPause.addEventListener('click', () => {
      this.handlers.onButtonClick();
      this.handlers.onTogglePause();
    });

    this.btnMute.addEventListener('click', () => this.handlers.onToggleMute());

    this.btnLogs.addEventListener('click', () => {
      this.handlers.onButtonClick();
      this.openArchive('worlds');
    });

    this.btnLogsClose.addEventListener('click', () => {
      this.handlers.onButtonClick();
      this.closeArchive();
    });

    this.btnConceptOk.addEventListener('click', () => {
      this.handlers.onButtonClick();
      this.hideConceptPopup();
      this.handlers.onConceptDismiss();
    });

    this.btnOutcomePrimary.addEventListener('click', () => {
      this.handlers.onButtonClick();
      const out = this.currentOutcome;
      this.hideOutcomeModal();
      if (out?.type === 'victory') {
        const curIdx = MISSIONS.findIndex((m) => m.id === out.missionId);
        const nextMission = MISSIONS[(curIdx + 1) % MISSIONS.length];
        this.handlers.onSelectMission(nextMission.id);
      } else {
        this.handlers.onRetryMission();
      }
    });

    this.btnOutcomeSecondary.addEventListener('click', () => {
      this.handlers.onButtonClick();
      this.hideOutcomeModal();
      this.openArchive('logs');
    });

    (Object.keys(this.tabBtns) as ArchiveTab[]).forEach((tab) => {
      this.tabBtns[tab].addEventListener('click', () => {
        this.handlers.onButtonClick();
        this.activeTab = tab;
        this.renderArchiveContent();
      });
    });
  }

  setScreen(screen: 'title' | 'playing'): void {
    if (screen === 'title') {
      this.titleOverlay.classList.remove('hidden');
      this.uiRoot.classList.add('hidden');
    } else {
      this.titleOverlay.classList.add('hidden');
      this.uiRoot.classList.remove('hidden');
    }
  }

  setMutedLabel(muted: boolean): void {
    this.btnTitleMute.textContent = muted ? 'Audio: Off' : 'Audio: On';
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  setPausedLabel(paused: boolean): void {
    this.btnPause.textContent = paused ? 'Resume' : 'Pause';
  }

  syncMissionControls(sim: ClimateSimulation): void {
    this.hudMissionName.textContent = sim.mission.name;
    this.hudMissionBadge.textContent = `MISSION ${sim.mission.index + 1}/${MISSIONS.length}`;

    this.sliderOcean.value = String(sim.controls.oceanCurrents);
    this.sliderClouds.value = String(sim.controls.cloudAlbedo);
    this.sliderGreenhouse.value = String(sim.controls.greenhouse);

    this.outOcean.textContent = `${sim.controls.oceanCurrents}%`;
    this.outClouds.textContent = `${sim.controls.cloudAlbedo}%`;

    if (sim.mission.greenhouseUnlocked) {
      this.cardGreenhouse.classList.remove('locked');
      this.sliderGreenhouse.disabled = false;
      this.outGreenhouse.textContent = `${sim.controls.greenhouse}%`;
      this.hintGreenhouse.textContent = 'Traps twilight warmth; too high causes runaway heat.';
    } else {
      this.cardGreenhouse.classList.add('locked');
      this.sliderGreenhouse.disabled = true;
      this.outGreenhouse.textContent = `Auto (${sim.controls.greenhouse}%)`;
      this.hintGreenhouse.textContent = 'Unlocks in Mission 2 to balance atmospheric warmth.';
    }

    this.syncTutorial(sim);
  }

  syncTutorial(sim: ClimateSimulation): void {
    this.cardOcean.classList.remove('highlight');
    this.cardClouds.classList.remove('highlight');
    this.cardGreenhouse.classList.remove('highlight');

    if (sim.tutorialIndex < 0 || sim.tutorialIndex >= TUTORIAL_STEPS.length) {
      this.tutorialCard.classList.add('hidden');
      return;
    }

    const step = TUTORIAL_STEPS[sim.tutorialIndex];
    this.tutorialCard.classList.remove('hidden');
    this.tutStepLabel.textContent = step.title;
    this.tutStepBody.innerHTML = step.body;

    if (step.highlightControl === 'ocean') this.cardOcean.classList.add('highlight');
    if (step.highlightControl === 'clouds') this.cardClouds.classList.add('highlight');
    if (step.highlightControl === 'greenhouse') this.cardGreenhouse.classList.add('highlight');

    if (step.requiresAction === 'ocean') {
      this.btnTutNext.textContent = 'Skip';
    } else if (step.requiresAction === 'clouds') {
      this.btnTutNext.textContent = 'Skip';
    } else if (step.requiresAction === 'stabilize') {
      this.btnTutNext.textContent = 'Hide Tip';
    } else {
      this.btnTutNext.textContent = 'Next';
    }
  }

  updateHUD(sim: ClimateSimulation, save: SaveProgress): void {
    this.lastSim = sim;
    this.lastSave = save;
    const t = sim.telemetry;

    // Stability progress bar
    const pct = Math.min(100, (sim.stabilityTimer / sim.mission.targetDuration) * 100);
    this.hudStabilityText.textContent = `${sim.stabilityTimer.toFixed(1)}s / ${sim.mission.targetDuration}s (≥${sim.mission.targetHabitability}%)`;
    this.hudStabilityFill.style.width = `${pct.toFixed(1)}%`;
    this.hudMedalCount.textContent = `${save.unlockedMedals.length}/${MEDALS.length}`;

    // Sliders output text
    this.outOcean.textContent = `${sim.controls.oceanCurrents}%`;
    this.outClouds.textContent = `${sim.controls.cloudAlbedo}%`;
    this.outGreenhouse.textContent = sim.mission.greenhouseUnlocked
      ? `${sim.controls.greenhouse}%`
      : `Auto (${sim.controls.greenhouse}%)`;

    // Telemetry gauges
    const hab = Math.round(t.habitability);
    this.valHab.textContent = `${hab}%`;
    this.barHab.style.width = `${hab}%`;
    this.barHab.style.background =
      hab >= sim.mission.targetHabitability
        ? '#3ee09c'
        : hab >= 48
        ? '#f7be59'
        : '#ff5c5c';

    const tw = Math.round(t.twilightTemp);
    this.valTwilight.textContent = `${tw}°C`;
    const twNorm = Math.max(0, Math.min(100, ((tw + 30) / 85) * 100));
    this.barTwilight.style.width = `${twNorm}%`;
    this.barTwilight.style.background =
      tw >= 10 && tw <= 26 ? '#3ee09c' : tw > 26 ? '#ff7c43' : '#73c6ff';

    this.valDayNight.textContent = `${Math.round(t.dayTemp)}° / ${Math.round(t.nightTemp)}°`;
    const dayNorm = Math.max(0, Math.min(100, ((t.dayTemp + 20) / 140) * 100));
    this.barDayNight.style.width = `${dayNorm}%`;
    this.barDayNight.style.background = t.dayTemp > 84 ? '#ff4f5e' : '#f7be59';

    const atm = Math.round(t.atmosphereStability);
    this.valAtmos.textContent = `${atm}%`;
    this.barAtmos.style.width = `${atm}%`;
    this.barAtmos.style.background = atm < 40 ? '#ff5c5c' : '#5cd6f0';

    // Contextual alert banner
    this.eventBanner.classList.remove('hidden', 'freeze', 'thriving');
    if (sim.flare.active) {
      this.eventBannerText.textContent = `SOLAR FLARE ACTIVE (${sim.flare.remaining.toFixed(1)}s) — Raise Cloud Albedo!`;
    } else if (sim.flare.warning) {
      this.eventBannerText.textContent = `Red Dwarf Flare Incoming in ${Math.ceil(sim.flare.timeUntilNext)}s!`;
    } else if (t.freezeAlert) {
      this.eventBanner.classList.add('freeze');
      this.eventBannerText.textContent = 'ATMOSPHERIC FREEZE-OUT RISK — Boost Ocean Heat Currents!';
    } else if (t.thermalAlert) {
      this.eventBannerText.textContent = 'THERMAL ALERT — Substellar Day Side Overheating!';
    } else if (t.thriving) {
      this.eventBanner.classList.add('thriving');
      this.eventBannerText.textContent = 'TWILIGHT RING THRIVING — Hold Steady to Lock Climate!';
    } else {
      this.eventBanner.classList.add('hidden');
    }
  }

  showConceptPopup(conceptId: string): void {
    const data = CONCEPT_POPUPS[conceptId];
    if (!data) return;
    this.conceptKicker.textContent = data.kicker;
    this.conceptTitle.textContent = data.title;
    this.conceptBody.textContent = data.body;
    this.conceptVocab.innerHTML = data.vocab;
    this.conceptRealWorld.innerHTML = data.realWorld;
    this.conceptModal.classList.remove('hidden');
  }

  hideConceptPopup(): void {
    this.conceptModal.classList.add('hidden');
  }

  isAnyModalOpen(): boolean {
    return (
      !this.conceptModal.classList.contains('hidden') ||
      !this.outcomeModal.classList.contains('hidden') ||
      !this.logsModal.classList.contains('hidden')
    );
  }

  dismissActiveModal(): void {
    if (!this.conceptModal.classList.contains('hidden')) {
      this.hideConceptPopup();
      this.handlers.onConceptDismiss();
    } else if (!this.logsModal.classList.contains('hidden')) {
      this.closeArchive();
    }
  }

  showOutcomeModal(outcome: SimOutcome): void {
    this.currentOutcome = outcome;
    const mission = MISSIONS.find((m) => m.id === outcome.missionId) ?? MISSIONS[0];

    if (outcome.type === 'victory') {
      this.outcomeKicker.textContent = 'CLIMATE CALIBRATION COMPLETE';
      this.outcomeTitle.textContent = `${mission.name} Stabilized!`;
      this.outcomeBody.textContent = mission.debriefSummary;
      this.outcomeScience.textContent = mission.debriefScience;

      const medal = MEDALS.find((m) => m.id === mission.medalId);
      if (medal) {
        this.outcomeMedalBox.classList.remove('hidden');
        this.outcomeMedalIcon.textContent = medal.icon;
        this.outcomeMedalName.textContent = `Medal Earned: ${medal.name}`;
        this.outcomeMedalDesc.textContent = `${medal.description} + Discovery Log unlocked!`;
      } else {
        this.outcomeMedalBox.classList.add('hidden');
      }

      const isLast = mission.index >= MISSIONS.length - 1;
      this.btnOutcomePrimary.textContent = isLast ? 'Replay Aurelia-b' : `Next: ${MISSIONS[mission.index + 1].name}`;
      this.btnOutcomeSecondary.classList.remove('hidden');
      this.btnOutcomeSecondary.textContent = 'Discovery Log';
    } else {
      this.outcomeKicker.textContent = 'CLIMATE COLLAPSE DIAGNOSTIC';
      this.outcomeTitle.textContent = `${mission.name} Lost Balance`;
      this.outcomeMedalBox.classList.add('hidden');
      this.outcomeBody.textContent = outcome.reason ?? 'The planet’s atmosphere collapsed.';
      this.outcomeScience.textContent = outcome.advice ?? 'Adjust ocean currents and clouds to restore balance.';
      this.btnOutcomePrimary.textContent = 'Retry Calibration';
      this.btnOutcomeSecondary.classList.add('hidden');
    }

    this.outcomeModal.classList.remove('hidden');
  }

  hideOutcomeModal(): void {
    this.outcomeModal.classList.add('hidden');
  }

  openArchive(tab: ArchiveTab = 'worlds'): void {
    this.activeTab = tab;
    this.logsModal.classList.remove('hidden');
    this.handlers.onLogsOpen(true);
    this.renderArchiveContent();
  }

  closeArchive(): void {
    this.logsModal.classList.add('hidden');
    this.handlers.onLogsOpen(false);
  }

  private renderArchiveContent(): void {
    (Object.keys(this.tabBtns) as ArchiveTab[]).forEach((t) => {
      this.tabBtns[t].classList.toggle('active', t === this.activeTab);
    });

    const save = this.lastSave;
    const sim = this.lastSim;
    if (!save || !sim) return;

    if (this.activeTab === 'worlds') {
      const cards = MISSIONS.map((m) => {
        const done = save.completedMissions.includes(m.id);
        const active = sim.mission.id === m.id;
        return `
          <button type="button" class="mission-chip ${active ? 'active' : ''}" data-mission="${m.id}">
            <strong>${m.name} ${done ? '✓' : ''}</strong>
            <small>${m.subtitle}</small>
            <small style="color:#5cd6f0;">Target: ≥${m.targetHabitability}% for ${m.targetDuration}s</small>
          </button>
        `;
      }).join('');
      this.logsContent.innerHTML = `
        <p class="modal-body" style="margin-bottom:10px;">Select an exoplanet to calibrate or replay:</p>
        <div class="mission-selector">${cards}</div>
        <div class="realworld-box" style="margin-bottom:0;">
          <strong>Observatory Record:</strong> Best Habitability ${save.bestHabitability}% · Solar Flares Survived: ${save.flaresSurvived} · Medals: ${save.unlockedMedals.length}/${MEDALS.length}
        </div>
      `;
      this.logsContent.querySelectorAll<HTMLButtonElement>('[data-mission]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mid = btn.dataset.mission;
          if (!mid) return;
          this.handlers.onButtonClick();
          this.closeArchive();
          this.handlers.onSelectMission(mid);
        });
      });
      return;
    }

    if (this.activeTab === 'medals') {
      this.logsContent.innerHTML = MEDALS.map((m) => {
        const earned = save.unlockedMedals.includes(m.id);
        return `
          <div class="log-entry ${earned ? 'unlocked' : ''}" style="opacity:${earned ? 1 : 0.52};display:flex;gap:12px;align-items:center;">
            <div class="medal-emblem" style="width:40px;height:40px;font-size:18px;${earned ? '' : 'filter:grayscale(1);'}">${m.icon}</div>
            <div>
              <h4>${m.name} ${earned ? '· EARNED' : '· LOCKED'}</h4>
              <p>${m.description}</p>
            </div>
          </div>
        `;
      }).join('');
      return;
    }

    if (this.activeTab === 'logs') {
      this.logsContent.innerHTML = DISCOVERY_LOGS.map((log) => {
        const unlocked = save.unlockedLogs.includes(log.id);
        return `
          <div class="log-entry ${unlocked ? 'unlocked' : ''}">
            <h4>${log.title}</h4>
            ${
              unlocked
                ? `<p style="margin-bottom:8px;">${log.body}</p><p style="color:#ffe094;">${log.funFact}</p>`
                : `<p style="color:#8da0c4;">Locked — ${log.subtitle} to decrypt this deep-space climate report.</p>`
            }
          </div>
        `;
      }).join('');
      return;
    }

    // Science Glossary tab
    const entries = Object.values(CONCEPT_POPUPS);
    this.logsContent.innerHTML = entries
      .map(
        (c) => `
      <div class="log-entry unlocked">
        <h4>${c.title}</h4>
        <p style="margin-bottom:6px;">${c.vocab}</p>
        <p style="color:#ffe094;">${c.realWorld}</p>
      </div>
    `,
      )
      .join('');
  }
}
