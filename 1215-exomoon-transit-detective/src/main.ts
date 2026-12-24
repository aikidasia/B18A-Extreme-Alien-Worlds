import { CASES, CONCEPT_POPUPS, GLOSSARY_ENTRIES, getRankForScore } from './data/cases';
import {
  computeLightCurveLayout,
  renderLightCurve,
  xToTime,
  type LightCurveLayout
} from './render/lightCurveCanvas';
import { loadOrbitalSprites, renderOrbitalView } from './render/orbitalCanvas';
import { renderOCRadarPlot } from './render/radarCanvas';
import { ObservatoryAudio } from './systems/audio';
import {
  evaluateCaseVerdict,
  fitSineWave,
  generateLightCurve,
  type LightCurvePoint
} from './systems/simulation';
import { bindAutoSave, DEFAULT_SAVE, hydrateSave, persistSave } from './systems/storage';
import type {
  CaseResult,
  EpochAnalysis,
  SaveData,
  ScreenMode,
  StarSystemCase,
  ToolMode,
  VerdictType
} from './types';

// ---------- DOM ELEMENTS ----------
const el = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

const titleScreen = el<HTMLDivElement>('title-screen');
const titleCanvas = el<HTMLCanvasElement>('title-canvas');
const workspace = el<HTMLDivElement>('workspace');

const lcCanvas = el<HTMLCanvasElement>('lc-canvas');
const orbitalCanvas = el<HTMLCanvasElement>('orbital-canvas');
const radarCanvas = el<HTMLCanvasElement>('radar-canvas');

const hudCasePill = el<HTMLSpanElement>('hud-case-pill');
const hudSysName = el<HTMLDivElement>('hud-sys-name');
const hudSysMeta = el<HTMLDivElement>('hud-sys-meta');
const hudRank = el<HTMLElement>('hud-rank');
const hudScore = el<HTMLElement>('hud-score');
const epochStrip = el<HTMLDivElement>('epoch-strip');
const lcToast = el<HTMLDivElement>('lc-toast');
const verdictProgress = el<HTMLSpanElement>('verdict-progress');

const tutorialBar = el<HTMLDivElement>('tutorial-bar');
const tutStepBadge = el<HTMLSpanElement>('tut-step-badge');
const tutStepMsg = el<HTMLSpanElement>('tut-step-msg');

const btnStart = el<HTMLButtonElement>('btn-start');
const btnTitleGuide = el<HTMLButtonElement>('btn-title-guide');
const btnCases = el<HTMLButtonElement>('btn-cases');
const btnGuide = el<HTMLButtonElement>('btn-guide');
const btnMute = el<HTMLButtonElement>('btn-mute');
const btnTutSkip = el<HTMLButtonElement>('btn-tut-skip');

const toolMidpoint = el<HTMLButtonElement>('tool-midpoint');
const toolStarspot = el<HTMLButtonElement>('tool-starspot');
const toolShoulder = el<HTMLButtonElement>('tool-shoulder');
const btnZoom = el<HTMLButtonElement>('btn-zoom');
const btnRefline = el<HTMLButtonElement>('btn-refline');

const rightCol = el<HTMLElement>('right-col');
const tabRadar = el<HTMLButtonElement>('tab-radar');
const tabOrbital = el<HTMLButtonElement>('tab-orbital');

const btnVerdictMoon = el<HTMLButtonElement>('verdict-exomoon');
const btnVerdictSpot = el<HTMLButtonElement>('verdict-starspot');
const btnVerdictNone = el<HTMLButtonElement>('verdict-none');

const conceptModal = el<HTMLDivElement>('concept-modal');
const conceptBadge = el<HTMLDivElement>('concept-badge');
const conceptTitle = el<HTMLHeadingElement>('concept-title');
const conceptBody = el<HTMLParagraphElement>('concept-body');
const conceptTip = el<HTMLDivElement>('concept-tip');
const btnConceptOk = el<HTMLButtonElement>('btn-concept-ok');

