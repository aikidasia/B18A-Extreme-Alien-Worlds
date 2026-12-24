import {
  ConceptEntry,
  EvaluationResult,
  MissionConfig,
  PigmentCurve,
  PigmentPreset,
  PlantArchetype,
  StarId,
} from '../types';

export const MISSIONS: MissionConfig[] = [
  {
    id: 'G',
    index: 0,
    name: 'Sol (G-Type Yellow Star)',
    shortName: 'G: Sol',
    starClass: 'G2V Main-Sequence',
    temperatureK: 5778,
    subtitle: 'Bright yellow-white sunlight peaking in blue-green wavelengths',
    starColorHex: '#ffe066',
    lampTint: 0xfff0a8,
    skyTint: 0x3b6ea5,
    emission: { uv: 24, blue: 82, green: 100, red: 76, ir: 34 },
    totalFlux: 1.18,
    overheatLimit: 188,
    durationSec: 15,
    targetBiomass: 100,
    flares: [],
    introConceptId: 'blackbody',
    idealHint: 'Absorb Blue & Red while reflecting Green (like Earth chlorophyll!) to avoid overheating.',
  },
  {
    id: 'K',
    index: 1,
    name: 'Epsilon Eridani (K-Type)',
    shortName: 'K: Orange',
    starClass: 'K2V Orange Dwarf',
    temperatureK: 5080,
    subtitle: 'Warm amber starlight rich in Green, Red, and near-Infrared',
    starColorHex: '#ff9f43',
    lampTint: 0xffb86c,
    skyTint: 0x6e473b,
    emission: { uv: 32, blue: 46, green: 84, red: 100, ir: 72 },
    totalFlux: 0.98,
    overheatLimit: 195,
    durationSec: 16,
    targetBiomass: 100,
    flares: [{ time: 7.0, warnSec: 2.4, activeSec: 3.0, intensity: 3.1 }],
    introConceptId: 'infrared',
    idealHint: 'Capture abundant Red, Green & Infrared photons, and watch for the UV Solar Flare!',
  },
  {
    id: 'M',
    index: 2,
    name: 'Kepler-186 (M-Type Dwarf)',
    shortName: 'M: Kepler-186',
    starClass: 'M1V Red Dwarf',
    temperatureK: 3755,
    subtitle: 'Dim crimson starlight peaking in Infrared with fierce UV superflares',
    starColorHex: '#ff4d6d',
    lampTint: 0xff5e78,
    skyTint: 0x5c1f35,
    emission: { uv: 26, blue: 18, green: 36, red: 82, ir: 100 },
    totalFlux: 0.78,
    overheatLimit: 240,
    durationSec: 18,
    targetBiomass: 100,
    flares: [
      { time: 5.5, warnSec: 2.3, activeSec: 3.0, intensity: 3.8 },
      { time: 12.2, warnSec: 2.1, activeSec: 3.0, intensity: 4.2 },
    ],
    introConceptId: 'black_flora',
    idealHint: 'Light is scarce! Absorb nearly all Red, Infrared, Green & Blue (Pitch-Black flora) and shield flares!',
  },
  {
    id: 'F',
    index: 3,
    name: 'Procyon-A (F-Type Hot Star)',
    shortName: 'F: Hot Star',
    starClass: 'F5IV Blue-White Star',
    temperatureK: 6530,
    subtitle: 'Blazing blue-white starlight with intense UV radiation and heat',
    starColorHex: '#74d7ff',
    lampTint: 0xb5ecff,
    skyTint: 0x2a4f8f,
    emission: { uv: 68, blue: 100, green: 86, red: 52, ir: 20 },
    totalFlux: 1.38,
    overheatLimit: 175,
    durationSec: 18,
    targetBiomass: 100,
    flares: [
      { time: 4.8, warnSec: 2.2, activeSec: 3.2, intensity: 2.8 },
      { time: 11.6, warnSec: 2.0, activeSec: 3.4, intensity: 3.2 },
    ],
    introConceptId: 'photo_inhibition',
    idealHint: 'Keep UV Shielding high and reflect excess Blue/Green to prevent leaf overheating!',
  },
];

export const MISSION_MAP: Record<StarId, MissionConfig> = {
  G: MISSIONS[0],
  K: MISSIONS[1],
  M: MISSIONS[2],
  F: MISSIONS[3],
};

