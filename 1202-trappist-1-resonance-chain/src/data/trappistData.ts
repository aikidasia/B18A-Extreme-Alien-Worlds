import type {
  BadgeEntry,
  ConceptEntry,
  PlanetData,
  TutorialStep,
} from '../types';

export const PLANETS: PlanetData[] = [
  {
    id: 'b',
    name: 'TRAPPIST-1b',
    slotIndex: 0,
    spriteKey: 'planet_b',
    periodDays: 1.51,
    resonanceNumber: 24,
    adjacentRatio: '8:5 with c',
    semiMajorAxisAU: 0.0115,
    radiusEarth: 1.12,
    targetRadiusNorm: 0.22,
    initialRadiusNorm: 0.30,
    displayScale: 1.08,
    daysideTempK: 503,
    nightsideTempK: 110,
    terminatorTempK: 395,
    habClass: 'too_hot',
    atmosphereHint: 'Bare dark basalt rock — no thick atmosphere detected',
    jwstFinding:
      'JWST MIRI measured ~503 K (230°C) on the dayside, matching bare sun-baked volcanic rock with almost no heat redistribution.',
    surfaceSummary:
      'Orbits 33 times closer than Mercury! Intense crimson starlight bakes its dark crust.',
    hintIfWrong:
      'Check the JWST infrared reading: at 503 K (230°C) with bare rock, liquid water would boil away immediately.',
    spectralCurve: [
      { wavelengthUm: 1.5, flux: 0.22 },
      { wavelengthUm: 3.0, flux: 0.48 },
      { wavelengthUm: 5.0, flux: 0.78 },
      { wavelengthUm: 7.5, flux: 0.94 },
      { wavelengthUm: 10.0, flux: 0.89 },
      { wavelengthUm: 12.5, flux: 0.77 },
      { wavelengthUm: 15.0, flux: 0.68 },
    ],
    spectralFeatures: [
      { wavelengthUm: 15.0, label: 'Flat Rock Emission (15 μm)', color: '#ff7b54' },
    ],
    skyAngularScaleVsMoon: 0.65,
    colorHex: '#ff5d38',
  },
  {
    id: 'c',
    name: 'TRAPPIST-1c',
    slotIndex: 1,
    spriteKey: 'planet_c',
    periodDays: 2.42,
    resonanceNumber: 15,
    adjacentRatio: '5:3 with d',
    semiMajorAxisAU: 0.0158,
    radiusEarth: 1.10,
    targetRadiusNorm: 0.33,
    initialRadiusNorm: 0.43,
    displayScale: 1.06,
    daysideTempK: 380,
    nightsideTempK: 105,
    terminatorTempK: 335,
    habClass: 'too_hot',
    atmosphereHint: 'Very thin O₂/CO₂ or bare rocky crust',
    jwstFinding:
      'JWST MIRI 15 μm data ruled out a thick Venus-like CO₂ blanket; dayside sits near 380 K (107°C), above water’s boiling point.',
    surfaceSummary:
      'A dense, dry bronze-ochre world scorched by crimson radiation and tidal heating.',
    hintIfWrong:
      'Look at the temperature: 380 K (107°C) on the dayside and 335 K in the twilight belt is still too hot for stable surface seas.',
    spectralCurve: [
      { wavelengthUm: 1.5, flux: 0.16 },
      { wavelengthUm: 3.0, flux: 0.34 },
      { wavelengthUm: 5.0, flux: 0.60 },
      { wavelengthUm: 7.5, flux: 0.81 },
      { wavelengthUm: 10.0, flux: 0.84 },
      { wavelengthUm: 12.5, flux: 0.72 },
      { wavelengthUm: 15.0, flux: 0.60 },
    ],
    spectralFeatures: [
      { wavelengthUm: 15.0, label: 'No Thick CO₂ Dip', color: '#f5a65b' },
    ],
    skyAngularScaleVsMoon: 0.95,
    colorHex: '#e68c4c',
  },
  {
    id: 'd',
    name: 'TRAPPIST-1d',
    slotIndex: 2,
    spriteKey: 'planet_d',
    periodDays: 4.05,
    resonanceNumber: 9,
    adjacentRatio: '3:2 with e',
    semiMajorAxisAU: 0.0223,
    radiusEarth: 0.79,
    targetRadiusNorm: 0.45,
    initialRadiusNorm: 0.36,
    displayScale: 0.88,
    daysideTempK: 318,
    nightsideTempK: 135,
    terminatorTempK: 282,
    habClass: 'temperate_terminator',
    atmosphereHint: 'Possible thin H₂O / CO₂ vapor band on inner habitable edge',
    jwstFinding:
      'Sitting right on the inner edge of the habitable zone, a narrow twilight terminator ring hovers near 282 K (9°C).',
    surfaceSummary:
      'A compact iron-rust world whose permanent twilight belt could shelter shallow liquid oases.',
    hintIfWrong:
      'Look closely at the Terminator Zone temperature: 282 K (9°C) sits right between freezing (273 K) and boiling (373 K)!',
    spectralCurve: [
      { wavelengthUm: 1.5, flux: 0.12 },
      { wavelengthUm: 3.0, flux: 0.28 },
      { wavelengthUm: 4.3, flux: 0.34 },
      { wavelengthUm: 6.2, flux: 0.48 },
      { wavelengthUm: 9.0, flux: 0.72 },
      { wavelengthUm: 12.0, flux: 0.68 },
      { wavelengthUm: 15.0, flux: 0.46 },
    ],
    spectralFeatures: [
      { wavelengthUm: 6.2, label: 'H₂O Trace', color: '#5bd6ff' },
      { wavelengthUm: 15.0, label: 'CO₂ Hint', color: '#ffd166' },
    ],
    skyAngularScaleVsMoon: 1.45,
    colorHex: '#d96b43',
  },
  {
    id: 'e',
    name: 'TRAPPIST-1e',
    slotIndex: 3,
    spriteKey: 'planet_e',
    periodDays: 6.10,
    resonanceNumber: 6,
    adjacentRatio: '3:2 with f',
    semiMajorAxisAU: 0.0293,
    radiusEarth: 0.92,
    targetRadiusNorm: 0.57,
    initialRadiusNorm: 0.66,
    displayScale: 0.98,
    daysideTempK: 294,
    nightsideTempK: 155,
    terminatorTempK: 278,
    habClass: 'temperate_terminator',
    atmosphereHint: 'Prime candidate for N₂/CO₂/H₂O temperate atmosphere',
    jwstFinding:
      'Prime habitable-zone target for JWST! Earth-like iron core density and mild ~278 K (5°C) terminator belt.',
    surfaceSummary:
      'The crown jewel of TRAPPIST-1: an Earth-sized rocky world where neighboring planets loom larger than our full Moon!',
    hintIfWrong:
      'TRAPPIST-1e is right in the heart of the habitable zone with ~278 K (5°C) terminator temperatures—ideal for liquid water!',
    spectralCurve: [
      { wavelengthUm: 1.5, flux: 0.10 },
      { wavelengthUm: 2.7, flux: 0.18 },
      { wavelengthUm: 4.3, flux: 0.25 },
      { wavelengthUm: 6.3, flux: 0.36 },
      { wavelengthUm: 9.5, flux: 0.66 },
      { wavelengthUm: 12.0, flux: 0.64 },
      { wavelengthUm: 15.0, flux: 0.38 },
    ],
    spectralFeatures: [
      { wavelengthUm: 4.3, label: 'CO₂', color: '#ffd166' },
      { wavelengthUm: 6.3, label: 'H₂O', color: '#4ee6c8' },
    ],
    skyAngularScaleVsMoon: 1.0,
    colorHex: '#4ecdc4',
  },
  {
    id: 'f',
    name: 'TRAPPIST-1f',
    slotIndex: 4,
    spriteKey: 'planet_f',
    periodDays: 9.21,
    resonanceNumber: 4,
    adjacentRatio: '4:3 with g',
    semiMajorAxisAU: 0.0385,
    radiusEarth: 1.05,
    targetRadiusNorm: 0.69,
    initialRadiusNorm: 0.60,
    displayScale: 1.04,
    daysideTempK: 276,
    nightsideTempK: 132,
    terminatorTempK: 266,
    habClass: 'temperate_terminator',
    atmosphereHint: 'Water-rich ice crust + CO₂ greenhouse potential',
    jwstFinding:
      'Cooler infrared signature (~266 K twilight), but a modest CO₂ greenhouse warms its dayside & terminator seas above freezing.',
    surfaceSummary:
      'A crisp glacial-ocean sibling lit by soft crimson twilight, appearing nearly 2× wider than our Moon from planet e.',
    hintIfWrong:
      'With a dayside at 276 K (3°C) and CO₂ greenhouse warming in the habitable zone, planet f supports a temperate terminator belt!',
    spectralCurve: [
      { wavelengthUm: 1.5, flux: 0.08 },
      { wavelengthUm: 3.0, flux: 0.16 },
      { wavelengthUm: 4.3, flux: 0.22 },
      { wavelengthUm: 6.3, flux: 0.34 },
      { wavelengthUm: 10.0, flux: 0.58 },
      { wavelengthUm: 12.5, flux: 0.57 },
      { wavelengthUm: 15.0, flux: 0.30 },
    ],
    spectralFeatures: [
      { wavelengthUm: 4.3, label: 'CO₂ Greenhouse', color: '#ffd166' },
      { wavelengthUm: 15.0, label: 'H₂O Ice/Vapor', color: '#70c1ff' },
    ],
    skyAngularScaleVsMoon: 1.95,
    colorHex: '#70b7ff',
  },
  {
    id: 'g',
    name: 'TRAPPIST-1g',
    slotIndex: 5,
    spriteKey: 'planet_g',
    periodDays: 12.35,
    resonanceNumber: 3,
    adjacentRatio: '3:2 with h',
    semiMajorAxisAU: 0.0468,
    radiusEarth: 1.13,
    targetRadiusNorm: 0.81,
    initialRadiusNorm: 0.90,
    displayScale: 1.12,
    daysideTempK: 258,
    nightsideTempK: 118,
    terminatorTempK: 242,
    habClass: 'temperate_terminator',
    atmosphereHint: 'Thick misty CO₂/N₂ envelope on outer habitable edge',
    jwstFinding:
      'Largest world in the system (1.13 R⊕). Strong gravity holds a hazy warming blanket that can keep a narrow terminator band thawed.',
    surfaceSummary:
      'A misty slate-teal super-Earth guarding the cool outer boundary of the habitable zone.',
    hintIfWrong:
      'Planet g is the largest rocky sibling and sits on the outer edge of the habitable zone—its thick CO₂ haze enables a temperate terminator zone!',
    spectralCurve: [
      { wavelengthUm: 1.5, flux: 0.07 },
      { wavelengthUm: 3.0, flux: 0.14 },
      { wavelengthUm: 4.3, flux: 0.19 },
      { wavelengthUm: 6.5, flux: 0.32 },
      { wavelengthUm: 10.5, flux: 0.52 },
      { wavelengthUm: 13.0, flux: 0.50 },
      { wavelengthUm: 15.0, flux: 0.25 },
    ],
    spectralFeatures: [
      { wavelengthUm: 4.3, label: 'Thick CO₂ Haze', color: '#ffd166' },
      { wavelengthUm: 15.0, label: 'Outer HZ Edge', color: '#64dfdf' },
    ],
    skyAngularScaleVsMoon: 1.35,
    colorHex: '#56cfe1',
  },
  {
    id: 'h',
    name: 'TRAPPIST-1h',
    slotIndex: 6,
    spriteKey: 'planet_h',
    periodDays: 18.77,
    resonanceNumber: 2,
    adjacentRatio: 'Outer anchor (2)',
    semiMajorAxisAU: 0.0619,
    radiusEarth: 0.76,
    targetRadiusNorm: 0.93,
    initialRadiusNorm: 0.85,
    displayScale: 0.84,
    daysideTempK: 195,
    nightsideTempK: 88,
    terminatorTempK: 168,
    habClass: 'too_cold',
    atmosphereHint: 'Frozen surface ice crust (~168 K / -105°C)',
    jwstFinding:
      'Faint, cold infrared glow peaking past 15 μm confirms a deep-freeze ice world well beyond the habitable zone.',
    surfaceSummary:
      'A tiny frozen snowball world completing the 24:15:9:6:4:3:2 Laplace chain—yet still 6× closer to its star than Mercury is to our Sun!',
    hintIfWrong:
      'Check the temperature: even the warmest part of TRAPPIST-1h is 195 K (-78°C)—far below freezing!',
    spectralCurve: [
      { wavelengthUm: 1.5, flux: 0.03 },
      { wavelengthUm: 3.0, flux: 0.06 },
      { wavelengthUm: 5.0, flux: 0.11 },
      { wavelengthUm: 8.0, flux: 0.22 },
      { wavelengthUm: 11.0, flux: 0.34 },
      { wavelengthUm: 13.5, flux: 0.42 },
      { wavelengthUm: 15.0, flux: 0.45 },
    ],
    spectralFeatures: [
      { wavelengthUm: 15.0, label: 'Cold Ice Emission', color: '#a8dadc' },
    ],
    skyAngularScaleVsMoon: 0.48,
    colorHex: '#a8dadc',
  },
];