const debriefModal = el<HTMLDivElement>('debrief-modal');
const debriefBadge = el<HTMLDivElement>('debrief-badge');
const debriefTitle = el<HTMLHeadingElement>('debrief-title');
const debriefMoonBanner = el<HTMLDivElement>('debrief-moon-banner');
const debriefSummary = el<HTMLParagraphElement>('debrief-summary');
const debriefPtsVerdict = el<HTMLDivElement>('debrief-pts-verdict');
const debriefPtsTiming = el<HTMLDivElement>('debrief-pts-timing');
const debriefPtsFeatures = el<HTMLDivElement>('debrief-pts-features');
const debriefScience = el<HTMLDivElement>('debrief-science');
const btnDebriefRetry = el<HTMLButtonElement>('btn-debrief-retry');
const btnDebriefNext = el<HTMLButtonElement>('btn-debrief-next');

const glossaryModal = el<HTMLDivElement>('glossary-modal');
const glossaryList = el<HTMLDivElement>('glossary-list');
const btnGlossaryClose = el<HTMLButtonElement>('btn-glossary-close');

const casesModal = el<HTMLDivElement>('cases-modal');
const casesList = el<HTMLDivElement>('cases-list');
const btnCasesClose = el<HTMLButtonElement>('btn-cases-close');

// ---------- GAME STATE ----------
let screen: ScreenMode = 'title';
let paused = false;
let timeSec = 0;
let saveData: SaveData = structuredClone(DEFAULT_SAVE);
let caseIndex = 0;
let currentEpochIndex = 1; // 1..6
let toolMode: ToolMode = 'midpoint';
let shoulderZoom = false;
let showRefLine = true;
let hoverTimeHours: number | null = null;
let revealMoonInOrbital = false;
let tutorialStep = 0; // 0 = inactive, 1..5 = active steps on Case 1
let toastTimer: number | null = null;
let lastLcLayout: LightCurveLayout | null = null;

// Per-case epoch analyses: analysesByCase[caseId][epochIndex]
const analysesByCase: Record<string, Record<number, EpochAnalysis>> = {};
let cachedCurve: LightCurvePoint[] = [];

const sprites = loadOrbitalSprites();
const audio = new ObservatoryAudio(false);

const isCoarsePointer = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

function currentCase(): StarSystemCase {
  return CASES[caseIndex] ?? CASES[0];
}

function getCaseAnalyses(sys: StarSystemCase): Record<number, EpochAnalysis> {
  if (!analysesByCase[sys.id]) {
    const map: Record<number, EpochAnalysis> = {};
    for (const ep of sys.epochs) {
      map[ep.epochIndex] = {
        markedOCMinutes: null,
        maskedFeatureIds: [],
        taggedShoulderIds: []
      };
    }
    analysesByCase[sys.id] = map;
  }
  return analysesByCase[sys.id];
}

function currentEpochData() {
  const sys = currentCase();
  return sys.epochs.find((e) => e.epochIndex === currentEpochIndex) ?? sys.epochs[0];
}

function currentEpochAnalysis(): EpochAnalysis {
  const sys = currentCase();
  return getCaseAnalyses(sys)[currentEpochIndex];
}

function rebuildCurve(): void {
  const sys = currentCase();
  const ep = currentEpochData();
  const an = currentEpochAnalysis();
  cachedCurve = generateLightCurve(sys, ep, an.maskedFeatureIds);
}

// ---------- UI SYNC ----------
function showToast(msg: string, durationMs = 2400): void {
  lcToast.textContent = msg;
  lcToast.classList.add('visible');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    lcToast.classList.remove('visible');
    toastTimer = null;
  }, durationMs);
}

