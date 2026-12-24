import {
  GLOSSARY_TERMS,
  SPECTRAL_CLASSES,
  SPECTRAL_ORDER,
  getRankForSorted,
} from '../data/spectralData';
import { drawAbsorptionBarcode } from '../systems/spectrumRenderer';
import type {
  ConceptDialogPayload,
  SpectralClassId,
  StarInstanceData,
} from '../types';

export interface HudCallbacks {
  onStartShift: () => void;
  onTogglePause: () => void;
  onToggleMute: () => boolean;
  onModalOpenChange: (isOpen: boolean) => void;
  onClickSound: () => void;
}

export class HudController {
  private titleScreen = document.getElementById('title-screen')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private uiOverlay = document.getElementById('ui-overlay')!;

  private hudRank = document.getElementById('hud-rank')!;
  private hudSorted = document.getElementById('hud-sorted')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudCatalogCount = document.getElementById('hud-catalog-count')!;
  private btnCatalog = document.getElementById('btn-catalog') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private inspectorSwatch = document.getElementById('inspector-swatch')!;
  private inspectorName = document.getElementById('inspector-name')!;
  private inspectorTemp = document.getElementById('inspector-temp')!;
  private inspectorLum = document.getElementById('inspector-lum')!;
  private inspectorClue = document.getElementById('inspector-clue')!;
  private inspectorToolTag = document.getElementById('inspector-tool-tag')!;
  private inspectorControlHint = document.getElementById('inspector-control-hint')!;
  private barcodeCanvas = document.getElementById('barcode-canvas') as HTMLCanvasElement;

  private feedbackStack = document.getElementById('feedback-stack')!;

  private conceptModal = document.getElementById('concept-modal')!;
  private conceptBadge = document.getElementById('concept-badge')!;
  private conceptTitle = document.getElementById('concept-title')!;
  private conceptBody = document.getElementById('concept-body')!;
  private conceptCallout = document.getElementById('concept-callout')!;
  private conceptOk = document.getElementById('concept-ok') as HTMLButtonElement;

  private catalogModal = document.getElementById('catalog-modal')!;
  private catalogClose = document.getElementById('catalog-close') as HTMLButtonElement;
  private tabClasses = document.getElementById('tab-classes') as HTMLButtonElement;
  private tabGlossary = document.getElementById('tab-glossary') as HTMLButtonElement;
  private catalogClassesView = document.getElementById('catalog-classes-view')!;
  private catalogGlossaryView = document.getElementById('catalog-glossary-view')!;