export const PIGMENT_PRESETS: PigmentPreset[] = [
  {
    id: 'emerald',
    name: 'Emerald',
    swatch: '#22c55e',
    curve: { uvShield: 35, blue: 85, green: 18, red: 85, ir: 15 },
  },
  {
    id: 'teal',
    name: 'Teal',
    swatch: '#14b8a6',
    curve: { uvShield: 72, blue: 30, green: 35, red: 88, ir: 50 },
  },
  {
    id: 'crimson',
    name: 'Crimson',
    swatch: '#e11d48',
    curve: { uvShield: 50, blue: 88, green: 85, red: 28, ir: 80 },
  },
  {
    id: 'black',
    name: 'Pitch-Black',
    swatch: '#1e1b2e',
    curve: { uvShield: 55, blue: 92, green: 92, red: 94, ir: 98 },
  },
];

export const CONCEPTS: Record<string, ConceptEntry> = {
  blackbody: {
    id: 'blackbody',
    tag: 'ASTROPHYSICS CONCEPT',
    title: 'Starlight & Blackbody Spectrum',
    body: 'Every star glows like a giant heated lamp! Hotter stars shine mostly Blue and UV light, while cooler stars shine mostly Red and Infrared light. The glowing curve on the graph shows how many photons of each color this star sends to your plant.',
    realWorld: 'Real astro-botanists use spectrographs on space telescopes to measure a host star’s spectrum before predicting what color alien forests might be.',
  },
  green_leaves: {
    id: 'green_leaves',
    tag: 'BOTANY CONCEPT',
    title: 'Why Are Earth Plants Green?',
    body: 'A leaf looks the color of the light it REFLECTS, not what it absorbs! Earth plants use chlorophyll to soak up Blue and Red sunlight while bouncing away excess Green light—so our eyes see green leaves.',
    realWorld: 'Too much absorbed energy at once can overheat a leaf’s cells, so reflecting some middle-spectrum light keeps plants safe under our bright Sun.',
  },
  infrared: {
    id: 'infrared',
    tag: 'EXOPLANET SCIENCE',
    title: 'Infrared Photons & Orange Dwarfs',
    body: 'Orange K-type stars are cooler than our Sun, so they emit lots of Red and invisible Infrared photons! Tuning your plant to absorb deeper Red and Infrared wavelengths unlocks energy that Earth chlorophyll misses.',
    realWorld: 'Some Earth bacteria already use bacteriochlorophyll to harvest near-infrared light in dim, shaded environments.',
  },
  uv_flare: {
    id: 'uv_flare',
    tag: 'HAZARD ALERT',
    title: 'UV Solar Flares & Photo-Damage',
    body: 'Active stars suddenly erupt with bursts of high-energy Ultraviolet (UV) light! Without a protective UV Shielding layer, UV photons break down leaf cells and scorch your specimen.',
    realWorld: 'Plants produce natural sunscreen pigments called flavonoids and anthocyanins to block harmful UV rays—just like you can activate with SHIELD SHIFT!',
  },
  black_flora: {
    id: 'black_flora',
    tag: 'KEPLER-186F DISCOVERY',
    title: 'Why Red Dwarf Plants May Be Pitch-Black!',
    body: 'Kepler-186 is a dim M-type Red Dwarf star! Photons are so scarce that alien leaves cannot afford to reflect any visible light. By absorbing Blue, Green, Red, AND Infrared, the leaves appear pitch-black or deep velvety crimson!',
    realWorld: 'NASA astrobiologists predict that planets orbiting M-dwarfs could host dark charcoal, black, or deep-red jungles adapted to harvest every single photon.',
  },
  photo_inhibition: {
    id: 'photo_inhibition',
    tag: 'STRESS MECHANISM',
    title: 'Too Much Light: Photo-Inhibition',
    body: 'Blazing F-type stars flood planets with intense Blue and UV energy! If your plant absorbs too much high-energy light at once, its photosynthetic machinery overheats (Photo-Inhibition) and slows growth.',
    realWorld: 'On sunny days, Earth leaves trigger non-photochemical quenching to safely vent excess light energy as gentle heat.',
  },
};