function updateHud(): void {
  const sys = currentCase();
  hudCasePill.textContent = `CASE ${sys.caseNumber}/${CASES.length}`;
  hudSysName.textContent = sys.name;
  hudSysMeta.textContent = `${sys.sector} • ${sys.starType}`;
  hudScore.textContent = String(saveData.totalScore);
  hudRank.textContent = getRankForScore(saveData.totalScore);
  btnMute.textContent = audio.isMuted() ? 'SFX OFF' : 'SFX ON';

  // Epoch buttons
  const analyses = getCaseAnalyses(sys);
  let markedCount = 0;
  epochStrip.innerHTML = '';
  for (const ep of sys.epochs) {
    const an = analyses[ep.epochIndex];
    const isMarked = an.markedOCMinutes !== null;
    if (isMarked) markedCount++;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `epoch-btn${ep.epochIndex === currentEpochIndex ? ' active' : ''}${isMarked ? ' marked' : ''}`;
    btn.innerHTML = `E${ep.epochIndex}<span class="epoch-dot"></span>`;
    btn.addEventListener('click', () => selectEpoch(ep.epochIndex));
    epochStrip.appendChild(btn);
  }
  verdictProgress.textContent = `${markedCount}/${sys.epochs.length} EPOCHS`;

  // Tool active styles
  toolMidpoint.className = `tool-btn${toolMode === 'midpoint' ? ' active-cyan' : ''}`;
  toolStarspot.className = `tool-btn${toolMode === 'starspot' ? ' active-amber' : ''}`;
  toolShoulder.className = `tool-btn${toolMode === 'shoulder' ? ' active-emerald' : ''}`;
  btnZoom.className = `tool-btn${shoulderZoom ? ' active-emerald' : ''}`;
  btnRefline.className = `tool-btn${showRefLine ? ' active-amber' : ''}`;

  updateTutorialBanner();
}

function updateTutorialBanner(): void {
  if (screen !== 'playing' || tutorialStep <= 0 || caseIndex !== 0) {
    tutorialBar.classList.add('hidden');
    return;
  }
  tutorialBar.classList.remove('hidden');
  const verb = isCoarsePointer() ? 'Tap' : 'Click';
  tutStepBadge.textContent = `TUTORIAL ${tutorialStep}/5`;
  const steps: Record<number, string> = {
    1: `${verb} the bottom center of the deep U-shaped dip on Epoch 1 to mark its Observed Midpoint (T_obs). Notice it's shifted right of the dashed 0m line!`,
    2: `Great! Your first O−C point appeared on the Radar Plot. Now switch to E2 and E3 above and mark their midpoints too!`,
    3: `Look at that O−C wave forming! Now toggle "Shoulder Zoom" below to magnify the subtle secondary moon dip on Epoch 1 or 3.`,
    4: `Select "Tag Shoulder" and ${verb.toLowerCase()} the tiny dip just before Epoch 1's main transit (around −2.4h) to log the moon's shadow!`,
    5: `You found both a periodic TTV sine wave AND a moon shoulder dip! Press "Exomoon Confirmed" to submit your verdict.`
  };
  tutStepMsg.textContent = steps[tutorialStep] ?? '';
}

function advanceTutorialIfReady(): void {
  if (tutorialStep <= 0 || caseIndex !== 0) return;
  const sys = currentCase();
  const analyses = getCaseAnalyses(sys);
  const markedCount = Object.values(analyses).filter((a) => a.markedOCMinutes !== null).length;
  const shouldersTagged = Object.values(analyses).reduce((s, a) => s + a.taggedShoulderIds.length, 0);

  if (tutorialStep === 1 && markedCount >= 1) {
    tutorialStep = 2;
    audio.play('popup');
  } else if (tutorialStep === 2 && markedCount >= 3) {
    tutorialStep = 3;
    audio.play('popup');
  } else if (tutorialStep === 3 && shoulderZoom) {
    tutorialStep = 4;
    if (currentEpochIndex !== 1 && currentEpochIndex !== 3 && currentEpochIndex !== 5) {
      selectEpoch(1);
    }
    audio.play('popup');
  } else if (tutorialStep === 4 && shouldersTagged >= 1) {
    tutorialStep = 5;
    audio.play('popup');
  }
  updateTutorialBanner();
}

// ---------- MODALS ----------
function maybeShowConceptPopup(conceptId?: string): void {
  if (!conceptId) return;
  if (saveData.seenConcepts.includes(conceptId)) return;
  const popup = CONCEPT_POPUPS[conceptId];
  if (!popup) return;

  saveData.seenConcepts.push(conceptId);
  void persistSave(saveData);

  conceptBadge.textContent = popup.badge;
  conceptTitle.textContent = popup.title;
  conceptBody.textContent = popup.body;
  conceptTip.textContent = `Detective Tip: ${popup.tip}`;
  conceptModal.classList.remove('hidden');
  audio.play('popup');
}

