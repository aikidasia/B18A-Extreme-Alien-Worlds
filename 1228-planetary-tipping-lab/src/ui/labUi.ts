import type {
  ClimateDials,
  ClimateSnapshot,
  ConceptEntry,
  LoggedDataPoint,
  PersistentLabSave,
  StarId,
} from '../types';
import { STARS, STAR_ORDER } from '../data/stars';
import { BADGES } from '../data/badges';
import { CONCEPTS } from '../data/concepts';

interface TutorialStep {
  title: string;
  body: string;
  actionHint: string;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Watch the Balance Scale',
    body: 'Your planet stays livable when incoming sunlight (left pan) balances outgoing heat (right pan). Keep Global Temp in the green Habitable Ridge (0°C to 42°C).',
    actionHint: 'Look at the glowing green dot on the Feedback Curve.',
  },
  {
    title: '2. Test the Tipping Cliffs',
    body: 'Try lowering Stellar Insolation below 85% to watch bright ice reflect sunlight into Snowball Earth — or raise it above 118% to watch steam boil into Runaway Venus!',
    actionHint: 'Drag the Stellar Insolation slider to experiment.',
  },
  {
    title: '3. Instant Reset & Experiment',
    body: 'Climate physicists run hundreds of trials! Hit "Instant Reset" anytime to jump back to the habitable ridge and test how Ice-Albedo or Water-Vapor shifts the cliffs.',
    actionHint: 'Click Instant Reset or adjust another dial.',
  },
  {
    title: '4. Log Data & Unlock Stars',
    body: 'Click "Log Data" near the freezing or boiling cliffs to pin tipping points on your chart, earn Scientific Data Badges, and unlock Red Dwarf & Blue-White stars!',
    actionHint: 'You are ready to map the habitable zone!',
  },
];

export interface UiHandlers {
  onStartLab: () => void;
  onDialsChange: (dials: ClimateDials, changedKey: keyof ClimateDials) => void;
  onReset: () => void;
  onLogPoint: () => void;
  onSelectStar: (starId: StarId) => void;
  onToggleMute: () => boolean;
  onPauseChange: (paused: boolean) => void;
  onTutorialComplete: () => void;
}

export class LabUi {
  private handlers: UiHandlers;

  private uiLayer = document.getElementById('ui-layer') as HTMLDivElement;
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private btnStart = document.getElementById('btn-start-lab') as HTMLButtonElement;

  private hudTemp = document.getElementById('hud-temp') as HTMLSpanElement;
  private hudFlux = document.getElementById('hud-flux') as HTMLSpanElement;
  private hudRegime = document.getElementById('hud-regime') as HTMLSpanElement;
  private starSwitcher = document.getElementById('star-switcher') as HTMLDivElement;
  private badgeCount = document.getElementById('badge-count') as HTMLSpanElement;

  private btnBadges = document.getElementById('btn-badges') as HTMLButtonElement;
  private btnGlossary = document.getElementById('btn-glossary') as HTMLButtonElement;
  private btnTutorial = document.getElementById('btn-tutorial') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnLog = document.getElementById('btn-log-point') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;

  private sliderInsolation = document.getElementById('slider-insolation') as HTMLInputElement;
  private sliderAlbedo = document.getElementById('slider-albedo') as HTMLInputElement;
  private sliderVapor = document.getElementById('slider-vapor') as HTMLInputElement;
  private valInsolation = document.getElementById('val-insolation') as HTMLSpanElement;
  private valAlbedo = document.getElementById('val-albedo') as HTMLSpanElement;
  private valVapor = document.getElementById('val-vapor') as HTMLSpanElement;

  private feedbackBanner = document.getElementById('feedback-banner') as HTMLDivElement;
  private feedbackText = document.getElementById('feedback-text') as HTMLSpanElement;

