import type { RankTier, SpectralClassId, SpectralClassSpec } from '../types';

export const SPECTRAL_ORDER: SpectralClassId[] = ['O', 'B', 'A', 'F', 'G', 'K', 'M'];

export const SPECTRAL_CLASSES: Record<SpectralClassId, SpectralClassSpec> = {
  O: {
    id: 'O',
    mnemonicWord: 'Oh',
    title: 'O-Type Blue Supergiant',
    colorHex: '#63a8ff',
    colorNum: 0x63a8ff,
    spriteKey: 'star_O',
    tempMinK: 31000,
    tempMaxK: 44000,
    tempRangeLabel: '> 30,000 K',
    luminosityLabel: '30,000–500,000 L☉',
    lifespanLabel: '~3 million years',
    habitableZoneAu: '170 – 380 AU',
    keySignature: 'Ionized Helium (He II) lines, very weak Hydrogen',
    shortClue: 'Blazing blue (>30,000 K) with crisp Ionized Helium (He II) lines.',
    plainExplanation:
      'O-type stars are the hottest, brightest giants in the sky. Because they burn through their fuel at a ferocious pace, they only live about 3 million years before exploding as supernovae!',
    realWorldFact:
      'Their extreme heat rips electrons right off helium atoms, creating telltale Ionized Helium (He II) absorption lines in the blue-violet spectrum.',
    lines: [
      { nm: 420.0, widthNm: 3.0, strength: 0.72, label: 'He II', group: 'helium' },
      { nm: 447.1, widthNm: 2.8, strength: 0.58, label: 'He I', group: 'helium' },
      { nm: 454.1, widthNm: 3.2, strength: 0.78, label: 'He II', group: 'helium' },
      { nm: 468.6, widthNm: 4.0, strength: 0.94, label: 'He II', group: 'helium' },
      { nm: 486.1, widthNm: 2.4, strength: 0.28, label: 'Hβ', group: 'balmer' },
      { nm: 541.1, widthNm: 3.2, strength: 0.80, label: 'He II', group: 'helium' },
      { nm: 656.3, widthNm: 2.5, strength: 0.25, label: 'Hα', group: 'balmer' },
    ],
    exoplanet: {
      name: 'Naos-Prime b',
      orbitAu: '215 AU',
      summary: 'A newborn gas giant bathed in fierce ultraviolet light—far too young and intense for Earth-like life.',
    },
    sampleNames: ['Naos Alpha', 'Alnitak-9', 'Mintaka-Blue', 'Zeta Puppis-II'],
  },
  B: {
    id: 'B',
    mnemonicWord: 'Be',
    title: 'B-Type Blue-White Star',
    colorHex: '#9acbff',
    colorNum: 0x9acbff,
    spriteKey: 'star_B',
    tempMinK: 10500,
    tempMaxK: 28000,
    tempRangeLabel: '10,000 – 30,000 K',
    luminosityLabel: '25 – 30,000 L☉',
    lifespanLabel: '~10–100 million years',
    habitableZoneAu: '12 – 45 AU',
    keySignature: 'Strong Neutral Helium (He I) & growing Hydrogen Balmer',
    shortClue: 'Blue-white (10k–30k K) with strong Neutral Helium (He I) + growing H lines.',
    plainExplanation:
      'B-type stars glow an icy blue-white and shine thousands of times brighter than our Sun. They are cool enough for helium atoms to hold onto their electrons, making Neutral Helium lines stand out.',
    realWorldFact:
      'Famous constellation beacons like Rigel and Spica are B-type stars. Their habitable zone sits way out past where Uranus and Neptune orbit our Sun!',
    lines: [
      { nm: 402.6, widthNm: 3.4, strength: 0.88, label: 'He I', group: 'helium' },
      { nm: 410.2, widthNm: 3.2, strength: 0.55, label: 'Hδ', group: 'balmer' },
      { nm: 434.0, widthNm: 3.6, strength: 0.62, label: 'Hγ', group: 'balmer' },
      { nm: 447.1, widthNm: 4.0, strength: 0.92, label: 'He I', group: 'helium' },
      { nm: 486.1, widthNm: 4.0, strength: 0.65, label: 'Hβ', group: 'balmer' },
      { nm: 587.6, widthNm: 3.6, strength: 0.84, label: 'He I', group: 'helium' },
      { nm: 656.3, widthNm: 4.0, strength: 0.62, label: 'Hα', group: 'balmer' },
    ],
    exoplanet: {
      name: 'Spica-Mist IV',
      orbitAu: '24 AU',
      summary: 'A young ocean world shrouded in bright sapphire auroras and rapid storm belts.',
    },
    sampleNames: ['Rigel-V', 'Spica Minor', 'Bellatrix-3', 'Regulus-Arc'],
  },
  A: {
    id: 'A',
    mnemonicWord: 'A',
    title: 'A-Type White Star',
    colorHex: '#f2f7ff',
    colorNum: 0xf2f7ff,
    spriteKey: 'star_A',
    tempMinK: 7600,
    tempMaxK: 9900,
    tempRangeLabel: '7,500 – 10,000 K',
    luminosityLabel: '5 – 25 L☉',
    lifespanLabel: '~0.5–2 billion years',
    habitableZoneAu: '2.5 – 6.0 AU',
    keySignature: 'Hydrogen Balmer lines at PEAK strength (Hδ, Hγ, Hβ, Hα)',
    shortClue: 'Pure white (7,500–10,000 K) with 4 ultra-bold Hydrogen Balmer lines!',
    plainExplanation:
      'A-type stars are dazzling pure white beacons like Sirius and Vega. Their temperature is the exact "sweet spot" for hydrogen gas to absorb visible light, creating the boldest Hydrogen Balmer barcode in the cosmos!',
    realWorldFact:
      'Hydrogen Balmer lines appear at 410 nm, 434 nm, 486 nm, and 656 nm. When you see four thick, clean dark bars dominating a spectrum, you have found an A-type star!',
    lines: [
      { nm: 410.2, widthNm: 6.2, strength: 0.96, label: 'Hδ', group: 'balmer' },
      { nm: 434.0, widthNm: 6.8, strength: 0.98, label: 'Hγ', group: 'balmer' },
      { nm: 486.1, widthNm: 7.4, strength: 1.0, label: 'Hβ', group: 'balmer' },
      { nm: 656.3, widthNm: 7.4, strength: 0.98, label: 'Hα', group: 'balmer' },
    ],
    exoplanet: {
      name: 'Vega-Lumen c',
      orbitAu: '4.1 AU',
      summary: 'A bright crystalline-cloud world basking under crisp diamond-white skies.',
    },
    sampleNames: ['Vega-Prime', 'Sirius-Arc', 'Altair-7', 'Denebola-White'],
  },
  F: {
    id: 'F',
    mnemonicWord: 'Fine',
    title: 'F-Type Yellow-White Star',
    colorHex: '#fff3c4',
    colorNum: 0xfff3c4,
    spriteKey: 'star_F',
    tempMinK: 6050,
    tempMaxK: 7450,
    tempRangeLabel: '6,000 – 7,500 K',
    luminosityLabel: '1.5 – 5 L☉',
    lifespanLabel: '~3–6 billion years',
    habitableZoneAu: '1.4 – 2.4 AU',
    keySignature: 'Medium Hydrogen Balmer + emerging Ionized Calcium (Ca II)',
    shortClue: 'Yellow-white (6,000–7,500 K): softer Hydrogen + new Violet Calcium (Ca II) lines.',
    plainExplanation:
      'F-type stars are warm yellow-white suns slightly hotter and larger than our own Sun. Hydrogen lines grow thinner here while Ionized Calcium (Ca II) lines begin standing out on the violet end.',
    realWorldFact:
      'Planets in an F-star Goldilocks zone receive brighter, bluer daylight—and need a strong ozone layer to shield life from extra UV rays.',
    lines: [
      { nm: 396.8, widthNm: 4.8, strength: 0.84, label: 'Ca II', group: 'metal' },
      { nm: 410.2, widthNm: 3.6, strength: 0.60, label: 'Hδ', group: 'balmer' },
      { nm: 434.0, widthNm: 3.8, strength: 0.64, label: 'Hγ', group: 'balmer' },
      { nm: 486.1, widthNm: 4.0, strength: 0.66, label: 'Hβ', group: 'balmer' },
      { nm: 517.5, widthNm: 2.6, strength: 0.48, label: 'Mg/Fe', group: 'metal' },
      { nm: 527.0, widthNm: 2.5, strength: 0.44, label: 'Fe I', group: 'metal' },
      { nm: 656.3, widthNm: 4.0, strength: 0.62, label: 'Hα', group: 'balmer' },
    ],
    exoplanet: {
      name: 'Procyon-Verdant b',
      orbitAu: '1.85 AU',
      summary: 'A sunlit savanna planet with tall turquoise seas and a thick protective ozone shield.',
    },
    sampleNames: ['Procyon-B2', 'Canopus-Near', 'Polaris-F4', 'Gamma Vir-1'],
  },
  G: {
    id: 'G',
    mnemonicWord: 'Girl/Guy,',
    title: 'G-Type Yellow Sun-Like Star',
    colorHex: '#ffd866',
    colorNum: 0xffd866,
    spriteKey: 'star_G',
    tempMinK: 5250,
    tempMaxK: 5980,
    tempRangeLabel: '5,200 – 6,000 K',
    luminosityLabel: '0.6 – 1.5 L☉',
    lifespanLabel: '~10 billion years',
    habitableZoneAu: '0.95 – 1.37 AU',
    keySignature: 'Strong Ca II, Iron (Fe I), & Sodium D doublet (589 nm)',
    shortClue: 'Golden yellow (5,200–6,000 K) like our Sun: strong Ca II, Iron, & Sodium D!',
    plainExplanation:
      'G-type stars are golden yellow dwarfs just like our own Sun! They shine steadily for about 10 billion years, giving planets in their Goldilocks zone plenty of time for oceans and life to thrive.',
    realWorldFact:
      'Look for strong Ionized Calcium at the violet edge (397 nm), clusters of Iron lines in the green, and the classic Sodium D line in the yellow (589 nm).',
    lines: [
      { nm: 396.8, widthNm: 6.0, strength: 0.95, label: 'Ca II', group: 'metal' },
      { nm: 430.8, widthNm: 4.2, strength: 0.78, label: 'G-band', group: 'metal' },
      { nm: 486.1, widthNm: 2.6, strength: 0.42, label: 'Hβ', group: 'balmer' },
      { nm: 517.5, widthNm: 3.8, strength: 0.76, label: 'Mg I', group: 'metal' },
      { nm: 527.0, widthNm: 3.4, strength: 0.72, label: 'Fe I', group: 'metal' },
      { nm: 589.3, widthNm: 4.0, strength: 0.86, label: 'Na D', group: 'metal' },
      { nm: 656.3, widthNm: 2.6, strength: 0.40, label: 'Hα', group: 'balmer' },
    ],
    exoplanet: {
      name: 'Solara-Terra e',
      orbitAu: '1.04 AU',
      summary: 'A temperate blue-water world orbiting at almost Earth’s exact distance from a steady golden sun.',
    },
    sampleNames: ['Sol-Twin 452', 'Alpha Cen-G', 'Tau Ceti-Arc', 'Kepler-Sun 18'],
  },
  K: {
    id: 'K',
    mnemonicWord: 'Kiss',
    title: 'K-Type Orange Dwarf',
    colorHex: '#ff9d47',
    colorNum: 0xff9d47,
    spriteKey: 'star_K',
    tempMinK: 3750,
    tempMaxK: 5150,
    tempRangeLabel: '3,700 – 5,200 K',
    luminosityLabel: '0.08 – 0.6 L☉',
    lifespanLabel: '~20–50 billion years',
    habitableZoneAu: '0.38 – 0.72 AU',
    keySignature: 'Dense neutral metals (Fe I, Ca I, Na D) — very weak Hydrogen',
    shortClue: 'Warm orange (3,700–5,200 K) packed with dense metal lines & strong Sodium D.',
    plainExplanation:
      'K-type orange dwarfs are cooler and smaller than our Sun, but they burn their fuel so gently that they shine for 20 to 50 billion years—many astronomers call them "Goldilocks stars" for life!',
    realWorldFact:
      'Hydrogen lines nearly vanish in K-dwarfs, replaced by a rich barcode of neutral metal lines (Iron, Calcium, and a bold Sodium D line at 589 nm).',
    lines: [
      { nm: 396.8, widthNm: 5.2, strength: 0.88, label: 'Ca II', group: 'metal' },
      { nm: 422.7, widthNm: 4.8, strength: 0.90, label: 'Ca I', group: 'metal' },
      { nm: 430.8, widthNm: 4.5, strength: 0.84, label: 'CH', group: 'metal' },
      { nm: 468.0, widthNm: 3.4, strength: 0.66, label: 'Fe I', group: 'metal' },
      { nm: 517.5, widthNm: 5.0, strength: 0.88, label: 'Mg I', group: 'metal' },
      { nm: 527.0, widthNm: 4.2, strength: 0.82, label: 'Fe I', group: 'metal' },
      { nm: 589.3, widthNm: 5.4, strength: 0.96, label: 'Na D', group: 'metal' },
      { nm: 616.0, widthNm: 3.6, strength: 0.70, label: 'Ca I', group: 'metal' },
    ],
    exoplanet: {
      name: 'Aurelia-Haven b',
      orbitAu: '0.52 AU',
      summary: 'A calm, amber-lit "super-habitable" garden world with 35 billion years of gentle sunlight ahead.',
    },
    sampleNames: ['Epsilon Eri-K', '61 Cygni-A', 'Aldebaran-Dwarf', 'Kepler-K442'],
  },
  M: {
    id: 'M',
    mnemonicWord: 'Me',
    title: 'M-Type Red Dwarf',
    colorHex: '#ff5247',
    colorNum: 0xff5247,
    spriteKey: 'star_M',
    tempMinK: 2550,
    tempMaxK: 3650,
    tempRangeLabel: '< 3,700 K',
    luminosityLabel: '0.0001 – 0.08 L☉',
    lifespanLabel: 'Up to 10 trillion years',
    habitableZoneAu: '0.04 – 0.18 AU',
    keySignature: 'Broad Titanium-Oxide (TiO) molecular absorption bands',
    shortClue: 'Cool red (<3,700 K) with wide, thick Titanium-Oxide (TiO) dark bands!',
    plainExplanation:
      'M-type red dwarfs are the coolest, smallest, and most common stars in the Milky Way! Because they sip fuel so slowly, they can shine for up to 10 trillion years—nearly 1,000 times the current age of the universe!',
    realWorldFact:
      'M-dwarfs are cool enough for molecules—not just single atoms—to survive in their atmospheres. Titanium-Oxide (TiO) molecules stamp wide, unmistakable dark bands across their rainbow barcode.',
    lines: [
      { nm: 422.7, widthNm: 5.2, strength: 0.88, label: 'Ca I', group: 'metal' },
      { nm: 495.5, widthNm: 14.0, strength: 0.86, label: 'TiO', group: 'tio' },
      { nm: 516.7, widthNm: 16.0, strength: 0.90, label: 'TiO', group: 'tio' },
      { nm: 544.8, widthNm: 16.0, strength: 0.92, label: 'TiO', group: 'tio' },
      { nm: 589.3, widthNm: 15.0, strength: 0.95, label: 'TiO/Na', group: 'tio' },
      { nm: 615.9, widthNm: 20.0, strength: 0.96, label: 'TiO', group: 'tio' },
      { nm: 665.0, widthNm: 22.0, strength: 0.94, label: 'TiO', group: 'tio' },
    ],
    exoplanet: {
      name: 'Proxima-Crimson d',
      orbitAu: '0.08 AU',
      summary: 'A cozy, tidally locked planet with a ring of perpetual golden-red twilight and liquid lakes.',
    },
    sampleNames: ['Proxima-Arc', 'TRAPPIST-Red', 'Barnard-M4', 'Ross-128 Ember'],
  },
};