function openGlossary(): void {
  glossaryList.innerHTML = '';
  for (const g of GLOSSARY_ENTRIES) {
    const div = document.createElement('div');
    div.className = 'glossary-item';
    div.innerHTML = `
      <div class="glossary-term ${g.accent}">${g.term}</div>
      <div>${g.shortDef}</div>
      <div class="glossary-ex">Example: ${g.example}</div>
    `;
    glossaryList.appendChild(div);
  }
  glossaryModal.classList.remove('hidden');
  audio.play('tick');
}

function openCaseSelector(): void {
  casesList.innerHTML = '';
  for (let i = 0; i < CASES.length; i++) {
    const c = CASES[i];
    const best = saveData.completedCases[c.id];
    const row = document.createElement('div');
    row.className = `case-row${i === caseIndex ? ' current' : ''}`;
    row.innerHTML = `
      <div>
        <div style="font-weight:700; color:#FFF;">Case ${c.caseNumber}: ${c.name}</div>
        <div style="font-size:12px; color:#94A3B8;">${c.sector} • ${c.starType}</div>
      </div>
      <div style="text-align:right; font-family:'Space Mono',monospace; font-size:12px;">
        ${best !== undefined ? `<span style="color:var(--emerald);">SOLVED • ${best} pts</span>` : `<span style="color:var(--amber);">OPEN</span>`}
      </div>
    `;
    row.addEventListener('click', () => {
      casesModal.classList.add('hidden');
      selectCase(i);
    });
    casesList.appendChild(row);
  }
  casesModal.classList.remove('hidden');
  audio.play('tick');
}

function showDebrief(result: CaseResult): void {
  const sys = currentCase();
  screen = 'debrief';
  revealMoonInOrbital = sys.hasMoon;

  debriefBadge.textContent = result.correct ? 'VERDICT VERIFIED' : 'VERDICT MISMATCH';
  debriefBadge.style.color = result.correct ? 'var(--emerald)' : 'var(--rose)';
  debriefTitle.textContent = result.correct
    ? `${sys.name}: Case Solved!`
    : `${sys.name}: Re-Check the Evidence`;

  if (sys.hasMoon && sys.moonName) {
    debriefMoonBanner.classList.remove('hidden');
    debriefMoonBanner.innerHTML = `<strong>EXOMOON REVEALED:</strong> ${sys.moonName} — ${sys.moonSizeLabel ?? 'Habitable Ocean Exomoon'}`;
  } else {
    debriefMoonBanner.classList.add('hidden');
  }

  debriefSummary.textContent = result.correct
    ? sys.debriefSummary
    : `Your verdict was "${verdictLabel(result.verdict)}", but the data actually shows "${verdictLabel(sys.correctVerdict)}". ${sys.debriefSummary}`;

  debriefPtsVerdict.textContent = `+${result.verdictPoints}`;
  debriefPtsTiming.textContent = `+${result.timingPoints}`;
  debriefPtsFeatures.textContent = `+${result.featurePoints}`;
  debriefScience.textContent = `Real Astronomy: ${sys.scienceFact}`;

  const isLast = caseIndex >= CASES.length - 1;
  btnDebriefNext.textContent = isLast ? 'SURVEY COMPLETE (CASE 1)' : `NEXT CASE (${CASES[caseIndex + 1].name})`;
  debriefModal.classList.remove('hidden');
}

function verdictLabel(v: VerdictType): string {
  if (v === 'exomoon') return 'Exomoon Confirmed';
  if (v === 'starspot') return 'False Positive: Starspot Noise';
  return 'No Moon Detected';
}

// ---------- GAMEPLAY ACTIONS ----------
function startGame(): void {
  audio.unlockAndStartBgm();
  audio.play('confirm');
  titleScreen.classList.add('hidden');
  workspace.classList.remove('hidden');
  screen = 'playing';
  selectCase(caseIndex);
  resizeAllCanvases();
}

function selectCase(index: number): void {
  caseIndex = Math.max(0, Math.min(CASES.length - 1, index));
  currentEpochIndex = 1;
  toolMode = 'midpoint';
  shoulderZoom = false;
  showRefLine = true;
  revealMoonInOrbital = Boolean(saveData.completedCases[currentCase().id] && currentCase().hasMoon);
  screen = 'playing';

  if (caseIndex === 0 && !saveData.tutorialCompleted) {
    tutorialStep = 1;
  } else {
    tutorialStep = 0;
  }

  rebuildCurve();
  updateHud();
  showToast(`Loaded ${currentCase().name} — ${currentCase().briefing}`, 3600);
  // Case 1 starts directly with the interactive Tutorial Banner; Cases 2-5 auto-show their new concept dialogue
  if (caseIndex > 0) {
    maybeShowConceptPopup(currentCase().conceptPopupId);
  }
}

