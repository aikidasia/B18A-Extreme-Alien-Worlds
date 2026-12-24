import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { ObservatoryAudio } from './audio';
import { GLOSSARY, GLOSSARY_LIST, WIZARDS } from './data/glossary';
import { CLASSIFICATIONS, MOLECULE_ORDER, MOLECULES, WORLDS } from './data/worlds';
import { BackdropRenderer } from './renderers/backdrop';
import { JwstPlotRenderer } from './renderers/jwstPlot';
import { RvPlotRenderer } from './renderers/rvPlot';
import { TessPlotRenderer } from './renderers/tessPlot';
import type {
  ClassificationId,
  ConsoleId,
  MoleculeId,
  SaveData,
  ScreenMode,
  WorldProgress,
  WorldSpec,
} from './types';

const SAVE_KEY = 'exoplanet_archive_save_v1';

function createDefaultWorldProgress(world: WorldSpec): WorldProgress {
  return {
    filterValue: 22,
    detrendValue: 18,
    recalibrated: false,
    markedTransits: [false, false, false],
    tessLocked: false,
    rvAmplitudeGuess: Math.round(world.rvMaxScale * 0.45 * 10) / 10,
    rvPhaseGuess: 0.05,
    rvLocked: false,
    selectedMolecules: [],
    jwstLocked: false,
    selectedClassification: null,
    published: false,
  };
}

function createDefaultSave(): SaveData {
  const worlds: Record<string, WorldProgress> = {};
  for (const w of WORLDS) {
    worlds[w.id] = createDefaultWorldProgress(w);
  }
  return {
    schemaVersion: 1,
    currentWorldIndex: 0,
    activeConsole: 'tess',
    score: 0,
    tutorialStep: 0,
    tutorialCompleted: false,
    seenWizards: [],
    worlds,
  };
}

function hydrateSave(raw: unknown): SaveData {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<SaveData>;
  const mergedWorlds: Record<string, WorldProgress> = {};
  for (const w of WORLDS) {
    const def = createDefaultWorldProgress(w);
    const saved = obj.worlds?.[w.id];
    mergedWorlds[w.id] = saved
      ? {
          ...def,
          ...saved,
          markedTransits:
            Array.isArray(saved.markedTransits) && saved.markedTransits.length === 3
              ? saved.markedTransits.map(Boolean)
              : def.markedTransits,
          selectedMolecules: Array.isArray(saved.selectedMolecules)
            ? (saved.selectedMolecules.filter((m) => Boolean(MOLECULES[m])) as MoleculeId[])
            : [],
        }
      : def;
  }
  return {
    ...base,
    currentWorldIndex:
      typeof obj.currentWorldIndex === 'number' &&
      obj.currentWorldIndex >= 0 &&
      obj.currentWorldIndex < WORLDS.length
        ? obj.currentWorldIndex
        : 0,
    activeConsole:
      obj.activeConsole === 'tess' ||
      obj.activeConsole === 'rv' ||
      obj.activeConsole === 'jwst' ||
      obj.activeConsole === 'dossier'
        ? obj.activeConsole
        : 'tess',
    score: typeof obj.score === 'number' && Number.isFinite(obj.score) ? obj.score : 0,
    tutorialStep: typeof obj.tutorialStep === 'number' ? obj.tutorialStep : 0,
    tutorialCompleted: Boolean(obj.tutorialCompleted),
    seenWizards: Array.isArray(obj.seenWizards) ? obj.seenWizards.map(String) : [],
    worlds: mergedWorlds,
  };
}

class ExoplanetArchiveApp {
  private screen: ScreenMode = 'title';
  private save: SaveData = createDefaultSave();
  private audio = new ObservatoryAudio();
  private backdrop: BackdropRenderer;

  private tessRenderer: TessPlotRenderer | null = null;
  private rvRenderer: RvPlotRenderer | null = null;
  private jwstRenderer: JwstPlotRenderer | null = null;

  private feedbackMessage = '';
  private feedbackKind: 'info' | 'success' | 'error' = 'info';
  private paused = false;
  private lastTs = 0;

  // DOM references
  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private appShell = document.getElementById('app-shell') as HTMLElement;
  private victoryOverlay = document.getElementById('victory-overlay') as HTMLElement;
  private worldPillsEl = document.getElementById('world-pills') as HTMLElement;
  private consoleTabsEl = document.getElementById('console-tabs') as HTMLElement;
  private consoleDeckEl = document.getElementById('console-deck') as HTMLElement;
  private scoreChipEl = document.getElementById('score-chip') as HTMLElement;
  private mentorBadgeEl = document.getElementById('mentor-badge') as HTMLElement;
  private mentorTextEl = document.getElementById('mentor-text') as HTMLElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private wizardModal = document.getElementById('wizard-modal') as HTMLElement;
  private glossaryModal = document.getElementById('glossary-modal') as HTMLElement;

  constructor() {
    const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    this.backdrop = new BackdropRenderer(bgCanvas);
    this.bindGlobalEvents();
    this.registerWindowHandle();
    void this.initStorage();
    this.startLoop();
  }

  private async initStorage(): Promise<void> {
    const raw = await loadState<SaveData | null>(SAVE_KEY, null);
    this.save = hydrateSave(raw);
    this.syncWindowState();
    registerAutoSave(() => ({ [SAVE_KEY]: this.save }), { intervalMs: 12000 });
  }

  private persist(): void {
    void saveState(SAVE_KEY, this.save);
    this.syncWindowState();
  }

