import { PlanetClass, PlanetData, StarSystem, StarType } from '../types';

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

function makePlanet(
  starId: string,
  starName: string,
  letter: string,
  trueClass: PlanetClass,
  orbitRadiusNorm: number,
  hzInner: number,
  hzOuter: number,
  dustLevel: number,
  rng: () => number
): PlanetData {
  const inHabitableZone =
    orbitRadiusNorm >= hzInner - 0.03 && orbitRadiusNorm <= hzOuter + 0.03;

  let radiusEarth = 1.0;
  let tempK = 288;
  let isRocky = true;
  let o2Depth = 0.05;
  let h2oDepth = 0.05;
  let ch4Depth = 0.04;
  let co2Depth = 0.08;
  let hintText = '';

  if (trueClass === 'earth2') {
    radiusEarth = +(0.86 + rng() * 0.48).toFixed(2);
    tempK = Math.round(268 + rng() * 40);
    isRocky = true;
    o2Depth = +(0.58 + rng() * 0.34).toFixed(2);
    h2oDepth = +(0.62 + rng() * 0.32).toFixed(2);
    ch4Depth = +(0.42 + rng() * 0.36).toFixed(2);
    co2Depth = +(0.18 + rng() * 0.16).toFixed(2);
    hintText =
      'Rocky size, temperate water-friendly temperature, and strong O₂ + H₂O + CH₄ biosignature dips!';
  } else if (trueClass === 'barren') {
    radiusEarth = +(0.52 + rng() * 0.85).toFixed(2);
    tempK = inHabitableZone
      ? Math.round(205 + rng() * 35)
      : orbitRadiusNorm < hzInner
      ? Math.round(415 + rng() * 95)
      : Math.round(115 + rng() * 85);
    isRocky = true;
    o2Depth = +(0.02 + rng() * 0.06).toFixed(2);
    h2oDepth = +(0.02 + rng() * 0.08).toFixed(2);
    ch4Depth = +(0.01 + rng() * 0.05).toFixed(2);
    co2Depth = +(0.04 + rng() * 0.10).toFixed(2);
    hintText =
      'Rocky world, but the spectrum is nearly flat — almost no Oxygen, Water, or Methane atmosphere.';
  } else if (trueClass === 'greenhouse') {
    radiusEarth = +(0.88 + rng() * 0.56).toFixed(2);
    tempK = Math.round(625 + rng() * 155);
    isRocky = true;
    o2Depth = +(0.03 + rng() * 0.07).toFixed(2);
    h2oDepth = +(0.06 + rng() * 0.12).toFixed(2);
    ch4Depth = +(0.04 + rng() * 0.08).toFixed(2);
    co2Depth = +(0.72 + rng() * 0.24).toFixed(2);
    hintText =
      'Rocky planet trapped in scorching heat (600+ K) under thick CO₂ clouds, with no O₂ biosignature.';
  } else {
    radiusEarth = +(4.8 + rng() * 6.8).toFixed(1);
    tempK = Math.round(130 + rng() * 210);
    isRocky = false;
    o2Depth = +(0.02 + rng() * 0.05).toFixed(2);
    h2oDepth = +(0.18 + rng() * 0.22).toFixed(2);
    ch4Depth = +(0.55 + rng() * 0.35).toFixed(2);
    co2Depth = +(0.10 + rng() * 0.12).toFixed(2);
    hintText =
      'Huge non-rocky radius (4+ Earth radii) with a thick methane-rich gas envelope — a Gas Giant.';
  }

  const orbitAU = +(
    0.25 +
    orbitRadiusNorm * orbitRadiusNorm * 2.4
  ).toFixed(2);

  const minSnrToReveal = Math.round(
    (trueClass === 'gas_giant' ? 18 : 28) + dustLevel * 24 + rng() * 10
  );

  return {
    id: `${starId}_${letter}`,
    name: `${starName} ${letter}`,
    trueClass,
    classifiedAs: null,
    classificationCorrect: null,
    orbitAU,
    orbitRadiusNorm,
    orbitAngle: rng() * Math.PI * 2,
    orbitSpeed: (0.14 + (1 - orbitRadiusNorm) * 0.22) * (rng() > 0.5 ? 1 : -1),
    inHabitableZone,
    radiusEarth,
    tempK,
    isRocky,
    o2Depth,
    h2oDepth,
    ch4Depth,
    co2Depth,
    discovered: false,
    spectraScanned: false,
    spectraSnr: 0,
    minSnrToReveal,
    hintText,
  };
}

interface FeaturedStarSeed {
  name: string;
  catalogId: string;
  type: StarType;
  distanceLy: number;
  sectorAngle: number;
  luminosity: number;
  dustLevel: number;
  planetClasses: PlanetClass[];
}

