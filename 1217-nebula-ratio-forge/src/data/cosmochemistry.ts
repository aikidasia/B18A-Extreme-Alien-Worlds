import type {
  ConceptDef,
  LayerId,
  LayerInfo,
  MineralShare,
  MissionDef,
  PlanetPalette,
  PlanetRecipe,
  RatioParams,
  RegimeType,
  StarPreset,
  ZoneType,
} from '../types';

export const SOLAR_CO = 0.55;
export const CARBON_THRESHOLD_CO = 0.80;
export const SOLAR_MGSI = 1.05;

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function lerpColor(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return rgbToHex(lerp(r1, r2, t), lerp(g1, g2, t), lerp(b1, b2, t));
}

export function computePlanetRecipe(coRaw: number, mgsiRaw: number, zone: ZoneType): PlanetRecipe {
  const co = Math.round(clamp(coRaw, 0.30, 1.20) * 100) / 100;
  const mgsi = Math.round(clamp(mgsiRaw, 0.60, 1.60) * 100) / 100;
  const params: RatioParams = { co, mgsi, zone };

  let regime: RegimeType = 'silicate';
  if (co >= 0.85) {
    regime = 'carbon';
  } else if (co >= 0.75) {
    regime = 'transition';
  }

  // Carbon blend factor across the 0.72 -> 0.90 transition for smooth visual interpolation
  const carbonBlend = clamp((co - 0.72) / 0.18, 0, 1);
  // Olivine vs Pyroxene blend for Mg/Si (0.60 -> 1.60)
  const olivineBlend = clamp((mgsi - 0.75) / 0.70, 0, 1);

  // Calculate mineral shares & physical metrics
  const diamondThicknessKm =
    co < 0.76
      ? 0
      : Math.round(lerp(40, 1450, clamp((co - 0.76) / 0.42, 0, 1)) * lerp(1.12, 0.88, olivineBlend));

  const quartzPercent = Math.round(lerp(48, 2, carbonBlend) * lerp(1.22, 0.72, olivineBlend));
  const carbidePercent = Math.round(lerp(0, 56, carbonBlend) * lerp(1.15, 0.82, olivineBlend));
  const olivinePercent = Math.round(lerp(22, 68, olivineBlend) * (1 - carbonBlend * 0.88));
  const pyroxenePercent = Math.round(lerp(54, 14, olivineBlend) * (1 - carbonBlend * 0.88));

  const sparkleIntensity =
    regime === 'carbon'
      ? clamp(0.65 + (co - 0.85) * 1.0, 0.65, 1.0)
      : regime === 'transition'
        ? 0.45
        : clamp(0.22 + (1 - olivineBlend) * 0.18, 0.18, 0.42);

  // Build Planet Classification & Tagline
  let planetClass = 'Silicate Earth';
  let tagline = 'Oxygen-rich rock, quartz continents, and liquid water oceans.';

  if (regime === 'silicate') {
    if (zone === 'hot') {
      planetClass = mgsi >= 1.28 ? 'Scorched Olivine Lava World' : 'Molten Silicate Super-Earth';
      tagline = 'Too close to its star for oceans—rivers of glowing silicate lava coat its quartz crust.';
    } else if (mgsi >= 1.28) {
      planetClass = 'Olivine-Rich Tectonic Earth';
      tagline = 'Extra magnesium builds a soft, emerald-green olivine mantle that supercharges plate tectonics.';
    } else if (mgsi <= 0.85) {
      planetClass = 'Pyroxene-Rich Quartz World';
      tagline = 'Extra silicon packs the crust with shimmering quartz and a stiffer bronze pyroxene mantle.';
    } else {
      planetClass = 'Silicate Earth';
      tagline = 'Balanced like our Solar System—oxygen bonds with silicon to build quartz rock and blue oceans.';
    }
  } else if (regime === 'transition') {
    if (zone === 'hot') {
      planetClass = 'Scorched Hybrid Carbide World';
      tagline = 'Right on the 0.80 chemical tipping point—silicate lava collides with sparkling carbide ridges.';
    } else {
      planetClass = 'Hybrid Silicate-Carbide World';
      tagline = 'A rare cosmic crossroads where quartz cliffs border dark graphite shores and early diamond seams.';
    }
  } else {
    if (zone === 'hot') {
      planetClass = co >= 0.95 ? 'Scorched Diamond-Carbide World' : 'Hot Carbon Super-Earth';
      tagline = 'Like exoplanet 55 Cancri e: blistering graphite plains over a glittering kilometer-thick diamond mantle!';
    } else if (co >= 0.95) {
      planetClass = 'Diamond-Mantle Carbon World';
      tagline = 'Carbon steals all the oxygen! Expect tar lakes, silicon-carbide mountains, and a vast diamond mantle.';
    } else {
      planetClass = 'Graphite-Crust Carbon World';
      tagline = 'Past the 0.80 threshold—silicon bonds with carbon instead of oxygen, forging dark graphite continents.';
    }
  }

  // Compute cohesive palette contrasting Quartz-Red/Ochre Silicate Worlds with Diamond-Charcoal Carbon Worlds
  const silMantleOuter = lerpColor('#c95f3c', '#5fa66e', olivineBlend); // pyroxene ochre-red -> olivine emerald
  const silMantleInner = lerpColor('#f28b3b', '#8cd46c', olivineBlend * 0.45);
  const carbMantleOuter = '#7ee8fa'; // sparkling diamond cyan-white
  const carbMantleInner = '#d8f9ff';

  const palette: PlanetPalette = {
    atmosphere:
      zone === 'hot'
        ? lerpColor('#ff7b3b', '#ff4d6d', carbonBlend)
        : lerpColor('#4cc9f0', '#e0a94f', carbonBlend),
    surfaceBase:
      zone === 'hot'
        ? lerpColor('#6b2a1e', '#26232b', carbonBlend)
        : lerpColor('#c46d45', '#2a2d36', carbonBlend),
    surfaceAccent:
      zone === 'hot'
        ? lerpColor('#ff9138', '#45d1c6', carbonBlend)
        : lerpColor('#4f9d69', '#38a3a5', carbonBlend),
    surfaceLiquid:
      zone === 'hot'
        ? lerpColor('#ff5e1a', '#ff3b5c', carbonBlend)
        : lerpColor('#1d7ec2', '#1c1824', carbonBlend),
    crustOuter: lerpColor('#c85a3a', '#303642', carbonBlend),
    crustInner: lerpColor('#e08a58', '#2a9d8f', carbonBlend),
    crustVein: lerpColor('#ffd9b3', '#72efdd', carbonBlend),
    mantleOuter: lerpColor(silMantleOuter, carbMantleOuter, carbonBlend),
    mantleInner: lerpColor(silMantleInner, carbMantleInner, carbonBlend),
    mantleSparkle: lerpColor('#ffe79e', '#ffffff', carbonBlend),
    coreOuter: lerpColor('#ff8c2b', '#b892ff', carbonBlend),
    coreInner: lerpColor('#fff3b0', '#e0f7ff', carbonBlend),
    nebulaTint: carbonBlend < 0.45 ? 0xe07a45 : carbonBlend > 0.6 ? 0x38c9c9 : 0xd4a44a,
    starColor: carbonBlend < 0.45 ? 0xffe49e : carbonBlend > 0.6 ? 0x99f0ff : 0xffc978,
  };

  // Top 4 mineral breakdown for readout bar
  const minerals: MineralShare[] =
    regime === 'silicate'
      ? [
          { name: 'Olivine', formula: 'Mg₂SiO₄', percent: Math.max(12, olivinePercent), color: '#64c47a' },
          { name: 'Pyroxene', formula: 'MgSiO₃', percent: Math.max(12, pyroxenePercent), color: '#d97b4a' },
          { name: 'Quartz', formula: 'SiO₂', percent: Math.max(8, quartzPercent), color: '#f2b880' },
          { name: 'Iron Core', formula: 'Fe-Ni', percent: 24, color: '#ff9e4a' },
        ]
      : regime === 'transition'
        ? [
            { name: 'Silicon Carbide', formula: 'SiC', percent: Math.max(18, carbidePercent), color: '#38c9b9' },
            { name: 'Silicates', formula: 'MgSiO₃', percent: 30, color: '#d9884a' },
            { name: 'Diamond/Graphite', formula: 'C', percent: 26, color: '#a8f0ff' },
            { name: 'Iron-Carbide', formula: 'Fe₃C', percent: 22, color: '#c49bff' },
          ]
        : [
            { name: 'Diamond', formula: 'C (crystal)', percent: Math.round(lerp(28, 44, clamp((co - 0.85) / 0.35, 0, 1))), color: '#bdf7ff' },
            { name: 'Silicon Carbide', formula: 'SiC', percent: Math.max(16, carbidePercent - 18), color: '#2ec4b6' },
            { name: 'Graphite', formula: 'C (layers)', percent: 18, color: '#5c667a' },
            { name: 'Iron-Carbide', formula: 'Fe₃C', percent: 20, color: '#b892ff' },
          ];

  // Normalize mineral percentages to sum to 100
  const totalMin = minerals.reduce((acc, m) => acc + m.percent, 0);
  if (totalMin > 0) {
    let running = 0;
    for (let i = 0; i < minerals.length; i++) {
      if (i === minerals.length - 1) {
        minerals[i].percent = Math.max(5, 100 - running);
      } else {
        minerals[i].percent = Math.round((minerals[i].percent / totalMin) * 100);
        running += minerals[i].percent;
      }
    }
  }

  // Plain-language K-12 explanations for each cutaway layer
  const layers: Record<LayerId, LayerInfo> = buildLayerExplanations(params, regime, diamondThicknessKm);

  return {
    params,
    regime,
    planetClass,
    tagline,
    diamondThicknessKm,
    quartzPercent,
    carbidePercent,
    olivinePercent,
    pyroxenePercent,
    sparkleIntensity,
    palette,
    minerals,
    layers,
  };
}