function selectEpoch(epochIdx: number): void {
  const sys = currentCase();
  if (epochIdx < 1 || epochIdx > sys.epochs.length) return;
  currentEpochIndex = epochIdx;
  rebuildCurve();
  updateHud();
  audio.play('tick');
}

function markMidpoint(ocMinutes: number): void {
  const clamped = Math.max(-28, Math.min(28, Math.round(ocMinutes * 10) / 10));
  const an = currentEpochAnalysis();
  an.markedOCMinutes = clamped;
  const sign = clamped >= 0 ? '+' : '';
  const dir = Math.abs(clamped) < 2 ? 'on schedule' : clamped > 0 ? 'late' : 'early';
  showToast(`Epoch ${currentEpochIndex} midpoint marked: ${sign}${clamped.toFixed(1)}m (${dir})`);
  audio.play('mark');
  updateHud();
  advanceTutorialIfReady();
}

function handleLightCurveClick(clientX: number, clientY: number): void {
  const rect = lcCanvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const lay = lastLcLayout ?? computeLightCurveLayout(rect.width, rect.height, shoulderZoom);

  if (x < lay.padLeft || x > lay.padLeft + lay.plotW || y < lay.padTop || y > lay.padTop + lay.plotH) {
    return;
  }

  const clickedHours = xToTime(x, lay);
  const ep = currentEpochData();
  const an = currentEpochAnalysis();

  if (toolMode === 'midpoint') {
    markMidpoint(clickedHours * 60);
    return;
  }

  // Find closest anomaly feature within ±0.75 hours
  let closest = ep.features[0] ?? null;
  let bestDist = Infinity;
  for (const f of ep.features) {
    const d = Math.abs(f.timeHours - clickedHours);
    if (d < bestDist) {
      bestDist = d;
      closest = f;
    }
  }

  if (toolMode === 'starspot') {
    if (closest && closest.kind === 'starspot' && bestDist <= 0.8) {
      if (!an.maskedFeatureIds.includes(closest.id)) {
        an.maskedFeatureIds.push(closest.id);
        rebuildCurve();
        audio.play('filter');
        showToast(`Masked ${closest.label}! Photometry cleaned.`);
      } else {
        showToast('That starspot anomaly is already masked.');
      }
    } else if (closest && closest.kind === 'shoulder' && bestDist <= 0.8) {
      audio.play('wrong');
      showToast('That smooth secondary dip looks like a Moon Shoulder — try Tag Shoulder!');
    } else {
      audio.play('wrong');
      showToast('No starspot here — look for jagged bumps or off-transit dips!');
    }
    updateHud();
    return;
  }

  if (toolMode === 'shoulder') {
    if (closest && closest.kind === 'shoulder' && bestDist <= 0.85) {
      if (!an.taggedShoulderIds.includes(closest.id)) {
        an.taggedShoulderIds.push(closest.id);
        audio.play('shoulder');
        showToast(`Confirmed ${closest.label}!`);
        advanceTutorialIfReady();
      } else {
        showToast('Shoulder dip already logged on this epoch.');
      }
    } else if (closest && closest.kind === 'starspot' && bestDist <= 0.85) {
      audio.play('wrong');
      showToast('That irregular feature is Starspot Noise — try Mask Starspot!');
    } else {
      audio.play('wrong');
      showToast('No moon shoulder here — toggle Shoulder Zoom and check just before/after the main dip!');
    }
    updateHud();
  }
}

