import type { ClusterData, ConceptWizard, Milestone, StarNode, VocabEntry } from './types';

export const CLUSTERS: ClusterData[] = [
  {
    id: 'm45_pleiades',
    name: 'M45 — The Pleiades',
    subtitle: 'Seven Sisters · Young Open Cluster',
    type: 'open',
    ageGyr: 0.115,
    distanceLy: 444,
    starCountLabel: '~1,000 sibling stars',
    coordsLabel: "RA 03h 47m · DEC +24° 07'",
    turnoffTempK: 14500,
    turnoffLum: 380,
    takeaway:
      'At just 115 million years old, the Pleiades is a cosmic nursery! Its hot sapphire-blue stars still blaze brightly, and its loose gravity means these sibling stars will drift apart across the Milky Way in ~250 million years.',
    seed: 101,
  },
  {
    id: 'm44_beehive',
    name: 'M44 — Beehive Cluster',
    subtitle: 'Praesepe · Middle-Aged Open Cluster',
    type: 'open',
    ageGyr: 0.65,
    distanceLy: 577,
    starCountLabel: '~1,000 sibling stars',
    coordsLabel: "RA 08h 40m · DEC +19° 59'",
    turnoffTempK: 8600,
    turnoffLum: 36,
    takeaway:
      'At 650 million years old, the Beehive Cluster has already lost its hottest blue giants—they ran out of fuel and swelled into orange Red Giants! Like most open clusters, it is slowly spreading out.',
    seed: 202,
  },
  {
    id: 'm67_king_cobra',
    name: 'M67 — King Cobra',
    subtitle: 'Rare Ancient Open Cluster',
    type: 'open',
    ageGyr: 4.0,
    distanceLy: 2800,
    starCountLabel: '~500 surviving stars',
    coordsLabel: "RA 08h 51m · DEC +11° 49'",
    turnoffTempK: 6150,
    turnoffLum: 3.8,
    takeaway:
      'M67 is a rare 4-billion-year-old open cluster—almost as old as our own Sun! Its turnoff sits right near yellow Sun-like stars, showing astronomers what our Sun’s own birth family may have looked like.',
    seed: 303,
  },
  {
    id: 'm13_hercules',
    name: 'M13 — Great Hercules',
    subtitle: 'Dense Ancient Globular Star Hive',
    type: 'globular',
    ageGyr: 11.7,
    distanceLy: 22200,
    starCountLabel: '~300,000+ packed stars',
    coordsLabel: "RA 16h 41m · DEC +36° 28'",
    turnoffTempK: 5850,
    turnoffLum: 1.9,
    takeaway:
      'M13 is an 11.7-billion-year-old Globular Cluster! Hundreds of thousands of stars pack so tightly into its golden core that gravity binds them together for eons—and night skies on a planet inside would shine bright as daylight.',
    seed: 404,
  },
  {
    id: 'ngc104_47tuc',
    name: '47 Tucanae (NGC 104)',
    subtitle: 'Super-Dense Golden Star Sphere',
    type: 'globular',
    ageGyr: 12.5,
    distanceLy: 14500,
    starCountLabel: '~1,000,000+ packed stars',
    coordsLabel: "RA 00h 24m · DEC -72° 05'",
    turnoffTempK: 5650,
    turnoffLum: 1.5,
    takeaway:
      '47 Tucanae packs over a million ancient stars into a sphere 120 light-years wide! Notice the few hot Blue Straggler stars above its turnoff—those are rejuvenated stars formed by close collisions and star exchanges in the crowded core.',
    seed: 505,
  },
  {
    id: 'omega_centauri',
    name: 'Omega Centauri',
    subtitle: '10-Million-Star Cosmic Hive',
    type: 'globular',
    ageGyr: 13.0,
    distanceLy: 15800,
    starCountLabel: '~10,000,000 ancient stars',
    coordsLabel: "RA 13h 26m · DEC -47° 29'",
    turnoffTempK: 5500,
    turnoffLum: 1.25,
    takeaway:
      'At 13 billion years old, Omega Centauri is nearly as old as the Universe itself! With 10 million stars crowded together, frequent gravitational star-exchanges keep its ancient golden hive glowing across cosmic history.',
    seed: 606,
  },
];

