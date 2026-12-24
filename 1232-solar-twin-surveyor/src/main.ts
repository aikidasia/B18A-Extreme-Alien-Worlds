import { CONCEPT_ORDER, CONCEPTS } from './data/concepts';
import {
  loadObservatoryAssets,
  PlanetHitTarget,
  renderCoronagraphView,
} from './render/coronagraphView';
import { renderSpectrumChart } from './render/spectrumChart';
import { MissionController, StarFilter, StarSort } from './systems/mission';
import { ObservatoryAudio } from './systems/sound';
import { ExposureMode, PlanetClass } from './types';

const audio = new ObservatoryAudio();
const mission = new MissionController(audio);
const assets = loadObservatoryAssets();

const $ = <T extends HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

const coronagraphCanvas = $<HTMLCanvasElement>('coronagraph-canvas');
const spectrumCanvas = $<HTMLCanvasElement>('spectrum-canvas');

const hudEarth2 = $('hud-earth2');
const hudStars = $('hud-stars');
const hudClock = $('hud-clock');
const hudScore = $('hud-score');

const tutorialBar = $('tutorial-bar');
const tutorialText = $('tutorial-text');
const starListEl = $('star-list');
const starCountLabel = $('star-count-label');
const phaseChip = $('phase-chip');
const targetReadout = $('target-readout');
const opticsReadout = $('optics-readout');
const toastBanner = $('toast-banner');

const snrVal = $('snr-val');
const snrBarFill = $('snr-bar-fill');
const dustVal = $('dust-val');

const btnCoronagraph = $<HTMLButtonElement>('btn-coronagraph');
const btnExpShort = $<HTMLButtonElement>('btn-exp-short');
const btnExpDeep = $<HTMLButtonElement>('btn-exp-deep');
const btnExpUltra = $<HTMLButtonElement>('btn-exp-ultra');
const btnScanSpectra = $<HTMLButtonElement>('btn-scan-spectra');
const btnMute = $<HTMLButtonElement>('btn-mute');

const planetHzChip = $('planet-hz-chip');
const planetPills = $('planet-pills');
const teleRadius = $('tele-radius');
const teleTemp = $('tele-temp');
const teleOrbit = $('tele-orbit');
const teleRocky = $('tele-rocky');
const gasO2 = $('gas-o2');
const gasH2O = $('gas-h2o');
const gasCH4 = $('gas-ch4');
const classifyGrid = $('classify-grid');
const feedbackBox = $('feedback-box');

const titleModal = $('title-modal');
const bestRecordNote = $('best-record-note');
const conceptModal = $('concept-modal');
const conceptBadge = $('concept-badge');
const conceptTitle = $('concept-title');
const conceptSummary = $('concept-summary');
const conceptRealworld = $('concept-realworld');
const glossaryModal = $('glossary-modal');
const glossaryList = $('glossary-list');
const gameoverModal = $('gameover-modal');

let latestHitTargets: PlanetHitTarget[] = [];
let activeMobilePanel: 'left' | 'center' | 'right' = 'center';

function setMobilePanel(panel: 'left' | 'center' | 'right'): void {
  activeMobilePanel = panel;
  const panels: Array<['left' | 'center' | 'right', string]> = [
    ['left', 'panel-left'],
    ['center', 'panel-center'],
    ['right', 'panel-right'],
  ];
  for (const [key, id] of panels) {
    $(id).classList.toggle('mobile-active', key === panel);
  }
  document.querySelectorAll<HTMLButtonElement>('.mobile-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.panel === panel);
  });
}

function formatStatus(status: string): string {
  switch (status) {
    case 'unscanned':
      return 'Unscanned';
    case 'queued':
      return 'Queued';
    case 'imaged':
      return 'Imaged';
    case 'characterized':
      return 'Cataloged';
    case 'earth2_found':
      return 'Earth 2.0';
    default:
      return status;
  }
}

function formatGasStrength(val: number, scanned: boolean): string {
  if (!scanned) return '—';
  if (val >= 0.55) return 'STRONG';
  if (val >= 0.30) return 'MODERATE';
  if (val >= 0.14) return 'TRACE';
  return 'NONE';
}

