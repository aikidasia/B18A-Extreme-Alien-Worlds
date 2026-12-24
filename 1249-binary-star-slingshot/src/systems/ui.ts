import { CONCEPTS, JOURNAL_ENTRIES, MISSIONS, TUTORIAL_STEPS } from '../data/education';
import type { ConceptId, MissionConfig, PredictedOutcome, SaveData, SimPhase } from '../types';

export interface UICallbacks {
  onStart: () => void;
  onReset: () => void;
  onToggleMute: () => boolean;
  onTutorialNext: () => void;
  onTutorialSkip: () => void;
  onAutoTrace: () => void;
  onConceptClosed: () => void;
  onJournalToggled: (open: boolean) => void;
}

export class UIController {
  private callbacks: UICallbacks;
  private isCoarsePointer: boolean;

  private titleScreen = document.getElementById('title-screen')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titleHint = document.getElementById('title-hint')!;

  private uiOverlay = document.getElementById('ui-overlay')!;
  private hudMissionLabel = document.getElementById('hud-mission-label')!;
  private hudMissionTitle = document.getElementById('hud-mission-title')!;
  private hudMissionGoal = document.getElementById('hud-mission-goal')!;
  private hudSpeed = document.getElementById('hud-speed')!;
  private hudTraced = document.getElementById('hud-traced')!;

  private btnJournal = document.getElementById('btn-journal') as HTMLButtonElement;
  private journalCount = document.getElementById('journal-count')!;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private tutorialBanner = document.getElementById('tutorial-banner')!;
  private tutStepLabel = document.getElementById('tut-step-label')!;
  private tutBody = document.getElementById('tut-body')!;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;

  private traceBanner = document.getElementById('trace-banner')!;
  private traceTitle = document.getElementById('trace-title')!;
  private traceBody = document.getElementById('trace-body')!;
  private traceBarFill = document.getElementById('trace-bar-fill')!;
  private btnAutoTrace = document.getElementById('btn-auto-trace') as HTMLButtonElement;

  private aimStrip = document.getElementById('aim-strip')!;
  private aimHintText = document.getElementById('aim-hint-text')!;
  private aimStatusText = document.getElementById('aim-status-text')!;

  private toast = document.getElementById('toast')!;
  private toastTimer: number | null = null;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptEyebrow = document.getElementById('concept-eyebrow')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptSummary = document.getElementById('concept-summary')!;
  private conceptVocab = document.getElementById('concept-vocab')!;
  private conceptRealWorld = document.getElementById('concept-realworld')!;
  private btnConceptClose = document.getElementById('btn-concept-close') as HTMLButtonElement;

  private journalModal = document.getElementById('journal-modal')!;
  private journalList = document.getElementById('journal-list')!;
  private journalStats = document.getElementById('journal-stats')!;
  private btnJournalClose = document.getElementById('btn-journal-close') as HTMLButtonElement;
  private btnJournalDone = document.getElementById('btn-journal-done') as HTMLButtonElement;