function buildLayerExplanations(
  params: RatioParams,
  regime: RegimeType,
  diamondThicknessKm: number
): Record<LayerId, LayerInfo> {
  const { co, mgsi, zone } = params;

  const core: LayerInfo =
    regime === 'silicate'
      ? {
          id: 'core',
          title: 'Planetary Core',
          mineralHeadline: 'Iron-Nickel Alloy',
          formula: 'Fe · Ni',
          summary: 'A blazing-hot metallic ball at the planet’s center that powers a protective magnetic field.',
          whyItFormed:
            'Iron is heavy! While the young planet was molten, dense iron and nickel sank to the center like marbles in honey.',
          realWorldFact: 'Earth’s core is nearly as hot as the surface of the Sun (~5,500 °C).',
          badgeColor: '#ff9436',
        }
      : {
          id: 'core',
          title: 'Planetary Core',
          mineralHeadline: 'Iron-Carbide Core',
          formula: 'Fe₃C',
          summary: 'A dense metallic core infused with dissolved carbon, forming ultra-hard iron carbide.',
          whyItFormed:
            `With C/O at ${co.toFixed(2)}, extra carbon dissolves right into sinking molten iron during planet formation.`,
          realWorldFact: 'Iron carbide (cementite) is the same compound that makes high-carbon steel super strong!',
          badgeColor: '#b892ff',
        };

  const mantle: LayerInfo =
    regime === 'silicate'
      ? mgsi >= 1.25
        ? {
            id: 'mantle',
            title: 'Planetary Mantle',
            mineralHeadline: 'Olivine-Rich Peridotite',
            formula: 'Mg₂SiO₄',
            summary: 'A deep, glowing emerald-green rock layer that flows smoothly over millions of years.',
            whyItFormed:
              `High Mg/Si (${mgsi.toFixed(2)}) gives silicon plenty of magnesium partners to build Olivine instead of Pyroxene.`,
            realWorldFact: 'Gem-quality olivine is the August birthstone Peridot—and it helps continents drift!',
            badgeColor: '#64c47a',
          }
        : mgsi <= 0.85
          ? {
              id: 'mantle',
              title: 'Planetary Mantle',
              mineralHeadline: 'Pyroxene-Rich Silicate',
              formula: 'MgSiO₃',
              summary: 'A stiffer, bronze-ochre silicate rock mantle rich in chain-shaped silicon crystals.',
              whyItFormed:
                `Lower Mg/Si (${mgsi.toFixed(2)}) leaves less magnesium per silicon atom, favoring stiffer Pyroxene rock.`,
              realWorldFact: 'A stiffer mantle slows down plate tectonics, making giant long-lived volcanoes more common.',
              badgeColor: '#d97b4a',
            }
          : {
              id: 'mantle',
              title: 'Planetary Mantle',
              mineralHeadline: 'Balanced Silicate Mantle',
              formula: 'Mg₂SiO₄ + MgSiO₃',
              summary: 'A churning layer of hot magnesium-silicate rock, closely matching Earth’s own interior.',
              whyItFormed:
                `Oxygen outnumbers carbon (C/O = ${co.toFixed(2)}), so leftover oxygen bonds with silicon and magnesium.`,
              realWorldFact: 'Earth’s mantle makes up about 84% of our planet’s total volume!',
              badgeColor: '#e08b45',
            }
      : regime === 'transition'
        ? {
            id: 'mantle',
            title: 'Planetary Mantle',
            mineralHeadline: 'Hybrid Silicate & Diamond Seams',
            formula: 'MgSiO₃ + C',
            summary: `A rare mixed mantle where silicate rock is streaked with ~${diamondThicknessKm} km of diamond veins!`,
            whyItFormed:
              `Near C/O = 0.80, carbon and oxygen almost cancel out as CO gas—so both silicates and carbon crystals form.`,
            realWorldFact: 'Even a tiny 0.05 shift in a star’s C/O ratio can completely rewrite a planet’s geology.',
            badgeColor: '#6fd9d9',
          }
        : {
            id: 'mantle',
            title: 'Planetary Mantle',
            mineralHeadline: `Kilometer-Thick Diamond Layer`,
            formula: 'C (Diamond)',
            summary: `Crushing interior pressure squeezes pure carbon into a ~${diamondThicknessKm} km sparkling diamond mantle!`,
            whyItFormed:
              `Above C/O = 0.80, carbon locks up ALL oxygen as CO gas. Leftover carbon sinks and crystallizes into diamond.`,
            realWorldFact: 'Diamond conducts heat 5× better than copper, cooling carbon planets differently from Earth.',
            badgeColor: '#8ef0ff',
          };

  const crust: LayerInfo =
    regime === 'silicate'
      ? {
          id: 'crust',
          title: 'Planetary Crust',
          mineralHeadline: 'Quartz & Granite Rock',
          formula: 'SiO₂',
          summary: 'A bright terracotta-and-sandstone shell built from silicon-oxygen crystals like quartz and feldspar.',
          whyItFormed:
            'Because oxygen was abundant in the nebula, silicon easily bonded with oxygen to form lightweight silica rock.',
          realWorldFact: 'Most beach sand on Earth is made of tiny worn-down grains of quartz (SiO₂)!',
          badgeColor: '#e08a58',
        }
      : regime === 'transition'
        ? {
            id: 'crust',
            title: 'Planetary Crust',
            mineralHeadline: 'Quartz & Silicon-Carbide Mix',
            formula: 'SiO₂ + SiC',
            summary: 'Patchwork continents combining reddish quartz rock with dark, shimmering silicon-carbide ridges.',
            whyItFormed:
              'In the 0.75–0.85 transition zone, local pockets of oxygen and carbon create neighboring silicate and carbide rocks.',
            realWorldFact: 'Silicon carbide (Moissanite) is nearly as hard as diamond and sparkles with rainbow fire.',
            badgeColor: '#48b8a8',
          }
        : {
            id: 'crust',
            title: 'Planetary Crust',
            mineralHeadline: 'Graphite & Silicon Carbide',
            formula: 'C + SiC',
            summary: 'A sleek charcoal-black crust of slippery graphite sheets reinforced by iridescent silicon-carbide stone.',
            whyItFormed:
              'Without spare oxygen, silicon bonds directly with carbon to form SiC, topped by pure carbon graphite!',
            realWorldFact: 'Graphite is the same carbon mineral inside a wooden pencil—here it forms entire mountain ranges!',
            badgeColor: '#38c9b9',
          };

  const surface: LayerInfo =
    zone === 'hot'
      ? regime === 'silicate'
        ? {
            id: 'surface',
            title: 'Surface & Skies',
            mineralHeadline: 'Molten Lava Oceans',
            formula: 'SiO₂ (liquid)',
            summary: 'Scorched at ~1,200 K! Any water boiled away long ago, leaving glowing rivers of melted silicate rock.',
            whyItFormed:
              'Orbiting close to its host star keeps the surface hotter than a volcano—too hot for liquid water.',
            realWorldFact: 'Exoplanet Kepler-10b orbits so close to its star that its day-side is a permanent lava ocean.',
            badgeColor: '#ff6b35',
          }
        : {
            id: 'surface',
            title: 'Surface & Skies',
            mineralHeadline: 'Incandescent Graphite Plains',
            formula: 'C + CO',
            summary: 'Blistering charcoal plains glowing with hot fissures under a hazy carbon-monoxide sky.',
            whyItFormed:
              'Extreme stellar heat bakes away tar lakes, leaving heat-resistant graphite and silicon carbide behind.',
            realWorldFact: 'Super-Earth 55 Cancri e orbits in just 18 hours and was a famous candidate for a carbon world!',
            badgeColor: '#ff5c77',
          }
      : regime === 'silicate'
        ? {
            id: 'surface',
            title: 'Surface & Hydrosphere',
            mineralHeadline: 'Liquid Water Oceans',
            formula: 'H₂O',
            summary: 'Cool habitable temperatures (~300 K) allow oxygen and hydrogen to pool into sparkling blue oceans.',
            whyItFormed:
              'Spare oxygen bonded with hydrogen to make abundant water vapor, which rained down into oceans!',
            realWorldFact: 'Earth’s oceans cover 71% of the surface and make our world uniquely hospitable for life.',
            badgeColor: '#38a3f1',
          }
        : {
            id: 'surface',
            title: 'Surface & Hydrosphere',
            mineralHeadline: 'Hydrocarbon & Tar Lakes',
            formula: 'CH₄ · CₙHₘ',
            summary: 'Instead of water, dark oily lakes of methane and liquid tar shimmer under golden smog clouds!',
            whyItFormed:
              'Because carbon stole all the oxygen, hydrogen had to bond with carbon—forming hydrocarbons instead of H₂O.',
            realWorldFact: 'Saturn’s moon Titan already has real liquid methane lakes—carbon planets scale that up planet-wide!',
            badgeColor: '#d99b38',
          };

  return { core, mantle, crust, surface };
}

