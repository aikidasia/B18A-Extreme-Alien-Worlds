import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GLOSSARY, STAGES } from './data/education';
import {
  applyAdaptiveOpticsNoise,
  cloneMap,
  computeAoJitter,
  computeEclipseSliceCurve,
  computePhaseCurve,
  createEmptyMap,
  evaluateMatch,
  generateTargetMap,
  paintOnMap,
} from './sim/physics';
import { getMapLayout, renderMapCanvas } from './render/mapCanvas';
import { renderOrbitalCanvas } from './render/orbitalCanvas';
import { renderOscilloscopeCanvas } from './render/oscilloscopeCanvas';
import { BrushTool, PlanetMap, SaveData, StageConfig } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedStage: 1,
  completedStages: [],
  bestAccuracies: {},
  seenWizards: [],
};

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required element #${id}`);
  return el as T;
}

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text uses Chakra Petch & Space Mono
  try {
    await document.fonts.ready;
  } catch {
    // ignore
  }

  // --- Audio setup (@pillowfort/web-kit/audio) ---
  const audio = createAudio({
    bgmVolume: 0.38,
    sfxVolume: 0.65,
    muteStorageKey: 'exoplanet_weather_muted',
    defaultSfxMinGapMs: 45,
  });

  let audioLoaded = false;
  let audioReady = false;
  let bgmStarted = false;
  const playSfxSafe = (key: string, opts?: { volume?: number; jitter?: number }) => {
    if (!audioReady) return;
    audio.playSfx(key, opts);
  };
  const ensureAudioStarted = () => {
    audio.unlock();
    if (!audioLoaded) {
      audioLoaded = true;
      audio
        .load({
          bgm: 'assets/audio/observatory_bgm.mp3',
          click: 'assets/audio/sfx_click.wav',
          heat: 'assets/audio/sfx_paint_heat.wav',
          cloud: 'assets/audio/sfx_paint_cloud.wav',
          aoLock: 'assets/audio/sfx_ao_lock.wav',
          clear: 'assets/audio/sfx_stage_clear.wav',
          popup: 'assets/audio/sfx_popup.wav',
        })
        .then(() => {
          audioReady = true;
          if (!bgmStarted && !audio.isMuted()) {
            bgmStarted = true;
            audio.playBgm('bgm', { loop: true, volume: 0.38, fadeMs: 900 });
          }
        })
        .catch(() => {});
    } else if (audioReady && !bgmStarted && !audio.isMuted()) {
      bgmStarted = true;
      audio.playBgm('bgm', { loop: true, volume: 0.38, fadeMs: 600 });
    }
  };

  // --- Persistent Save Hydration ---
  const rawSave = await loadState<Partial<SaveData>>('save_slot_1', DEFAULT_SAVE);
  const save: SaveData = {
    schemaVersion: 1,
    unlockedStage:
      typeof rawSave?.unlockedStage === 'number' && Number.isFinite(rawSave.unlockedStage)
        ? Math.max(1, Math.min(STAGES.length, rawSave.unlockedStage))
        : 1,
    completedStages: Array.isArray(rawSave?.completedStages) ? [...rawSave.completedStages] : [],
    bestAccuracies:
      rawSave?.bestAccuracies && typeof rawSave.bestAccuracies === 'object'
        ? { ...rawSave.bestAccuracies }
        : {},
    seenWizards: Array.isArray(rawSave?.seenWizards) ? [...rawSave.seenWizards] : [],
  };

  // --- DOM References ---
  const orbitalCanvas = byId<HTMLCanvasElement>('orbitalCanvas');
  const scopeCanvas = byId<HTMLCanvasElement>('scopeCanvas');
  const mapCanvas = byId<HTMLCanvasElement>('mapCanvas');

  const panelOrbital = byId<HTMLElement>('panelOrbital');
  const panelScope = byId<HTMLElement>('panelScope');
  const panelMap = byId<HTMLElement>('panelMap');

  const stageSelect = byId<HTMLSelectElement>('stageSelect');
  const stageTitle = byId<HTMLElement>('stageTitle');
  const accFill = byId<HTMLElement>('accFill');
  const accValue = byId<HTMLElement>('accValue');
  const phaseReadout = byId<HTMLElement>('phaseReadout');

  const btnStartGame = byId<HTMLButtonElement>('btnStartGame');
  const btnPlayPause = byId<HTMLButtonElement>('btnPlayPause');
  const btnHint = byId<HTMLButtonElement>('btnHint');
  const btnGlossary = byId<HTMLButtonElement>('btnGlossary');
  const btnGuide = byId<HTMLButtonElement>('btnGuide');
  const btnMute = byId<HTMLButtonElement>('btnMute');
  const btnEclipseZoom = byId<HTMLButtonElement>('btnEclipseZoom');
  const btnResetMap = byId<HTMLButtonElement>('btnResetMap');
  const btnCompleteStage = byId<HTMLButtonElement>('btnCompleteStage');
  const btnCloseHint = byId<HTMLButtonElement>('btnCloseHint');

  const toolHeat = byId<HTMLButtonElement>('toolHeat');
  const toolCool = byId<HTMLButtonElement>('toolCool');
  const toolCloud = byId<HTMLButtonElement>('toolCloud');
  const toolClearCloud = byId<HTMLButtonElement>('toolClearCloud');

  const aoBar = byId<HTMLElement>('aoBar');
  const aoFreq = byId<HTMLInputElement>('aoFreq');
  const aoDamp = byId<HTMLInputElement>('aoDamp');
  const aoStatus = byId<HTMLElement>('aoStatus');

  const hintBanner = byId<HTMLElement>('hintBanner');
  const hintText = byId<HTMLElement>('hintText');

  const titleOverlay = byId<HTMLElement>('titleOverlay');
  const wizardOverlay = byId<HTMLElement>('wizardOverlay');
  const wizardBadge = byId<HTMLElement>('wizardBadge');
  const wizardTitle = byId<HTMLElement>('wizardTitle');
  const wizardBody = byId<HTMLElement>('wizardBody');
  const wizardAnalogy = byId<HTMLElement>('wizardAnalogy');
  const wizardVocab = byId<HTMLElement>('wizardVocab');
  const wizardDots = byId<HTMLElement>('wizardDots');
  const btnWizardPrev = byId<HTMLButtonElement>('btnWizardPrev');
  const btnWizardNext = byId<HTMLButtonElement>('btnWizardNext');

  const completeOverlay = byId<HTMLElement>('completeOverlay');
  const completeTitle = byId<HTMLElement>('completeTitle');
  const completeSummary = byId<HTMLElement>('completeSummary');
  const completeScience = byId<HTMLElement>('completeScience');
  const btnKeepExploring = byId<HTMLButtonElement>('btnKeepExploring');
  const btnNextStage = byId<HTMLButtonElement>('btnNextStage');

  const glossaryOverlay = byId<HTMLElement>('glossaryOverlay');
  const glossaryList = byId<HTMLElement>('glossaryList');
  const btnCloseGlossary = byId<HTMLButtonElement>('btnCloseGlossary');

  // --- Runtime Game State ---
  let screen: 'title' | 'playing' | 'gameover' = 'title';
  let currentStage: StageConfig = STAGES[0];
  let targetMap: PlanetMap = generateTargetMap(1);
  let playerMap: PlanetMap = createEmptyMap();
  let targetCurve = computePhaseCurve(targetMap, false);
  let modelCurve = computePhaseCurve(playerMap, false);
  let targetEclipse = computeEclipseSliceCurve(targetMap);
  let modelEclipse = computeEclipseSliceCurve(playerMap);

  let phase = 0.25;
  let timeSec = 0;
  let orbitPlaying = true;
  let activeTool: BrushTool = 'heat';
  let brushSize = 2;
  let eclipseZoom = false;
  let aoJitter = 0;
  let aoLocked = true;
  let wasAoLocked = true;
  let lastAccuracy = 0;
  let lastHint = '';
  let stageClearedCelebrated = false;

  let wizardOpen = false;
  let wizardStepIdx = 0;
  let glossaryOpen = false;
  let totalScore = 0;

  // Populate Glossary
  function renderGlossary(highlightKey?: string): void {
    glossaryList.innerHTML = '';
    for (const item of GLOSSARY) {
      const div = document.createElement('div');
      div.className = 'glossary-item';
      if (highlightKey && item.key === highlightKey) {
        div.style.borderColor = '#fde047';
        div.style.boxShadow = '0 0 14px rgba(253, 224, 71, 0.28)';
      }
      div.innerHTML = `
        <div class="glossary-term">${item.term}</div>
        <div class="glossary-def">${item.definition}</div>
        <div class="glossary-analogy"><strong>Real-World Analogy:</strong> ${item.analogy}</div>
        <div class="glossary-mission">${item.mission}</div>
      `;
      glossaryList.appendChild(div);
      if (highlightKey && item.key === highlightKey) {
        setTimeout(() => div.scrollIntoView({ behavior: 'smooth', block: 'center' }), 40);
      }
    }
  }
  renderGlossary();

  function refreshStageDropdown(): void {
    stageSelect.innerHTML = '';
    for (const st of STAGES) {
      const opt = document.createElement('option');
      opt.value = String(st.id);
      const done = save.completedStages.includes(st.id) ? ' ✓' : '';
      const locked = st.id > save.unlockedStage ? ' (Locked)' : '';
      opt.textContent = `${st.code}${done}${locked}`;
      opt.disabled = st.id > save.unlockedStage;
      if (st.id === currentStage.id) opt.selected = true;
      stageSelect.appendChild(opt);
    }
  }

  function clearPanelHighlights(): void {
    panelOrbital.classList.remove('tutorial-highlight');
    panelScope.classList.remove('tutorial-highlight');
    panelMap.classList.remove('tutorial-highlight');
  }

  function openWizard(stepIndex = 0): void {
    wizardStepIdx = Math.max(0, Math.min(currentStage.wizardSteps.length - 1, stepIndex));
    wizardOpen = true;
    wizardOverlay.classList.remove('hidden');
    renderWizardStep();
    playSfxSafe('popup', { volume: 0.55 });
  }

  function closeWizard(): void {
    wizardOpen = false;
    wizardOverlay.classList.add('hidden');
    clearPanelHighlights();
    if (!save.seenWizards.includes(currentStage.id)) {
      save.seenWizards.push(currentStage.id);
      saveState('save_slot_1', save).catch(() => {});
    }
  }

  function renderWizardStep(): void {
    const steps = currentStage.wizardSteps;
    const step = steps[wizardStepIdx];
    wizardBadge.textContent = step.badge;
    wizardTitle.textContent = step.title;
    wizardBody.textContent = step.body;
    wizardAnalogy.textContent = step.analogy;

    wizardVocab.innerHTML = '';
    if (step.vocabKeys.length > 0) {
      const label = document.createElement('span');
      label.style.fontSize = '12px';
      label.style.color = '#94a3b8';
      label.style.marginRight = '6px';
      label.textContent = 'Key Terms (click to define):';
      wizardVocab.appendChild(label);

      for (const vk of step.vocabKeys) {
        const entry = GLOSSARY.find((g) => g.key === vk);
        if (!entry) continue;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'vocab-chip';
        chip.textContent = entry.term;
        chip.addEventListener('click', () => {
          playSfxSafe('click');
          openGlossary(vk);
        });
        wizardVocab.appendChild(chip);
      }
    }

    wizardDots.innerHTML = '';
    for (let i = 0; i < steps.length; i++) {
      const dot = document.createElement('div');
      dot.className = i === wizardStepIdx ? 'step-dot active' : 'step-dot';
      wizardDots.appendChild(dot);
    }

    btnWizardPrev.style.visibility = wizardStepIdx > 0 ? 'visible' : 'hidden';
    btnWizardNext.textContent = wizardStepIdx < steps.length - 1 ? 'Next' : 'Start Mapping';

    clearPanelHighlights();
    if (step.highlightPanel === 'orbital') panelOrbital.classList.add('tutorial-highlight');
    if (step.highlightPanel === 'scope') panelScope.classList.add('tutorial-highlight');
    if (step.highlightPanel === 'map') panelMap.classList.add('tutorial-highlight');
  }

  function openGlossary(highlightKey?: string): void {
    glossaryOpen = true;
    renderGlossary(highlightKey);
    glossaryOverlay.classList.remove('hidden');
  }

  function closeGlossary(): void {
    glossaryOpen = false;
    glossaryOverlay.classList.add('hidden');
  }

  function updateToolButtons(): void {
    const toolMap: Array<[HTMLButtonElement, BrushTool]> = [
      [toolHeat, 'heat'],
      [toolCool, 'cool'],
      [toolCloud, 'cloud'],
      [toolClearCloud, 'clearCloud'],
    ];
    for (const [btn, tool] of toolMap) {
      btn.classList.toggle('btn-active', activeTool === tool);
    }

    const sizeBtns = [
      byId<HTMLButtonElement>('sizeS'),
      byId<HTMLButtonElement>('sizeM'),
      byId<HTMLButtonElement>('sizeL'),
    ];
    sizeBtns.forEach((b, i) => b.classList.toggle('btn-active', brushSize === i + 1));
  }

  function updateAoState(): void {
    if (!currentStage.hasAdaptiveOptics) {
      aoJitter = 0;
      aoLocked = true;
      wasAoLocked = true;
      return;
    }
    const f = Number(aoFreq.value);
    const d = Number(aoDamp.value);
    aoJitter = computeAoJitter(currentStage, f, d);
    aoLocked = aoJitter <= 0.14;

    if (aoLocked) {
      aoStatus.textContent = 'AO LOCKED';
      aoStatus.classList.add('locked');
      if (!wasAoLocked) {
        playSfxSafe('aoLock', { volume: 0.65 });
      }
    } else {
      const pct = Math.round(aoJitter * 100);
      aoStatus.textContent = `JITTER: ${pct}%`;
      aoStatus.classList.remove('locked');
    }
    wasAoLocked = aoLocked;
  }

  function recomputeModelAndScore(): void {
    modelCurve = computePhaseCurve(playerMap, currentStage.hasEclipseSlicer);
    if (currentStage.hasEclipseSlicer) {
      modelEclipse = computeEclipseSliceCurve(playerMap);
    }

    const match = evaluateMatch(
      playerMap,
      targetMap,
      modelCurve,
      targetCurve,
      currentStage,
      aoJitter,
    );
    lastAccuracy = match.accuracy;
    lastHint = match.hint;

    accFill.style.width = `${lastAccuracy}%`;
    accValue.textContent = `${lastAccuracy}%`;
    const matched = lastAccuracy >= currentStage.targetAccuracy;
    accValue.classList.toggle('matched', matched);
    btnCompleteStage.style.display = matched ? 'inline-flex' : 'none';

    // Track best accuracy & total score
    const prevBest = save.bestAccuracies[currentStage.id] ?? 0;
    if (lastAccuracy > prevBest) {
      save.bestAccuracies[currentStage.id] = lastAccuracy;
    }
    totalScore = Object.values(save.bestAccuracies).reduce((sum, v) => sum + v * 10, 0);

    if (matched && !stageClearedCelebrated && screen === 'playing') {
      stageClearedCelebrated = true;
      triggerStageComplete();
    }
  }

  function triggerStageComplete(): void {
    if (!save.completedStages.includes(currentStage.id)) {
      save.completedStages.push(currentStage.id);
    }
    if (currentStage.id < STAGES.length && save.unlockedStage < currentStage.id + 1) {
      save.unlockedStage = currentStage.id + 1;
    }
    saveState('save_slot_1', save).catch(() => {});
    refreshStageDropdown();

    completeTitle.textContent = currentStage.discoveryTitle;
    completeSummary.textContent = currentStage.discoverySummary;
    completeScience.textContent = `Real-World Astronomy: ${currentStage.realWorldNote}`;
    btnNextStage.textContent =
      currentStage.id < STAGES.length ? `Next: Stage ${currentStage.id + 1}` : 'Replay from Stage 1';

    completeOverlay.classList.remove('hidden');
    playSfxSafe('clear', { volume: 0.7 });
  }

  function loadStage(stageId: number, showWizardIfUnseen = true): void {
    const found = STAGES.find((s) => s.id === stageId) ?? STAGES[0];
    currentStage = found;
    targetMap = generateTargetMap(found.id);
    playerMap = createEmptyMap(found.id === 3 ? 0.1 : 0.14);
    targetCurve = computePhaseCurve(targetMap, found.hasEclipseSlicer);
    targetEclipse = computeEclipseSliceCurve(targetMap);

    stageTitle.textContent = found.name;
    stageClearedCelebrated = false;
    eclipseZoom = false;
    hintBanner.classList.remove('visible');
    completeOverlay.classList.add('hidden');

    // Tool visibility per stage progression
    toolCloud.style.display = found.unlocksClouds ? 'inline-flex' : 'none';
    toolClearCloud.style.display = found.unlocksClouds ? 'inline-flex' : 'none';
    if (!found.unlocksClouds && (activeTool === 'cloud' || activeTool === 'clearCloud')) {
      activeTool = 'heat';
    }

    // Adaptive Optics bar visibility
    aoBar.classList.toggle('visible', found.hasAdaptiveOptics);
    if (found.hasAdaptiveOptics) {
      aoFreq.value = found.id === 3 ? '18' : '78';
      aoDamp.value = found.id === 3 ? '22' : '25';
      wasAoLocked = false;
    }
    updateAoState();

    // Eclipse Slicer button visibility
    btnEclipseZoom.style.display = found.hasEclipseSlicer ? 'inline-flex' : 'none';
    btnEclipseZoom.classList.remove('btn-active');

    updateToolButtons();
    refreshStageDropdown();
    recomputeModelAndScore();

    if (showWizardIfUnseen && screen === 'playing' && !save.seenWizards.includes(found.id)) {
      openWizard(0);
    }
  }

  // --- Interactive Painting on Weather Map Canvas ---
  let isPainting = false;
  let lastPaintSfxTime = 0;

  function applyPaintAtEvent(e: PointerEvent): void {
    const rect = mapCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const layout = getMapLayout(rect.width, rect.height);
    if (
      x < layout.mapX ||
      x > layout.mapX + layout.mapW ||
      y < layout.mapY ||
      y > layout.mapY + layout.mapH
    ) {
      return;
    }

    const lonNorm = (x - layout.mapX) / layout.mapW;
    const latNorm = (y - layout.mapY) / layout.mapH;
    paintOnMap(playerMap, lonNorm, latNorm, activeTool, brushSize, 0.22);
    recomputeModelAndScore();

    const now = performance.now();
    if (now - lastPaintSfxTime > 90) {
      lastPaintSfxTime = now;
      const sfxKey = activeTool === 'cloud' || activeTool === 'clearCloud' ? 'cloud' : 'heat';
      playSfxSafe(sfxKey, { volume: 0.35, jitter: 0.12 });
    }
  }

  mapCanvas.addEventListener('pointerdown', (e) => {
    ensureAudioStarted();
    isPainting = true;
    mapCanvas.setPointerCapture(e.pointerId);
    applyPaintAtEvent(e);
  });
  mapCanvas.addEventListener('pointermove', (e) => {
    if (!isPainting) return;
    applyPaintAtEvent(e);
  });
  const stopPainting = () => {
    isPainting = false;
  };
  mapCanvas.addEventListener('pointerup', stopPainting);
  mapCanvas.addEventListener('pointercancel', stopPainting);

  // --- Interactive Phase Scrubbing on Oscilloscope ---
  let isScrubbingScope = false;
  function scrubPhaseAtEvent(e: PointerEvent): void {
    const rect = scopeCanvas.getBoundingClientRect();
    const padL = 38;
    const padR = 14;
    const plotW = Math.max(20, rect.width - padL - padR);
    const norm = Math.max(0, Math.min(1, (e.clientX - rect.left - padL) / plotW));
    if (eclipseZoom) {
      phase = 0.445 + norm * (0.555 - 0.445);
    } else {
      phase = norm;
    }
  }
  scopeCanvas.addEventListener('pointerdown', (e) => {
    ensureAudioStarted();
    isScrubbingScope = true;
    orbitPlaying = false;
    btnPlayPause.textContent = 'Play';
    scopeCanvas.setPointerCapture(e.pointerId);
    scrubPhaseAtEvent(e);
  });
  scopeCanvas.addEventListener('pointermove', (e) => {
    if (!isScrubbingScope) return;
    scrubPhaseAtEvent(e);
  });
  scopeCanvas.addEventListener('pointerup', () => {
    isScrubbingScope = false;
  });

  // --- UI Event Listeners ---
  btnStartGame.addEventListener('click', () => {
    ensureAudioStarted();
    playSfxSafe('click');
    screen = 'playing';
    titleOverlay.classList.add('hidden');
    loadStage(save.unlockedStage > 1 ? 1 : 1, true);
  });

  // Also allow tapping anywhere on title overlay to start quickly
  titleOverlay.addEventListener('click', (e) => {
    if (e.target === titleOverlay) {
      btnStartGame.click();
    }
  });

  btnPlayPause.addEventListener('click', () => {
    ensureAudioStarted();
    playSfxSafe('click');
    orbitPlaying = !orbitPlaying;
    btnPlayPause.textContent = orbitPlaying ? 'Pause' : 'Play';
  });

  stageSelect.addEventListener('change', () => {
    ensureAudioStarted();
    playSfxSafe('click');
    const id = Number(stageSelect.value);
    if (Number.isFinite(id)) {
      loadStage(id, true);
    }
  });

  btnHint.addEventListener('click', () => {
    ensureAudioStarted();
    playSfxSafe('popup', { volume: 0.45 });
    recomputeModelAndScore();
    hintText.textContent = lastHint;
    hintBanner.classList.add('visible');
  });

  btnCloseHint.addEventListener('click', () => {
    playSfxSafe('click');
    hintBanner.classList.remove('visible');
  });

  btnGlossary.addEventListener('click', () => {
    ensureAudioStarted();
    playSfxSafe('click');
    openGlossary();
  });

  btnCloseGlossary.addEventListener('click', () => {
    playSfxSafe('click');
    closeGlossary();
  });

  btnGuide.addEventListener('click', () => {
    ensureAudioStarted();
    openWizard(0);
  });

  const updateMuteLabel = () => {
    btnMute.textContent = audio.isMuted() ? 'Audio: OFF' : 'Audio: ON';
  };
  updateMuteLabel();

  btnMute.addEventListener('click', () => {
    ensureAudioStarted();
    audio.toggleMute();
    updateMuteLabel();
    if (!audio.isMuted() && !bgmStarted) {
      bgmStarted = true;
      audio.playBgm('bgm', { loop: true, volume: 0.38, fadeMs: 500 });
    }
  });

  btnEclipseZoom.addEventListener('click', () => {
    ensureAudioStarted();
    playSfxSafe('click');
    eclipseZoom = !eclipseZoom;
    btnEclipseZoom.classList.toggle('btn-active', eclipseZoom);
    btnEclipseZoom.textContent = eclipseZoom ? 'Full Orbit' : 'Eclipse Slicer';
    if (eclipseZoom && (phase < 0.445 || phase > 0.555)) {
      phase = 0.475;
    }
  });

  // Brush tool buttons
  [toolHeat, toolCool, toolCloud, toolClearCloud].forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureAudioStarted();
      playSfxSafe('click');
      activeTool = btn.dataset.tool as BrushTool;
      updateToolButtons();
    });
  });

  // Brush size buttons
  ['sizeS', 'sizeM', 'sizeL'].forEach((id) => {
    const btn = byId<HTMLButtonElement>(id);
    btn.addEventListener('click', () => {
      ensureAudioStarted();
      playSfxSafe('click');
      brushSize = Number(btn.dataset.size) || 2;
      updateToolButtons();
    });
  });

  btnResetMap.addEventListener('click', () => {
    ensureAudioStarted();
    playSfxSafe('click');
    playerMap = createEmptyMap(currentStage.id === 3 ? 0.1 : 0.14);
    stageClearedCelebrated = false;
    recomputeModelAndScore();
  });

  btnCompleteStage.addEventListener('click', () => {
    ensureAudioStarted();
    triggerStageComplete();
  });

  // Adaptive Optics sliders
  const onAoChange = () => {
    ensureAudioStarted();
    updateAoState();
    recomputeModelAndScore();
  };
  aoFreq.addEventListener('input', onAoChange);
  aoDamp.addEventListener('input', onAoChange);

  // Wizard navigation
  btnWizardPrev.addEventListener('click', () => {
    playSfxSafe('click');
    if (wizardStepIdx > 0) {
      wizardStepIdx--;
      renderWizardStep();
    }
  });
  btnWizardNext.addEventListener('click', () => {
    playSfxSafe('click');
    if (wizardStepIdx < currentStage.wizardSteps.length - 1) {
      wizardStepIdx++;
      renderWizardStep();
    } else {
      closeWizard();
    }
  });

  // Stage Complete buttons
  btnKeepExploring.addEventListener('click', () => {
    playSfxSafe('click');
    completeOverlay.classList.add('hidden');
  });
  btnNextStage.addEventListener('click', () => {
    playSfxSafe('click');
    completeOverlay.classList.add('hidden');
    const nextId = currentStage.id < STAGES.length ? currentStage.id + 1 : 1;
    loadStage(nextId, true);
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      btnStartGame.click();
      return;
    }
    if (e.key === 'Escape') {
      if (glossaryOpen) closeGlossary();
      else if (wizardOpen) closeWizard();
      else completeOverlay.classList.add('hidden');
      return;
    }
    if (screen !== 'playing' || wizardOpen || glossaryOpen) return;

    if (e.key === ' ') {
      e.preventDefault();
      btnPlayPause.click();
    } else if (e.key === '1') {
      toolHeat.click();
    } else if (e.key === '2') {
      toolCool.click();
    } else if (e.key === '3' && currentStage.unlocksClouds) {
      toolCloud.click();
    } else if (e.key === '4' && currentStage.unlocksClouds) {
      toolClearCloud.click();
    } else if (e.key.toLowerCase() === 'h') {
      btnHint.click();
    } else if (e.key.toLowerCase() === 'g') {
      btnGlossary.click();
    } else if (e.key.toLowerCase() === 'm') {
      btnMute.click();
    }
  });

  // Auto-save lifecycle
  registerAutoSave(() => ({ save_slot_1: save }), { intervalMs: 12000 });

  // --- Simulation Step & Render Loop ---
  function stepSim(dt: number): void {
    timeSec += dt;
    if (orbitPlaying && !isScrubbingScope) {
      const speed = eclipseZoom ? 0.018 : 0.065;
      phase = (phase + dt * speed) % 1;
      if (eclipseZoom && (phase < 0.445 || phase > 0.555)) {
        phase = 0.445;
      }
    }
    phaseReadout.textContent = `PHASE ${phase.toFixed(2)}`;
  }

  function renderAll(): void {
    const displayedObserved = applyAdaptiveOpticsNoise(targetCurve, aoJitter, timeSec);
    const displayedObsEclipse = applyAdaptiveOpticsNoise(targetEclipse, aoJitter, timeSec);

    renderOrbitalCanvas(orbitalCanvas, {
      phase,
      time: timeSec,
      stage: currentStage,
      playerMap,
      targetMap,
      aoJitter,
    });

    renderOscilloscopeCanvas(scopeCanvas, {
      phase,
      observedCurve: displayedObserved,
      modelCurve,
      observedEclipse: displayedObsEclipse,
      modelEclipse,
      eclipseZoom,
      aoJitter,
      hasAdaptiveOptics: currentStage.hasAdaptiveOptics,
    });

    renderMapCanvas(mapCanvas, {
      map: playerMap,
      phase,
      time: timeSec,
      stage: currentStage,
      eclipseZoom,
    });
  }

  // Initial load so animated background world is live behind title screen
  loadStage(1, false);

  let lastTs = performance.now();
  function frame(ts: number): void {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    stepSim(dt);
    renderAll();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Expose typed window.game handle for deterministic testing & debugging
  window.game = {
    get state() {
      return {
        screen,
        stageId: currentStage.id,
        score: totalScore,
        accuracy: lastAccuracy,
        phase: Number(phase.toFixed(3)),
        aoJitter: Number(aoJitter.toFixed(3)),
        aoLocked,
        eclipseZoom,
        completedStages: [...save.completedStages],
        wizardOpen,
        glossaryOpen,
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stepSim(dt);
      }
      renderAll();
    },
    pause() {
      orbitPlaying = false;
      btnPlayPause.textContent = 'Play';
    },
    resume() {
      orbitPlaying = true;
      btnPlayPause.textContent = 'Pause';
    },
    setStage(stageId: number) {
      if (stageId > save.unlockedStage) {
        save.unlockedStage = Math.min(STAGES.length, stageId);
      }
      screen = 'playing';
      titleOverlay.classList.add('hidden');
      loadStage(stageId, false);
      renderAll();
    },
    applyTargetMap() {
      playerMap = cloneMap(targetMap);
      if (currentStage.hasAdaptiveOptics) {
        aoFreq.value = String(currentStage.aoTargetFreq);
        aoDamp.value = String(currentStage.aoTargetDamp);
        updateAoState();
      }
      recomputeModelAndScore();
      renderAll();
    },
  };
}

bootstrap();
