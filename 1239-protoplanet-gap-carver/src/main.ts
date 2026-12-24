import { ObservatoryAudio } from './audio';
import { CONCEPTS, QUIZZES, RESEARCH_PAPERS, TUTORIAL_STEPS } from './education';
import { MISSIONS, getMissionById } from './missions';
import { DiskRenderer } from './renderer';
import { DiskSimulation } from './simulation';
import { DEFAULT_SAVE, attachAutoSave, hydrateSave, persistSave } from './storage';
import type { ConceptId, GameStateSnapshot, SaveData, ScreenMode } from './types';

class ProtoplanetGapCarverApp {
  private sim: DiskSimulation;
  private renderer: DiskRenderer;
  private audio = new ObservatoryAudio();
  private save: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: ScreenMode = 'title';
  private paused = false;
  private modalOpen = false;
  private tutorialStep = -1; // -1 = inactive, 0..3 = active step
  private isCoarsePointer = false;

  // Dragging state for fine-tuning a protoplanet's orbital radius
  private draggingPlanetId: number | null = null;
  private pointerMovedDuringDrag = false;
  private dragStartX = 0;
  private dragStartY = 0;

  // DOM refs
  private simCanvas: HTMLCanvasElement;
  private profileCanvas: HTMLCanvasElement;
  private titleOverlay: HTMLElement;
  private hudOverlay: HTMLElement;
  private titleProgressEl: HTMLElement;
  private titleControlHintEl: HTMLElement;

  private missionTagEl: HTMLElement;
  private missionNameEl: HTMLElement;
  private matchValEl: HTMLElement;
  private planetsValEl: HTMLElement;
  private papersValEl: HTMLElement;
  private objectiveTextEl: HTMLElement;
  private stormBannerEl: HTMLElement;

  private tutorialCardEl: HTMLElement;
  private tutorialStepBadgeEl: HTMLElement;
  private tutorialTitleEl: HTMLElement;
  private tutorialBodyEl: HTMLElement;
  private tutorialNextBtn: HTMLButtonElement;

  private dockIdleEl: HTMLElement;
  private dockSelectedEl: HTMLElement;
  private dockPromptEl: HTMLElement;
  private selPlanetNameEl: HTMLElement;
  private selPlanetAuEl: HTMLElement;
  private selPlanetCpdEl: HTMLElement;
  private selMassValEl: HTMLElement;
  private massSliderEl: HTMLInputElement;

  private overlayToggleBtn: HTMLButtonElement;
  private speedBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;

  private modalBackdropEl: HTMLElement;
  private modalTagEl: HTMLElement;
  private modalTitleEl: HTMLElement;
  private modalBodyEl: HTMLElement;
  private modalFooterEl: HTMLElement;

  private lastFrameTs = 0;
  private rafId = 0;
  private pendingConceptQueue: ConceptId[] = [];
  private hudTickAccum = 0;

