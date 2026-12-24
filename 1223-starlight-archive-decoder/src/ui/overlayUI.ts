import { CURATOR_BADGES, FIELD_GUIDES, SHIFTS } from '../data/catalogData';
import { soundManager } from '../audio/soundManager';
import { getSave } from '../storage/saveManager';
import type { FieldGuideEntry, GameStateSnapshot } from '../types';

export interface OverlayCallbacks {
  onStartNewGame: () => void;
  onContinueGame: (shiftNumber: number) => void;
  onToggleBeltPause: () => void;
  onStampPlanet: () => void;
  onStampStar: () => void;
  onModalStateChange: (open: boolean) => void;
  onNextShift: (nextShiftNumber: number) => void;
  onReplayShift: (shiftNumber: number) => void;
  onTutorialDone: () => void;
}

export class OverlayUI {
  private cb: OverlayCallbacks;
  private titleModal = document.getElementById('title-modal')!;
  private dialogModal = document.getElementById('dialog-modal')!;
  private dialogContent = document.getElementById('dialog-content')!;
  private hudBar = document.getElementById('hud-bar')!;
  private bottomBar = document.getElementById('bottom-bar')!;
  private toastEl = document.getElementById('feedback-toast')!;

  private shiftLabel = document.getElementById('hud-shift-label')!;
  private progressFill = document.getElementById('hud-progress-fill')!;
  private progressText = document.getElementById('hud-progress-text')!;
  private scoreEl = document.getElementById('hud-score')!;
  private accuracyEl = document.getElementById('hud-accuracy')!;
  private pauseBeltLabel = document.getElementById('pause-belt-label')!;
  private muteLabel = document.getElementById('mute-label')!;
  private controlHintText = document.getElementById('control-hint-text')!;

  private startBtn = document.getElementById('btn-start-game') as HTMLButtonElement;
  private continueBtn = document.getElementById('btn-continue-game') as HTMLButtonElement;
  private fieldGuideBtn = document.getElementById('btn-field-guide') as HTMLButtonElement;
  private pauseBeltBtn = document.getElementById('btn-pause-belt') as HTMLButtonElement;
  private muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
  private stampPlanetBtn = document.getElementById('btn-stamp-planet') as HTMLButtonElement;
  private stampStarBtn = document.getElementById('btn-stamp-star') as HTMLButtonElement;

  private toastTimer: number | null = null;
  private tutorialStep = 0;
  private isModalOpen = false;