  private callbacks: HudCallbacks;
  private conceptQueue: ConceptDialogPayload[] = [];
  private activeConcept: ConceptDialogPayload | null = null;
  private catalogOpen = false;
  private unlockedClasses = new Set<SpectralClassId>();
  private currentRankLevel = 1;
  private lastSelectedStar: StarInstanceData | null = null;
  private feedbackTimer: number | null = null;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.bindEvents();
    this.updatePointerCopy();
    this.renderGlossary();
    this.renderCatalog();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.callbacks.onStartShift();
    });

    this.btnPause.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.callbacks.onTogglePause();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMuteLabel(muted);
    });

    this.btnCatalog.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.openCatalog();
    });

    this.catalogClose.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.closeCatalog();
    });

    this.tabClasses.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.catalogClassesView.classList.remove('hidden');
      this.catalogGlossaryView.classList.add('hidden');
    });

    this.tabGlossary.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.catalogGlossaryView.classList.remove('hidden');
      this.catalogClassesView.classList.add('hidden');
    });

    this.conceptOk.addEventListener('click', () => {
      this.callbacks.onClickSound();
      this.dismissConcept();
    });
  }

  private updatePointerCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.inspectorControlHint.textContent = isCoarse
      ? 'Tap star + gate, or drag star into gate'
      : 'Click star + gate, drag star, or press O B A F G K M';
  }

  public showGameplayHud(): void {
    this.titleScreen.classList.add('hidden');
    this.uiOverlay.classList.remove('hidden');
  }

  public setPauseLabel(paused: boolean): void {
    this.btnPause.textContent = paused ? 'Resume' : 'Pause';
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'Audio: Off' : 'Audio: On';
  }

  public updateStats(
    score: number,
    sortedCount: number,
    unlocked: SpectralClassId[],
  ): void {
    const rank = getRankForSorted(sortedCount);
    this.currentRankLevel = rank.level;
    this.hudRank.textContent = rank.title;
    this.hudSorted.textContent = String(sortedCount);
    this.hudScore.textContent = String(score);
    this.hudCatalogCount.textContent = `${unlocked.length}/7`;
    this.inspectorToolTag.textContent = `Tool: ${rank.toolName}`;

    this.unlockedClasses = new Set(unlocked);
    if (this.lastSelectedStar) {
      this.updateInspector(this.lastSelectedStar);
    }
    if (this.catalogOpen) {
      this.renderCatalog();
    }
  }

  public updateInspector(star: StarInstanceData | null): void {
    this.lastSelectedStar = star;
    if (!star) {
      this.inspectorName.textContent = 'Awaiting Starlight...';
      this.inspectorSwatch.style.backgroundColor = '#5ee7ff';
      this.inspectorSwatch.style.color = '#5ee7ff';
      this.inspectorTemp.textContent = '— K';
      this.inspectorLum.textContent = '—';
      this.inspectorClue.textContent = 'Stars arrive along the observatory conveyor.';
      const ctx = this.barcodeCanvas.getContext('2d');
      ctx?.clearRect(0, 0, this.barcodeCanvas.width, this.barcodeCanvas.height);
      return;
    }

    const spec = SPECTRAL_CLASSES[star.spectralClass];
    this.inspectorName.textContent = star.name;
    this.inspectorSwatch.style.backgroundColor = spec.colorHex;
    this.inspectorSwatch.style.color = spec.colorHex;
    this.inspectorTemp.textContent = `${star.tempK.toLocaleString()} K`;
    this.inspectorLum.textContent = star.luminosityText;
    this.inspectorClue.textContent = spec.shortClue;

    drawAbsorptionBarcode(this.barcodeCanvas, star.spectralClass, {
      showWavelengthRuler: this.currentRankLevel >= 2,
      showElementTags: this.currentRankLevel >= 3,
      jitterSeed: star.jitterSeed,
    });
  }

  public showDiscoveryToast(
    spectralClass: SpectralClassId,
    starName: string,
    isNewClass: boolean,
  ): void {
    const spec = SPECTRAL_CLASSES[spectralClass];
    const header = isNewClass
      ? `New Class Unlocked: ${spec.title}!`
      : `Sorted ${starName} -> ${spec.id}-Type Gate!`;

    this.showBanner(
      'discovery',
      header,
      `Exoplanet Found: ${spec.exoplanet.name} (${spec.exoplanet.orbitAu}) — ${spec.exoplanet.summary}`,
      [
        `Goldilocks Zone: ${spec.habitableZoneAu}`,
        `Lifespan: ${spec.lifespanLabel}`,
        `Temp: ${spec.tempRangeLabel}`,
      ],
      4800,
    );
  }

  public showCoachingTip(
    star: StarInstanceData,
    chosenGate: SpectralClassId,
  ): void {
    const actual = SPECTRAL_CLASSES[star.spectralClass];
    const chosen = SPECTRAL_CLASSES[chosenGate];
    const hotterOrCooler =
      SPECTRAL_ORDER.indexOf(star.spectralClass) < SPECTRAL_ORDER.indexOf(chosenGate)
        ? `hotter than ${chosenGate}-type (${chosen.tempRangeLabel})`
        : `cooler than ${chosenGate}-type (${chosen.tempRangeLabel})`;

    this.showBanner(
      'tip',
      `Quick Spectral Tip — Try Again!`,
      `${star.name} is ${star.tempK.toLocaleString()} K, which is ${hotterOrCooler}. Clue: ${actual.shortClue} Match it to the ${actual.id} ("${actual.mnemonicWord}") gate!`,
      [`Target Temp: ${actual.tempRangeLabel}`, `Key Feature: ${actual.keySignature}`],
      5200,
    );
  }

  private showBanner(
    kind: 'tip' | 'discovery',
    title: string,
    body: string,
    chips: string[],
    durationMs: number,
  ): void {
    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
    this.feedbackStack.innerHTML = '';

    const el = document.createElement('div');
    el.className = `feedback-banner ${kind === 'tip' ? 'feedback-tip' : 'feedback-discovery'}`;

    const content = document.createElement('div');
    const h = document.createElement('div');
    h.className = 'feedback-title';
    h.textContent = title;
    const p = document.createElement('p');
    p.className = 'feedback-body';
    p.textContent = body;
    content.appendChild(h);
    content.appendChild(p);

    if (chips.length > 0) {
      const chipWrap = document.createElement('div');
      chipWrap.className = 'discovery-chips';
      for (const text of chips) {
        const span = document.createElement('span');
        span.className = 'chip';
        span.textContent = text;
        chipWrap.appendChild(span);
      }
      content.appendChild(chipWrap);
    }

    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn-secondary';
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Dismiss message');
    closeBtn.style.minHeight = '32px';
    closeBtn.style.padding = '4px 10px';
    closeBtn.addEventListener('click', () => {
      this.feedbackStack.innerHTML = '';
    });

    el.appendChild(content);
    el.appendChild(closeBtn);
    this.feedbackStack.appendChild(el);

    this.feedbackTimer = window.setTimeout(() => {
      this.feedbackStack.innerHTML = '';
      this.feedbackTimer = null;
    }, durationMs);
  }

  public enqueueConcept(payload: ConceptDialogPayload): void {
    if (this.activeConcept?.id === payload.id) return;
    if (this.conceptQueue.some((c) => c.id === payload.id)) return;
    this.conceptQueue.push(payload);
    if (!this.activeConcept && !this.catalogOpen) {
      this.presentNextConcept();
    }
  }

  private presentNextConcept(): void {
    const next = this.conceptQueue.shift();
    if (!next) {
      this.activeConcept = null;
      this.conceptModal.classList.add('hidden');
      this.callbacks.onModalOpenChange(this.catalogOpen);
      return;
    }

    this.activeConcept = next;
    this.conceptBadge.textContent = next.badge;
    this.conceptTitle.textContent = next.title;
    this.conceptBody.textContent = next.body;
    this.conceptCallout.textContent = next.callout;
    this.conceptOk.textContent = next.buttonLabel ?? 'Got It!';
    this.conceptModal.classList.remove('hidden');
    this.callbacks.onModalOpenChange(true);
  }

  public dismissConcept(): void {
    if (!this.activeConcept) return;
    this.activeConcept = null;
    if (this.conceptQueue.length > 0) {
      this.presentNextConcept();
    } else {
      this.conceptModal.classList.add('hidden');
      this.callbacks.onModalOpenChange(this.catalogOpen);
    }
  }

  public dismissAnyModal(): void {
    if (this.catalogOpen) {
      this.closeCatalog();
    } else if (this.activeConcept) {
      this.dismissConcept();
    }
  }

  public isModalOpen(): boolean {
    return this.catalogOpen || this.activeConcept !== null;
  }

  public openCatalog(): void {
    this.renderCatalog();
    this.catalogOpen = true;
    this.catalogModal.classList.remove('hidden');
    this.callbacks.onModalOpenChange(true);
  }

  public closeCatalog(): void {
    this.catalogOpen = false;
    this.catalogModal.classList.add('hidden');
    if (this.activeConcept === null && this.conceptQueue.length > 0) {
      this.presentNextConcept();
    } else {
      this.callbacks.onModalOpenChange(this.activeConcept !== null);
    }
  }

  private renderCatalog(): void {
    this.catalogClassesView.innerHTML = '';
    for (const id of SPECTRAL_ORDER) {
      const spec = SPECTRAL_CLASSES[id];
      const unlocked = this.unlockedClasses.has(id);
      const card = document.createElement('div');
      card.className = `catalog-item${unlocked ? '' : ' locked'}`;

      const head = document.createElement('div');
      head.className = 'catalog-item-head';

      const badge = document.createElement('span');
      badge.className = 'class-badge';
      badge.style.background = spec.colorHex;
      badge.textContent = `${spec.id} · "${spec.mnemonicWord}"`;

      const temp = document.createElement('span');
      temp.style.fontSize = '13px';
      temp.style.color = '#a6bddf';
      temp.textContent = spec.tempRangeLabel;

      head.appendChild(badge);
      head.appendChild(temp);
      card.appendChild(head);

      const miniBar = document.createElement('canvas');
      miniBar.width = 220;
      miniBar.height = 28;
      miniBar.style.width = '100%';
      miniBar.style.height = '24px';
      miniBar.style.borderRadius = '6px';
      drawAbsorptionBarcode(miniBar, id, {
        showWavelengthRuler: false,
        showElementTags: false,
      });
      card.appendChild(miniBar);

      if (unlocked) {
        const lines = [
          `<strong>${spec.title}</strong>`,
          `<strong>Barcode:</strong> ${spec.keySignature}`,
          `<strong>Lifespan:</strong> ${spec.lifespanLabel}`,
          `<strong>Goldilocks Zone:</strong> ${spec.habitableZoneAu}`,
          `<strong>Exoplanet:</strong> ${spec.exoplanet.name} (${spec.exoplanet.orbitAu})`,
        ];
        for (const html of lines) {
          const d = document.createElement('div');
          d.className = 'catalog-stat';
          d.innerHTML = html;
          card.appendChild(d);
        }
      } else {
        const d = document.createElement('div');
        d.className = 'catalog-stat';
        d.textContent = `Sort an ${spec.id}-type star (${spec.tempRangeLabel}) to unlock its Goldilocks zone and exoplanet card!`;
        card.appendChild(d);
      }

      this.catalogClassesView.appendChild(card);
    }
  }

  private renderGlossary(): void {
    this.catalogGlossaryView.innerHTML = '';
    for (const item of GLOSSARY_TERMS) {
      const card = document.createElement('div');
      card.className = 'glossary-card';
      const h4 = document.createElement('h4');
      h4.textContent = item.term;
      const p = document.createElement('p');
      p.textContent = item.definition;
      card.appendChild(h4);
      card.appendChild(p);
      this.catalogGlossaryView.appendChild(card);
    }
  }
}