function submitVerdict(verdict: VerdictType): CaseResult | null {
  const sys = currentCase();
  const analyses = getCaseAnalyses(sys);
  const result = evaluateCaseVerdict(sys, verdict, analyses);

  if (result.correct) {
    audio.play('confirm');
    const prevBest = saveData.completedCases[sys.id] ?? 0;
    if (result.score > prevBest) {
      saveData.completedCases[sys.id] = result.score;
    }
    saveData.totalScore = Object.values(saveData.completedCases).reduce((a, b) => a + b, 0);
    if (caseIndex === 0) {
      saveData.tutorialCompleted = true;
      tutorialStep = 0;
    }
    void persistSave(saveData);
  } else {
    audio.play('wrong');
  }

  updateHud();
  showDebrief(result);
  return result;
}

// ---------- CANVAS RESIZING & RENDERING ----------
function resizeCanvas(canvas: HTMLCanvasElement): { w: number; h: number } {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.max(1, Math.round(rect.width * dpr));
  const targetH = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w: rect.width, h: rect.height };
}

function resizeAllCanvases(): void {
  if (screen === 'title') {
    resizeCanvas(titleCanvas);
  } else {
    resizeCanvas(lcCanvas);
    resizeCanvas(orbitalCanvas);
    resizeCanvas(radarCanvas);
  }
}

function renderFrame(): void {
  if (screen === 'title') {
    const { w, h } = resizeCanvas(titleCanvas);
    const ctx = titleCanvas.getContext('2d');
    if (ctx) {
      renderOrbitalView({
        ctx,
        width: w,
        height: h,
        timeSec,
        sprites,
        sys: CASES[0],
        epoch: CASES[0].epochs[0],
        scrubHours: null,
        revealMoon: true,
        isTitleBackdrop: true
      });
    }
    return;
  }

  const sys = currentCase();
  const ep = currentEpochData();
  const analyses = getCaseAnalyses(sys);
  const an = analyses[currentEpochIndex];

  // 1. Light-Curve Inspector
  {
    const { w, h } = resizeCanvas(lcCanvas);
    const ctx = lcCanvas.getContext('2d');
    if (ctx && w > 0 && h > 0) {
      const tutorialPulse =
        tutorialStep === 1 || tutorialStep === 2
          ? 'midpoint'
          : tutorialStep === 4
            ? 'shoulder'
            : null;
      lastLcLayout = renderLightCurve({
        ctx,
        width: w,
        height: h,
        sys,
        epoch: ep,
        points: cachedCurve,
        analysis: an,
        toolMode,
        shoulderZoom,
        showRefLine,
        hoverTimeHours,
        timeSec,
        tutorialPulse
      });
    }
  }

  // 2. Orbital Viewport (only draw when visible)
  {
    const { w, h } = resizeCanvas(orbitalCanvas);
    const ctx = orbitalCanvas.getContext('2d');
    if (ctx && w > 4 && h > 4) {
      renderOrbitalView({
        ctx,
        width: w,
        height: h,
        timeSec,
        sprites,
        sys,
        epoch: ep,
        scrubHours: hoverTimeHours,
        revealMoon: revealMoonInOrbital,
        isTitleBackdrop: false
      });
    }
  }

  // 3. O-C Coordinate Radar Plotter (only draw when visible)
  {
    const { w, h } = resizeCanvas(radarCanvas);
    const ctx = radarCanvas.getContext('2d');
    if (ctx && w > 4 && h > 4) {
      const markedPoints: Array<{ epoch: number; ocMin: number }> = [];
      for (const e of sys.epochs) {
        const m = analyses[e.epochIndex]?.markedOCMinutes;
        if (m !== null && m !== undefined) {
          markedPoints.push({ epoch: e.epochIndex, ocMin: m });
        }
      }
      const sineFit = fitSineWave(markedPoints);
      renderOCRadarPlot({
        ctx,
        width: w,
        height: h,
        epochCount: sys.epochs.length,
        currentEpoch: currentEpochIndex,
        analyses,
        sineFit,
        timeSec
      });
    }
  }
}

// ---------- GAMEPAD POLLING ----------
let lastPadButtons: boolean[] = [];
function pollGamepad(): void {
  if (!navigator.getGamepads || screen !== 'playing') return;
  const pads = navigator.getGamepads();
  const pad = pads[0];
  if (!pad) return;

  const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed && !lastPadButtons[idx]);
  if (pressed(4)) selectEpoch(Math.max(1, currentEpochIndex - 1)); // LB
  if (pressed(5)) selectEpoch(Math.min(currentCase().epochs.length, currentEpochIndex + 1)); // RB
  if (pressed(2)) {
    // X button toggles shoulder zoom
    shoulderZoom = !shoulderZoom;
    audio.play('tick');
    updateHud();
    advanceTutorialIfReady();
  }
  if (pressed(3)) {
    // Y button toggles ref line
    showRefLine = !showRefLine;
    audio.play('tick');
    updateHud();
  }
  lastPadButtons = pad.buttons.map((b) => Boolean(b.pressed));
}