export const MISSIONS: MissionDef[] = [
  {
    id: 'm1_silicate_earth',
    number: 1,
    title: 'Forge a Silicate Earth',
    shortGoal: 'C/O 0.45–0.65 · Mg/Si 0.95–1.20 · Habitable',
    brief:
      'Match our Sun’s recipe! Tune your nebula to oxygen-rich Solar ratios in the Habitable Zone to condense quartz continents and blue water oceans.',
    hint: 'Aim near the Sun’s notch: C/O ≈ 0.55, Mg/Si ≈ 1.05, Habitable Zone.',
    rewardPoints: 100,
    check: (p) => p.co >= 0.45 && p.co <= 0.65 && p.mgsi >= 0.95 && p.mgsi <= 1.20 && p.zone === 'habitable',
  },
  {
    id: 'm2_carbon_threshold',
    number: 2,
    title: 'Cross the Carbon Threshold',
    shortGoal: 'C/O ≥ 0.85 (Carbon World)',
    brief:
      'Push Carbon past the 0.80 tipping point! Starve silicon of oxygen so the nebula forges silicon-carbide stone and graphite crust.',
    hint: 'Slide C/O to 0.85 or higher, then press Synthesize Planet.',
    rewardPoints: 150,
    unlockTool: 'spectrum',
    unlockLabel: 'Stellar Spectrum Analyzer',
    check: (p) => p.co >= 0.85,
  },
  {
    id: 'm3_diamond_mantle',
    number: 3,
    title: 'Build a Diamond-Mantle World',
    shortGoal: 'C/O ≥ 0.96 · Mg/Si 0.70–1.10 · Habitable',
    brief:
      'Synthesize a cool carbon-rich world with hydrocarbon tar lakes and a massive, kilometer-thick sparkling diamond mantle.',
    hint: 'Set C/O ≥ 0.96, Mg/Si between 0.70 and 1.10, and Habitable Zone.',
    rewardPoints: 200,
    unlockTool: 'phase',
    unlockLabel: 'Mineral Phase Diagram',
    check: (p) => p.co >= 0.96 && p.mgsi >= 0.70 && p.mgsi <= 1.10 && p.zone === 'habitable',
  },
  {
    id: 'm4_cancri_e',
    number: 4,
    title: 'Match Exoplanet 55 Cancri e',
    shortGoal: 'C/O 0.86–1.12 · Mg/Si 0.80–1.25 · Inner Hot',
    brief:
      'Recreate the famous scorching super-Earth candidate 55 Cancri e! Use carbon-rich ratios in the Inner Hot Zone.',
    hint: 'Switch to Inner Hot Zone (1200 K), C/O ≈ 0.95–1.05, Mg/Si ≈ 1.00. Tip: check your Spectrum Analyzer presets!',
    rewardPoints: 250,
    check: (p) => p.co >= 0.86 && p.co <= 1.12 && p.mgsi >= 0.80 && p.mgsi <= 1.25 && p.zone === 'hot',
  },
  {
    id: 'm5_olivine_superearth',
    number: 5,
    title: 'Olivine Tectonic Super-Earth',
    shortGoal: 'C/O 0.35–0.60 · Mg/Si ≥ 1.35 · Habitable',
    brief:
      'Engineer an oxygen-rich ocean world packed with soft, emerald-green Olivine in its mantle to supercharge plate tectonics!',
    hint: 'Lower C/O to 0.35–0.60, boost Mg/Si to 1.35+, and keep Habitable Zone.',
    rewardPoints: 300,
    check: (p) => p.co >= 0.35 && p.co <= 0.60 && p.mgsi >= 1.35 && p.zone === 'habitable',
  },
];