function renderGlossary(): void {
  glossaryList.innerHTML = '';
  for (const id of CONCEPT_ORDER) {
    const entry = CONCEPTS[id];
    const unlocked = mission.seenConcepts.has(id);
    const div = document.createElement('div');
    div.className = 'glossary-item';
    div.innerHTML = `
      <h4>${entry.title} <span style="font-size:10px;color:${unlocked ? '#34d399' : '#94a3b8'};margin-left:6px;">${unlocked ? '● ENCOUNTERED' : '○ FIELD REF'}</span></h4>
      <p>${entry.summary}</p>
      <p style="margin-top:4px;color:#93c5fd;"><strong>Real World:</strong> ${entry.realWorld}</p>
    `;
    glossaryList.appendChild(div);
  }
}

function renderStarList(): void {
  const stars = mission.getFilteredStars();
  starCountLabel.textContent = `${stars.length} Star${stars.length === 1 ? '' : 's'} Shown`;
  starListEl.innerHTML = '';

  const frag = document.createDocumentFragment();
  for (const star of stars) {
    const card = document.createElement('div');
    const isSelected = star.id === mission.selectedStarId;
    const isQueued = mission.queueIds.includes(star.id);
    const isTutTarget = mission.tutorialStep === 1 && star.id === 'star_1';

    card.className = `star-card${isSelected ? ' selected' : ''}${
      star.status === 'earth2_found' ? ' earth2' : ''
    }${isTutTarget ? ' tutorial-pulse' : ''}`;
    card.dataset.starId = star.id;

    const slewDays = mission.computeSlewDays(star);
    const dustTag =
      mission.missionPhase >= 3
        ? ` · Dust ${Math.round(star.dustLevel * 100)}%`
        : mission.missionPhase === 2
        ? ` · Slew ${slewDays}d`
        : '';

    card.innerHTML = `
      <div class="star-card-top">
        <div class="star-name-wrap">
          <span class="star-badge ${star.type}">${star.type}</span>
          <span class="star-name">${star.name}</span>
        </div>
        <span class="star-status-tag status-${star.status}">${formatStatus(star.status)}</span>
      </div>
      <div class="star-meta">
        <span>${star.distanceLy} ly · Sec ${star.sectorAngle}°${dustTag}</span>
        <button class="queue-mini-btn${isQueued ? ' queued' : ''}" data-queue-id="${star.id}" type="button">
          ${isQueued ? 'Queued ✓' : '+ Queue'}
        </button>
      </div>
    `;
    frag.appendChild(card);
  }
  starListEl.appendChild(frag);
}