// ---------- EVENTS ----------
function bindEvents(): void {
  btnStart.addEventListener('click', () => startGame());
  btnTitleGuide.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    openGlossary();
  });
  btnGuide.addEventListener('click', () => openGlossary());
  btnCases.addEventListener('click', () => openCaseSelector());
  btnMute.addEventListener('click', () => {
    audio.unlockAndStartBgm();
    saveData.muted = audio.toggleMute();
    void persistSave(saveData);
    updateHud();
  });
  btnTutSkip.addEventListener('click', () => {
    tutorialStep = 0;
    saveData.tutorialCompleted = true;
    void persistSave(saveData);
    updateTutorialBanner();
  });

  toolMidpoint.addEventListener('click', () => {
    toolMode = 'midpoint';
    audio.play('tick');
    updateHud();
  });
  toolStarspot.addEventListener('click', () => {
    toolMode = 'starspot';
    audio.play('tick');
    updateHud();
    maybeShowConceptPopup('starspot_noise');
  });
  toolShoulder.addEventListener('click', () => {
    toolMode = 'shoulder';
    audio.play('tick');
    updateHud();
    maybeShowConceptPopup('shoulder_phase');
  });
  btnZoom.addEventListener('click', () => {
    shoulderZoom = !shoulderZoom;
    audio.play('tick');
    updateHud();
    advanceTutorialIfReady();
  });
  btnRefline.addEventListener('click', () => {
    showRefLine = !showRefLine;
    audio.play('tick');
    updateHud();
  });

  tabRadar.addEventListener('click', () => {
    rightCol.dataset.mobileTab = 'radar';
    tabRadar.classList.add('active');
    tabOrbital.classList.remove('active');
    audio.play('tick');
    resizeAllCanvases();
  });
  tabOrbital.addEventListener('click', () => {
    rightCol.dataset.mobileTab = 'orbital';
    tabOrbital.classList.add('active');
    tabRadar.classList.remove('active');
    audio.play('tick');
    resizeAllCanvases();
  });

  btnVerdictMoon.addEventListener('click', () => submitVerdict('exomoon'));
  btnVerdictSpot.addEventListener('click', () => submitVerdict('starspot'));
  btnVerdictNone.addEventListener('click', () => submitVerdict('none'));

  btnConceptOk.addEventListener('click', () => {
    conceptModal.classList.add('hidden');
    audio.play('tick');
  });
  btnGlossaryClose.addEventListener('click', () => {
    glossaryModal.classList.add('hidden');
    audio.play('tick');
  });
  btnCasesClose.addEventListener('click', () => {
    casesModal.classList.add('hidden');
    audio.play('tick');
  });

  btnDebriefRetry.addEventListener('click', () => {
    debriefModal.classList.add('hidden');
    screen = 'playing';
    audio.play('tick');
  });
  btnDebriefNext.addEventListener('click', () => {
    debriefModal.classList.add('hidden');
    const nextIdx = (caseIndex + 1) % CASES.length;
    selectCase(nextIdx);
  });

  // Pointer interaction on Light-Curve Inspector
  lcCanvas.addEventListener('pointermove', (e) => {
    const rect = lcCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const lay = lastLcLayout ?? computeLightCurveLayout(rect.width, rect.height, shoulderZoom);
    if (x >= lay.padLeft && x <= lay.padLeft + lay.plotW) {
      hoverTimeHours = xToTime(x, lay);
    } else {
      hoverTimeHours = null;
    }
  });

  lcCanvas.addEventListener('pointerleave', () => {
    hoverTimeHours = null;
  });

  lcCanvas.addEventListener('pointerdown', (e) => {
    audio.unlockAndStartBgm();
    handleLightCurveClick(e.clientX, e.clientY);
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startGame();
      return;
    }
    if (e.key === 'Escape') {
      conceptModal.classList.add('hidden');
      glossaryModal.classList.add('hidden');
      casesModal.classList.add('hidden');
      if (screen === 'debrief') {
        debriefModal.classList.add('hidden');
        screen = 'playing';
      }
      return;
    }
    if (screen !== 'playing') return;
    const key = e.key.toLowerCase();
    if (e.key >= '1' && e.key <= '6') {
      selectEpoch(Number(e.key));
    } else if (e.key === 'ArrowRight' || key === 'd') {
      const next = currentEpochIndex >= currentCase().epochs.length ? 1 : currentEpochIndex + 1;
      selectEpoch(next);
    } else if (e.key === 'ArrowLeft' || key === 'a') {
      const prev = currentEpochIndex <= 1 ? currentCase().epochs.length : currentEpochIndex - 1;
      selectEpoch(prev);
    } else if (e.key === 'ArrowUp' || key === 'w') {
      shoulderZoom = true;
      updateHud();
      advanceTutorialIfReady();
    } else if (e.key === 'ArrowDown' || key === 's') {
      shoulderZoom = false;
      updateHud();
    } else if (e.key === ' ') {
      e.preventDefault();
      const targetOC = hoverTimeHours !== null ? hoverTimeHours * 60 : currentEpochData().trueOCMinutes;
      markMidpoint(targetOC);
    } else if (key === 'q') {
      toolMode = 'midpoint';
      updateHud();
    } else if (key === 'e') {
      toolMode = 'shoulder';
      updateHud();
    } else if (key === 'z') {
      shoulderZoom = !shoulderZoom;
      updateHud();
      advanceTutorialIfReady();
    } else if (key === 'r') {
      showRefLine = !showRefLine;
      updateHud();
    } else if (key === 'g') {
      openGlossary();
    } else if (key === 'm') {
      saveData.muted = audio.toggleMute();
      updateHud();
    }
  });

  window.addEventListener('resize', () => resizeAllCanvases());
}