export function classifyLeafArchetype(curve: PigmentCurve): {
  archetype: PlantArchetype;
  name: string;
  hex: string;
} {
  const avgVis = (curve.blue + curve.green + curve.red) / 3;

  // Absorbing almost everything -> Pitch-Black (Infrared specialist)
  if (avgVis >= 74 && curve.ir >= 62) {
    return { archetype: 'black', name: 'Pitch-Black (Broadband IR)', hex: '#261c38' };
  }

  // Reflecting mostly Red while absorbing Blue/Green -> Crimson
  if (curve.red <= curve.blue - 14 && curve.red <= curve.green - 14) {
    return { archetype: 'crimson', name: 'Deep Crimson (Carotenoid)', hex: '#e11d48' };
  }

  // Reflecting Blue + Green while absorbing Red -> Teal
  if (curve.blue <= 58 && curve.green <= 58 && curve.red >= 52) {
    return { archetype: 'teal', name: 'Luminous Teal (Phycobilin)', hex: '#14b8a6' };
  }

  // Reflecting Green most -> Emerald
  if (curve.green <= curve.blue - 10 && curve.green <= curve.red - 10) {
    return { archetype: 'emerald', name: 'Emerald (Chlorophyll)', hex: '#22c55e' };
  }

  // Fallback by lowest reflected band
  if (avgVis >= 70) {
    return { archetype: 'black', name: 'Pitch-Black (Solar Sponge)', hex: '#261c38' };
  }
  if (curve.red <= curve.green && curve.red <= curve.blue) {
    return { archetype: 'crimson', name: 'Deep Crimson (Carotenoid)', hex: '#e11d48' };
  }
  if (curve.blue <= curve.green) {
    return { archetype: 'teal', name: 'Luminous Teal (Reflective)', hex: '#14b8a6' };
  }
  return { archetype: 'emerald', name: 'Emerald (Chlorophyll)', hex: '#22c55e' };
}

export function evaluateSpectrum(
  mission: MissionConfig,
  curve: PigmentCurve,
  flareActive: boolean,
  flareIntensity: number,
  shieldBoostActive: boolean
): EvaluationResult {
  // Effective UV shield (0..100). Active Shield Shift boosts protection to at least 95%!
  const effectiveUvShield = shieldBoostActive
    ? Math.max(96, curve.uvShield + 45)
    : curve.uvShield;

  // Heavy permanent UV sunscreen slightly dims visible transmission (up to 12%)
  const screenTransmission = 1 - (curve.uvShield / 100) * 0.12;

  const flux = mission.totalFlux * screenTransmission;

  // Per-band photon energy capture (IR photons carry slightly less energy per photon than blue, modeled realistically)
  const capBlue = mission.emission.blue * (curve.blue / 100) * 1.05 * flux;
  const capGreen = mission.emission.green * (curve.green / 100) * 0.98 * flux;
  const capRed = mission.emission.red * (curve.red / 100) * 0.92 * flux;
  const capIr = mission.emission.ir * (curve.ir / 100) * 0.78 * flux;

  const grossEnergy = capBlue + capGreen + capRed + capIr;

  // Metabolic cost of synthesizing dense broadband pigments
  const totalPigmentLoad = curve.blue + curve.green + curve.red + curve.ir;
  const metabolicCost = (totalPigmentLoad / 400) * 26;

  // Photo-inhibition / overheating when visible high-energy capture exceeds star's safe limit
  const highEnergyLoad = capBlue * 1.15 + capGreen * 1.0 + capRed * 0.7;
  const overheatExcess = Math.max(0, highEnergyLoad - mission.overheatLimit);
  const overheatPenalty = overheatExcess * 0.75;

  const netRaw = Math.max(0, grossEnergy - metabolicCost - overheatPenalty);

  // Convert netRaw into biomass % per second (tuned so a good setup reaches 100% in ~11-13s)
  const netEnergyRate = netRaw * 0.058;

  // UV photo-damage calculation
  const effectiveUvFlux = mission.emission.uv * (flareActive ? flareIntensity : 1.0);
  const uvBlockFactor = effectiveUvShield / 100;
  const unblockedUv = effectiveUvFlux * (1 - uvBlockFactor * 0.94);

  // Baseline safe UV threshold is 18; above that, leaves take damage
  const uvExcess = Math.max(0, unblockedUv - 18);
  const uvDamageRate = uvExcess * 0.34;

  let uvRiskLevel: EvaluationResult['uvRiskLevel'] = 'SAFE';
  if (uvDamageRate >= 12) uvRiskLevel = 'CRITICAL';
  else if (uvDamageRate >= 4) uvRiskLevel = 'HIGH';
  else if (uvDamageRate >= 0.8) uvRiskLevel = 'LOW';

  let heatStatus: EvaluationResult['heatStatus'] = 'OPTIMAL';
  if (overheatExcess > 16) heatStatus = 'OVERHEAT';
  else if (netEnergyRate < 5.2) heatStatus = 'SCARCE';

  const leaf = classifyLeafArchetype(curve);
  const efficiencyPct = Math.min(100, Math.round((netEnergyRate / 10.5) * 100));

  return {
    grossEnergy,
    metabolicCost,
    overheatPenalty,
    netEnergyRate,
    uvDamageRate,
    uvRiskLevel,
    heatStatus,
    archetype: leaf.archetype,
    leafColorName: leaf.name,
    leafHex: leaf.hex,
    efficiencyPct,
    bandCaptures: {
      blue: capBlue,
      green: capGreen,
      red: capRed,
      ir: capIr,
    },
  };
}