export const CONCEPTS: Record<string, ConceptDef> = {
  silicate_basics: {
    id: 'silicate_basics',
    title: 'Why Earth Is Made of Silicate Rock',
    tag: 'OXYGEN-RICH CHEMISTRY (C/O < 0.75)',
    plainDefinition:
      'A "silicate" is any rock built from Silicon (Si) and Oxygen (O)—like beach sand (Quartz) and volcanic basalt.',
    howItWorks:
      'Our Sun has almost twice as much Oxygen as Carbon (C/O ≈ 0.55). Carbon grabs some oxygen to make CO gas, leaving tons of leftover oxygen to build quartz rock and liquid water (H₂O)!',
    kitchenAnalogy:
      'Think of Oxygen as flour and Carbon as cocoa: with plenty of extra flour left over, you can still bake a whole loaf of quartz crust!',
  },
  carbon_threshold: {
    id: 'carbon_threshold',
    title: 'You Crossed the 0.80 Carbon Threshold!',
    tag: 'NEW PHASE: CARBON PLANETS',
    plainDefinition:
      'When a star’s C/O ratio passes 0.80, Carbon outcompetes Silicon for Oxygen—completely flipping what planets are made of.',
    howItWorks:
      'Carbon and Oxygen bond tightly into Carbon Monoxide (CO) gas first. With ZERO oxygen left for silicon, silicon bonds with carbon to make Silicon Carbide (SiC), while extra carbon forms graphite crust and crushes into a sparkling DIAMOND mantle!',
    kitchenAnalogy:
      'It’s like a game of musical chairs: Carbon grabs every Oxygen chair first, so Silicon has to pair up with leftover Carbon instead.',
  },
  transition_zone: {
    id: 'transition_zone',
    title: 'The Cosmic Tipping Point (0.75–0.85)',
    tag: 'HYBRID TRANSITION ZONE',
    plainDefinition:
      'Between C/O 0.75 and 0.85, a nebula sits right on the razor’s edge between Earth-like worlds and Carbon worlds.',
    howItWorks:
      'Small temperature pockets decide whether local dust condenses into reddish quartz rock or dark silicon-carbide crystals, creating striped hybrid worlds.',
    kitchenAnalogy:
      'Like freezing rain right at 0 °C—just a tiny nudge tips the entire world from icy crust to liquid!',
  },
  mgsi_balance: {
    id: 'mgsi_balance',
    title: 'Mg/Si Ratio: Olivine vs. Pyroxene',
    tag: 'MANTLE MINERALOGY',
    plainDefinition:
      'The Mg/Si ratio compares Magnesium (Mg) to Silicon (Si) atoms, controlling how easily a planet’s mantle flows.',
    howItWorks:
      'High Mg/Si (> 1.25) builds soft emerald-green Olivine, which helps plate tectonics recycle carbon and stabilize climate. Low Mg/Si (< 0.85) builds stiffer bronze Pyroxene rock.',
    kitchenAnalogy:
      'Olivine flows like warm taffy inside the planet, while Pyroxene bends more like chilled modeling clay.',
  },
  tool_spectrum: {
    id: 'tool_spectrum',
    title: 'Unlocked: Stellar Spectrum Analyzer!',
    tag: 'REAL-WORLD ASTRONOMY TOOL',
    plainDefinition:
      'A spectrograph splits starlight into a rainbow so astronomers can read a star’s chemical recipe from light-years away.',
    howItWorks:
      'Every element (C, O, Mg, Si) absorbs its own unique dark barcode lines in starlight. Deeper lines mean more of that element—letting scientists predict unseen planet interiors!',
    kitchenAnalogy:
      'Every element leaves a distinct barcode on starlight, just like scanning items at a grocery store.',
  },
  tool_phase: {
    id: 'tool_phase',
    title: 'Unlocked: Mineral Phase Diagram!',
    tag: 'REAL-WORLD COSMOCHEMISTRY MAP',
    plainDefinition:
      'A Phase Diagram is a scientific map showing which rock minerals form at every combination of C/O and Mg/Si.',
    howItWorks:
      'Geologists and planetary scientists plot C/O on the horizontal axis and Mg/Si on the vertical axis. Tap anywhere on the diagram to jump straight to that star’s recipe!',
    kitchenAnalogy:
      'Think of it like a weather map, except instead of rain and snow, it predicts Quartz, Olivine, or Diamond!',
  },
};

