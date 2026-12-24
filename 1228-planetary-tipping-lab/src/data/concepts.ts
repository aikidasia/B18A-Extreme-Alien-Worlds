import type { ConceptEntry } from '../types';

export const CONCEPTS: Record<string, ConceptEntry> = {
  albedo: {
    id: 'albedo',
    title: 'Albedo (Surface Reflectivity)',
    tag: 'Physics Term',
    summary:
      'Albedo is how much sunlight a surface bounces straight back into space. Dark ocean water absorbs most sunlight (low albedo), while bright white ice acts like a giant mirror (high albedo).',
    realWorld:
      'Everyday example: Wearing a white shirt on a sunny day keeps you cooler than a black shirt — glaciers do the exact same thing for an entire planet!',
  },
  greenhouse: {
    id: 'greenhouse',
    title: 'Water-Vapor Greenhouse Effect',
    tag: 'Physics Term',
    summary:
      'Sunlight warms a planet’s oceans, which radiate invisible heat (infrared) back toward space. Water vapor acts like a thermal blanket, trapping some of that outgoing heat and warming the surface.',
    realWorld:
      'Earth’s mild greenhouse keeps our oceans liquid instead of frozen at -18°C — but too much steam turns the blanket into a furnace.',
  },
  positive_feedback: {
    id: 'positive_feedback',
    title: 'Positive Feedback Loop',
    tag: 'Core Mechanism',
    summary:
      'In physics, "positive" feedback doesn’t mean good — it means a change amplifies itself! Cooling grows more ice, which reflects more sunlight, causing even faster cooling. Heating boils more steam, trapping more heat, causing even faster heating.',
    realWorld:
      'Think of a microphone held too close to a speaker: a tiny sound loops louder and louder until it squeals.',
  },
  snowball_tipping: {
    id: 'snowball_tipping',
    title: 'Tipping Point: Snowball Earth',
    tag: 'Outer Cliff',
    summary:
      'Once glaciers creep past the mid-latitudes, bright ice reflects so much sunlight that the planet plunges uncontrollably into a global deep freeze. Notice how hard it is to melt back out!',
    realWorld:
      'Geologists found ancient glacier marks near Earth’s equator from ~700 million years ago — evidence of real Snowball Earth episodes!',
  },
  venus_tipping: {
    id: 'venus_tipping',
    title: 'Tipping Point: Runaway Venus',
    tag: 'Inner Cliff',
    summary:
      'When oceans heat past the boiling cliff, thick water vapor floods the sky and blocks heat from escaping to space. Even steady sunlight now pushes temperatures sky-high.',
    realWorld:
      'Scientists think young Venus may once have had shallow oceans before a runaway greenhouse boiled them completely away.',
  },
  habitable_ridge: {
    id: 'habitable_ridge',
    title: 'The Habitable Stability Ridge',
    tag: 'Discovery',
    summary:
      'Between the freezing ice cliff and the boiling steam cliff lies a narrow zone where incoming sunlight balances outgoing heat, keeping liquid water stable across the surface.',
    realWorld:
      'Astronomers search exoplanets inside this "Goldilocks Zone" around distant stars to find worlds where life could thrive.',
  },
};
