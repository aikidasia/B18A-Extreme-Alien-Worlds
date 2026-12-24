import EventEmitter from 'eventemitter3';
import { gameAudio } from './audio';
import { BADGES, BOUNTIES, CONCEPTS, getUpgradeCost, TUTORIAL_STEPS, UPGRADES } from './content';
import { RadarPlotter } from './radarPlotter';
import { ConceptId, PlotDot, SaveData, SectorSample, UpgradeId } from './types';

export interface UIEvents {
  startMission: (resume: boolean) => void;
  skipTutorial: () => void;
  recalibrateBurst: () => void;
  buyUpgrade: (id: UpgradeId) => void;
  modalStateChanged: (open: boolean) => void;
}

export class UIManager extends EventEmitter<UIEvents> {
  private titleOverlay: HTMLElement;
  private btnStart: HTMLButtonElement;
  private btnContinue: HTMLButtonElement;
  private titleHint: HTMLElement;

  private hudRoot: HTMLElement;
  private hudRp: HTMLElement;
  private hudHabitable: HTMLElement;
  private hudBountyText: HTMLElement;
  private hudBountyProgress: HTMLElement;
  private upgradeDot: HTMLElement;
  private muteLabel: HTMLElement;

  private tutorialBanner: HTMLElement;
  private tutorialStepBadge: HTMLElement;
  private tutorialTitle: HTMLElement;
  private tutorialBody: HTMLElement;

  private burstBanner: HTMLElement;
  private burstSub: HTMLElement;
  private btnRecalibrate: HTMLButtonElement;

  private toastContainer: HTMLElement;

  private radarBody: HTMLElement;
  private btnRadarToggle: HTMLButtonElement;
  private radarZoneBadge: HTMLElement;
  private telRadius: HTMLElement;
  private telMetal: HTMLElement;
  private telRad: HTMLElement;
  private radarCaption: HTMLElement;
  private plotter: RadarPlotter;
  private radarCollapsed = false;

  private conceptModal: HTMLElement;
  private conceptEyebrow: HTMLElement;
  private conceptTitle: HTMLElement;
  private conceptBody: HTMLElement;
  private conceptRealWorld: HTMLElement;
  private conceptQueue: ConceptId[] = [];
  private activeConcept: ConceptId | null = null;

  private drawerModal: HTMLElement;
  private drawerTitle: HTMLElement;
  private drawerContent: HTMLElement;
  private drawerTabButtons: NodeListOf<HTMLButtonElement>;
  private activeDrawerTab: 'upgrades' | 'badges' | 'guide' = 'upgrades';
  private drawerOpen = false;

  private latestSave: SaveData | null = null;

  constructor() {
    super();
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnContinue = document.getElementById('btn-continue') as HTMLButtonElement;
    this.titleHint = document.getElementById('title-controls-hint')!;

    this.hudRoot = document.getElementById('hud-root')!;
    this.hudRp = document.getElementById('hud-rp')!;
    this.hudHabitable = document.getElementById('hud-habitable')!;
    this.hudBountyText = document.getElementById('hud-bounty-text')!;
    this.hudBountyProgress = document.getElementById('hud-bounty-progress')!;
    this.upgradeDot = document.getElementById('upgrade-dot')!;
    this.muteLabel = document.getElementById('mute-label')!;

    this.tutorialBanner = document.getElementById('tutorial-banner')!;
    this.tutorialStepBadge = document.getElementById('tutorial-step-badge')!;
    this.tutorialTitle = document.getElementById('tutorial-title')!;
    this.tutorialBody = document.getElementById('tutorial-body')!;

    this.burstBanner = document.getElementById('burst-banner')!;
    this.burstSub = document.getElementById('burst-sub')!;
    this.btnRecalibrate = document.getElementById('btn-recalibrate') as HTMLButtonElement;

    this.toastContainer = document.getElementById('toast-container')!;

    this.radarBody = document.getElementById('radar-body')!;
    this.btnRadarToggle = document.getElementById('btn-radar-toggle') as HTMLButtonElement;
    this.radarZoneBadge = document.getElementById('radar-zone-badge')!;
    this.telRadius = document.getElementById('tel-radius')!;
    this.telMetal = document.getElementById('tel-metal')!;
    this.telRad = document.getElementById('tel-rad')!;
    this.radarCaption = document.getElementById('radar-caption')!;
    this.plotter = new RadarPlotter(document.getElementById('radar-canvas') as HTMLCanvasElement);

    this.conceptModal = document.getElementById('concept-modal')!;
    this.conceptEyebrow = document.getElementById('concept-eyebrow')!;
    this.conceptTitle = document.getElementById('concept-title')!;
    this.conceptBody = document.getElementById('concept-body')!;
    this.conceptRealWorld = document.getElementById('concept-realworld')!;

    this.drawerModal = document.getElementById('drawer-modal')!;
    this.drawerTitle = document.getElementById('drawer-title')!;
    this.drawerContent = document.getElementById('drawer-content')!;
    this.drawerTabButtons = document.querySelectorAll<HTMLButtonElement>('.drawer-tab');

    this.bindEvents();
    this.updateDeviceCopy();
    this.syncMuteButton();
  }

