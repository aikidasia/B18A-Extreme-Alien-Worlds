import type { GasDefinition, GasId } from '../types';

export const GAS_ORDER: GasId[] = ['O2', 'O3', 'CH4', 'H2O', 'CO2', 'CO', 'SO2'];

export const GAS_DEFINITIONS: Record<GasId, GasDefinition> = {
  O2: {
    id: 'O2',
    formula: 'O₂',
    name: 'Oxygen',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.32)',
    shortRole: 'Potential biosignature — or UV fake!',
    plainDefinition:
      'Breathable oxygen gas. Plants and microbes make it on Earth, but harsh UV starlight can also create fake oxygen by splitting water or carbon dioxide.',
    bands: [
      { centerUm: 0.76, widthUm: 0.11, strength: 1.0, note: 'O₂ A-band (0.76 µm)' },
      { centerUm: 1.27, widthUm: 0.14, strength: 0.62, note: 'O₂ NIR band (1.27 µm)' },
    ],
  },
  O3: {
    id: 'O3',
    formula: 'O₃',
    name: 'Ozone',
    color: '#818cf8',
    glow: 'rgba(129, 140, 248, 0.30)',
    shortRole: 'Photochemical proxy for Oxygen',
    plainDefinition:
      'A three-atom cousin of oxygen formed when starlight rearranges O₂ high in the air. Even small amounts of oxygen leave a bold ozone fingerprint at 9.6 µm.',
    bands: [
      { centerUm: 9.6, widthUm: 0.32, strength: 1.0, note: 'O₃ Hartley/Mid-IR (9.6 µm)' },
    ],
  },
  CH4: {
    id: 'CH4',
    formula: 'CH₄',
    name: 'Methane',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.32)',
    shortRole: 'Disequilibrium partner with O₂',
    plainDefinition:
      'A reactive gas made by microbes—or by volcanoes and hot rocks. Oxygen destroys methane quickly, so seeing BOTH together means something is actively refilling them!',
    bands: [
      { centerUm: 2.32, widthUm: 0.18, strength: 0.62, note: 'CH₄ band (2.3 µm)' },
      { centerUm: 3.32, widthUm: 0.22, strength: 0.92, note: 'CH₄ band (3.3 µm)' },
      { centerUm: 7.7, widthUm: 0.36, strength: 1.0, note: 'CH₄ mid-IR (7.7 µm)' },
    ],
  },
  H2O: {
    id: 'H2O',
    formula: 'H₂O',
    name: 'Water Vapor',
    color: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.26)',
    shortRole: 'Habitability clue — or UV fuel',
    plainDefinition:
      'Gaseous water in the air. Liquid water is great for life, but under extreme Red Dwarf UV flares, water vapor gets split apart into fake abiotic oxygen.',
    bands: [
      { centerUm: 1.4, widthUm: 0.16, strength: 0.78, note: 'H₂O band (1.4 µm)' },
      { centerUm: 1.88, widthUm: 0.18, strength: 0.72, note: 'H₂O band (1.9 µm)' },
      { centerUm: 6.25, widthUm: 0.42, strength: 0.95, note: 'H₂O bend (6.3 µm)' },
    ],
  },
  CO2: {
    id: 'CO2',
    formula: 'CO₂',
    name: 'Carbon Dioxide',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.28)',
    shortRole: 'Greenhouse & volcanic gas',
    plainDefinition:
      'A common planetary gas released by volcanoes and rocky crusts. On very dry planets, UV light can split CO₂ into carbon monoxide (CO) and fake oxygen.',
    bands: [
      { centerUm: 4.3, widthUm: 0.26, strength: 1.0, note: 'CO₂ strong peak (4.3 µm)' },
      { centerUm: 2.75, widthUm: 0.18, strength: 0.52, note: 'CO₂ band (2.8 µm)' },
    ],
  },
  CO: {
    id: 'CO',
    formula: 'CO',
    name: 'Carbon Monoxide',
    color: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.30)',
    shortRole: 'Anti-biosignature / CO₂-splitting clue',
    plainDefinition:
      'A toxic gas that piles up when UV light splits CO₂ on dry, lifeless worlds. Microbes love eating CO for energy, so huge CO + O₂ without water is a false-positive red flag!',
    bands: [
      { centerUm: 4.68, widthUm: 0.22, strength: 1.0, note: 'CO band (4.7 µm)' },
      { centerUm: 2.38, widthUm: 0.15, strength: 0.48, note: 'CO overtone (2.4 µm)' },
    ],
  },
  SO2: {
    id: 'SO2',
    formula: 'SO₂',
    name: 'Sulfur Dioxide',
    color: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.30)',
    shortRole: 'Active volcanism fingerprint',
    plainDefinition:
      'A pungent volcanic gas erupted from magma chambers. Strong SO₂ alongside CO₂ and CH₄ points to raging geological volcanoes rather than biology.',
    bands: [
      { centerUm: 7.35, widthUm: 0.28, strength: 0.85, note: 'SO₂ plume (7.4 µm)' },
      { centerUm: 8.65, widthUm: 0.3, strength: 1.0, note: 'SO₂ mid-IR (8.7 µm)' },
    ],
  },
};