  constructor(callbacks: OverlayCallbacks) {
    this.cb = callbacks;
    this.bindEvents();
    this.updateDeviceHint();
    this.syncMuteLabel();
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      soundManager.play('page_flip');
      this.hideTitle();
      this.cb.onStartNewGame();
    });

    this.continueBtn.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      soundManager.play('page_flip');
      this.hideTitle();
      const save = getSave();
      this.cb.onContinueGame(save.highestShiftUnlocked);
    });

    this.fieldGuideBtn.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      soundManager.play('page_flip');
      this.showFullFieldGuide();
    });

    this.pauseBeltBtn.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      soundManager.play('belt_tick');
      this.cb.onToggleBeltPause();
    });

    this.muteBtn.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      soundManager.toggleMute();
      this.syncMuteLabel();
    });

    this.stampPlanetBtn.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      this.cb.onStampPlanet();
    });

    this.stampStarBtn.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      this.cb.onStampStar();
    });
  }

  private updateDeviceHint(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlHintText.textContent = isCoarse
      ? 'Tap a bin or drag card to sort • No timers — take your time!'
      : 'Click a bin, drag a card, or press 1–4 • S/F to stamp • No timers!';
  }

  private syncMuteLabel(): void {
    this.muteLabel.textContent = soundManager.isMuted() ? 'Muted' : 'Sound On';
  }

  public syncContinueButton(): void {
    const save = getSave();
    if (save.highestShiftUnlocked > 1 || save.totalCurated > 0) {
      const label = save.highestShiftUnlocked >= 5
        ? 'Open Endless Archive'
        : `Continue Shift ${save.highestShiftUnlocked}`;
      this.continueBtn.textContent = label;
      this.continueBtn.classList.remove('hidden');
      this.startBtn.textContent = 'Start Shift 1';
    } else {
      this.continueBtn.classList.add('hidden');
      this.startBtn.textContent = 'Start Archive Shift';
    }
  }

  public showTitle(): void {
    this.syncContinueButton();
    this.titleModal.classList.remove('hidden');
    this.hudBar.classList.add('hidden');
    this.bottomBar.classList.add('hidden');
    this.closeDialog(false);
  }

  public hideTitle(): void {
    this.titleModal.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.bottomBar.classList.remove('hidden');
  }

  public updateHud(state: GameStateSnapshot): void {
    const isEndless = state.shiftNumber >= 5;
    this.shiftLabel.textContent = isEndless ? 'Endless Archive' : `Shift ${state.shiftNumber}`;
    if (isEndless) {
      this.progressText.textContent = `${state.cardsSortedInShift} sorted`;
      this.progressFill.style.width = '100%';
    } else {
      this.progressText.textContent = `${state.cardsSortedInShift}/${state.cardsTotalInShift}`;
      const pct = state.cardsTotalInShift > 0
        ? Math.min(100, Math.round((state.cardsSortedInShift / state.cardsTotalInShift) * 100))
        : 0;
      this.progressFill.style.width = `${pct}%`;
    }
    this.scoreEl.textContent = String(state.score);
    this.accuracyEl.textContent = `${state.accuracy}%`;
    this.pauseBeltLabel.textContent = state.beltPaused ? 'Resume Belt' : 'Pause Belt';
  }

  public showToast(message: string, kind: 'success' | 'hint' = 'success', durationMs = 4200): void {
    this.toastEl.textContent = message;
    this.toastEl.className = `show ${kind}`;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
      this.toastTimer = null;
    }, durationMs);
  }

  public showInteractiveTutorial(): void {
    this.tutorialStep = 0;
    this.renderTutorialStep();
  }

  private renderTutorialStep(): void {
    const steps = [
      {
        kicker: 'Curator Orientation • Step 1 of 3',
        title: 'Why Is There Never a "Kepler-186a" Planet?',
        sprite: 'assets/sprites/badge_star_reject.png',
        html: `
          <p>Welcome to the <strong>Starlight Archive</strong>! Every exoplanet index card carries a real astronomical catalog code.</p>
          <div class="code-anatomy">
            <span class="code-part prefix">Kepler<small>Telescope</small></span>
            <span>-</span>
            <span class="code-part number">186<small>Star #</small></span>
            <span class="code-part letter">f<small>5th Planet</small></span>
          </div>
          <div class="callout-box warn">
            <strong>The Golden Rule:</strong> Lowercase <strong>"a"</strong> belongs to the <strong>host star itself</strong>! Planets start at <strong>b</strong> (1st found), <strong>c</strong> (2nd), <strong>d</strong> (3rd), <strong>e</strong> (4th), <strong>f</strong> (5th)... in <strong>order of discovery</strong> — not distance from the star!
          </div>
        `,
      },
      {
        kicker: 'Curator Orientation • Step 2 of 3',
        title: 'Decode the Survey Prefix',
        sprite: 'assets/sprites/badge_space.png',
        html: `
          <p>The letters at the front of a catalog code tell you <strong>which telescope or star atlas</strong> spotted the world.</p>
          <div class="callout-box">
            <strong>Shift 1 Focus — Kepler:</strong> Cards starting with <code>Kepler-</code> were discovered by NASA’s <strong>Kepler Space Telescope</strong>. Watch out for trick cards ending in lowercase <strong>"a"</strong> (like <code>Kepler-186a</code>) — those belong in the <strong>Star Tray ('a')</strong>!
          </div>
          <p>Whenever a new telescope or catalog appears in later shifts, the conveyor will automatically pause and open a plain-language <strong>Field Guide</strong> for you.</p>
        `,
      },
      {
        kicker: 'Curator Orientation • Step 3 of 3',
        title: 'Stamp, Inspect & Sort — Zero Timers!',
        sprite: 'assets/sprites/ink_stamp.png',
        html: `
          <p>This is a relaxed, unhurried archive. If a card reaches the brass gate at the end of the conveyor, the belt gently waits for you.</p>
          <div class="callout-box">
            <strong>1. Ink Stamp (Optional Bonus):</strong> Tap <strong>Stamp Planet (b–h)</strong> or <strong>Flag Star 'a'</strong> (keys <code>S</code> / <code>F</code>) to highlight the discovery order and earn bonus curator points.<br/><br/>
            <strong>2. Route the Card:</strong> Simply <strong>tap/click a Sorting Bin</strong> (or drag the card onto a bin, or press keys <code>1–4</code>) to file it!
          </div>
        `,
      },
    ];

    const s = steps[this.tutorialStep];
    const isLast = this.tutorialStep === steps.length - 1;
    const dots = steps
      .map((_, i) => `<span class="step-dot ${i === this.tutorialStep ? 'active' : ''}"></span>`)
      .join('');

    this.openDialog(`
      <div class="modal-header">
        <div class="modal-header-left">
          <img src="${s.sprite}" alt="" />
          <div>
            <div class="modal-kicker">${s.kicker}</div>
            <h2>${s.title}</h2>
          </div>
        </div>
      </div>
      <div class="modal-body">${s.html}</div>
      <div class="modal-footer">
        <div class="step-dots">${dots}</div>
        ${this.tutorialStep > 0 ? '<button class="modal-btn" id="tut-prev" type="button">Back</button>' : ''}
        <button class="modal-btn primary" id="tut-next" type="button">
          ${isLast ? 'Start Sorting!' : 'Next Tip'}
        </button>
      </div>
    `);

    const prevBtn = document.getElementById('tut-prev');
    const nextBtn = document.getElementById('tut-next');

    prevBtn?.addEventListener('click', () => {
      soundManager.play('page_flip');
      this.tutorialStep = Math.max(0, this.tutorialStep - 1);
      this.renderTutorialStep();
    });

    nextBtn?.addEventListener('click', () => {
      soundManager.play('page_flip');
      if (isLast) {
        this.closeDialog(true);
        this.cb.onTutorialDone();
      } else {
        this.tutorialStep += 1;
        this.renderTutorialStep();
      }
    });
  }

  public showNewGuidePopup(guide: FieldGuideEntry, shiftTitle: string, onContinue: () => void): void {
    const bd = guide.exampleBreakdown;
    this.openDialog(`
      <div class="modal-header">
        <div class="modal-header-left">
          <img src="assets/sprites/${guide.spriteKey}.png" alt="" />
          <div>
            <div class="modal-kicker">New Catalog Unlocked • ${shiftTitle}</div>
            <h2>${guide.title}</h2>
          </div>
        </div>
      </div>
      <div class="modal-body">
        <p>${guide.summary}</p>
        <div class="code-anatomy">
          <span class="code-part prefix">${bd.prefix}<small>${bd.prefixLabel}</small></span>
          <span class="code-part number">${bd.number}<small>${bd.numberLabel}</small></span>
          <span class="code-part ${bd.isStarLetter ? 'star-a' : 'letter'}">${bd.letter}<small>${bd.letterLabel}</small></span>
        </div>
        <div class="callout-box">
          <strong>How to Spot It:</strong> ${guide.howToSpot}
        </div>
      </div>
      <div class="modal-footer">
        <button class="modal-btn primary" id="guide-resume-btn" type="button">Got It — Resume Conveyor</button>
      </div>
    `);

    document.getElementById('guide-resume-btn')?.addEventListener('click', () => {
      soundManager.play('page_flip');
      this.closeDialog(true);
      onContinue();
    });
  }

  public showFullFieldGuide(): void {
    const save = getSave();
    const unlockedSet = new Set(save.unlockedGuides);

    const guidesHtml = FIELD_GUIDES.map((g) => {
      const unlocked = unlockedSet.has(g.id);
      if (!unlocked) {
        return `
          <div class="guide-item" style="opacity:0.55">
            <img src="assets/sprites/${g.spriteKey}.png" alt="" />
            <div>
              <h3>Locked Catalog (Unlocks in Shift ${g.unlockShift})</h3>
              <p>Complete earlier shifts to unlock this catalog’s Field Guide entry.</p>
            </div>
          </div>
        `;
      }
      return `
        <div class="guide-item">
          <img src="assets/sprites/${g.spriteKey}.png" alt="" />
          <div>
            <h3>${g.title}</h3>
            <p>${g.summary}</p>
            <span class="example-tag">Example: ${g.exampleCode}</span>
          </div>
        </div>
      `;
    }).join('');

    const badgesHtml = CURATOR_BADGES.map((b) => {
      const earned = save.earnedBadges.includes(b.id);
      return `<span class="badge-chip ${earned ? '' : 'locked'}" title="${b.description}">${earned ? '★' : '○'} ${b.title}</span>`;
    }).join('');

    this.openDialog(`
      <div class="modal-header">
        <div class="modal-header-left">
          <img src="assets/sprites/badge_catalog.png" alt="" />
          <div>
            <div class="modal-kicker">Curator Reference Handbook (Conveyor Paused)</div>
            <h2>Exoplanet Catalog Field Guide</h2>
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div class="guide-grid">${guidesHtml}</div>
        <div style="margin-top:14px;">
          <strong style="font-family:'Spectral',serif;font-size:17px;">Curator Badges (${save.earnedBadges.length}/${CURATOR_BADGES.length})</strong>
          <div class="badges-row">${badgesHtml}</div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="modal-btn primary" id="guide-close-btn" type="button">Return to Desk</button>
      </div>
    `);

    document.getElementById('guide-close-btn')?.addEventListener('click', () => {
      soundManager.play('page_flip');
      this.closeDialog(true);
    });
  }

  public showShiftComplete(opts: {
    shiftNumber: number;
    score: number;
    accuracy: number;
    curatedInShift: number;
    newlyEarnedBadges: string[];
  }): void {
    const shift = SHIFTS.find((s) => s.shiftNumber === opts.shiftNumber) ?? SHIFTS[0];
    const nextShift = opts.shiftNumber < 5 ? opts.shiftNumber + 1 : 5;
    const nextLabel =
      opts.shiftNumber < 4
        ? `Start Shift ${nextShift}`
        : opts.shiftNumber === 4
          ? 'Open Endless Archive'
          : 'Continue Archive';

    const badgeItems = opts.newlyEarnedBadges
      .map((id) => CURATOR_BADGES.find((b) => b.id === id))
      .filter(Boolean)
      .map((b) => `<span class="badge-chip">★ Unlocked: ${b!.title}</span>`)
      .join('');

    this.openDialog(`
      <div class="modal-header">
        <div class="modal-header-left">
          <img src="assets/sprites/badge_space.png" alt="" />
          <div>
            <div class="modal-kicker">Archive Shift Complete</div>
            <h2>${shift.name}</h2>
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-val">${opts.curatedInShift}</span>
            <span class="stat-lbl">Cards Curated</span>
          </div>
          <div class="stat-card">
            <span class="stat-val">${opts.accuracy}%</span>
            <span class="stat-lbl">Accuracy</span>
          </div>
          <div class="stat-card">
            <span class="stat-val">${opts.score}</span>
            <span class="stat-lbl">Archive Score</span>
          </div>
        </div>
        ${badgeItems ? `<div class="badges-row" style="margin-bottom:12px;">${badgeItems}</div>` : ''}
        <div class="callout-box">
          <strong>Curator Takeaway:</strong> ${shift.takeaway}
        </div>
      </div>
      <div class="modal-footer">
        <button class="modal-btn" id="shift-replay-btn" type="button">Replay Shift</button>
        <button class="modal-btn primary" id="shift-next-btn" type="button">${nextLabel}</button>
      </div>
    `);

    document.getElementById('shift-replay-btn')?.addEventListener('click', () => {
      soundManager.play('page_flip');
      this.closeDialog(true);
      this.cb.onReplayShift(opts.shiftNumber);
    });

    document.getElementById('shift-next-btn')?.addEventListener('click', () => {
      soundManager.play('page_flip');
      this.closeDialog(true);
      this.cb.onNextShift(nextShift);
    });
  }

  private onDialogKeyDown = (ev: KeyboardEvent): void => {
    if (!this.isModalOpen) return;
    if (ev.code === 'Space' || ev.code === 'Enter') {
      ev.preventDefault();
      const primary = this.dialogContent.querySelector<HTMLButtonElement>('.modal-btn.primary');
      primary?.click();
    } else if (ev.code === 'Escape') {
      const closeBtn = this.dialogContent.querySelector<HTMLButtonElement>('#guide-close-btn');
      if (closeBtn) closeBtn.click();
    }
  };

  private openDialog(html: string): void {
    this.dialogContent.innerHTML = html;
    this.dialogModal.classList.remove('hidden');
    this.hudBar.classList.add('hidden');
    this.bottomBar.classList.add('hidden');
    if (!this.isModalOpen) {
      window.addEventListener('keydown', this.onDialogKeyDown);
    }
    this.isModalOpen = true;
    this.cb.onModalStateChange(true);
  }

  public closeDialog(notify = true): void {
    this.dialogModal.classList.add('hidden');
    window.removeEventListener('keydown', this.onDialogKeyDown);
    if (this.titleModal.classList.contains('hidden')) {
      this.hudBar.classList.remove('hidden');
      this.bottomBar.classList.remove('hidden');
    }
    if (this.isModalOpen) {
      this.isModalOpen = false;
      if (notify) {
        this.cb.onModalStateChange(false);
      }
    }
  }

  public isDialogOpen(): boolean {
    return this.isModalOpen;
  }
}