  public modalOpen = false;
  private journalOpen = false;
  private conceptOpen = false;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.bindEvents();
    this.updateDeviceCopy();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.callbacks.onStart();
    });

    this.btnReset.addEventListener('click', () => this.callbacks.onReset());

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMutedLabel(muted);
    });

    this.btnTutNext.addEventListener('click', () => this.callbacks.onTutorialNext());
    this.btnTutSkip.addEventListener('click', () => this.callbacks.onTutorialSkip());

    this.btnAutoTrace.addEventListener('click', () => this.callbacks.onAutoTrace());

    this.btnConceptClose.addEventListener('click', () => {
      this.hideConcept();
      this.callbacks.onConceptClosed();
    });

    this.btnJournal.addEventListener('click', () => this.openJournal());
    this.btnJournalClose.addEventListener('click', () => this.closeJournal());
    this.btnJournalDone.addEventListener('click', () => this.closeJournal());
  }

  private updateDeviceCopy(): void {
    if (this.isCoarsePointer) {
      this.titleHint.textContent = 'Drag to aim binary stars • Trace hypervelocity streaks back to Sgr A*';
      this.aimHintText.textContent = 'Drag from the binary pair to aim into the Tidal Breakup Radius';
    } else {
      this.titleHint.textContent = 'Drag to aim (or Arrows + Space) • Trace hypervelocity streaks back to Sgr A*';
      this.aimHintText.textContent = 'Drag from binary pair to aim (or Arrows + Space to launch)';
    }
  }

  public setReady(): void {
    this.btnStart.disabled = false;
  }

  public showTitle(): void {
    this.titleScreen.classList.remove('hidden');
    this.uiOverlay.classList.add('hidden');
  }

  public showGameplay(): void {
    this.titleScreen.classList.add('hidden');
    this.uiOverlay.classList.remove('hidden');
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  public updateMission(mission: MissionConfig, missionIndex: number, allComplete: boolean): void {
    if (allComplete) {
      this.hudMissionLabel.textContent = 'Free Lab • All Missions Complete';
      this.hudMissionTitle.textContent = mission.title;
      this.hudMissionGoal.textContent = 'Experiment freely or aim for new personal hypervelocity records!';
    } else {
      this.hudMissionLabel.textContent = `Mission ${missionIndex + 1} of ${MISSIONS.length}`;
      this.hudMissionTitle.textContent = mission.title;
      this.hudMissionGoal.textContent = mission.goalText;
    }
  }

  public updateTelemetry(ejectionKmS: number, tracedCount: number, unlockedLogsCount: number): void {
    this.hudSpeed.textContent = ejectionKmS > 0 ? `${ejectionKmS.toLocaleString()} km/s` : '0 km/s';
    this.hudSpeed.classList.toggle('hvs', ejectionKmS >= 1000);
    this.hudTraced.textContent = `${tracedCount} / ${MISSIONS.length}`;
    this.journalCount.textContent = String(unlockedLogsCount);
  }

  public updateAimStatus(outcome: PredictedOutcome, estimatedKmS: number, phase: SimPhase): void {
    if (phase !== 'aiming') {
      this.aimStrip.classList.add('hidden');
      return;
    }
    this.aimStrip.classList.remove('hidden');

    if (outcome === 'tidal') {
      this.aimStatusText.innerHTML = `<strong style="color:var(--accent-success)">Tidal Sweet Spot (~${estimatedKmS.toLocaleString()} km/s)</strong>`;
    } else if (outcome === 'horizon') {
      this.aimStatusText.innerHTML = `<strong style="color:var(--accent-danger)">Warning: Event Horizon Capture</strong>`;
    } else {
      this.aimStatusText.innerHTML = `<strong style="color:var(--accent-cyan)">Outside Hills Radius (Intact Flyby)</strong>`;
    }
  }

  public setTutorialStep(stepIndex: number): void {
    if (stepIndex < 0 || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutStepLabel.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.btnTutNext.textContent = stepIndex === TUTORIAL_STEPS.length - 1 ? 'Start Aiming' : 'Next';
    this.tutorialBanner.classList.remove('hidden');
  }

  public updateTraceBanner(
    visible: boolean,
    progress: number,
    ejectionKmS: number,
    properMotionMasYr: number,
  ): void {
    if (!visible) {
      this.traceBanner.classList.add('hidden');
      return;
    }
    this.traceBanner.classList.remove('hidden');
    const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
    this.traceBarFill.style.width = `${pct}%`;
    this.traceTitle.textContent = `Reverse Telemetry • ${ejectionKmS.toLocaleString()} km/s • ${pct}% Locked`;
    this.traceBody.textContent = `Proper Motion: ${properMotionMasYr} mas/yr — Drag along the white streak back to Sagittarius A* or tap Auto-Trace.`;
  }

  public showConcept(id: ConceptId): void {
    const content = CONCEPTS[id];
    if (!content) return;
    this.conceptEyebrow.textContent = content.eyebrow;
    this.conceptTitle.textContent = content.title;
    this.conceptSummary.textContent = content.summary;
    this.conceptVocab.textContent = content.vocab;
    this.conceptRealWorld.textContent = content.realWorld;
    this.conceptModal.classList.remove('hidden');
    this.conceptOpen = true;
    this.syncModalState();
  }

  public hideConcept(): void {
    this.conceptModal.classList.add('hidden');
    this.conceptOpen = false;
    this.syncModalState();
  }

  public renderJournal(save: SaveData): void {
    this.journalList.innerHTML = '';
    for (const entry of JOURNAL_ENTRIES) {
      const unlocked = save.unlockedLogs.includes(entry.id);
      const card = document.createElement('div');
      card.className = unlocked ? 'journal-entry' : 'journal-entry locked';

      const head = document.createElement('div');
      head.className = 'journal-entry-head';

      const title = document.createElement('div');
      title.className = 'journal-entry-title';
      title.textContent = entry.title;

      const tag = document.createElement('span');
      tag.className = unlocked ? 'journal-tag' : 'journal-tag locked';
      tag.textContent = unlocked ? 'Unlocked' : 'Locked';

      head.appendChild(title);
      head.appendChild(tag);
      card.appendChild(head);

      const body = document.createElement('div');
      body.style.fontSize = '14px';
      body.style.lineHeight = '1.45';
      body.textContent = unlocked ? entry.summary : entry.unlockHint;
      card.appendChild(body);

      if (unlocked) {
        const meta = document.createElement('div');
        meta.className = 'journal-meta';
        meta.textContent = `${entry.year} — ${entry.workflow}`;
        card.appendChild(meta);
      }

      this.journalList.appendChild(card);
    }

    this.journalStats.textContent = `Best Speed: ${save.bestVelocityKmS.toLocaleString()} km/s • Logs: ${save.unlockedLogs.length}/${JOURNAL_ENTRIES.length}`;
  }

  public openJournal(): void {
    this.journalModal.classList.remove('hidden');
    this.journalOpen = true;
    this.syncModalState();
    this.callbacks.onJournalToggled(true);
  }

  public closeJournal(): void {
    this.journalModal.classList.add('hidden');
    this.journalOpen = false;
    this.syncModalState();
    this.callbacks.onJournalToggled(false);
  }

  public toggleJournal(): void {
    if (this.journalOpen) {
      this.closeJournal();
    } else {
      this.openJournal();
    }
  }

  public showToast(message: string, durationMs = 2800): void {
    this.toast.textContent = message;
    this.toast.classList.remove('hidden');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toast.classList.add('hidden');
      this.toastTimer = null;
    }, durationMs);
  }

  private syncModalState(): void {
    this.modalOpen = this.conceptOpen || this.journalOpen;
  }
}