function updateUI(): void {
  const snap = mission.getSnapshot();
  const star = mission.getSelectedStar();
  const planet = mission.getSelectedPlanet();

  // Top metrics
  hudEarth2.textContent = `${snap.earth2Found} / ${snap.earth2Goal}`;
  hudStars.textContent = `${snap.starsSurveyed} / ${snap.totalStars}`;
  const yr = Math.floor(snap.missionDaysElapsed / 365) + 1;
  const day = snap.missionDaysElapsed % 365;
  hudClock.textContent = `Yr ${yr} · Day ${day}`;
  hudScore.textContent = String(snap.score);

  btnMute.textContent = audio.isMuted() ? 'Sound: Off' : 'Sound: On';

  // Phase badge
  const phaseNames: Record<number, string> = {
    1: 'PHASE 1 · COMMISSIONING',
    2: 'PHASE 2 · SLEW PLANNING',
    3: 'PHASE 3 · DUSTY DEEP SURVEY',
  };
  phaseChip.textContent = phaseNames[snap.missionPhase] ?? 'PHASE 1';

  // Tutorial banner
  if (snap.screen === 'playing' && snap.tutorialStep > 0) {
    tutorialBar.classList.remove('hidden');
    const stepPrompts: Record<number, string> = {
      1: '<span class="tutorial-step-badge">STEP 1/5</span> Click <strong>Tau Ceti</strong> (a nearby Sun-like G-type star) in the Star Target Queue to point the telescope.',
      2: '<span class="tutorial-step-badge">STEP 2/5</span> Starlight is 10 billion times brighter than an Earth twin! Click <strong>Coronagraph</strong> below to block the glare.',
      3: '<span class="tutorial-step-badge">STEP 3/5</span> Now schedule a <strong>Deep Exp.</strong> (or Short Scan) to collect photons and reveal faint planets in the green Habitable Zone.',
      4: '<span class="tutorial-step-badge">STEP 4/5</span> Tap a revealed planet and click <strong>Run Spectral Scan</strong> on the right to search for Oxygen (O₂), Water (H₂O), and Methane (CH₄).',
      5: '<span class="tutorial-step-badge">STEP 5/5</span> Review the planet’s size, temperature, and spectral dips, then click <strong>Earth 2.0 Candidate</strong> (or the matching class) to catalog it!',
    };
    tutorialText.innerHTML = stepPrompts[snap.tutorialStep] ?? '';
  } else {
    tutorialBar.classList.add('hidden');
  }

  // Center viewport HUD
  if (star) {
    targetReadout.innerHTML = `<strong>${star.name}</strong> (${star.type}-Star · ${star.distanceLy} ly · ${star.catalogId})`;
    opticsReadout.innerHTML = star.coronagraphDeployed
      ? `<strong>CORONAGRAPH:</strong> <span style="color:#34d399;">ACTIVE (10⁻¹⁰)</span>`
      : `<strong>GLARE:</strong> <span style="color:#fbbf24;">UNMASKED</span>`;
    snrVal.textContent = `${star.exposureSnr} / 100`;
    snrBarFill.style.width = `${star.exposureSnr}%`;
    const dustPct = Math.round(star.dustLevel * 100);
    dustVal.textContent =
      dustPct < 20 ? 'Dust: Clear' : dustPct < 48 ? `Dust: Mod (${dustPct}%)` : `Dust: Heavy (${dustPct}%)`;
  } else {
    targetReadout.innerHTML = '<strong>TARGET:</strong> Select a star from the Target Queue';
    opticsReadout.innerHTML = '<strong>CONTRAST:</strong> 10⁻¹⁰ Standby';
    snrVal.textContent = '0 / 100';
    snrBarFill.style.width = '0%';
    dustVal.textContent = 'Dust: —';
  }

  // Observatory control buttons
  const canOperate = Boolean(star) && !snap.isSlewing && !snap.isExposing && !snap.isScanning;
  btnCoronagraph.disabled = !canOperate || Boolean(star?.coronagraphDeployed);
  btnCoronagraph.classList.toggle('active-state', Boolean(star?.coronagraphDeployed));
  btnCoronagraph.classList.toggle('tutorial-pulse', snap.tutorialStep === 2);

  const canExpose = canOperate && Boolean(star?.coronagraphDeployed);
  btnExpShort.disabled = !canExpose;
  btnExpDeep.disabled = !canExpose;
  btnExpUltra.disabled = !canExpose;
  btnExpDeep.classList.toggle('tutorial-pulse', snap.tutorialStep === 3);

  // Right panel: Planet selector pills
  if (star && star.planets.some((p) => p.discovered)) {
    planetPills.innerHTML = '';
    for (const p of star.planets) {
      if (!p.discovered) continue;
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `planet-pill${p.id === snap.selectedPlanetId ? ' selected' : ''}${
        p.classifiedAs === 'earth2' ? ' earth2' : ''
      }`;
      pill.dataset.planetId = p.id;
      const suffix = p.classifiedAs === 'earth2' ? ' ★' : p.classifiedAs ? ' ✓' : '';
      pill.textContent = `${p.name}${suffix}`;
      planetPills.appendChild(pill);
    }
  } else {
    planetPills.innerHTML =
      '<span style="font-size:12px;color:var(--text-muted);">Deploy coronagraph &amp; run an exposure to reveal planets.</span>';
  }

  // Right panel: Telemetry & Classification
  if (planet) {
    planetHzChip.textContent = planet.inHabitableZone ? 'IN HABITABLE ZONE' : 'OUTSIDE HZ';
    planetHzChip.style.color = planet.inHabitableZone ? '#6ee7b7' : '#cbd5e1';

    btnScanSpectra.disabled = snap.isScanning || snap.isExposing || snap.isSlewing;
    btnScanSpectra.classList.toggle(
      'tutorial-pulse',
      snap.tutorialStep === 4 && !planet.spectraScanned
    );

    if (planet.spectraScanned) {
      teleRadius.textContent = `${planet.radiusEarth} R⊕`;
      teleTemp.textContent = `${planet.tempK} K (${planet.tempK - 273}°C)`;
      teleOrbit.textContent = `${planet.orbitAU} AU`;
      teleRocky.textContent = planet.isRocky ? 'Rocky Surface' : 'Gas Envelope';

      gasO2.textContent = formatGasStrength(planet.o2Depth, true);
      gasH2O.textContent = formatGasStrength(planet.h2oDepth, true);
      gasCH4.textContent = formatGasStrength(planet.ch4Depth, true);
    } else {
      teleRadius.textContent = planet.isRocky ? '~1 R⊕ (Scan)' : '>4 R⊕ (Scan)';
      teleTemp.textContent = 'Scan Needed';
      teleOrbit.textContent = `${planet.orbitAU} AU`;
      teleRocky.textContent = 'Pending Scan';
      gasO2.textContent = '—';
      gasH2O.textContent = '—';
      gasCH4.textContent = '—';
    }

    const canClassify =
      planet.spectraScanned && planet.classifiedAs === null && !snap.isScanning;
    classifyGrid.querySelectorAll<HTMLButtonElement>('.classify-btn').forEach((btn) => {
      btn.disabled = !canClassify;
      const isTutEarth =
        snap.tutorialStep === 5 && btn.dataset.class === planet.trueClass;
      btn.classList.toggle('tutorial-pulse', isTutEarth);
    });
  } else {
    planetHzChip.textContent = 'NO PLANET';
    planetHzChip.style.color = '#94a3b8';
    btnScanSpectra.disabled = true;
    btnScanSpectra.classList.remove('tutorial-pulse');
    teleRadius.textContent = '—';
    teleTemp.textContent = '—';
    teleOrbit.textContent = '—';
    teleRocky.textContent = '—';
    gasO2.textContent = '—';
    gasH2O.textContent = '—';
    gasCH4.textContent = '—';
    classifyGrid.querySelectorAll<HTMLButtonElement>('.classify-btn').forEach((btn) => {
      btn.disabled = true;
      btn.classList.remove('tutorial-pulse');
    });
  }

  // Feedback box
  if (mission.feedbackNote) {
    feedbackBox.style.display = 'block';
    feedbackBox.className = `feedback-box ${mission.feedbackNote.tone}`;
    feedbackBox.textContent = mission.feedbackNote.text;
  } else {
    feedbackBox.style.display = 'none';
  }

  // Toast banner
  if (mission.toast) {
    toastBanner.textContent = mission.toast.text;
    toastBanner.className = `toast-banner ${mission.toast.tone}`;
  } else {
    toastBanner.className = 'toast-banner hidden';
  }

  // Modals
  $('app').classList.toggle('title-active', snap.screen === 'title');
  titleModal.classList.toggle('hidden', snap.screen !== 'title');
  if (snap.screen === 'title') {
    bestRecordNote.textContent =
      mission.saveData.bestEarth2Count > 0
        ? `Personal Record: ${mission.saveData.bestEarth2Count} Earth 2.0 Candidates · Best Score ${mission.saveData.bestScore}`
        : 'Flagship Mission Budget: 5 Years (1,825 Days) · 100 Nearby Star Targets';
  }

  if (snap.activeConcept && snap.screen === 'playing') {
    const c = CONCEPTS[snap.activeConcept];
    conceptBadge.textContent = c.badge;
    conceptTitle.textContent = c.title;
    conceptSummary.textContent = c.summary;
    conceptRealworld.textContent = c.realWorld;
    conceptModal.classList.remove('hidden');
  } else {
    conceptModal.classList.add('hidden');
  }

  gameoverModal.classList.toggle('hidden', snap.screen !== 'gameover');
  if (snap.screen === 'gameover') {
    $('gameover-kicker').textContent = snap.victory
      ? 'FLAGSHIP GOAL ACHIEVED'
      : '5-YEAR MISSION BUDGET COMPLETE';
    $('gameover-title').textContent = snap.victory
      ? '25 Earth 2.0 Candidates Found!'
      : 'Observatory Survey Complete';
    $('gameover-summary').textContent = snap.victory
      ? `Extraordinary work, Mission Architect! You led the 6-meter Habitable Worlds Observatory to discover all 25 temperate rocky worlds in ${snap.missionDaysElapsed} mission days.`
      : `Your 5-year flagship survey cataloged ${snap.planetsCharacterized} worlds and discovered ${snap.earth2Found} Earth 2.0 candidates across ${snap.starsSurveyed} nearby stars!`;
    $('end-earth2').textContent = `${snap.earth2Found} / ${snap.earth2Goal}`;
    $('end-stars').textContent = `${snap.starsSurveyed} / ${snap.totalStars}`;
    $('end-time').textContent = `${snap.missionDaysElapsed} Days`;
    $('end-score').textContent = String(snap.score);
  }

  renderStarList();
}