  private updateDeviceCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (isTouch) {
      this.titleHint.textContent = 'Tap any sector to scan • Drag finger to preview telemetry';
    } else {
      this.titleHint.textContent = 'Click any sector to scan • Move mouse or arrows to plot telemetry';
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.playUiClick();
      this.emit('startMission', false);
    });

    this.btnContinue.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.playUiClick();
      this.emit('startMission', true);
    });

    document.getElementById('btn-skip-tutorial')?.addEventListener('click', () => {
      gameAudio.playUiClick();
      this.emit('skipTutorial');
    });

    this.btnRecalibrate.addEventListener('click', () => {
      gameAudio.playUiClick();
      this.emit('recalibrateBurst');
    });

    document.getElementById('btn-upgrades')?.addEventListener('click', () => {
      gameAudio.playUiClick();
      this.openDrawer('upgrades');
    });

    document.getElementById('btn-badges')?.addEventListener('click', () => {
      gameAudio.playUiClick();
      this.openDrawer('badges');
    });

    document.getElementById('btn-bounty-chip')?.addEventListener('click', () => {
      gameAudio.playUiClick();
      this.openDrawer('badges');
    });

    document.getElementById('btn-guide')?.addEventListener('click', () => {
      gameAudio.playUiClick();
      this.openDrawer('guide');
    });

    document.getElementById('btn-mute')?.addEventListener('click', () => {
      gameAudio.unlockAndStartBgm();
      gameAudio.toggleMute();
      this.syncMuteButton();
    });

    this.btnRadarToggle.addEventListener('click', () => {
      gameAudio.playUiClick();
      this.radarCollapsed = !this.radarCollapsed;
      this.radarBody.classList.toggle('hidden', this.radarCollapsed);
      this.btnRadarToggle.textContent = this.radarCollapsed ? 'Show' : 'Hide';
    });

    document.getElementById('btn-concept-ok')?.addEventListener('click', () => {
      gameAudio.playUiClick();
      this.closeCurrentConcept();
    });

    document.getElementById('btn-drawer-close')?.addEventListener('click', () => {
      gameAudio.playUiClick();
      this.closeDrawer();
    });

    this.drawerTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        gameAudio.playUiClick();
        const tab = btn.dataset.tab as 'upgrades' | 'badges' | 'guide';
        this.activeDrawerTab = tab;
        this.renderDrawer();
      });
    });

    // Keyboard shortcuts for modals & start
    window.addEventListener('keydown', (ev) => {
      if (!this.titleOverlay.classList.contains('hidden')) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          gameAudio.unlockAndStartBgm();
          gameAudio.playUiClick();
          this.emit('startMission', false);
        }
        return;
      }
      if (this.activeConcept && (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Escape')) {
        ev.preventDefault();
        gameAudio.playUiClick();
        this.closeCurrentConcept();
        return;
      }
      if (this.drawerOpen && ev.key === 'Escape') {
        ev.preventDefault();
        this.closeDrawer();
      }
    });
  }

  public setResumeAvailable(available: boolean): void {
    this.btnContinue.classList.toggle('hidden', !available);
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');
  }

  public syncMuteButton(): void {
    this.muteLabel.textContent = gameAudio.isMuted() ? 'MUTED' : 'SFX ON';
  }

  public updateHud(save: SaveData): void {
    this.latestSave = save;
    this.hudRp.textContent = String(save.rp);
    this.hudHabitable.textContent = String(save.habitableCharted);

    // Active bounty
    const bounty = BOUNTIES[save.activeBountyIndex];
    if (bounty) {
      const progress = this.getBountyProgress(save, bounty.metric);
      this.hudBountyText.textContent = bounty.title;
      this.hudBountyProgress.textContent = `${Math.min(progress, bounty.target)}/${bounty.target}`;
    } else {
      this.hudBountyText.textContent = 'All Bounties Complete!';
      this.hudBountyProgress.textContent = '★';
    }

    // Check if any telescope upgrade is affordable
    const canAfford = UPGRADES.some((u) => {
      const lvl = save.upgrades[u.id];
      return lvl < u.maxLevel && save.rp >= getUpgradeCost(u, lvl);
    });
    this.upgradeDot.classList.toggle('hidden', !canAfford);

    if (this.drawerOpen) {
      this.renderDrawer();
    }
  }

  private getBountyProgress(save: SaveData, metric: string): number {
    switch (metric) {
      case 'habitable_charted':
        return save.habitableCharted;
      case 'nurseries_scanned':
        return save.nurseriesScanned;
      case 'rogues_scanned':
        return save.roguesScanned;
      case 'bursts_recalibrated':
        return save.burstsRecalibrated;
      case 'sol_found':
        return save.solFound ? 1 : 0;
      case 'total_sectors':
        return save.totalSectorsCharted;
      default:
        return 0;
    }
  }

  public updateTutorial(stepIndex: number, done: boolean): void {
    if (done || stepIndex >= TUTORIAL_STEPS.length) {
      this.tutorialBanner.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[stepIndex];
    this.tutorialBanner.classList.remove('hidden');
    this.tutorialStepBadge.textContent = `GUIDE ${step.step} / ${TUTORIAL_STEPS.length}`;
    this.tutorialTitle.textContent = step.title;
    this.tutorialBody.textContent = step.body;
  }

  public updateCosmicBurst(active: boolean, remainingSec: number): void {
    if (!active) {
      this.burstBanner.classList.add('hidden');
      return;
    }
    this.burstBanner.classList.remove('hidden');
    this.burstSub.textContent = `Readings scrambled (${Math.ceil(remainingSec)}s left). Tap Recalibrate for bonus RP!`;
  }

  public updateTelemetry(sample: SectorSample, dots: PlotDot[], scrambled: boolean): void {
    this.plotter.render(sample, dots, scrambled);

    if (scrambled) {
      this.telRadius.textContent = '??.? kly';
      this.telMetal.textContent = 'ERR';
      this.telRad.textContent = 'SCRAMBLED';
      this.radarZoneBadge.textContent = 'INTERFERENCE';
      this.radarZoneBadge.className = 'zone-badge zone-scrambled';
      this.radarCaption.textContent = 'Cosmic ray burst scrambling sensors — recalibrate shield!';
      return;
    }

    this.telRadius.textContent = `${sample.radiusKly.toFixed(1)} kly`;
    const sign = sample.metallicityDex >= 0 ? '+' : '';
    this.telMetal.textContent = `${sign}${sample.metallicityDex.toFixed(2)}`;
    this.telRad.textContent = `${sample.radiationPct}%`;

    if (sample.zone === 'habitable') {
      this.radarZoneBadge.textContent = 'HABITABLE RING';
      this.radarZoneBadge.className = 'zone-badge zone-habitable';
      this.radarCaption.textContent = 'Rich metals + safe radiation! Ideal for rocky biospheres.';
    } else if (sample.zone === 'core_sterilized') {
      this.radarZoneBadge.textContent = 'HIGH RADIATION';
      this.radarZoneBadge.className = 'zone-badge zone-core';
      this.radarCaption.textContent = sample.nearSupernova
        ? 'Supernova remnant shockwave! Sterilizing radiation spike.'
        : 'Too close to galactic core — frequent supernovae sterilize life.';
    } else {
      this.radarZoneBadge.textContent = 'LOW METALS';
      this.radarZoneBadge.className = 'zone-badge zone-rim';
      this.radarCaption.textContent = 'Outer rim is safe, but too few heavy metals to form rocky worlds.';
    }
  }

  public queueConcept(id: ConceptId): void {
    if (this.activeConcept === id || this.conceptQueue.includes(id)) return;
    this.conceptQueue.push(id);
    if (!this.activeConcept && !this.drawerOpen) {
      this.showNextConcept();
    }
  }

  private setModalHudHidden(hidden: boolean): void {
    if (this.titleOverlay.classList.contains('hidden')) {
      this.hudRoot.classList.toggle('hidden', hidden);
    }
  }

  private showNextConcept(): void {
    const next = this.conceptQueue.shift();
    if (!next) {
      this.activeConcept = null;
      this.conceptModal.classList.add('hidden');
      this.setModalHudHidden(this.drawerOpen);
      this.emit('modalStateChanged', this.drawerOpen);
      return;
    }
    const def = CONCEPTS[next];
    this.activeConcept = next;
    this.conceptEyebrow.textContent = def.eyebrow;
    this.conceptTitle.textContent = def.title;
    this.conceptBody.textContent = def.body;
    this.conceptRealWorld.textContent = def.realWorld;
    this.conceptModal.classList.remove('hidden');
    this.setModalHudHidden(true);
    this.emit('modalStateChanged', true);
  }

  private closeCurrentConcept(): void {
    this.activeConcept = null;
    this.showNextConcept();
  }

  public openDrawer(tab: 'upgrades' | 'badges' | 'guide'): void {
    this.activeDrawerTab = tab;
    this.drawerOpen = true;
    this.drawerModal.classList.remove('hidden');
    this.setModalHudHidden(true);
    this.renderDrawer();
    this.emit('modalStateChanged', true);
  }

  public closeDrawer(): void {
    this.drawerOpen = false;
    this.drawerModal.classList.add('hidden');
    if (this.conceptQueue.length > 0 && !this.activeConcept) {
      this.showNextConcept();
    } else {
      this.setModalHudHidden(Boolean(this.activeConcept));
      this.emit('modalStateChanged', Boolean(this.activeConcept));
    }
  }

  public isModalOpen(): boolean {
    return this.drawerOpen || Boolean(this.activeConcept);
  }

  private renderDrawer(): void {
    const save = this.latestSave;
    if (!save) return;

    this.drawerTabButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === this.activeDrawerTab);
    });

    this.drawerContent.innerHTML = '';

    if (this.activeDrawerTab === 'upgrades') {
      this.drawerTitle.textContent = `Telescope Lenses (${save.rp} RP)`;
      for (const u of UPGRADES) {
        const lvl = save.upgrades[u.id];
        const maxed = lvl >= u.maxLevel;
        const cost = getUpgradeCost(u, lvl);
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
          <div class="item-card-text">
            <div class="item-card-title">${u.name} <span style="color:#34d399;font-size:12px;">Lv ${lvl}/${u.maxLevel}</span></div>
            <div class="item-card-desc">${u.description}</div>
            <div class="item-card-meta">Real Astronomy: ${u.realWorldNote}</div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'btn-buy';
        btn.type = 'button';
        btn.textContent = maxed ? 'MAXED' : `${cost} RP`;
        btn.disabled = maxed || save.rp < cost;
        btn.addEventListener('click', () => {
          this.emit('buyUpgrade', u.id);
        });
        card.appendChild(btn);
        this.drawerContent.appendChild(card);
      }
    } else if (this.activeDrawerTab === 'badges') {
      this.drawerTitle.textContent = 'Stellar Bounties & Research Badges';
      const activeBounty = BOUNTIES[save.activeBountyIndex];
      if (activeBounty) {
        const progress = this.getBountyProgress(save, activeBounty.metric);
        const bCard = document.createElement('div');
        bCard.className = 'item-card earned';
        bCard.innerHTML = `
          <div class="item-card-text">
            <div class="item-card-title">Active Bounty: ${activeBounty.title}</div>
            <div class="item-card-desc">${activeBounty.description}</div>
            <div class="item-card-meta">Progress: ${Math.min(progress, activeBounty.target)} / ${activeBounty.target} &bull; Reward: +${activeBounty.rewardRp} RP &amp; Badge</div>
          </div>
        `;
        this.drawerContent.appendChild(bCard);
      }

      for (const badge of BADGES) {
        const unlocked = save.earnedBadges.includes(badge.id);
        const card = document.createElement('div');
        card.className = `item-card ${unlocked ? 'earned' : ''}`;
        card.innerHTML = `
          <div class="item-card-text">
            <div class="item-card-title">${badge.icon} ${badge.name}</div>
            <div class="item-card-desc">${badge.description}</div>
          </div>
          <span class="badge-pill ${unlocked ? '' : 'locked'}">${unlocked ? 'EARNED' : 'LOCKED'}</span>
        `;
        this.drawerContent.appendChild(card);
      }
    } else {
      this.drawerTitle.textContent = 'Astrobiology Field Guide';
      const allIds = Object.keys(CONCEPTS) as ConceptId[];
      for (const id of allIds) {
        const def = CONCEPTS[id];
        const discovered = save.seenConcepts.includes(id);
        const card = document.createElement('div');
        card.className = `item-card ${discovered ? 'earned' : ''}`;
        card.innerHTML = `
          <div class="item-card-text">
            <div class="item-card-title">${def.title}</div>
            <div class="item-card-desc">${discovered ? def.body : 'Keep exploring the galaxy to unlock this field guide entry!'}</div>
            ${discovered ? `<div class="item-card-meta">Real-World Link: ${def.realWorld}</div>` : ''}
          </div>
        `;
        this.drawerContent.appendChild(card);
      }
    }
  }

  public showToast(message: string, variant: 'emerald' | 'gold' | 'coral' | 'violet' = 'emerald'): void {
    const el = document.createElement('div');
    el.className = `toast-item ${variant !== 'emerald' ? `toast-${variant}` : ''}`;
    el.textContent = message;
    this.toastContainer.appendChild(el);
    while (this.toastContainer.children.length > 3) {
      this.toastContainer.removeChild(this.toastContainer.firstChild!);
    }
    window.setTimeout(() => {
      if (el.parentElement) el.parentElement.removeChild(el);
    }, 3400);
  }
}