  private get currentWorld(): WorldSpec {
    return WORLDS[this.save.currentWorldIndex] || WORLDS[0];
  }

  private get currentProg(): WorldProgress {
    return this.save.worlds[this.currentWorld.id];
  }

  private get publishedCount(): number {
    return WORLDS.filter((w) => this.save.worlds[w.id]?.published).length;
  }

  private isWorldUnlocked(index: number): boolean {
    if (index === 0) return true;
    const prev = WORLDS[index - 1];
    return Boolean(this.save.worlds[prev.id]?.published);
  }

  private bindGlobalEvents(): void {
    const startBtn = document.getElementById('btn-start') as HTMLButtonElement;
    startBtn.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.audio.playLockIn();
      this.startPlaying();
    });

    document.getElementById('btn-glossary')?.addEventListener('click', () => {
      this.audio.playClick();
      this.openGlossary();
    });
    document.getElementById('btn-glossary-close')?.addEventListener('click', () => {
      this.audio.playClick();
      this.glossaryModal.classList.add('hidden');
    });
    document.getElementById('btn-help')?.addEventListener('click', () => {
      this.audio.playClick();
      this.openWizard(this.save.activeConsole, true);
    });
    document.getElementById('btn-wizard-close')?.addEventListener('click', () => {
      this.audio.playClick();
      this.wizardModal.classList.add('hidden');
    });
    this.btnMute.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
    });

    document.getElementById('btn-replay')?.addEventListener('click', () => {
      this.audio.playLockIn();
      this.save = createDefaultSave();
      this.persist();
      this.victoryOverlay.classList.add('hidden');
      this.startPlaying();
    });
    document.getElementById('btn-review')?.addEventListener('click', () => {
      this.audio.playClick();
      this.victoryOverlay.classList.add('hidden');
      this.screen = 'playing';
      this.appShell.classList.remove('hidden');
      this.renderAll();
    });

    // Global click delegation for clickable glossary vocabulary terms
    document.addEventListener('click', (ev) => {
      const target = ev.target as HTMLElement | null;
      const termKey = target?.dataset?.term;
      if (termKey && GLOSSARY[termKey]) {
        this.audio.playClick();
        this.openGlossary(termKey);
      }
    });

    // Keyboard shortcuts & responsive observatory controls
    window.addEventListener('keydown', (ev) => {
      if (this.screen !== 'playing') return;
      const key = ev.key.toLowerCase();
      if (key === '1') this.switchConsole('tess');
      else if (key === '2') this.switchConsole('rv');
      else if (key === '3') this.switchConsole('jwst');
      else if (key === '4') this.switchConsole('dossier');
      else if (key === 'g') this.openGlossary();
      else if (key === 'm') {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
      } else if (ev.key === 'Escape') {
        this.wizardModal.classList.add('hidden');
        this.glossaryModal.classList.add('hidden');
      } else if (ev.key === 'ArrowRight' || key === 'd') {
        this.nudgeActiveControl(1);
      } else if (ev.key === 'ArrowLeft' || key === 'a') {
        this.nudgeActiveControl(-1);
      } else if (ev.key === 'ArrowUp' || key === 'w') {
        this.nudgeSecondaryControl(1);
      } else if (ev.key === 'ArrowDown' || key === 's') {
        this.nudgeSecondaryControl(-1);
      } else if (ev.key === ' ' || ev.key === 'Enter') {
        if (this.save.activeConsole === 'tess') {
          ev.preventDefault();
          document.getElementById('btn-recal')?.click();
        }
      }
    });

    window.addEventListener('resize', () => {
      this.backdrop.resize();
      this.tessRenderer?.resize();
      this.rvRenderer?.resize();
      this.jwstRenderer?.resize();
    });
  }

  private nudgeActiveControl(dir: number): void {
    const p = this.currentProg;
    if (this.save.activeConsole === 'tess') {
      p.filterValue = Math.max(0, Math.min(100, p.filterValue + dir * 4));
      const sl = document.getElementById('sl-filter') as HTMLInputElement | null;
      if (sl) {
        sl.value = String(p.filterValue);
        sl.dispatchEvent(new Event('input'));
      }
      this.syncWindowState();
    } else if (this.save.activeConsole === 'rv') {
      const w = this.currentWorld;
      p.rvAmplitudeGuess = Math.max(0.5, Math.min(w.rvMaxScale, Math.round((p.rvAmplitudeGuess + dir * 0.3) * 10) / 10));
      const sl = document.getElementById('sl-rv-amp') as HTMLInputElement | null;
      if (sl) {
        sl.value = String(p.rvAmplitudeGuess);
        sl.dispatchEvent(new Event('input'));
      }
      this.syncWindowState();
    }
  }

  private nudgeSecondaryControl(dir: number): void {
    const p = this.currentProg;
    if (this.save.activeConsole === 'tess') {
      p.detrendValue = Math.max(0, Math.min(100, p.detrendValue + dir * 4));
      const sl = document.getElementById('sl-detrend') as HTMLInputElement | null;
      if (sl) {
        sl.value = String(p.detrendValue);
        sl.dispatchEvent(new Event('input'));
      }
      this.syncWindowState();
    } else if (this.save.activeConsole === 'rv') {
      p.rvPhaseGuess = Math.max(0, Math.min(1, Math.round((p.rvPhaseGuess + dir * 0.04) * 100) / 100));
      const sl = document.getElementById('sl-rv-phase') as HTMLInputElement | null;
      if (sl) {
        sl.value = String(p.rvPhaseGuess);
        sl.dispatchEvent(new Event('input'));
      }
      this.syncWindowState();
    }
  }

  private startPlaying(): void {
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.appShell.classList.remove('hidden');
    this.btnMute.textContent = this.audio.isMuted() ? 'SFX: OFF' : 'SFX: ON';
    // Console 1 launches directly into ASTRID's live interactive tutorial;
    // Consoles 2–4 auto-trigger their pop-up Explanation Wizards on first visit!
    if (!this.save.seenWizards.includes('tess')) {
      this.save.seenWizards.push('tess');
    }
    this.renderAll();
    this.syncWindowState();
  }

  private switchConsole(id: ConsoleId): void {
    if (this.save.activeConsole === id) return;
    this.audio.playClick();
    this.save.activeConsole = id;
    this.feedbackMessage = '';
    this.persist();
    this.renderAll();
    this.openWizard(id, false);
  }

  private selectWorld(index: number): void {
    if (!this.isWorldUnlocked(index)) {
      this.audio.playError();
      return;
    }
    this.audio.playClick();
    this.save.currentWorldIndex = index;
    this.save.activeConsole = 'tess';
    this.feedbackMessage = '';
    this.persist();
    this.renderAll();
  }

  private openWizard(consoleId: ConsoleId, force: boolean): void {
    const spec = WIZARDS[consoleId];
    if (!spec) return;
    if (!force && this.save.seenWizards.includes(spec.id)) return;
    if (!this.save.seenWizards.includes(spec.id)) {
      this.save.seenWizards.push(spec.id);
      this.persist();
    }

    (document.getElementById('wizard-badge') as HTMLElement).textContent = spec.badge;
    (document.getElementById('wizard-title') as HTMLElement).textContent = spec.title;
    (document.getElementById('wizard-summary') as HTMLElement).textContent = spec.summary;

    const stepsEl = document.getElementById('wizard-steps') as HTMLElement;
    stepsEl.innerHTML = spec.steps.map((s) => `<li>${s}</li>`).join('');

    const termsEl = document.getElementById('wizard-terms') as HTMLElement;
    termsEl.innerHTML = spec.terms
      .map((k) => {
        const g = GLOSSARY[k];
        return g
          ? `<button type="button" class="term-chip" data-term="${g.key}">? ${g.term}</button>`
          : '';
      })
      .join('');

    this.wizardModal.classList.remove('hidden');
  }

  private openGlossary(highlightKey?: string): void {
    const listEl = document.getElementById('glossary-list') as HTMLElement;
    listEl.innerHTML = GLOSSARY_LIST.map(
      (g) => `
      <div class="glossary-entry ${g.key === highlightKey ? 'highlight' : ''}" id="gloss-${g.key}">
        <h4>${g.term} <span>${g.category}</span></h4>
        <p>${g.plainDefinition}</p>
        <small>Real Observatory Link: ${g.realWorldConnection}</small>
      </div>
    `,
    ).join('');
    this.glossaryModal.classList.remove('hidden');
    if (highlightKey) {
      document.getElementById(`gloss-${highlightKey}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  private renderAll(): void {
    this.scoreChipEl.textContent = `SCORE: ${this.save.score}`;
    this.renderWorldPills();
    this.renderConsoleTabs();
    this.renderActiveConsole();
    this.renderMentorGuidance();
    this.syncWindowState();
  }

  private renderWorldPills(): void {
    this.worldPillsEl.innerHTML = '';
    WORLDS.forEach((w, idx) => {
      const unlocked = this.isWorldUnlocked(idx);
      const published = this.save.worlds[w.id]?.published;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `world-pill ${idx === this.save.currentWorldIndex ? 'active' : ''} ${
        published ? 'published' : ''
      } ${!unlocked ? 'locked' : ''}`;
      btn.innerHTML = `<span class="pill-dot"></span>${w.name}${published ? ' ✓' : !unlocked ? ' 🔒' : ''}`;
      btn.addEventListener('click', () => this.selectWorld(idx));
      this.worldPillsEl.appendChild(btn);
    });
  }

  private renderConsoleTabs(): void {
    const p = this.currentProg;
    const tabs: Array<{ id: ConsoleId; num: string; name: string; done: boolean }> = [
      { id: 'tess', num: '01 • TESS', name: 'Light Curve', done: p.tessLocked },
      { id: 'rv', num: '02 • DOPPLER', name: 'Radial Velocity', done: p.rvLocked },
      { id: 'jwst', num: '03 • JWST', name: 'IR Spectra', done: p.jwstLocked },
      { id: 'dossier', num: '04 • ARCHIVE', name: 'Habitability Dossier', done: p.published },
    ];
    this.consoleTabsEl.innerHTML = '';
    for (const t of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `console-tab ${this.save.activeConsole === t.id ? 'active' : ''} ${
        t.done ? 'done' : ''
      }`;
      btn.innerHTML = `
        <div>
          <span class="tab-num">${t.num}</span>
          <span class="tab-name">${t.name}</span>
        </div>
        <span class="tab-status">${t.done ? 'LOCKED' : this.save.activeConsole === t.id ? 'ACTIVE' : 'OPEN'}</span>
      `;
      btn.addEventListener('click', () => this.switchConsole(t.id));
      this.consoleTabsEl.appendChild(btn);
    }
  }

  private renderActiveConsole(): void {
    this.tessRenderer = null;
    this.rvRenderer = null;
    this.jwstRenderer = null;

    const c = this.save.activeConsole;
    if (c === 'tess') this.buildTessConsole();
    else if (c === 'rv') this.buildRvConsole();
    else if (c === 'jwst') this.buildJwstConsole();
    else this.buildDossierConsole();
  }

  private buildTessConsole(): void {
    const w = this.currentWorld;
    const p = this.currentProg;
    const markedCount = p.markedTransits.filter(Boolean).length;

    this.consoleDeckEl.innerHTML = `
      <section class="plot-column">
        <div class="panel-head">
          <h2>TESS Transit Photometry — ${w.name}</h2>
          <div class="target-meta">${w.designation} • ${w.starType}</div>
        </div>
        <div class="canvas-frame">
          <canvas id="tess-canvas"></canvas>
        </div>
      </section>
      <aside class="controls-column">
        <div class="control-box">
          <h3>Sensor Recalibration</h3>
          <div class="slider-row">
            <div class="slider-label">
              <span><span class="vocab-term" data-term="detrending">Noise Filter</span></span>
              <span class="val" id="val-filter">${p.filterValue}%</span>
            </div>
            <input id="sl-filter" type="range" min="0" max="100" value="${p.filterValue}" />
          </div>
          <div class="slider-row">
            <div class="slider-label">
              <span>Baseline Detrending</span>
              <span class="val" id="val-detrend">${p.detrendValue}%</span>
            </div>
            <input id="sl-detrend" type="range" min="0" max="100" value="${p.detrendValue}" />
          </div>
          <div class="action-row">
            <button id="btn-recal" class="btn-secondary" type="button">Recalibrate Sensors (Pulse)</button>
          </div>
        </div>

        <div class="control-box">
          <h3>Transit Measurements</h3>
          <div class="stat-grid">
            <div class="stat-card">
              <div class="k">Signal Clarity</div>
              <div class="v" id="st-clarity">--</div>
            </div>
            <div class="stat-card">
              <div class="k">Dips Marked</div>
              <div class="v ${markedCount === 3 ? 'good' : ''}" id="st-dips">${markedCount} / 3</div>
            </div>
            <div class="stat-card">
              <div class="k"><span class="vocab-term" data-term="orbital_period">Orbital Period</span></div>
              <div class="v">${markedCount >= 2 ? `${w.periodDays.toFixed(1)} days` : 'Mark ≥2 dips'}</div>
            </div>
            <div class="stat-card">
              <div class="k">Est. Radius</div>
              <div class="v">${markedCount === 3 ? `${w.estimatedRadiusEarth.toFixed(2)} R⊕` : 'Pending'}</div>
            </div>
          </div>
          <div class="action-row">
            <button id="btn-lock-tess" class="btn-primary" type="button" ${
              markedCount < 3 || p.tessLocked ? 'disabled' : ''
            }>${p.tessLocked ? 'TESS DATA LOCKED ✓' : 'LOCK TRANSIT DATA'}</button>
          </div>
        </div>
        ${this.renderFeedbackHtml()}
      </aside>
    `;

    const canvas = document.getElementById('tess-canvas') as HTMLCanvasElement;
    this.tessRenderer = new TessPlotRenderer(canvas);
    this.updateTessClarityReadout();

    const slFilter = document.getElementById('sl-filter') as HTMLInputElement;
    const slDetrend = document.getElementById('sl-detrend') as HTMLInputElement;

    const onSliderChange = (): void => {
      p.filterValue = Number(slFilter.value);
      p.detrendValue = Number(slDetrend.value);
      (document.getElementById('val-filter') as HTMLElement).textContent = `${p.filterValue}%`;
      (document.getElementById('val-detrend') as HTMLElement).textContent = `${p.detrendValue}%`;
      this.updateTessClarityReadout();
      if (this.save.tutorialStep === 0 && (this.tessRenderer?.getCalibrationQuality(w, p) ?? 0) >= 70) {
        this.save.tutorialStep = 1;
        this.renderMentorGuidance();
      }
    };
    slFilter.addEventListener('input', onSliderChange);
    slDetrend.addEventListener('input', onSliderChange);

    document.getElementById('btn-recal')?.addEventListener('click', () => {
      void this.audio.unlockAndStart();
      this.audio.playPulseWave();
      this.tessRenderer?.triggerPulseWave();
      const quality = this.tessRenderer?.getCalibrationQuality(w, p) ?? 0;
      if (quality >= 70) {
        p.recalibrated = true;
        this.setFeedback(
          `Pulse wave locked! Signal clarity ${quality}%. Tap all 3 repeating brightness dips on the graph.`,
          'success',
        );
        if (this.save.tutorialStep <= 1) this.save.tutorialStep = 2;
      } else {
        this.setFeedback(
          `Clarity is ${quality}%. Tune Noise Filter (~${w.targetFilter}%) & Detrending (~${w.targetDetrend}%) until ≥70%, then recalibrate!`,
          'info',
        );
      }
      this.persist();
      this.updateFeedbackDom();
      this.renderMentorGuidance();
    });

    canvas.addEventListener('pointerdown', (ev) => {
      void this.audio.unlockAndStart();
      const hitIdx = this.tessRenderer?.hitTestTransit(ev.clientX, ev.clientY, w) ?? -1;
      if (hitIdx >= 0) {
        if (!p.markedTransits[hitIdx]) {
          p.markedTransits[hitIdx] = true;
          this.audio.playLockIn();
          const count = p.markedTransits.filter(Boolean).length;
          if (count === 3) {
            this.setFeedback(
              `All 3 transits marked! Period = ${w.periodDays.toFixed(1)} days, Radius ≈ ${w.estimatedRadiusEarth.toFixed(2)} R⊕. Click Lock Transit Data!`,
              'success',
            );
            if (this.save.tutorialStep <= 2) this.save.tutorialStep = 3;
          } else {
            this.setFeedback(`Transit T${hitIdx + 1} marked (${count}/3). Spot the remaining dips!`, 'info');
          }
          this.persist();
          this.renderActiveConsole();
          this.renderMentorGuidance();
        }
      } else {
        this.audio.playError();
        this.setFeedback(
          'No transit dip at that point. Recalibrate the filters to reveal the 3 downward dips clearly, then tap directly on each dip!',
          'error',
        );
        this.updateFeedbackDom();
      }
    });

    document.getElementById('btn-lock-tess')?.addEventListener('click', () => {
      if (p.tessLocked) return;
      p.tessLocked = true;
      this.save.score += 250;
      if (this.save.tutorialStep <= 3) {
        this.save.tutorialStep = 4;
        this.save.tutorialCompleted = true;
      }
      this.audio.playLockIn();
      this.setFeedback('TESS Photometry locked! Advancing to Console 2 (Radial Velocity)...', 'success');
      this.persist();
      this.switchConsole('rv');
    });
  }

  private updateTessClarityReadout(): void {
    const el = document.getElementById('st-clarity');
    if (!el || !this.tessRenderer) return;
    const q = this.tessRenderer.getCalibrationQuality(this.currentWorld, this.currentProg);
    el.textContent = `${q}%`;
    el.className = `v ${q >= 70 ? 'good' : ''}`;
  }

  private buildRvConsole(): void {
    const w = this.currentWorld;
    const p = this.currentProg;

    this.consoleDeckEl.innerHTML = `
      <section class="plot-column">
        <div class="panel-head">
          <h2>Radial Velocity &amp; Doppler Shift — ${w.name}</h2>
          <div class="target-meta">Scale: ±${w.rvMaxScale.toFixed(1)} ${w.rvUnit}</div>
        </div>
        <div class="canvas-frame">
          <canvas id="rv-canvas"></canvas>
        </div>
      </section>
      <aside class="controls-column">
        <div class="control-box">
          <h3><span class="vocab-term" data-term="doppler_shift">Doppler Wave</span> Alignment</h3>
          <div class="slider-row">
            <div class="slider-label">
              <span>Velocity Amplitude (K)</span>
              <span class="val" id="val-rv-amp">${p.rvAmplitudeGuess.toFixed(1)} ${w.rvUnit}</span>
            </div>
            <input id="sl-rv-amp" type="range" min="0.5" max="${w.rvMaxScale}" step="0.1" value="${p.rvAmplitudeGuess}" />
          </div>
          <div class="slider-row">
            <div class="slider-label">
              <span>Orbital Phase (φ)</span>
              <span class="val" id="val-rv-phase">${p.rvPhaseGuess.toFixed(2)}</span>
            </div>
            <input id="sl-rv-phase" type="range" min="0" max="1" step="0.01" value="${p.rvPhaseGuess}" />
          </div>
        </div>

        <div class="control-box">
          <h3>Mass &amp; Companion Check</h3>
          <div class="stat-grid">
            <div class="stat-card">
              <div class="k">Curve Fit</div>
              <div class="v" id="st-rv-fit">--</div>
            </div>
            <div class="stat-card">
              <div class="k">Derived Mass</div>
              <div class="v ${w.isBinaryFalsePositive && p.rvLocked ? 'warn' : ''}" id="st-rv-mass">${
                p.rvLocked ? w.estimatedMassLabel : 'Align curve'
              }</div>
            </div>
            <div class="stat-card">
              <div class="k">Bulk Density</div>
              <div class="v">${p.rvLocked ? `${w.densityGcm3.toFixed(1)} g/cm³` : 'Pending'}</div>
            </div>
            <div class="stat-card">
              <div class="k">Binary Check</div>
              <div class="v ${w.isBinaryFalsePositive ? 'warn' : 'good'}">${
                p.rvLocked ? (w.isBinaryFalsePositive ? 'BINARY STAR!' : 'Planetary') : 'Checking'
              }</div>
            </div>
          </div>
          <div class="action-row">
            <button id="btn-lock-rv" class="btn-primary" type="button" ${p.rvLocked ? 'disabled' : ''}>${
              p.rvLocked ? 'MASS DATA LOCKED ✓' : 'LOCK MASS MEASUREMENT'
            }</button>
          </div>
        </div>
        ${this.renderFeedbackHtml()}
      </aside>
    `;

    const canvas = document.getElementById('rv-canvas') as HTMLCanvasElement;
    this.rvRenderer = new RvPlotRenderer(canvas);
    this.updateRvFitReadout();

    const slAmp = document.getElementById('sl-rv-amp') as HTMLInputElement;
    const slPhase = document.getElementById('sl-rv-phase') as HTMLInputElement;

    const onChange = (): void => {
      p.rvAmplitudeGuess = Number(slAmp.value);
      p.rvPhaseGuess = Number(slPhase.value);
      (document.getElementById('val-rv-amp') as HTMLElement).textContent = `${p.rvAmplitudeGuess.toFixed(1)} ${w.rvUnit}`;
      (document.getElementById('val-rv-phase') as HTMLElement).textContent = p.rvPhaseGuess.toFixed(2);
      this.updateRvFitReadout();
    };
    slAmp.addEventListener('input', onChange);
    slPhase.addEventListener('input', onChange);

    document.getElementById('btn-lock-rv')?.addEventListener('click', () => {
      const fit = this.rvRenderer?.getFitScore(w, p) ?? 0;
      if (fit < 88) {
        this.audio.playError();
        this.setFeedback(
          `Curve fit is ${fit}% (need ≥88%). Slide Velocity Amplitude and Orbital Phase until the blue curve turns emerald green over the golden dots!`,
          'error',
        );
        this.updateFeedbackDom();
        return;
      }
      p.rvLocked = true;
      this.save.score += 250;
      this.audio.playLockIn();
      this.setFeedback(`${w.rvVerdict}. Advancing to Console 3 (JWST Spectra)!`, 'success');
      this.persist();
      this.switchConsole('jwst');
    });
  }

  private updateRvFitReadout(): void {
    const el = document.getElementById('st-rv-fit');
    if (!el || !this.rvRenderer) return;
    const fit = this.rvRenderer.getFitScore(this.currentWorld, this.currentProg);
    el.textContent = `${fit}%`;
    el.className = `v ${fit >= 88 ? 'good' : ''}`;
  }

  private buildJwstConsole(): void {
    const w = this.currentWorld;
    const p = this.currentProg;

    this.consoleDeckEl.innerHTML = `
      <section class="plot-column">
        <div class="panel-head">
          <h2>JWST Infrared Transmission Spectrum — ${w.name}</h2>
          <div class="target-meta">NIRSpec 1.0 – 5.4 μm</div>
        </div>
        <div class="canvas-frame">
          <canvas id="jwst-canvas"></canvas>
        </div>
      </section>
      <aside class="controls-column">
        <div class="control-box">
          <h3><span class="vocab-term" data-term="spectrum">Molecular Reference</span> Templates</h3>
          <div class="molecule-grid" id="mol-grid">
            ${MOLECULE_ORDER.map((id) => {
              const m = MOLECULES[id];
              const active = p.selectedMolecules.includes(id);
              return `
                <button type="button" class="mol-btn ${active ? 'active' : ''}" data-mol="${id}" style="--mol-color:${m.color}">
                  <span class="mol-tag">${m.formula}</span>
                  <span class="mol-info">
                    <strong>${m.name}</strong>
                    <small>${m.role}</small>
                  </span>
                  <span class="tab-status">${active ? 'ON' : 'OFF'}</span>
                </button>
              `;
            }).join('')}
          </div>
          <div class="action-row">
            <button id="btn-lock-jwst" class="btn-primary" type="button" ${p.jwstLocked ? 'disabled' : ''}>${
              p.jwstLocked ? 'ATMOSPHERE VERIFIED ✓' : 'VERIFY ATMOSPHERE'
            }</button>
          </div>
        </div>
        ${this.renderFeedbackHtml()}
      </aside>
    `;

    const canvas = document.getElementById('jwst-canvas') as HTMLCanvasElement;
    this.jwstRenderer = new JwstPlotRenderer(canvas);

    document.querySelectorAll<HTMLButtonElement>('.mol-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (p.jwstLocked) return;
        const id = btn.dataset.mol as MoleculeId;
        const idx = p.selectedMolecules.indexOf(id);
        if (idx >= 0) {
          p.selectedMolecules.splice(idx, 1);
          this.audio.playBandToggle(false);
        } else {
          p.selectedMolecules.push(id);
          this.audio.playBandToggle(true);
        }
        this.persist();
        this.buildJwstConsole();
      });
    });

    document.getElementById('btn-lock-jwst')?.addEventListener('click', () => {
      const targetSet = new Set(w.presentMolecules);
      const chosenSet = new Set(p.selectedMolecules);
      const missing = w.presentMolecules.filter((m) => !chosenSet.has(m));
      const extra = p.selectedMolecules.filter((m) => !targetSet.has(m));

      if (missing.length > 0 || extra.length > 0) {
        this.audio.playError();
        const hintParts: string[] = [];
        if (missing.length > 0) {
          hintParts.push(`An unmatched absorption peak remains (${missing.length} missing molecule${missing.length > 1 ? 's' : ''}).`);
        }
        if (extra.length > 0) {
          hintParts.push(
            `${extra.map((m) => MOLECULES[m].formula).join(', ')} does not match any observed peak—toggle it off!`,
          );
        }
        this.setFeedback(hintParts.join(' '), 'error');
        this.updateFeedbackDom();
        return;
      }

      p.jwstLocked = true;
      this.save.score += 300;
      this.audio.playLockIn();
      this.setFeedback(`${w.biosignatureNote} Advancing to Console 4 (Habitability Dossier)!`, 'success');
      this.persist();
      this.switchConsole('dossier');
    });
  }

  private buildDossierConsole(): void {
    const w = this.currentWorld;
    const p = this.currentProg;
    const ready = p.tessLocked && p.rvLocked && p.jwstLocked;

    this.consoleDeckEl.innerHTML = `
      <section class="plot-column">
        <div class="panel-head">
          <h2>Habitability Dossier — ${w.name}</h2>
          <div class="target-meta">${w.sector} • ${w.distanceLy} ly</div>
        </div>
        <div class="dossier-hero">
          <img src="${w.spritePath}" alt="${w.name}" />
          <div class="stat-grid" style="width:100%;">
            <div class="stat-card">
              <div class="k">Radius (TESS)</div>
              <div class="v ${p.tessLocked ? 'good' : ''}">${p.tessLocked ? `${w.estimatedRadiusEarth.toFixed(2)} R⊕ (${w.transitShape})` : 'Incomplete'}</div>
            </div>
            <div class="stat-card">
              <div class="k">Mass &amp; Density (RV)</div>
              <div class="v ${p.rvLocked ? (w.isBinaryFalsePositive ? 'warn' : 'good') : ''}">${
                p.rvLocked ? `${w.estimatedMassLabel} • ${w.densityGcm3} g/cm³` : 'Incomplete'
              }</div>
            </div>
            <div class="stat-card">
              <div class="k">Atmosphere (JWST)</div>
              <div class="v ${p.jwstLocked ? 'good' : ''}">${
                p.jwstLocked ? w.presentMolecules.map((m) => MOLECULES[m].formula).join(' + ') : 'Incomplete'
              }</div>
            </div>
            <div class="stat-card">
              <div class="k">Eq. Temp / <span class="vocab-term" data-term="habitable_zone">HZ</span></div>
              <div class="v ${w.habitableZone ? 'good' : 'warn'}">${w.equilibriumTempK} K • ${
                w.habitableZone ? 'Habitable Zone' : 'Outside HZ'
              }</div>
            </div>
          </div>
        </div>
      </section>
      <aside class="controls-column">
        <div class="control-box">
          <h3>Director’s Final Classification</h3>
          ${
            !ready
              ? `<p style="font-size:13px;color:#fbbf24;margin:0 0 8px;">Complete and lock Consoles 1, 2, and 3 before publishing this world’s official dossier.</p>`
              : `<p style="font-size:13px;color:#cbd5e1;margin:0 0 8px;">${w.biosignatureNote}</p>`
          }
          <div class="class-grid">
            ${CLASSIFICATIONS.map(
              (c) => `
              <button type="button" class="class-card ${p.selectedClassification === c.id ? 'selected' : ''}" data-class="${c.id}">
                <strong style="color:${c.accent}">${c.title}</strong>
                <small>${c.subtitle}</small>
              </button>
            `,
            ).join('')}
          </div>
          <div class="action-row">
            <button id="btn-publish" class="btn-primary btn-gold" type="button" ${
              !ready || p.published || !p.selectedClassification ? 'disabled' : ''
            }>${p.published ? 'DOSSIER PUBLISHED ✓' : 'PUBLISH DISCOVERY DOSSIER'}</button>
          </div>
        </div>
        ${this.renderFeedbackHtml()}
      </aside>
    `;

    document.querySelectorAll<HTMLButtonElement>('.class-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (p.published) return;
        this.audio.playClick();
        p.selectedClassification = btn.dataset.class as ClassificationId;
        this.persist();
        this.buildDossierConsole();
      });
    });

    document.getElementById('btn-publish')?.addEventListener('click', () => {
      if (!ready || p.published || !p.selectedClassification) return;
      if (p.selectedClassification !== w.correctClassification) {
        this.audio.playError();
        this.setFeedback(
          `Peer review flagged a mismatch! Re-check ${w.name}’s Radius, Mass/Density, Temperature (${w.equilibriumTempK} K), and JWST gases before publishing.`,
          'error',
        );
        this.updateFeedbackDom();
        return;
      }

      p.published = true;
      this.save.score += 500;
      this.audio.playFanfare();
      this.setFeedback(`${w.discoveryHeadline} ${w.classificationExplanation}`, 'success');
      this.persist();

      if (this.publishedCount >= WORLDS.length) {
        this.showVictory();
      } else {
        // Unlock and offer seamless jump to next target world
        const nextIdx = Math.min(WORLDS.length - 1, this.save.currentWorldIndex + 1);
        this.renderAll();
        const fb = document.getElementById('feedback-note');
        if (fb) {
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'btn-primary';
          nextBtn.style.marginTop = '8px';
          nextBtn.style.width = '100%';
          nextBtn.textContent = `NEXT TARGET: ${WORLDS[nextIdx].name.toUpperCase()} →`;
          nextBtn.addEventListener('click', () => this.selectWorld(nextIdx));
          fb.appendChild(nextBtn);
        }
      }
    });
  }

  private renderFeedbackHtml(): string {
    if (!this.feedbackMessage) {
      return `<div id="feedback-note" class="feedback-note" style="display:none;"></div>`;
    }
    return `<div id="feedback-note" class="feedback-note ${this.feedbackKind}">${this.feedbackMessage}</div>`;
  }

  private setFeedback(msg: string, kind: 'info' | 'success' | 'error'): void {
    this.feedbackMessage = msg;
    this.feedbackKind = kind;
  }

  private updateFeedbackDom(): void {
    const el = document.getElementById('feedback-note');
    if (!el) return;
    el.style.display = this.feedbackMessage ? 'block' : 'none';
    el.className = `feedback-note ${this.feedbackKind}`;
    el.textContent = this.feedbackMessage;
  }

  private renderMentorGuidance(): void {
    const w = this.currentWorld;
    const p = this.currentProg;
    const c = this.save.activeConsole;

    if (!this.save.tutorialCompleted && w.index === 0 && c === 'tess') {
      this.mentorBadgeEl.textContent = `TUTORIAL ${Math.min(this.save.tutorialStep + 1, 4)} / 4`;
      if (this.save.tutorialStep === 0) {
        this.mentorTextEl.innerHTML =
          'Welcome, Director! Let’s clean up <span class="vocab-term" data-term="light_curve">TESS light curve</span> static: drag <strong>Noise Filter</strong> near 64% and <strong>Detrending</strong> near 58%.';
      } else if (this.save.tutorialStep === 1) {
        this.mentorTextEl.innerHTML =
          'Great tuning! Now press <strong>Recalibrate Sensors (Pulse)</strong> to fire a glowing calibration wave across the feed.';
      } else if (this.save.tutorialStep === 2) {
        this.mentorTextEl.innerHTML =
          'Look at those 3 clean downward <span class="vocab-term" data-term="transit">transit dips</span>! Tap directly on all 3 dips on the graph to measure the planet’s size.';
      } else {
        this.mentorTextEl.innerHTML =
          'Awesome catch! Press <strong>Lock Transit Data</strong> to send your measurements to Console 2 (Radial Velocity).';
      }
      return;
    }

    this.mentorBadgeEl.textContent = `${w.name.toUpperCase()} • ${w.difficultyLabel}`;
    if (c === 'tess') {
      this.mentorTextEl.innerHTML = p.tessLocked
        ? `TESS <span class="vocab-term" data-term="transit">transit</span> locked for ${w.name} (${w.estimatedRadiusEarth} R⊕). Switch to Console 2 to weigh its mass!`
        : `${w.briefing} Use <span class="vocab-term" data-term="detrending">Noise Filter &amp; Detrending</span>, press Recalibrate, and mark all 3 dips.`;
    } else if (c === 'rv') {
      this.mentorTextEl.innerHTML = w.isBinaryFalsePositive
        ? `Watch the vertical axis carefully! This <span class="vocab-term" data-term="doppler_shift">Doppler shift</span> is in <strong>km/s</strong>—a classic clue for an <span class="vocab-term" data-term="eclipsing_binary">Eclipsing Binary</span>!`
        : `Align the blue <span class="vocab-term" data-term="radial_velocity">Radial Velocity</span> sine wave over the golden observations until Curve Fit reaches ≥88%.`;
    } else if (c === 'jwst') {
      this.mentorTextEl.innerHTML = `Toggle molecular templates on the <span class="vocab-term" data-term="spectrum">JWST Spectrum</span> so the glowing green curve matches every observed peak—watch for <span class="vocab-term" data-term="biosignature">biosignatures</span> or abiotic haze!`;
    } else {
      this.mentorTextEl.innerHTML = p.published
        ? `Dossier published! Select the next unlocked world at the top bar to continue the Archive.`
        : `Compare Radius, Mass/Density, <span class="vocab-term" data-term="habitable_zone">Habitable Zone</span> temp, and JWST gases, then choose the right world class and publish!`;
    }
  }

  private showVictory(): void {
    this.screen = 'victory';
    this.appShell.classList.add('hidden');
    this.victoryOverlay.classList.remove('hidden');
    (document.getElementById('victory-summary') as HTMLElement).textContent =
      `Outstanding leadership, Director! You validated all 4 targets from raw TESS photometry to JWST infrared spectra—confirming a Temperate Ocean World, a Sub-Neptune, a Volcanic Super-Earth, and catching an Eclipsing Binary false positive. Final Score: ${this.save.score}.`;

    const cardsEl = document.getElementById('victory-cards') as HTMLElement;
    cardsEl.innerHTML = WORLDS.map(
      (w) => `
      <div class="title-planet-chip">
        <img src="${w.spritePath}" alt="${w.name}" />
        <span><strong>${w.name}</strong> ✓</span>
      </div>
    `,
    ).join('');
    this.syncWindowState();
  }

  private step(dt: number): void {
    const clamped = Math.min(0.05, Math.max(0, dt));
    this.backdrop.update(clamped);
    this.backdrop.render();

    if (this.screen === 'playing') {
      if (this.save.activeConsole === 'tess' && this.tessRenderer) {
        this.tessRenderer.update(clamped);
        this.tessRenderer.render(this.currentWorld, this.currentProg);
      } else if (this.save.activeConsole === 'rv' && this.rvRenderer) {
        this.rvRenderer.update(clamped);
        this.rvRenderer.render(this.currentWorld, this.currentProg);
      } else if (this.save.activeConsole === 'jwst' && this.jwstRenderer) {
        this.jwstRenderer.render(this.currentWorld, this.currentProg);
      }
    }
  }

  private startLoop(): void {
    const tick = (ts: number): void => {
      if (!this.lastTs) this.lastTs = ts;
      const dt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      if (!this.paused) {
        this.step(dt);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.score = this.save.score;
    window.game.state.player = {
      worldIndex: this.save.currentWorldIndex,
      worldName: this.currentWorld.name,
      activeConsole: this.save.activeConsole,
      publishedCount: this.publishedCount,
      tutorialStep: this.save.tutorialStep,
      filterValue: this.currentProg.filterValue,
      detrendValue: this.currentProg.detrendValue,
    };
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        score: this.save.score,
        lives: 4,
        player: {
          worldIndex: this.save.currentWorldIndex,
          worldName: this.currentWorld.name,
          activeConsole: this.save.activeConsole,
          publishedCount: this.publishedCount,
          tutorialStep: this.save.tutorialStep,
          filterValue: this.currentProg.filterValue,
          detrendValue: this.currentProg.detrendValue,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.step(1 / 60);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  void document.fonts.ready.then(() => {
    new ExoplanetArchiveApp();
  });
});