  constructor() {
    this.simCanvas = document.getElementById('sim-canvas') as HTMLCanvasElement;
    this.profileCanvas = document.getElementById('profile-canvas') as HTMLCanvasElement;
    this.titleOverlay = document.getElementById('title-overlay') as HTMLElement;
    this.hudOverlay = document.getElementById('hud-overlay') as HTMLElement;
    this.titleProgressEl = document.getElementById('title-progress-summary') as HTMLElement;
    this.titleControlHintEl = document.getElementById('title-control-hint') as HTMLElement;

    this.missionTagEl = document.getElementById('hud-mission-tag') as HTMLElement;
    this.missionNameEl = document.getElementById('hud-mission-name') as HTMLElement;
    this.matchValEl = document.getElementById('hud-match-val') as HTMLElement;
    this.planetsValEl = document.getElementById('hud-planets-val') as HTMLElement;
    this.papersValEl = document.getElementById('hud-papers-val') as HTMLElement;
    this.objectiveTextEl = document.getElementById('hud-objective-text') as HTMLElement;
    this.stormBannerEl = document.getElementById('hud-storm-banner') as HTMLElement;

    this.tutorialCardEl = document.getElementById('tutorial-card') as HTMLElement;
    this.tutorialStepBadgeEl = document.getElementById('tutorial-step-badge') as HTMLElement;
    this.tutorialTitleEl = document.getElementById('tutorial-title') as HTMLElement;
    this.tutorialBodyEl = document.getElementById('tutorial-body') as HTMLElement;
    this.tutorialNextBtn = document.getElementById('btn-tutorial-next') as HTMLButtonElement;

    this.dockIdleEl = document.getElementById('dock-idle') as HTMLElement;
    this.dockSelectedEl = document.getElementById('dock-selected') as HTMLElement;
    this.dockPromptEl = document.getElementById('dock-prompt-text') as HTMLElement;
    this.selPlanetNameEl = document.getElementById('sel-planet-name') as HTMLElement;
    this.selPlanetAuEl = document.getElementById('sel-planet-au') as HTMLElement;
    this.selPlanetCpdEl = document.getElementById('sel-planet-cpd') as HTMLElement;
    this.selMassValEl = document.getElementById('sel-mass-val') as HTMLElement;
    this.massSliderEl = document.getElementById('mass-slider') as HTMLInputElement;

    this.overlayToggleBtn = document.getElementById('btn-overlay-toggle') as HTMLButtonElement;
    this.speedBtn = document.getElementById('btn-speed') as HTMLButtonElement;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;

    this.modalBackdropEl = document.getElementById('modal-backdrop') as HTMLElement;
    this.modalTagEl = document.getElementById('modal-tag') as HTMLElement;
    this.modalTitleEl = document.getElementById('modal-title') as HTMLElement;
    this.modalBodyEl = document.getElementById('modal-body') as HTMLElement;
    this.modalFooterEl = document.getElementById('modal-footer') as HTMLElement;

    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.updateDeviceAwareCopy();

    this.sim = new DiskSimulation(MISSIONS[0]);
    this.sim.loadMission(MISSIONS[0], true); // Start with live HL Tauri showcase behind title
    this.renderer = new DiskRenderer(this.simCanvas, this.profileCanvas);

    this.bindSimulationCallbacks();
    this.bindUiEvents();
    this.bindCanvasEvents();
    this.registerWindowHandle();

    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));

    this.boot();
  }

  private async boot(): Promise<void> {
    this.audio.preload();
    this.save = await hydrateSave();
    this.updateTitleProgressSummary();
    this.updateMuteButton();
    attachAutoSave(() => this.save);

    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => {});
    }
    this.renderer.resize();

    this.lastFrameTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastFrameTs) / 1000));
      this.lastFrameTs = now;
      if (!this.paused) {
        this.stepFrame(dt);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stepFrame(dt: number): void {
    const isDemo = this.screen === 'title';
    this.sim.step(dt, isDemo);
    this.renderer.render(this.sim);

    if (this.screen === 'playing') {
      this.hudTickAccum += dt;
      if (this.hudTickAccum >= 0.12) {
        this.hudTickAccum = 0;
        this.refreshHud();
      }
    }
  }

  private updateDeviceAwareCopy(): void {
    const verb = this.isCoarsePointer ? 'Tap' : 'Click';
    this.titleControlHintEl.textContent = `${verb} anywhere in the glowing dust disk to place a baby protoplanet`;
    this.dockPromptEl.textContent = `${verb} in the disk to place a protoplanet, or drag one to tune its orbit`;
  }

  private updateTitleProgressSummary(): void {
    const papers = this.save.unlockedPapers.length;
    const missions = this.save.completedMissions.length;
    if (papers === 0 && missions === 0) {
      this.titleProgressEl.textContent = '';
      return;
    }
    this.titleProgressEl.textContent = `MISSIONS CLEARED: ${missions}/${MISSIONS.length}  •  PAPERS PUBLISHED: ${papers}/${RESEARCH_PAPERS.length}  •  RESEARCH PTS: ${this.save.researchPoints}`;
  }

  private bindSimulationCallbacks(): void {
    this.sim.onGapCleared = () => {
      this.audio.play('gap_clear');
      this.enqueueConcept('annular_gaps');
      if (this.sim.protoplanets.length >= 1) {
        this.enqueueConcept('spiral_waves');
      }
    };

    this.sim.onCpdMilestone = () => {
      this.enqueueConcept('moon_disks');
    };

    this.sim.onStormStart = () => {
      this.audio.play('storm');
      this.enqueueConcept('dust_storms');
    };

    this.sim.onMissionComplete = () => {
      this.handleMissionComplete();
    };
  }

  private bindUiEvents(): void {
    const unlock = () => this.audio.unlockAndStartBgm();

    document.getElementById('btn-start')?.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.startMission(MISSIONS[0].id);
    });

    document.getElementById('btn-title-missions')?.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.openMissionsModal();
    });

    document.getElementById('btn-missions')?.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.openMissionsModal();
    });

    document.getElementById('btn-quiz')?.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.openQuizModal(this.sim.mission.quizId);
    });

    document.getElementById('btn-papers')?.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.openPapersModal();
    });

    document.getElementById('btn-guide')?.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.openFieldGuideModal();
    });

    this.muteBtn.addEventListener('click', () => {
      unlock();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.overlayToggleBtn.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.renderer.showTargetOverlay = !this.renderer.showTargetOverlay;
      this.updateOverlayToggleBtn();
    });

    this.speedBtn.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.sim.timeScale = this.sim.timeScale === 1 ? 2 : 1;
      this.speedBtn.textContent = `${this.sim.timeScale}x Speed`;
      this.speedBtn.classList.toggle('active', this.sim.timeScale > 1);
    });

    document.getElementById('btn-clear-disk')?.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.sim.clearProtoplanets();
      this.selectPlanet(null);
      this.refreshHud();
    });

    this.massSliderEl.addEventListener('input', () => {
      unlock();
      const val = parseFloat(this.massSliderEl.value);
      this.setSelectedMass(val);
    });

    document.getElementById('btn-remove-planet')?.addEventListener('click', () => {
      unlock();
      if (this.renderer.selectedPlanetId !== null) {
        this.audio.play('click');
        this.sim.removeProtoplanet(this.renderer.selectedPlanetId);
        this.selectPlanet(null);
        this.refreshHud();
      }
    });

    document.getElementById('btn-deselect-planet')?.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.selectPlanet(null);
    });

    this.tutorialNextBtn.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.advanceTutorial();
    });

    document.getElementById('btn-tutorial-skip')?.addEventListener('click', () => {
      unlock();
      this.audio.play('click');
      this.skipTutorial();
    });

    document.getElementById('btn-modal-close')?.addEventListener('click', () => {
      this.audio.play('click');
      this.closeModal();
    });

    this.modalBackdropEl.addEventListener('click', (e) => {
      if (e.target === this.modalBackdropEl) {
        this.closeModal();
      }
    });
  }

  private bindCanvasEvents(): void {
    this.simCanvas.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing' || this.modalOpen) return;

      if (e.pointerType === 'touch') {
        this.isCoarsePointer = true;
        this.updateDeviceAwareCopy();
      }

      const hit = this.renderer.findPlanetAt(this.sim, e.clientX, e.clientY, this.isCoarsePointer ? 34 : 26);
      if (hit) {
        this.selectPlanet(hit.id);
        this.draggingPlanetId = hit.id;
        this.pointerMovedDuringDrag = false;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.simCanvas.setPointerCapture?.(e.pointerId);
        this.audio.play('click', 1.1);
        return;
      }

      // Otherwise place a new protoplanet at the tapped/clicked orbital radius
      const { radiusNorm, angle } = this.renderer.screenToDisk(e.clientX, e.clientY);
      if (radiusNorm >= 0.13 && radiusNorm <= 0.91) {
        const defaultMass = this.sim.mission.id === 'pds_70_moons' ? 3.5 : 1.6;
        const added = this.placeProtoplanetInternal(radiusNorm, angle, defaultMass);
        if (!added && this.sim.protoplanets.length >= this.sim.mission.maxPlanets) {
          this.dockPromptEl.textContent = `Max ${this.sim.mission.maxPlanets} planets reached — select one to adjust mass or remove`;
        }
      }
    });

    this.simCanvas.addEventListener('pointermove', (e) => {
      if (this.screen !== 'playing' || this.modalOpen) {
        this.renderer.hoverRadiusNorm = null;
        return;
      }

      const { radiusNorm, angle } = this.renderer.screenToDisk(e.clientX, e.clientY);
      if (this.draggingPlanetId !== null) {
        if (Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY) > 6) {
          this.pointerMovedDuringDrag = true;
        }
        if (this.pointerMovedDuringDrag) {
          this.sim.moveProtoplanet(this.draggingPlanetId, radiusNorm, angle);
          this.refreshInspector();
        }
        return;
      }

      if (e.pointerType !== 'touch' && radiusNorm >= 0.14 && radiusNorm <= 0.89) {
        this.renderer.hoverRadiusNorm = radiusNorm;
      } else {
        this.renderer.hoverRadiusNorm = null;
      }
    });

    const endDrag = () => {
      this.draggingPlanetId = null;
    };
    this.simCanvas.addEventListener('pointerup', endDrag);
    this.simCanvas.addEventListener('pointercancel', endDrag);
    this.simCanvas.addEventListener('pointerleave', () => {
      this.renderer.hoverRadiusNorm = null;
      this.draggingPlanetId = null;
    });
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'Escape' && this.modalOpen) {
      this.closeModal();
      return;
    }
    if (this.screen !== 'playing' || this.modalOpen) return;

    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (this.renderer.selectedPlanetId !== null) {
        this.sim.removeProtoplanet(this.renderer.selectedPlanetId);
        this.selectPlanet(null);
        this.refreshHud();
      }
    } else if (e.key === 'm' || e.key === 'M') {
      this.audio.toggleMute();
      this.updateMuteButton();
    }
  }

  startMission(missionId: string): void {
    const mission = getMissionById(missionId);
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.hudOverlay.classList.remove('hidden');
    this.closeModal();

    this.sim.loadMission(mission, false);
    this.renderer.showTargetOverlay = mission.showTargetOverlayByDefault;
    this.selectPlanet(null);
    this.updateOverlayToggleBtn();

    this.missionTagEl.textContent = mission.category;
    this.missionNameEl.textContent = mission.name;
    this.objectiveTextEl.textContent = mission.objectiveText;
    this.stormBannerEl.classList.add('hidden');

    this.refreshHud();
    this.renderer.resize();

    // Launch interactive onboarding on Mission 1 if not yet completed
    if (mission.id === 'hl_tauri_starter' && !this.save.tutorialCompleted) {
      this.tutorialStep = 0;
      this.renderTutorialCard();
    } else {
      this.tutorialStep = -1;
      this.tutorialCardEl.classList.add('hidden');
      // Automatically show the new concept explanation wizard if this mission introduces one
      if (mission.unlockConcept) {
        this.enqueueConcept(mission.unlockConcept);
      }
    }
  }

  private placeProtoplanetInternal(radiusNorm: number, angle: number, massMj: number): number | null {
    const p = this.sim.addProtoplanet(radiusNorm, angle, massMj);
    if (!p) return null;

    this.audio.play('place');
    this.selectPlanet(p.id);
    this.refreshHud();

    // Auto-advance onboarding step 1 -> 2 when player places first planet
    if (this.tutorialStep === 1) {
      this.tutorialStep = 2;
      this.renderTutorialCard();
    }
    return p.id;
  }

  private selectPlanet(id: number | null): void {
    this.renderer.selectedPlanetId = id;
    this.refreshInspector();
  }

  private setSelectedMass(massMj: number): void {
    if (this.renderer.selectedPlanetId === null) return;
    this.sim.setProtoplanetMass(this.renderer.selectedPlanetId, massMj);
    this.audio.play('mass', 0.85 + (massMj / 10) * 0.4);
    this.refreshInspector();

    if (this.tutorialStep === 2) {
      this.tutorialStep = 3;
      this.renderTutorialCard();
    }
  }

  private refreshInspector(): void {
    const selected = this.sim.protoplanets.find((p) => p.id === this.renderer.selectedPlanetId) ?? null;
    if (!selected) {
      this.dockIdleEl.classList.remove('hidden');
      this.dockSelectedEl.classList.add('hidden');
      return;
    }

    this.dockIdleEl.classList.add('hidden');
    this.dockSelectedEl.classList.remove('hidden');

    const au = (selected.radiusNorm * this.sim.mission.maxAu).toFixed(1);
    const cpd = Math.round(selected.cpdProgress * 100);
    this.selPlanetNameEl.textContent = selected.name;
    this.selPlanetAuEl.textContent = `${au} AU`;
    this.selPlanetCpdEl.textContent = `Moon-Disk: ${cpd}%`;
    this.selMassValEl.textContent = `${selected.massMj.toFixed(1)} M_J`;
    this.massSliderEl.value = String(selected.massMj);
  }

  private refreshHud(): void {
    this.matchValEl.textContent = `${this.sim.matchPercent}%`;
    this.planetsValEl.textContent = `${this.sim.protoplanets.length} / ${this.sim.mission.maxPlanets}`;
    this.papersValEl.textContent = `${this.save.unlockedPapers.length} / ${RESEARCH_PAPERS.length}`;

    // Dynamic objective progress hint
    const m = this.sim.mission;
    if (m.hasDustStorm && m.stormHoldSeconds) {
      const hold = Math.min(m.stormHoldSeconds, this.sim.stormHoldSeconds).toFixed(1);
      this.objectiveTextEl.textContent = `Hold ${m.targetMatchPercent}% ALMA Match during Storm (${hold}s / ${m.stormHoldSeconds}s)`;
    } else if (m.requireCpdPercent) {
      this.objectiveTextEl.textContent = `ALMA Match ${this.sim.matchPercent}%/${m.targetMatchPercent}%  •  Moon-Disk ${this.sim.maxCpdPercent}%/${m.requireCpdPercent}%`;
    } else {
      this.objectiveTextEl.textContent = m.objectiveText;
    }

    this.stormBannerEl.classList.toggle('hidden', !this.sim.stormActive);

    if (this.renderer.selectedPlanetId !== null) {
      this.refreshInspector();
    }

    // Show queued concept discovery pop-up once tutorial finishes and no modal is open
    if (!this.modalOpen && this.tutorialStep === -1 && this.pendingConceptQueue.length > 0) {
      const nextConcept = this.pendingConceptQueue.shift()!;
      this.showConceptModal(nextConcept);
    }
  }

  private updateOverlayToggleBtn(): void {
    const on = this.renderer.showTargetOverlay;
    this.overlayToggleBtn.textContent = `ALMA Scan: ${on ? 'ON' : 'OFF'}`;
    this.overlayToggleBtn.classList.toggle('active', on);
  }

  private updateMuteButton(): void {
    this.muteBtn.textContent = this.audio.isMuted() ? 'Audio: OFF' : 'Audio: ON';
  }

  // ===== ONBOARDING TUTORIAL =====
  private renderTutorialCard(): void {
    if (this.tutorialStep < 0 || this.tutorialStep >= TUTORIAL_STEPS.length) {
      this.tutorialCardEl.classList.add('hidden');
      return;
    }
    const step = TUTORIAL_STEPS[this.tutorialStep];
    this.tutorialStepBadgeEl.textContent = `STEP ${this.tutorialStep + 1} OF ${TUTORIAL_STEPS.length}`;
    this.tutorialTitleEl.textContent = step.title;
    this.tutorialBodyEl.textContent = step.body;
    this.tutorialNextBtn.textContent = step.nextLabel;
    this.tutorialCardEl.classList.remove('hidden');
  }

  private advanceTutorial(): void {
    if (this.tutorialStep < TUTORIAL_STEPS.length - 1) {
      this.tutorialStep++;
      this.renderTutorialCard();
    } else {
      this.skipTutorial();
    }
  }

  skipTutorial(): void {
    this.tutorialStep = -1;
    this.tutorialCardEl.classList.add('hidden');
    this.save.tutorialCompleted = true;
    persistSave(this.save);
  }

  // ===== CONCEPT DISCOVERY POP-UPS =====
  private enqueueConcept(id: ConceptId): void {
    if (this.save.seenConcepts.includes(id)) return;
    if (!this.pendingConceptQueue.includes(id)) {
      this.pendingConceptQueue.push(id);
    }
  }

  private showConceptModal(id: ConceptId): void {
    const c = CONCEPTS[id];
    if (!c) return;
    if (!this.save.seenConcepts.includes(id)) {
      this.save.seenConcepts.push(id);
      this.save.researchPoints += 25;
      persistSave(this.save);
    }

    this.openModal(
      `DISCOVERY • ${c.tag}`,
      c.title,
      `
        <div class="concept-box">
          <span class="concept-box-label">PLAIN-ENGLISH DEFINITION</span>
          <p>${c.plainEnglish}</p>
        </div>
        <p>${c.summary}</p>
        <div class="concept-box real-world">
          <span class="concept-box-label">REAL-WORLD ALMA CONNECTION</span>
          <p>${c.realWorldAlma}</p>
        </div>
      `,
      [{ label: 'Continue Observing', primary: true, onClick: () => this.closeModal() }],
    );
  }

  // ===== MISSION COMPLETE & RESEARCH PAPER PUBLISH =====
  private handleMissionComplete(): void {
    const m = this.sim.mission;
    const isNewCompletion = !this.save.completedMissions.includes(m.id);
    if (isNewCompletion) {
      this.save.completedMissions.push(m.id);
      this.save.researchPoints += 100;
    }
    const prevBest = this.save.bestMatchByMission[m.id] ?? 0;
    this.save.bestMatchByMission[m.id] = Math.max(prevBest, this.sim.matchPercent);

    const paper = RESEARCH_PAPERS.find((p) => p.id === m.paperId);
    const newlyPublished = paper && !this.save.unlockedPapers.includes(paper.id);
    if (paper && newlyPublished) {
      this.save.unlockedPapers.push(paper.id);
      this.save.researchPoints += 75;
    }

    persistSave(this.save);
    this.audio.play('paper');
    this.refreshHud();

    const nextMission = MISSIONS.find((x) => x.order === m.order + 1);
    const paperHtml = paper
      ? `
        <div class="concept-box">
          <span class="concept-box-label">${newlyPublished ? 'NEW RESEARCH PAPER PUBLISHED!' : 'RESEARCH PAPER ARCHIVED'} • ${paper.number}</span>
          <p><strong>${paper.title}</strong></p>
          <p style="margin-top:4px;font-size:13px;color:#cfc4bc;">${paper.abstractText}</p>
        </div>
      `
      : '';

    const actions: Array<{ label: string; primary?: boolean; onClick: () => void }> = [
      {
        label: 'Take Data Quiz (+50 pts)',
        onClick: () => this.openQuizModal(m.quizId),
      },
    ];
    if (nextMission) {
      actions.push({
        label: `Next: ${nextMission.starName}`,
        primary: true,
        onClick: () => this.startMission(nextMission.id),
      });
    } else {
      actions.push({
        label: 'View Published Papers',
        primary: true,
        onClick: () => this.openPapersModal(),
      });
    }

    this.openModal(
      'OBSERVATION COMPLETE',
      `${m.name} — ${this.sim.matchPercent}% Match!`,
      `
        <p>Outstanding millimeter-wave astronomy! Your carved annular gaps and orbiting protoplanets matched the real ALMA observation profile.</p>
        ${paperHtml}
      `,
      actions,
    );
  }

  // ===== MISSIONS SELECTOR MODAL =====
  private openMissionsModal(): void {
    const cardsHtml = MISSIONS.map((m) => {
      const done = this.save.completedMissions.includes(m.id);
      const best = this.save.bestMatchByMission[m.id];
      const active = this.screen === 'playing' && this.sim.mission.id === m.id;
      return `
        <div class="list-item-card ${active ? 'active-mission' : ''}">
          <div class="item-top-row">
            <span class="item-title">${m.order}. ${m.name}</span>
            <span class="item-badge ${done ? 'success' : ''}">${done ? `CLEARED (${best ?? m.targetMatchPercent}%)` : m.category}</span>
          </div>
          <p class="item-desc">${m.briefing}</p>
          <div style="margin-top:6px;">
            <button class="btn-secondary btn-small" data-launch-mission="${m.id}" type="button">
              ${active ? 'Restart Disk' : 'Observe Disk'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    this.openModal('ALMA OBSERVATORY TARGETS', 'Select a Protoplanetary Disk', `<div class="card-list">${cardsHtml}</div>`, [
      { label: 'Close', onClick: () => this.closeModal() },
    ]);

    this.modalBodyEl.querySelectorAll<HTMLButtonElement>('[data-launch-mission]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.play('click');
        const id = btn.dataset.launchMission!;
        this.startMission(id);
      });
    });
  }

  // ===== STELLAR DATA MATCHING QUIZ MODAL =====
  openQuizModal(quizId?: string): void {
    const q = QUIZZES.find((item) => item.id === quizId) ?? QUIZZES[0];
    const alreadyPassed = this.save.passedQuizzes.includes(q.id);

    const optionsHtml = q.options
      .map(
        (opt, idx) =>
          `<button class="quiz-option" type="button" data-quiz-opt="${idx}">${String.fromCharCode(65 + idx)}. ${opt}</button>`,
      )
      .join('');

    this.openModal(
      `STELLAR DATA QUIZ ${alreadyPassed ? '• PASSED' : ''}`,
      q.title,
      `
        <p><strong>${q.question}</strong></p>
        <div class="quiz-options">${optionsHtml}</div>
        <div id="quiz-feedback-box" class="quiz-feedback hidden"></div>
      `,
      [{ label: 'Back to Disk', primary: true, onClick: () => this.closeModal() }],
    );

    const optButtons = Array.from(this.modalBodyEl.querySelectorAll<HTMLButtonElement>('[data-quiz-opt]'));
    const fbEl = this.modalBodyEl.querySelector('#quiz-feedback-box') as HTMLElement;

    optButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.quizOpt);
        const isCorrect = chosen === q.correctIndex;
        optButtons.forEach((b, i) => {
          b.disabled = true;
          if (i === q.correctIndex) b.classList.add('correct');
          else if (i === chosen && !isCorrect) b.classList.add('wrong');
        });

        if (isCorrect) {
          this.audio.play('quiz_right');
          if (!this.save.passedQuizzes.includes(q.id)) {
            this.save.passedQuizzes.push(q.id);
            this.save.researchPoints += 50;
            persistSave(this.save);
            this.refreshHud();
          }
          fbEl.innerHTML = `<strong>Correct! (+50 Research Pts)</strong> ${q.explanation}`;
        } else {
          this.audio.play('quiz_wrong');
          fbEl.innerHTML = `<strong>Good try!</strong> ${q.explanation}`;
        }
        fbEl.classList.remove('hidden');
      });
    });
  }

  // ===== RESEARCH PAPERS MILESTONE JOURNAL =====
  openPapersModal(): void {
    const html = RESEARCH_PAPERS.map((p) => {
      const unlocked = this.save.unlockedPapers.includes(p.id);
      return `
        <div class="list-item-card ${unlocked ? 'unlocked-paper' : 'locked'}">
          <div class="item-top-row">
            <span class="item-title">${p.title}</span>
            <span class="item-badge ${unlocked ? 'success' : ''}">${unlocked ? 'PUBLISHED' : 'LOCKED'}</span>
          </div>
          <p class="item-desc" style="color:#4de8ff;font-family:var(--font-mono);font-size:11px;">${p.number} &bull; ${p.journalLine}</p>
          <p class="item-desc">${unlocked ? p.abstractText : `Unlock: ${p.unlockRequirement}`}</p>
          ${unlocked ? `<p class="item-desc" style="color:#ffbe4f;font-size:12px;">${p.realWorldLink}</p>` : ''}
        </div>
      `;
    }).join('');

    this.openModal(
      `PUBLISHED RESEARCH (${this.save.unlockedPapers.length}/${RESEARCH_PAPERS.length})`,
      'Observatory Research Papers',
      `<div class="card-list">${html}</div>`,
      [{ label: 'Close', primary: true, onClick: () => this.closeModal() }],
    );
  }

  // ===== K-12 ASTRONOMY FIELD GUIDE (GLOSSARY) =====
  private openFieldGuideModal(): void {
    const html = Object.values(CONCEPTS)
      .map(
        (c) => `
          <div class="list-item-card">
            <div class="item-top-row">
              <span class="item-title">${c.title}</span>
              <span class="item-badge">${c.tag}</span>
            </div>
            <p class="item-desc"><strong>In plain words:</strong> ${c.plainEnglish}</p>
            <p class="item-desc">${c.realWorldAlma}</p>
          </div>
        `,
      )
      .join('');

    this.openModal(
      'STUDENT & PARENT FIELD GUIDE',
      'ALMA Radio Astronomy Glossary',
      `<div class="card-list">${html}</div>`,
      [{ label: 'Close', primary: true, onClick: () => this.closeModal() }],
    );
  }

  private openModal(
    tag: string,
    title: string,
    bodyHtml: string,
    actions: Array<{ label: string; primary?: boolean; onClick: () => void }>,
  ): void {
    this.modalOpen = true;
    this.modalTagEl.textContent = tag;
    this.modalTitleEl.textContent = title;
    this.modalBodyEl.innerHTML = bodyHtml;
    this.modalFooterEl.innerHTML = '';

    for (const act of actions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = act.primary ? 'btn-primary btn-small' : 'btn-secondary btn-small';
      btn.textContent = act.label;
      btn.addEventListener('click', act.onClick);
      this.modalFooterEl.appendChild(btn);
    }

    this.modalBackdropEl.classList.remove('hidden');
  }

  private closeModal(): void {
    this.modalOpen = false;
    this.modalBackdropEl.classList.add('hidden');
  }

  // ===== DETERMINISTIC WINDOW.GAME HANDLE =====
  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.save.researchPoints + this.sim.matchPercent,
      lives: 3,
      player: {
        missionId: this.sim.mission.id,
        selectedPlanetId: this.renderer.selectedPlanetId,
        protoplanetCount: this.sim.protoplanets.length,
      },
      missionId: this.sim.mission.id,
      matchPercent: this.sim.matchPercent,
      maxCpdPercent: this.sim.maxCpdPercent,
      stormActive: this.sim.stormActive,
      stormHoldProgress: Number(this.sim.stormHoldSeconds.toFixed(2)),
      papersUnlocked: this.save.unlockedPapers.length,
      quizzesPassed: this.save.passedQuizzes.length,
      tutorialStep: this.tutorialStep,
      paused: this.paused,
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / 0.02));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepFrame(dt);
        }
        self.refreshHud();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
        self.lastFrameTs = performance.now();
      },
      startMission(id: string) {
        self.startMission(id);
      },
      placeProtoplanet(radiusNorm: number, angleRad = 0.7, massMj = 1.8) {
        return self.placeProtoplanetInternal(radiusNorm, angleRad, massMj);
      },
      setSelectedMass(massMj: number) {
        self.setSelectedMass(massMj);
      },
      skipTutorial() {
        self.skipTutorial();
      },
      openQuiz() {
        self.openQuizModal(self.sim.mission.quizId);
      },
      openPapers() {
        self.openPapersModal();
      },
    };
  }
}

new ProtoplanetGapCarverApp();