// Event Listeners
$('btn-start-guided').addEventListener('click', () => {
  mission.startNewMission(false);
  if (window.innerWidth <= 720) setMobilePanel('left');
});

$('btn-start-free').addEventListener('click', () => {
  mission.startNewMission(true);
});

$('btn-restart').addEventListener('click', () => {
  mission.startNewMission(true);
});

$('btn-skip-tutorial').addEventListener('click', () => {
  mission.skipTutorial();
});

$('btn-concept-ok').addEventListener('click', () => {
  mission.dismissConcept();
});

$('btn-glossary').addEventListener('click', () => {
  renderGlossary();
  glossaryModal.classList.remove('hidden');
  audio.playSfx('select', 0.55);
});

$('btn-glossary-close').addEventListener('click', () => {
  glossaryModal.classList.add('hidden');
  audio.playSfx('select', 0.5);
});

btnMute.addEventListener('click', () => {
  audio.toggleMute();
  updateUI();
});

$('btn-next-queue').addEventListener('click', () => {
  mission.selectNextQueuedStar();
  if (window.innerWidth <= 720) setMobilePanel('center');
});

// Filter chips
$('filter-row').addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.chip-btn');
  if (!btn || !btn.dataset.filter) return;
  mission.filter = btn.dataset.filter as StarFilter;
  $('filter-row')
    .querySelectorAll('.chip-btn')
    .forEach((b) => b.classList.toggle('active', b === btn));
  audio.playSfx('select', 0.45);
  renderStarList();
});