export const STAR_PRESETS: StarPreset[] = [
  {
    id: 'sun',
    name: 'The Sun (Sol)',
    constellation: 'Our Solar System',
    co: 0.55,
    mgsi: 1.05,
    zone: 'habitable',
    note: 'Oxygen-rich G-type star—the benchmark recipe for silicate rocky worlds like Earth and Mars.',
  },
  {
    id: 'cancri55',
    name: '55 Cancri A',
    constellation: 'Cancer (41 light-years)',
    co: 0.98,
    mgsi: 1.02,
    zone: 'hot',
    note: 'Hosts scorching super-Earth 55 Cancri e—a famous early candidate for a diamond-mantle carbon planet!',
  },
  {
    id: 'hd19994',
    name: 'HD 19994',
    constellation: 'Cetus (73 light-years)',
    co: 0.82,
    mgsi: 0.94,
    zone: 'habitable',
    note: 'Right near the 0.80 transition threshold where hybrid silicate-carbide planets could condense.',
  },
  {
    id: 'kepler10',
    name: 'Kepler-10',
    constellation: 'Draco (608 light-years)',
    co: 0.48,
    mgsi: 1.38,
    zone: 'habitable',
    note: 'High Mg/Si oxygen-rich star—ideal for forging olivine-rich rocky worlds with active mantles.',
  },
];