export const VOCAB_GLOSSARY: VocabEntry[] = [
  {
    key: 'open_cluster',
    term: 'Open Cluster',
    definition: 'A loose, young family of a few hundred to a few thousand sibling stars born from the same gas cloud.',
    analogy: 'Like classmates who graduate and gradually move to different cities—within a few hundred million years, open clusters drift apart.',
  },
  {
    key: 'globular_cluster',
    term: 'Globular Cluster',
    definition: 'A huge, tightly packed spherical hive of 100,000 to 10 million ancient stars held together by strong mutual gravity.',
    analogy: 'Like a glowing cosmic beehive so crowded that a night sky inside its core would blaze as bright as daylight!',
  },
  {
    key: 'hr_diagram',
    term: 'H-R Diagram (Hertzsprung-Russell)',
    definition: 'A star scatter-plot chart with Temperature/Color across the bottom (hot blue on the left, cool red on the right) and Brightness (Luminosity) going up.',
    analogy: 'Think of it as a cosmic report card that reveals every star’s life stage at a single glance.',
  },
  {
    key: 'main_sequence',
    term: 'Main Sequence',
    definition: 'The diagonal band of healthy adult stars steadily fusing hydrogen fuel in their cores (our Sun is right in the middle).',
    analogy: 'Like the main highway where stars spend 90% of their lives before running low on fuel.',
  },
  {
    key: 'turnoff_point',
    term: 'Main-Sequence Turnoff Point',
    definition: 'The exact spot on a cluster’s H-R diagram where the heaviest remaining main-sequence stars bend off toward the Red Giant region.',
    analogy: 'Big blue stars burn fuel fast like race cars; small red stars sip fuel slowly. The turnoff point acts like a cosmic stopwatch showing the cluster’s birthday!',
  },
  {
    key: 'isochrone',
    term: 'Isochrone Curve',
    definition: 'A model curve showing where stars of the exact same age sit on an H-R diagram ("iso" = equal, "chrone" = time).',
    analogy: 'Astronomers slide real isochrone curves over telescope data—just like you do with the Age Calibration Slider!',
  },
  {
    key: 'luminosity',
    term: 'Luminosity',
    definition: 'The total amount of light energy a star radiates every second, compared to our Sun (1 L☉).',
    analogy: 'A 100-watt floodlight vs. a tiny pocket flashlight—measured at their true brightness, not how far away they are.',
  },
  {
    key: 'star_exchange',
    term: 'Star-Exchange Encounter',
    definition: 'A close gravitational dance in a crowded globular core where an incoming star swaps places with one partner in a binary star pair, slingshotting the old partner away.',
    analogy: 'Like a high-speed cosmic square dance that transfers energy and keeps the globular core tightly bound!',
  },
  {
    key: 'blue_straggler',
    term: 'Blue Straggler',
    definition: 'A surprisingly hot, bright blue star found in an ancient globular cluster that looks much younger than its neighbors.',
    analogy: 'Created when two old stars merge or siphon fresh fuel during a crowded core encounter—getting a second youth!',
  },
];