$<HTMLSelectElement>('sort-select').addEventListener('change', (e) => {
  mission.sortBy = (e.target as HTMLSelectElement).value as StarSort;
  audio.playSfx('select', 0.45);
  renderStarList();
});

// Star target list click delegation
starListEl.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  const queueBtn = target.closest<HTMLButtonElement>('[data-queue-id]');
  if (queueBtn && queueBtn.dataset.queueId) {
    e.stopPropagation();
    mission.toggleQueueStar(queueBtn.dataset.queueId);
    return;
  }
  const card = target.closest<HTMLElement>('[data-star-id]');
  if (card && card.dataset.starId) {
    mission.selectStar(card.dataset.starId);
    if (window.innerWidth <= 720) setMobilePanel('center');
  }
});

// Observatory control deck
btnCoronagraph.addEventListener('click', () => mission.deployCoronagraph());
btnExpShort.addEventListener('click', () => mission.startExposure('short'));
btnExpDeep.addEventListener('click', () => mission.startExposure('deep'));
btnExpUltra.addEventListener('click', () => mission.startExposure('ultradeep'));
btnScanSpectra.addEventListener('click', () => mission.runSpectralScan());

// Planet pills delegation
planetPills.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-planet-id]');
  if (btn && btn.dataset.planetId) {
    mission.selectPlanet(btn.dataset.planetId);
  }
});