export const CONCEPTS: Record<string, ConceptEntry> = {
  red_dwarf: {
    id: 'red_dwarf',
    title: 'Ultra-Cool Red Dwarf Star',
    subtitle: 'Jupiter-Sized Star, Trillion-Year Lifespan',
    plainExplanation:
      'TRAPPIST-1 is an ultra-cool Red Dwarf star barely larger than Jupiter and much dimmer than our Sun. Because it is so cool, its planets huddle super close—all 7 worlds fit comfortably inside Mercury’s orbit!',
    realWorldLink:
      'Red dwarfs make up ~75% of all stars in the Milky Way and burn fuel so slowly they can shine for trillions of years.',
    icon: '☀',
  },
  laplace_resonance: {
    id: 'laplace_resonance',
    title: 'Laplace Orbital Resonance',
    subtitle: 'A Cosmic Clockwork Rhythm (24:15:9:6:4:3:2)',
    plainExplanation:
      'When planets orbit in simple whole-number ratios (like 3:2 or 4:3), their gentle gravitational tugs repeat like beats in a song. That rhythm keeps all 7 tightly packed worlds from crashing into or flinging each other out of the system!',
    realWorldLink:
      'Astronomers actually predicted planet h’s 18.77-day orbit before spotting it—just by following the mathematical rhythm of the Laplace chain!',
    icon: '◎',
  },
  tidal_locking: {
    id: 'tidal_locking',
    title: 'Tidal Locking',
    subtitle: 'Eternal Day on One Side, Endless Night on the Other',
    plainExplanation:
      'Because TRAPPIST-1’s planets orbit so close to their star, gravity locks their spin so one side always faces the crimson star (permanent day) and the other faces deep space (permanent night)—just like how our Moon always shows one face to Earth.',
    realWorldLink:
      'Standing on TRAPPIST-1e, the red sun would never rise or set—it would hang fixed in the sky while neighboring planets glide past!',
    icon: '◐',
  },
  terminator_zone: {
    id: 'terminator_zone',
    title: 'The Terminator Zone',
    subtitle: 'A Ring of Eternal Sunset & Mild Temperatures',
    plainExplanation:
      'Between a tidally locked planet’s scorching dayside and freezing nightside lies a twilight ring called the Terminator Zone. Even if the front is too hot and the back is frozen solid, this golden-red sunset belt can stay just right for liquid water!',
    realWorldLink:
      'Astrobiologists study terminator zones to find where life could thrive on rocky exoplanets orbiting red dwarf stars.',
    icon: '◑',
  },
  infrared_spectroscopy: {
    id: 'infrared_spectroscopy',
    title: 'JWST Infrared Spectroscopy',
    subtitle: 'Reading Heat & Air From 40 Light-Years Away',
    plainExplanation:
      'The James Webb Space Telescope (JWST) measures invisible infrared heat light from TRAPPIST-1’s planets. Different gases like CO₂ and water vapor absorb specific infrared wavelengths, leaving dips in the graph like a chemical barcode!',
    realWorldLink:
      'Real JWST MIRI observations in 2023–2024 measured TRAPPIST-1b’s 503 K bare rock glow and are now searching TRAPPIST-1e for an atmosphere.',
    icon: '∿',
  },
  habitable_zone: {
    id: 'habitable_zone',
    title: 'The Habitable Zone',
    subtitle: 'Not Too Hot, Not Too Cold — Just Right for Liquid Water',
    plainExplanation:
      'The Habitable Zone (shown as the subtle teal-green band around orbits d, e, f, and g) is the distance from a star where temperatures allow liquid water on a rocky planet’s surface—especially along a tidally locked terminator ring.',
    realWorldLink:
      'TRAPPIST-1 holds the record for the most Earth-sized worlds found inside a single star’s habitable zone!',
    icon: '◉',
  },
  system_mastery: {
    id: 'system_mastery',
    title: 'System Mastery Unlocked!',
    subtitle: 'Planetarium & Surface Sky Mode Ready',
    plainExplanation:
      'Incredible cartography! You locked all 7 worlds into their real Laplace resonance chain and logged every JWST infrared signature. You can now open Planetarium Mode to stand on TRAPPIST-1e and watch neighboring planets glide across the crimson sky!',
    realWorldLink:
      'From TRAPPIST-1e’s twilight horizon, sister worlds like TRAPPIST-1f and 1d appear up to twice as wide as Earth’s full Moon.',
    icon: '★',
  },
};

