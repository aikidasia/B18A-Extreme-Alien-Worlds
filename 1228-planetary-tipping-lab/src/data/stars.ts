import type { StarConfig, StarId } from '../types';

export const STARS: Record<StarId, StarConfig> = {
  g_star: {
    id: 'g_star',
    name: 'Sol-Type G-Star',
    shortName: 'G-Star',
    spectralClass: 'Yellow Dwarf',
    spriteKey: 'star_yellow',
    colorHex: '#ffd166',
    colorInt: 0xffd166,
    baseInsolationWm2: 1361,
    iceAlbedoShift: 0,
    unlockBadgesRequired: 0,
    description:
      'A steady yellow star like our Sun. Offers a clear habitable ridge between Snowball Earth and Runaway Venus.',
    defaultDials: {
      insolationPct: 100,
      iceAlbedoPct: 62,
      vaporOpacityPct: 55,
    },
  },
  m_star: {
    id: 'm_star',
    name: 'Proxima-Type M-Star',
    shortName: 'Red Dwarf',
    spectralClass: 'Red Dwarf',
    spriteKey: 'star_red',
    colorHex: '#ff6b57',
    colorInt: 0xff6b57,
    baseInsolationWm2: 1180,
    iceAlbedoShift: -0.09,
    unlockBadgesRequired: 2,
    description:
      'Red starlight carries more infrared energy, which ice absorbs more easily. Harder to freeze, but steam runaway arrives sooner!',
    defaultDials: {
      insolationPct: 112,
      iceAlbedoPct: 58,
      vaporOpacityPct: 56,
    },
  },
  a_star: {
    id: 'a_star',
    name: 'Vega-Type A-Star',
    shortName: 'Blue-White',
    spectralClass: 'Blue-White Star',
    spriteKey: 'star_blue',
    colorHex: '#7ce8ff',
    colorInt: 0x7ce8ff,
    baseInsolationWm2: 1560,
    iceAlbedoShift: 0.08,
    unlockBadgesRequired: 4,
    description:
      'Blazing blue-white light reflects fiercely off ice! The stability ridge is razor-thin between instant freeze and steam runaway.',
    defaultDials: {
      insolationPct: 88,
      iceAlbedoPct: 68,
      vaporOpacityPct: 52,
    },
  },
};

export const STAR_ORDER: StarId[] = ['g_star', 'm_star', 'a_star'];