// Classification buttons
classifyGrid.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-class]');
  if (btn && btn.dataset.class && !btn.disabled) {
    mission.classifyPlanet(btn.dataset.class as PlanetClass);
  }
});

// Mobile tabs
document.querySelectorAll<HTMLButtonElement>('.mobile-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.panel as 'left' | 'center' | 'right' | undefined;
    if (p) setMobilePanel(p);
  });
});

// Canvas planet hit-testing (pointerdown supports mouse + touch!)
coronagraphCanvas.addEventListener('pointerdown', (e) => {
  audio.unlockAndStartBgm();
  const rect = coronagraphCanvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  for (const hit of latestHitTargets) {
    const dx = x - hit.x;
    const dy = y - hit.y;
    if (dx * dx + dy * dy <= hit.radius * hit.radius) {
      mission.selectPlanet(hit.planetId);
      if (window.innerWidth <= 720) setMobilePanel('right');
      break;
    }
  }
});

// Keyboard accessibility
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!glossaryModal.classList.contains('hidden')) {
      glossaryModal.classList.add('hidden');
    } else if (!conceptModal.classList.contains('hidden')) {
      mission.dismissConcept();
    }
  }
});

mission.on('change', updateUI);
mission.on('toastChange', () => {
  if (!mission.toast) {
    toastBanner.className = 'toast-banner hidden';
  }
});

// Main 60Hz render & simulation loop
let lastFrameTime = performance.now();

function renderFrame(): void {
  const snap = mission.getSnapshot();
  latestHitTargets = renderCoronagraphView(coronagraphCanvas, assets, {
    star: mission.getSelectedStar(),
    selectedPlanetId: snap.selectedPlanetId,
    time: mission.time,
    isSlewing: snap.isSlewing,
    slewProgress: mission.slewProgress,
    coronagraphAnim: mission.coronagraphAnim,
    isExposing: snap.isExposing,
    exposureProgress: mission.exposureProgress,
    missionPhase: snap.missionPhase,
    titleMode: snap.screen === 'title',
  });

  renderSpectrumChart(spectrumCanvas, {
    planet: mission.getSelectedPlanet(),
    scanProgress: mission.scanProgress,
    isScanning: snap.isScanning,
    time: mission.time,
  });
}

function tick(now: number): void {
  const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
  lastFrameTime = now;
  mission.step(dt);
  renderFrame();
  requestAnimationFrame(tick);
}

// Expose deterministic window.game handle for playtesting & automation
window.game = {
  get state() {
    return mission.getSnapshot();
  },
  sim(seconds: number) {
    const steps = Math.max(1, Math.ceil(seconds / 0.016));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      mission.step(dt);
    }
    updateUI();
    renderFrame();
  },
  pause() {
    mission.paused = true;
  },
  resume() {
    mission.paused = false;
  },
  startMission() {
    mission.startNewMission(false);
  },
  selectStar(starId: string) {
    mission.selectStar(starId);
  },
  deployCoronagraph() {
    mission.deployCoronagraph();
  },
  startExposure(mode: ExposureMode) {
    mission.startExposure(mode);
  },
  selectPlanet(planetId: string) {
    mission.selectPlanet(planetId);
  },
  runSpectralScan() {
    mission.runSpectralScan();
  },
  classifyPlanet(choice: PlanetClass) {
    mission.classifyPlanet(choice);
  },
  dismissConcept() {
    mission.dismissConcept();
  },
  skipTutorial() {
    mission.skipTutorial();
  },
};

// Boot sequence
async function boot(): Promise<void> {
  await Promise.allSettled([
    document.fonts?.ready ?? Promise.resolve(),
    audio.preload(),
    mission.initStorage(),
  ]);
  updateUI();
  renderFrame();
  lastFrameTime = performance.now();
  requestAnimationFrame(tick);
}

void boot();