const FEATURED_STARS: FeaturedStarSeed[] = [
  {
    name: 'Tau Ceti',
    catalogId: 'HD 10700',
    type: 'G',
    distanceLy: 11.9,
    sectorAngle: 24,
    luminosity: 0.52,
    dustLevel: 0.0,
    planetClasses: ['earth2', 'barren'],
  },
  {
    name: 'Eta Cassiopeiae A',
    catalogId: 'HD 4614',
    type: 'G',
    distanceLy: 19.3,
    sectorAngle: 38,
    luminosity: 1.23,
    dustLevel: 0.0,
    planetClasses: ['greenhouse', 'gas_giant'],
  },
  {
    name: 'Delta Pavonis',
    catalogId: 'HD 190248',
    type: 'G',
    distanceLy: 19.9,
    sectorAngle: 52,
    luminosity: 1.22,
    dustLevel: 0.1,
    planetClasses: ['earth2'],
  },
  {
    name: '82 Eridani',
    catalogId: 'HD 20794',
    type: 'G',
    distanceLy: 19.7,
    sectorAngle: 64,
    luminosity: 0.66,
    dustLevel: 0.12,
    planetClasses: ['earth2', 'barren'],
  },
  {
    name: 'Epsilon Eridani',
    catalogId: 'HD 22049',
    type: 'K',
    distanceLy: 10.5,
    sectorAngle: 78,
    luminosity: 0.34,
    dustLevel: 0.28,
    planetClasses: ['barren', 'gas_giant'],
  },
  {
    name: 'Beta Hydri',
    catalogId: 'HD 2151',
    type: 'G',
    distanceLy: 24.3,
    sectorAngle: 102,
    luminosity: 3.49,
    dustLevel: 0.32,
    planetClasses: ['earth2', 'greenhouse'],
  },
  {
    name: 'Sigma Draconis',
    catalogId: 'HD 185144',
    type: 'K',
    distanceLy: 18.8,
    sectorAngle: 126,
    luminosity: 0.41,
    dustLevel: 0.42,
    planetClasses: ['earth2'],
  },
  {
    name: 'Zeta Tucanae',
    catalogId: 'HD 1581',
    type: 'G',
    distanceLy: 28.0,
    sectorAngle: 145,
    luminosity: 1.26,
    dustLevel: 0.55,
    planetClasses: ['earth2', 'gas_giant'],
  },
  {
    name: '61 Virginis',
    catalogId: 'HD 115617',
    type: 'G',
    distanceLy: 27.9,
    sectorAngle: 162,
    luminosity: 0.83,
    dustLevel: 0.48,
    planetClasses: ['greenhouse', 'earth2'],
  },
  {
    name: 'Alpha Centauri A',
    catalogId: 'HD 128620',
    type: 'G',
    distanceLy: 4.37,
    sectorAngle: 178,
    luminosity: 1.52,
    dustLevel: 0.22,
    planetClasses: ['earth2'],
  },
  {
    name: 'Proxima Centauri',
    catalogId: 'GJ 551',
    type: 'M',
    distanceLy: 4.24,
    sectorAngle: 181,
    luminosity: 0.002,
    dustLevel: 0.18,
    planetClasses: ['barren'],
  },
  {
    name: 'Beta Comae Berenices',
    catalogId: 'HD 114710',
    type: 'G',
    distanceLy: 29.8,
    sectorAngle: 205,
    luminosity: 1.36,
    dustLevel: 0.62,
    planetClasses: ['earth2', 'barren'],
  },
];

const CONSTELLATIONS = [
  'Lyrae',
  'Cygni',
  'Aquilae',
  'Ceti',
  'Draconis',
  'Eridani',
  'Tucanae',
  'Pavonis',
  'Hydri',
  'Virginis',
  'Bootis',
  'Persei',
  'Aurigae',
  'Orionis',
  'Cassiop.',
  'Carinae',
  'Velae',
  'Crucis',
];

const GREEK = [
  'Alpha',
  'Beta',
  'Gamma',
  'Delta',
  'Epsilon',
  'Zeta',
  'Eta',
  'Theta',
  'Iota',
  'Kappa',
  'Lambda',
  'Nu',
  'Xi',
  'Omicron',
  'Pi',
  'Rho',
  'Sigma',
  'Upsilon',
];