export const CONCEPT_WIZARDS: Record<string, ConceptWizard> = {
  open_cluster: {
    id: 'open_cluster',
    tag: 'GUIDED COSMIC TOUR · PART 1',
    title: 'Welcome, Stellar Archeologist!',
    bodyHtml:
      'I’m <strong>Dr. Lyra</strong>. Today we are dating star clusters—huge families of stars born at the exact same time!<br/><br/>Our first target is <strong>M45 (The Pleiades)</strong>, a young <span class="vocab-inline" data-vocab="open_cluster">Open Cluster</span> wrapped in glowing sapphire nebula dust. Tap or sweep across stars on the <strong>Coordinate Radar</strong> to plot them onto the <span class="vocab-inline" data-vocab="hr_diagram">H-R Diagram</span>.',
    fact: 'Real-World Skill: Astronomers use space telescopes like Gaia to measure each star’s color (temperature) and brightness (luminosity) before plotting an H-R Diagram.',
    ctaLabel: 'START RADAR SCAN',
  },
  hr_turnoff: {
    id: 'hr_turnoff',
    tag: 'NEW CONCEPT · COSMIC CLOCK',
    title: 'Find the Main-Sequence Turnoff Point!',
    bodyHtml:
      'Great scan! Notice how the stars form a diagonal line called the <span class="vocab-inline" data-vocab="main_sequence">Main Sequence</span>, then bend up and right into Red Giants.<br/><br/>Big blue stars burn fuel fast like race cars, while cool red stars sip fuel slowly. The exact bend—the <span class="vocab-inline" data-vocab="turnoff_point">Turnoff Point</span>—tells us the cluster’s age! Follow the gentle <strong>sapphire pulse</strong> on the H-R Diagram and tap that turnoff star.',
    fact: 'Higher & bluer turnoff = Younger cluster (hundreds of millions of years). Lower & yellower turnoff = Ancient cluster (billions of years)!',
    ctaLabel: 'FIND TURNOFF STAR',
  },
  isochrone_age: {
    id: 'isochrone_age',
    tag: 'NEW TOOL · ISOCHRONE CALIBRATION',
    title: 'Clock the Exact Age!',
    bodyHtml:
      'You locked onto the Turnoff Point! Now drag the <strong>Isochrone Age Clock</strong> slider below the H-R Diagram.<br/><br/>Watch the dashed <span class="vocab-inline" data-vocab="isochrone">Isochrone Curve</span> bend as you slide from 100 Million to 13 Billion Years. Align the curve’s knee right through your turnoff star, then press <strong>LOCK CLUSTER AGE</strong>!',
    fact: 'Real astrophysicists fit computer-modeled isochrone curves to star clusters to date the Milky Way itself.',
    ctaLabel: 'CALIBRATE AGE',
  },
  globular_cluster: {
    id: 'globular_cluster',
    tag: 'NEW SYSTEM · ANCIENT STAR HIVES',
    title: 'Entering a 12-Billion-Year Globular Hive!',
    bodyHtml:
      'Whoa—look at that golden glow! You’ve reached your first <span class="vocab-inline" data-vocab="globular_cluster">Globular Cluster</span>.<br/><br/>Unlike loose Open Clusters that drift apart, Globular Clusters pack <strong>hundreds of thousands to millions of ancient stars</strong> into a dense sphere. Scan its stars, notice how low and golden its Turnoff Point sits, and unlock the <strong>Core Star-Exchange Simulator</strong>!',
    fact: 'If Earth orbited a star near the core of M13 or Omega Centauri, thousands of nearby stars would make our night sky blaze as bright as daylight!',
    ctaLabel: 'SCAN GLOBULAR HIVE',
  },
  star_exchange: {
    id: 'star_exchange',
    tag: 'NEW SIMULATOR · CORE DYNAMICS',
    title: 'Dynamic Star-Exchange Encounters!',
    bodyHtml:
      'Inside a crowded globular cluster core, stars pass so close that they perform wild gravitational dances called <span class="vocab-inline" data-vocab="star_exchange">Star-Exchange Encounters</span>!<br/><br/>Press <strong>Launch Intruder Star</strong> (or drag on the radar) to send a star toward the central binary pair. Switch between <strong>Dense Globular Core</strong> and <strong>Loose Open Cluster</strong> to compare why globular hives stay bound while open clusters disperse!',
    fact: 'Bonus: Close collisions in crowded globular cores can merge old stars into hot, bright "Blue Stragglers"!',
    ctaLabel: 'RUN CORE SIMULATOR',
  },
};

export const MILESTONES: Milestone[] = [
  { id: 'm1', title: 'Stargazer', minRp: 0, description: 'Beginning your journey as a Stellar Archeologist.' },
  { id: 'm2', title: 'Cluster Scout', minRp: 220, description: 'Dated your first Open Cluster using the H-R turnoff clock.' },
  { id: 'm3', title: 'Isochrone Analyst', minRp: 550, description: 'Mastered matching isochrone curves across open clusters.' },
  { id: 'm4', title: 'Core Dynamicist', minRp: 950, description: 'Unlocked ancient Globular Clusters & core star exchanges.' },
  { id: 'm5', title: 'Master Archeologist', minRp: 1400, description: 'Dated cosmic star hives from 115 Million to 13 Billion Years!' },
];

export function getMilestoneForRp(rp: number): Milestone {
  let current = MILESTONES[0];
  for (const m of MILESTONES) {
    if (rp >= m.minRp) current = m;
  }
  return current;
}

/** Format age in Gyr (0.1 to 13.5) into friendly K-12 text */
export function formatAgeGyr(ageGyr: number): string {
  if (ageGyr < 0.995) {
    const myr = Math.round(ageGyr * 1000);
    return `${myr} Million Years`;
  }
  return `${ageGyr.toFixed(1)} Billion Years`;
}

/** Convert slider [0..100] <-> logarithmic ageGyr [0.1 .. 13.5] */
export function sliderToAgeGyr(sliderVal: number): number {
  const t = Math.max(0, Math.min(1, sliderVal / 100));
  const minLog = Math.log10(0.1);
  const maxLog = Math.log10(13.5);
  return Math.pow(10, minLog + t * (maxLog - minLog));
}