  private tutorialCard = document.getElementById('tutorial-card') as HTMLDivElement;
  private tutStepLabel = document.getElementById('tut-step-label') as HTMLSpanElement;
  private tutTitle = document.getElementById('tut-title') as HTMLHeadingElement;
  private tutBody = document.getElementById('tut-body') as HTMLParagraphElement;
  private tutStatus = document.getElementById('tut-status') as HTMLSpanElement;
  private btnTutNext = document.getElementById('btn-tut-next') as HTMLButtonElement;
  private btnTutSkip = document.getElementById('btn-tut-skip') as HTMLButtonElement;

  private modalBackdrop = document.getElementById('modal-backdrop') as HTMLDivElement;
  private modalContent = document.getElementById('modal-content') as HTMLDivElement;
  private toastSlot = document.getElementById('toast-slot') as HTMLDivElement;

  public tutorialStep = -1;
  private modalOpen = false;
  private lastSaveRef: PersistentLabSave | null = null;

  constructor(handlers: UiHandlers) {
    this.handlers = handlers;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.hideTitle();
      this.handlers.onStartLab();
    });

    const emitDial = (changed: keyof ClimateDials) => {
      const dials: ClimateDials = {
        insolationPct: Number(this.sliderInsolation.value),
        iceAlbedoPct: Number(this.sliderAlbedo.value),
        vaporOpacityPct: Number(this.sliderVapor.value),
      };
      this.syncDialLabels(dials);
      this.handlers.onDialsChange(dials, changed);
    };

    this.sliderInsolation.addEventListener('input', () => emitDial('insolationPct'));
    this.sliderAlbedo.addEventListener('input', () => emitDial('iceAlbedoPct'));
    this.sliderVapor.addEventListener('input', () => emitDial('vaporOpacityPct'));

    this.btnReset.addEventListener('click', () => this.handlers.onReset());
    this.btnLog.addEventListener('click', () => this.handlers.onLogPoint());

    this.btnMute.addEventListener('click', () => {
      const muted = this.handlers.onToggleMute();
      this.setMuteLabel(muted);
    });

    this.btnBadges.addEventListener('click', () => {
      if (this.lastSaveRef) this.openBadgesModal(this.lastSaveRef);
    });

    this.btnGlossary.addEventListener('click', () => {
      if (this.lastSaveRef) this.openLabNotesModal(this.lastSaveRef);
    });

    this.btnTutorial.addEventListener('click', () => {
      this.startTutorial();
    });

    this.btnTutNext.addEventListener('click', () => {
      if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
        this.tutorialStep++;
        this.renderTutorialStep();
      } else {
        this.finishTutorial();
      }
    });

    this.btnTutSkip.addEventListener('click', () => {
      this.finishTutorial();
    });

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) {
        this.closeModal();
      }
    });
  }

  public hideTitle(): void {
    this.titleOverlay.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Audio Off' : 'Audio On';
  }

  public syncDials(dials: ClimateDials): void {
    this.sliderInsolation.value = String(Math.round(dials.insolationPct));
    this.sliderAlbedo.value = String(Math.round(dials.iceAlbedoPct));
    this.sliderVapor.value = String(Math.round(dials.vaporOpacityPct));
    this.syncDialLabels(dials);
  }

  private syncDialLabels(dials: ClimateDials): void {
    this.valInsolation.textContent = `${Math.round(dials.insolationPct)}%`;
    this.valAlbedo.textContent = `${Math.round(dials.iceAlbedoPct)}%`;
    this.valVapor.textContent = `${Math.round(dials.vaporOpacityPct)}%`;
  }

  public renderStars(activeStarId: StarId, save: PersistentLabSave): void {
    this.lastSaveRef = save;
    this.badgeCount.textContent = `${save.earnedBadges.length}/${BADGES.length}`;
    this.starSwitcher.innerHTML = '';

    for (const id of STAR_ORDER) {
      const cfg = STARS[id];
      const unlocked = save.earnedBadges.length >= cfg.unlockBadgesRequired;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `star-btn${id === activeStarId ? ' active' : ''}${unlocked ? '' : ' locked'}`;
      btn.innerHTML = `<span class="star-dot" style="background:${cfg.colorHex};box-shadow:0 0 8px ${cfg.colorHex};"></span><span>${cfg.shortName}${unlocked ? '' : ` (${cfg.unlockBadgesRequired}★)`}</span>`;
      btn.addEventListener('click', () => {
        if (!unlocked) {
          this.showToast(`Earn ${cfg.unlockBadgesRequired} Badges to unlock ${cfg.name}!`);
          return;
        }
        this.handlers.onSelectStar(id);
      });
      this.starSwitcher.appendChild(btn);
    }
  }

  public updateTelemetry(snap: ClimateSnapshot): void {
    const signT = snap.tempC >= 0 ? '+' : '';
    this.hudTemp.textContent = `${signT}${snap.tempC.toFixed(1)}°C`;

    const signF = snap.netFluxWm2 >= 0 ? '+' : '';
    this.hudFlux.textContent = `${signF}${snap.netFluxWm2.toFixed(1)} W/m²`;

    this.hudRegime.className = 'regime-badge';
    if (snap.regime === 'snowball') {
      this.hudRegime.classList.add('regime-ice');
      this.hudRegime.textContent = 'Snowball Earth';
    } else if (snap.regime === 'freezing_cliff') {
      this.hudRegime.classList.add('regime-ice');
      this.hudRegime.textContent = 'Freezing Cliff';
    } else if (snap.regime === 'habitable') {
      this.hudRegime.classList.add('regime-hab');
      this.hudRegime.textContent = 'Habitable Ridge';
    } else if (snap.regime === 'boiling_cliff') {
      this.hudRegime.classList.add('regime-warm');
      this.hudRegime.textContent = 'Boiling Cliff';
    } else {
      this.hudRegime.classList.add('regime-venus');
      this.hudRegime.textContent = 'Runaway Venus';
    }

    if (snap.runawayAlert === 'ice') {
      this.feedbackBanner.classList.remove('hidden');
      this.feedbackText.textContent =
        'ICE-ALBEDO FEEDBACK: Bright ice is reflecting sunlight away, accelerating cooling toward Snowball Earth!';
    } else if (snap.runawayAlert === 'steam') {
      this.feedbackBanner.classList.remove('hidden');
      this.feedbackText.textContent =
        'RUNAWAY STEAM FEEDBACK: Boiling oceans are trapping heat in the sky, spiking temperature toward Venus!';
    } else if (snap.regime === 'habitable' && snap.habitableStreakSec >= 1.5 && snap.habitableStreakSec < 8) {
      this.feedbackBanner.classList.remove('hidden');
      const rem = Math.max(0, 8 - snap.habitableStreakSec).toFixed(1);
      this.feedbackText.textContent = `Walking the Stability Ridge! Hold liquid water for ${rem}s more for Ridge Walker data.`;
    } else {
      this.feedbackBanner.classList.add('hidden');
    }
  }

  public startTutorial(): void {
    this.tutorialStep = 0;
    this.tutorialCard.classList.remove('hidden');
    this.renderTutorialStep();
  }

  private renderTutorialStep(): void {
    const step = TUTORIAL_STEPS[this.tutorialStep];
    if (!step) return;
    this.tutStepLabel.textContent = `Lab Guide • Step ${this.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
    this.tutTitle.textContent = step.title;
    this.tutBody.textContent = step.body;
    this.tutStatus.textContent = step.actionHint;
    this.btnTutNext.textContent = this.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Exploring' : 'Next';
  }

  public finishTutorial(): void {
    this.tutorialStep = -1;
    this.tutorialCard.classList.add('hidden');
    this.handlers.onTutorialComplete();
  }

  public openConceptModal(concept: ConceptEntry): void {
    if (this.modalOpen) return;
    this.modalOpen = true;
    this.handlers.onPauseChange(true);
    this.modalContent.innerHTML = `
      <span class="modal-tag">${concept.tag}</span>
      <h2 class="modal-title">${concept.title}</h2>
      <p class="modal-body">${concept.summary}</p>
      <div class="modal-callout">${concept.realWorld}</div>
      <div style="display:flex;justify-content:flex-end;">
        <button id="modal-close-btn" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;min-height:44px;">Got It!</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('modal-close-btn')?.addEventListener('click', () => this.closeModal());
  }

  public openBadgesModal(save: PersistentLabSave): void {
    this.modalOpen = true;
    this.handlers.onPauseChange(true);
    const cards = BADGES.map((b) => {
      const earned = save.earnedBadges.includes(b.id);
      return `
        <div class="badge-card${earned ? ' earned' : ''}">
          <h4>${b.icon} ${b.title} ${earned ? '✓' : ''}</h4>
          <p>${b.description}</p>
        </div>
      `;
    }).join('');

    this.modalContent.innerHTML = `
      <span class="modal-tag">Scientific Progress • ${save.earnedBadges.length}/${BADGES.length} Badges</span>
      <h2 class="modal-title">Scientific Data Badges</h2>
      <p class="modal-body">Earn <strong>2 Badges</strong> to unlock the Red Dwarf star and <strong>4 Badges</strong> to unlock the Blue-White Star.</p>
      <div class="badge-grid">${cards}</div>
      <div style="display:flex;justify-content:flex-end;">
        <button id="modal-close-btn" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;min-height:44px;">Back to Lab</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('modal-close-btn')?.addEventListener('click', () => this.closeModal());
  }

  public openLabNotesModal(save: PersistentLabSave): void {
    this.modalOpen = true;
    this.handlers.onPauseChange(true);

    const logRows =
      save.loggedPoints.length === 0
        ? '<p style="color:#9db4d4;font-size:13px;">No tipping-point measurements logged yet. Click <strong>Log Data</strong> during an experiment!</p>'
        : save.loggedPoints
            .slice()
            .reverse()
            .slice(0, 8)
            .map(
              (pt: LoggedDataPoint) => `
          <div class="log-row">
            <span><strong>${STARS[pt.starId].shortName}</strong> • ${pt.label}</span>
            <span style="font-family:SpaceMono,monospace;color:#7ef2ff;">${pt.tempC >= 0 ? '+' : ''}${pt.tempC.toFixed(1)}°C | Sun ${pt.insolationPct}%</span>
          </div>`,
            )
            .join('');

    const conceptCards = Object.values(CONCEPTS)
      .map(
        (c) => `
        <div class="badge-card${save.seenConcepts.includes(c.id) ? ' earned' : ''}">
          <h4>${c.title}</h4>
          <p>${c.summary}</p>
        </div>`,
      )
      .join('');

    this.modalContent.innerHTML = `
      <span class="modal-tag">Climate Physicist Notebook</span>
      <h2 class="modal-title">Logged Data & Glossary</h2>
      <div class="log-list">${logRows}</div>
      <div class="badge-grid">${conceptCards}</div>
      <div style="display:flex;justify-content:flex-end;">
        <button id="modal-close-btn" class="btn-primary" type="button" style="padding:10px 22px;font-size:15px;min-height:44px;">Close Notes</button>
      </div>
    `;
    this.modalBackdrop.classList.remove('hidden');
    document.getElementById('modal-close-btn')?.addEventListener('click', () => this.closeModal());
  }

  public closeModal(): void {
    this.modalOpen = false;
    this.modalBackdrop.classList.add('hidden');
    this.handlers.onPauseChange(false);
  }

  public isModalOpen(): boolean {
    return this.modalOpen;
  }

  public showToast(message: string): void {
    const el = document.createElement('div');
    el.className = 'toast-pill';
    el.textContent = message;
    this.toastSlot.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3400);
  }
}