export function generateStarCatalog(): StarSystem[] {
  const rng = mulberry32(204206);
  const stars: StarSystem[] = [];

  const createSystem = (
    index: number,
    name: string,
    catalogId: string,
    type: StarType,
    distanceLy: number,
    sectorAngle: number,
    luminosity: number,
    dustLevel: number,
    planetClasses: PlanetClass[]
  ): StarSystem => {
    const id = `star_${index + 1}`;
    const hzInnerNorm = type === 'G' ? 0.44 : type === 'K' ? 0.36 : 0.28;
    const hzOuterNorm = type === 'G' ? 0.66 : type === 'K' ? 0.54 : 0.42;
    const letters = ['b', 'c', 'd'];

    const planets = planetClasses.map((pClass, pIdx) => {
      let orbitNorm: number;
      if (pClass === 'earth2') {
        orbitNorm = hzInnerNorm + 0.04 + rng() * (hzOuterNorm - hzInnerNorm - 0.08);
      } else if (pClass === 'greenhouse') {
        orbitNorm = Math.max(0.24, hzInnerNorm - 0.08 + rng() * 0.12);
      } else if (pClass === 'gas_giant') {
        orbitNorm = Math.min(0.84, hzOuterNorm + 0.08 + rng() * 0.14);
      } else {
        orbitNorm =
          pIdx === 0
            ? Math.max(0.24, hzInnerNorm - 0.06 + rng() * 0.18)
            : Math.min(0.82, hzOuterNorm + 0.04 + rng() * 0.16);
      }
      return makePlanet(
        id,
        name,
        letters[pIdx],
        pClass,
        +orbitNorm.toFixed(3),
        hzInnerNorm,
        hzOuterNorm,
        dustLevel,
        rng
      );
    });

    return {
      id,
      name,
      catalogId,
      type,
      distanceLy: +distanceLy.toFixed(1),
      sectorAngle: Math.round(sectorAngle) % 360,
      luminosity: +luminosity.toFixed(2),
      dustLevel: +dustLevel.toFixed(2),
      hzInnerNorm,
      hzOuterNorm,
      status: 'unscanned',
      coronagraphDeployed: false,
      exposureSnr: 0,
      planets,
    };
  };

  FEATURED_STARS.forEach((seed, idx) => {
    stars.push(
      createSystem(
        idx,
        seed.name,
        seed.catalogId,
        seed.type,
        seed.distanceLy,
        seed.sectorAngle,
        seed.luminosity,
        seed.dustLevel,
        seed.planetClasses
      )
    );
  });

  // Generate remaining 88 stars to reach 100 nearby targets
  let earth2Count = stars.reduce(
    (acc, s) => acc + s.planets.filter((p) => p.trueClass === 'earth2').length,
    0
  );

  for (let i = FEATURED_STARS.length; i < 100; i++) {
    const roll = rng();
    const type: StarType = roll < 0.56 ? 'G' : roll < 0.84 ? 'K' : 'M';
    const distanceLy = 12 + (i / 100) * 48 + rng() * 14;
    const sectorAngle = (i * 37.5 + rng() * 25) % 360;
    const luminosity =
      type === 'G'
        ? 0.65 + rng() * 0.95
        : type === 'K'
        ? 0.18 + rng() * 0.35
        : 0.01 + rng() * 0.07;
    const dustLevel = Math.min(0.85, 0.12 + rng() * 0.68);

    const numPlanets = rng() < 0.58 ? 1 : 2;
    const planetClasses: PlanetClass[] = [];

    // Ensure roughly 34-38 Earth 2.0 candidates across the 100-star catalog, mostly around G and K stars
    const earthChance = type === 'G' ? 0.44 : type === 'K' ? 0.28 : 0.08;
    const wantsEarth2 = earth2Count < 38 && rng() < earthChance;

    if (wantsEarth2) {
      planetClasses.push('earth2');
      earth2Count++;
    }

    const others: PlanetClass[] = ['barren', 'greenhouse', 'gas_giant'];
    while (planetClasses.length < numPlanets) {
      const pick = others[Math.floor(rng() * others.length)];
      if (!planetClasses.includes(pick)) {
        planetClasses.push(pick);
      } else {
        planetClasses.push('barren');
      }
    }

    const greek = GREEK[i % GREEK.length];
    const constellation = CONSTELLATIONS[(i * 3 + Math.floor(i / 18)) % CONSTELLATIONS.length];
    const suffix = i >= 36 ? ` ${Math.floor(i / 18)}` : '';
    const name = `${greek} ${constellation}${suffix}`;
    const catalogId = `HWO-${String(1000 + i * 17).slice(0, 4)}`;

    stars.push(
      createSystem(
        i,
        name,
        catalogId,
        type,
        distanceLy,
        sectorAngle,
        luminosity,
        dustLevel,
        planetClasses
      )
    );
  }

  return stars;
}