// ---------- WINDOW.GAME HANDLE ----------
function registerGameHandle(): void {
  window.game = {
    get state() {
      return {
        screen,
        score: saveData.totalScore,
        lives: 3,
        caseIndex,
        caseId: currentCase().id,
        epochIndex: currentEpochIndex,
        toolMode,
        shoulderZoom,
        showRefLine,
        tutorialStep,
        rank: getRankForScore(saveData.totalScore),
        completedCount: Object.keys(saveData.completedCases).length,
        player: { x: currentEpochIndex, y: currentEpochAnalysis()?.markedOCMinutes ?? 0 }
      };
    },
    sim(seconds: number) {
      timeSec += Math.max(0, seconds);
      renderFrame();
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    startGame() {
      startGame();
    },
    selectCase(idx: number) {
      selectCase(idx);
    },
    selectEpoch(epochIdx: number) {
      selectEpoch(epochIdx);
    },
    markMidpoint(ocMinutes: number) {
      markMidpoint(ocMinutes);
    },
    submitVerdict(v: VerdictType) {
      return submitVerdict(v);
    }
  };
}

// ---------- BOOTSTRAP ----------
let lastTs = 0;
function loop(ts: number): void {
  if (!lastTs) lastTs = ts;
  const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
  lastTs = ts;

  if (!paused) {
    timeSec += dt;
    pollGamepad();
    renderFrame();
  }
  requestAnimationFrame(loop);
}

async function boot(): Promise<void> {
  bindEvents();
  registerGameHandle();
  rebuildCurve();
  updateHud();
  resizeAllCanvases();

  // Start render loop immediately so title screen animates right away
  requestAnimationFrame(loop);

  // Hydrate persistent save, preload audio, and wait for fonts in parallel
  const [loadedSave] = await Promise.all([
    hydrateSave(),
    audio.preload(),
    document.fonts?.ready ?? Promise.resolve()
  ]);

  saveData = loadedSave;
  audio.setMuted(saveData.muted);
  if (Object.keys(saveData.completedCases).length > 0) {
    btnStart.textContent = 'CONTINUE SURVEY';
  }
  bindAutoSave(() => saveData);
  updateHud();
  renderFrame();
}

void boot();