export interface TutorialStepDef {
  id: number;
  title: string;
  body: string;
  targetSelector: string;
  actionHint: string;
}

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    id: 0,
    title: 'Welcome to Nebula Ratio Forge!',
    body: 'Planets are built from the same gas cloud (nebula) as their star. By tuning just two chemical ratios—Carbon-to-Oxygen (C/O) and Magnesium-to-Silicon (Mg/Si)—you decide whether a star forges an Earth-like quartz world or a sparkling diamond planet!',
    targetSelector: '#planet-stage-hint',
    actionHint: 'Click Next to learn your Lab Mixer controls.',
  },
  {
    id: 1,
    title: 'Step 1: Dial the C/O Ratio',
    body: 'This slider sets Carbon divided by Oxygen. Below 0.80 (like our Sun at 0.55), extra oxygen builds quartz rock and water oceans. Above 0.80, carbon steals all the oxygen—forming graphite crusts and diamond mantles!',
    targetSelector: '#co-control-box',
    actionHint: 'Try sliding C/O now, or click Next.',
  },
  {
    id: 2,
    title: 'Step 2: Tune Mg/Si & Zone',
    body: 'Mg/Si balances emerald Olivine (high) vs. bronze Pyroxene (low) inside the mantle. The Condensation Zone switches between cool Habitable oceans/tar lakes and scorching Inner Hot lava worlds.',
    targetSelector: '#mgsi-control-box',
    actionHint: 'Click Next to see how to inspect planet layers.',
  },
  {
    id: 3,
    title: 'Step 3: Inspect Layers & Synthesize!',
    body: 'Tap any layer on the cutaway planet (or the layer buttons below it) to learn what minerals formed and why. When your ratios match the top Mission goal, hit "Synthesize Planet" to lock it in!',
    targetSelector: '#btn-synthesize',
    actionHint: 'Ready? Click Start Forging!',
  },
];