export const RANK_TIERS: RankTier[] = [
  {
    level: 1,
    title: 'Apprentice Observer',
    minSorted: 0,
    toolName: 'Basic Prism',
    toolDescription: 'Splits starlight into a rainbow absorption barcode and measures Kelvin surface temperature.',
  },
  {
    level: 2,
    title: 'Prism Analyst',
    minSorted: 3,
    toolName: 'Wavelength Ruler (nm)',
    toolDescription: 'Adds nanometer (nm) tick marks from 400 nm to 700 nm so you can pinpoint exact line positions.',
  },
  {
    level: 3,
    title: 'Balmer Specialist',
    minSorted: 6,
    toolName: 'Element Tag Pins',
    toolDescription: 'Automatically labels key chemical fingerprints (He II, H-Balmer, Ca II, Na D, and TiO bands)!',
  },
  {
    level: 4,
    title: 'Exoplanet Cartographer',
    minSorted: 10,
    toolName: 'Goldilocks Radar',
    toolDescription: 'Highlights habitable-zone targets and awards +50 bonus observatory data points per sort.',
  },
  {
    level: 5,
    title: 'Chief Astrophysicist',
    minSorted: 15,
    toolName: 'Full Spectral Suite',
    toolDescription: 'Mastery of all seven OBAFGKM spectral classes—from 3-million-year O-stars to 10-trillion-year M-dwarfs!',
  },
];