export function ageGyrToSlider(ageGyr: number): number {
  const clamped = Math.max(0.1, Math.min(13.5, ageGyr));
  const minLog = Math.log10(0.1);
  const maxLog = Math.log10(13.5);
  return ((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 100;
}

/** Map temperature (K) to spectral star hex color */
export function tempToStarColor(tempK: number): string {
  if (tempK >= 16000) return '#7ec8ff';
  if (tempK >= 10500) return '#a8dbff';
  if (tempK >= 7800) return '#e4f1ff';
  if (tempK >= 6200) return '#fff5d6';
  if (tempK >= 5100) return '#ffd784';
  if (tempK >= 4000) return '#ffab5c';
  return '#ff7552';
}

export function tempToSpectral(tempK: number): StarNode['spectral'] {
  if (tempK >= 22000) return 'O';
  if (tempK >= 10500) return 'B';
  if (tempK >= 7500) return 'A';
  if (tempK >= 6000) return 'F';
  if (tempK >= 5200) return 'G';
  if (tempK >= 3800) return 'K';
  return 'M';
}

/**
 * Compute approximate turnoff temperature (K) and luminosity (Lsun)
 * for any cluster age in Gyr (0.1 to 13.5) using realistic stellar lifetime scaling:
 * t_ms ~ M^-2.5, L ~ M^3.5, T ~ M^0.65.
 */
export function getTurnoffForAge(ageGyr: number): { tempK: number; lum: number } {
  // Calibration anchors:
  // 0.115 Gyr -> T=14500 K, L=380
  // 0.65 Gyr  -> T=8600 K,  L=36
  // 4.0 Gyr   -> T=6150 K,  L=3.8
  // 12.5 Gyr  -> T=5650 K,  L=1.5
  // 13.0 Gyr  -> T=5500 K,  L=1.25
  const logA = Math.log10(Math.max(0.08, Math.min(14, ageGyr)));
  // Smooth piecewise / power fit
  const lum = Math.pow(10, 1.41 - 1.19 * logA);
  // Temp drops steeply from 15000K at 0.1 Gyr to ~5500K at 13 Gyr
  const frac = (logA - Math.log10(0.1)) / (Math.log10(13.5) - Math.log10(0.1));
  const tempK = 5450 + 9600 * Math.pow(1 - Math.max(0, Math.min(1, frac)), 2.35);
  return { tempK, lum: Math.max(0.9, Math.min(1500, lum)) };
}

/**
 * Generate smooth Isochrone curve points (tempK, lum) for the H-R Diagram
 * from cool red main-sequence dwarfs -> turnoff knee -> red giant branch.
 */
export function getIsochronePoints(ageGyr: number): Array<{ tempK: number; lum: number }> {
  const pts: Array<{ tempK: number; lum: number }> = [];
  const to = getTurnoffForAge(ageGyr);

  // 1. Main sequence from 3200 K up to turnoff temp
  const msSteps = 18;
  const minT = 3300;
  for (let i = 0; i <= msSteps; i++) {
    const f = i / msSteps;
    const tempK = minT + (to.tempK - minT) * f;
    // Main sequence L scales roughly as (T / 5778)^5.4 near solar, steeper at high T
    const baseLum = Math.pow(tempK / 5778, 5.1);
    // Blend smoothly into exact turnoff lum near f = 1
    const blend = Math.pow(f, 3);
    const lum = baseLum * (1 - blend) + to.lum * blend;
    pts.push({ tempK, lum: Math.max(0.04, lum) });
  }

  // 2. Subgiant & Red Giant branch curving right (cooler) and upward (brighter)
  const rgbSteps = 12;
  const peakLum = ageGyr > 2 ? 460 : 950;
  const rgbEndTemp = 3750;
  for (let i = 1; i <= rgbSteps; i++) {
    const f = i / rgbSteps;
    // Rapidly cool across the subgiant gap toward ~4800K, then climb up the Red Giant branch
    const subgiantT = Math.min(to.tempK, 5050);
    const tempK =
      f < 0.45
        ? to.tempK + (subgiantT - to.tempK) * (f / 0.45)
        : subgiantT + (rgbEndTemp - subgiantT) * ((f - 0.45) / 0.55);
    const lum =
      f < 0.45
        ? to.lum * (1 + 0.35 * (f / 0.45))
        : (to.lum * 1.35) * Math.pow(peakLum / Math.max(1, to.lum * 1.35), (f - 0.45) / 0.55);
    pts.push({ tempK: Math.max(3450, tempK), lum: Math.min(2800, lum) });
  }

  return pts;
}

/** Deterministic PRNG (Mulberry32) */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Build deterministic scannable star population for a cluster */
export function generateClusterStars(cluster: ClusterData): StarNode[] {
  const rand = mulberry32(cluster.seed);
  const stars: StarNode[] = [];
  const isGlobular = cluster.type === 'globular';
  const to = { tempK: cluster.turnoffTempK, lum: cluster.turnoffLum };

  // Helper to place radar coordinates: open = loose/spread, globular = dense central sphere
  const placeCoord = (preferCore = false): { rx: number; ry: number } => {
    const angle = rand() * Math.PI * 2;
    const u = rand();
    const radius = isGlobular
      ? (preferCore ? 0.08 + u * 0.34 : 0.1 + Math.pow(u, 1.55) * 0.76)
      : (preferCore ? 0.12 + u * 0.48 : 0.14 + Math.sqrt(u) * 0.72);
    return {
      rx: Math.cos(angle) * radius,
      ry: Math.sin(angle) * radius,
    };
  };

  // 1. Exact Turnoff Point Star (highlighted during tutorial)
  const toPos = placeCoord(true);
  stars.push({
    id: `${cluster.id}_turnoff`,
    label: `${cluster.name.split(' ')[0]}-TO`,
    rx: toPos.rx,
    ry: toPos.ry,
    tempK: to.tempK,
    lum: to.lum,
    size: isGlobular ? 5.2 : 6.4,
    spectral: tempToSpectral(to.tempK),
    role: 'turnoff',
    plotted: false,
  });

  // 2. Main Sequence Stars below the turnoff (11 stars)
  const msCount = 11;
  for (let i = 0; i < msCount; i++) {
    const frac = 0.08 + (i / (msCount - 1)) * 0.84;
    const tempK = 3450 + (to.tempK - 3450) * frac + (rand() - 0.5) * 260;
    const clampedT = Math.max(3300, Math.min(to.tempK - 220, tempK));
    const baseLum = Math.pow(clampedT / 5778, 5.1);
    const blend = Math.pow(frac, 3);
    const lum = (baseLum * (1 - blend) + to.lum * blend) * (0.82 + rand() * 0.36);
    const pos = placeCoord(false);
    stars.push({
      id: `${cluster.id}_ms_${i}`,
      label: `S-${10 + i}`,
      rx: pos.rx,
      ry: pos.ry,
      tempK: clampedT,
      lum: Math.max(0.05, lum),
      size: 3.4 + frac * 2.4,
      spectral: tempToSpectral(clampedT),
      role: 'main_sequence',
      plotted: false,
    });
  }

  // 3. Red Giant Branch Stars (4 for open, 6 for globular)
  const rgbCount = isGlobular ? 6 : 4;
  for (let i = 0; i < rgbCount; i++) {
    const f = 0.2 + (i / Math.max(1, rgbCount - 1)) * 0.78;
    const tempK = Math.max(3550, Math.min(to.tempK - 550, 5050 - f * 1250 + (rand() - 0.5) * 240));
    const peakLum = isGlobular ? 460 : 950;
    const lum = to.lum * Math.pow(peakLum / Math.max(1, to.lum), f) * (0.85 + rand() * 0.3);
    const pos = placeCoord(true);
    stars.push({
      id: `${cluster.id}_rgb_${i}`,
      label: `RG-${i + 1}`,
      rx: pos.rx,
      ry: pos.ry,
      tempK,
      lum: Math.min(2600, lum),
      size: 5.0 + f * 2.2,
      spectral: tempToSpectral(tempK),
      role: 'red_giant',
      plotted: false,
    });
  }

  // 4. Blue Stragglers in ancient Globular Clusters (2 stars in 47 Tuc / Omega Cen)
  if (isGlobular && cluster.ageGyr >= 12.0) {
    for (let i = 0; i < 2; i++) {
      const pos = placeCoord(true);
      const tempK = 8200 + rand() * 2400;
      const lum = 18 + rand() * 26;
      stars.push({
        id: `${cluster.id}_bs_${i}`,
        label: `BS-${i + 1}`,
        rx: pos.rx,
        ry: pos.ry,
        tempK,
        lum,
        size: 4.8,
        spectral: tempToSpectral(tempK),
        role: 'blue_straggler',
        plotted: false,
      });
    }
  }

  return stars;
}
