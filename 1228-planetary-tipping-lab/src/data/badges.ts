import type { BadgeDef } from '../types';

export const BADGES: BadgeDef[] = [
  {
    id: 'ridge_walker',
    title: 'Ridge Walker',
    description: 'Hold liquid water in the Habitable Zone (0°C to 45°C) for 8 continuous seconds.',
    icon: '🌊',
  },
  {
    id: 'snowball_explorer',
    title: 'Snowball Explorer',
    description: 'Trigger a Runaway Snowball Earth freeze below -35°C.',
    icon: '❄️',
  },
  {
    id: 'venus_explorer',
    title: 'Venus Explorer',
    description: 'Trigger a Runaway Venus steam cascade above +95°C.',
    icon: '🔥',
  },
  {
    id: 'outer_cliff',
    title: 'Outer Cliff Mapper',
    description: 'Log a scientific data point near the Freezing Tipping Cliff (-10°C to +4°C).',
    icon: '📉',
  },
  {
    id: 'inner_cliff',
    title: 'Inner Cliff Mapper',
    description: 'Log a scientific data point near the Boiling Tipping Cliff (+36°C to +62°C).',
    icon: '📈',
  },
  {
    id: 'multi_star',
    title: 'Multi-Star Physicist',
    description: 'Stabilize a habitable ocean world around all 3 star types.',
    icon: '⭐',
  },
];