export const GLOSSARY_TERMS: Array<{ term: string; definition: string }> = [
  {
    term: 'Absorption Spectrum ("Star Barcode")',
    definition:
      'When starlight passes through a prism, it spreads into a rainbow. Cooler gases in the star’s outer layer absorb specific colors, leaving dark lines that act like a chemical barcode.',
  },
  {
    term: 'O-B-A-F-G-K-M Mnemonic',
    definition:
      '"Oh Be A Fine Girl/Guy, Kiss Me" orders stars from hottest (blue O-stars) to coolest (red M-dwarfs).',
  },
  {
    term: 'Kelvin (K)',
    definition:
      'The temperature scale astronomers use for stars. Water boils at 373 K, our Sun’s surface is ~5,800 K, and O-stars soar above 30,000 K!',
  },
  {
    term: 'Hydrogen Balmer Lines',
    definition:
      'Four famous visible-light absorption lines from hydrogen (410, 434, 486, 656 nm). They peak at maximum strength in white A-type stars (7,500–10,000 K).',
  },
  {
    term: 'Titanium-Oxide (TiO) Bands',
    definition:
      'Wide, dark molecular absorption bands found in cool red M-dwarfs (<3,700 K). Hotter stars break TiO molecules apart!',
  },
  {
    term: 'Goldilocks (Habitable) Zone',
    definition:
      'The orbital distance ring around a star where it is "just right"—not too hot and not too cold—for liquid water to exist on a rocky planet’s surface.',
  },
  {
    term: 'AU (Astronomical Unit)',
    definition:
      'The average distance from Earth to our Sun (~150 million km). Earth orbits at 1.0 AU.',
  },
  {
    term: 'Main-Sequence Lifetime',
    definition:
      'How long a star steadily fuses hydrogen in its core. Huge hot O-stars burn out in ~3 million years, while tiny M-dwarfs last up to 10 trillion years!',
  },
];

export function getRankForSorted(sortedCount: number): RankTier {
  let current = RANK_TIERS[0];
  for (const tier of RANK_TIERS) {
    if (sortedCount >= tier.minSorted) {
      current = tier;
    }
  }
  return current;
}