export const BADGES: BadgeEntry[] = [
  {
    id: 'first_lock',
    title: 'First Harmonic Lock',
    description: 'Snap your first world into its true Laplace resonance ring.',
    pointsBonus: 100,
    icon: '◎',
  },
  {
    id: 'resonance_architect',
    title: 'Resonance Architect',
    description: 'Lock all 7 TRAPPIST-1 worlds (b–h) into the 24:15:9:6:4:3:2 chain.',
    pointsBonus: 350,
    icon: '⟐',
  },
  {
    id: 'jwst_analyst',
    title: 'JWST Analyst',
    description: 'Scan and classify 3 worlds using the JWST Infrared Scope.',
    pointsBonus: 200,
    icon: '∿',
  },
  {
    id: 'terminator_cartographer',
    title: 'Terminator Cartographer',
    description: 'Correctly log all 4 temperate terminator worlds (d, e, f, g).',
    pointsBonus: 300,
    icon: '◑',
  },
  {
    id: 'system_master',
    title: 'TRAPPIST-1 System Master',
    description: 'Lock all 7 orbits and evaluate all 7 worlds to unlock Planetarium Mode.',
    pointsBonus: 500,
    icon: '★',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    title: 'Welcome, Exoplanet Cartographer!',
    body: '40 light-years away, 7 Earth-sized worlds huddle around the ultra-cool Red Dwarf TRAPPIST-1—all packed inside Mercury’s orbit! Your mission: restore their orbital resonance chain and scan each world with JWST.',
    actionHint: 'Click Next to learn how to lock orbits.',
    targetHighlight: 'hud',
  },
  {
    id: 1,
    title: 'Step 1: Drag Worlds Into Resonance',
    body: 'Grab any drifting planet and drag it radially onto its matching dashed resonance ring. If it is out of place, gravity tension will gently nudge you. When aligned, it locks in with a harmonic chime!',
    actionHint: 'Try dragging a planet onto its glowing dashed ring, or click Next.',
    targetHighlight: 'orbit',
  },
  {
    id: 2,
    title: 'Step 2: Scan With JWST Infrared Scope',
    body: 'Click or tap any planet (or toggle JWST Scope in the top bar) to inspect its infrared heat curve and tidal-locked Terminator Zone—the twilight belt between permanent day and night.',
    actionHint: 'Select any planet to open its JWST telemetry panel.',
    targetHighlight: 'jwst',
  },
  {
    id: 3,
    title: 'Step 3: Classify Habitability & Unlock Planetarium',
    body: 'Use each world’s JWST temperature and spectrum to classify it as Too Hot, Temperate Terminator, or Too Cold. Lock and log all 7 worlds to unlock Planetarium Mode and stand on TRAPPIST-1e!',
    actionHint: 'Click Start Mapping to begin!',
    targetHighlight: 'evaluate',
  },
];
