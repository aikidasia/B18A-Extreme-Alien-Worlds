import type { BuilderContract, ConceptEntry, TutorialStep } from '../types';
import { MERCURY_ORBIT_AU } from './systems';

export const CONCEPTS: Record<string, ConceptEntry> = {
  peas_in_a_pod: {
    id: 'peas_in_a_pod',
    title: 'Peas in a Pod',
    badge: 'Core Discovery',
    plainDefinition:
      'Astronomers using the Kepler space telescope noticed a surprising rule: in most multi-planet systems, neighboring planets are nearly the same size and evenly spaced—just like peas inside a pea pod!',
    realWorldLink:
      'Our Solar System breaks this rule: tiny Mercury sits next to bigger Earth, and giant Jupiter is 318× heavier than Earth.',
    quickTip:
      'Look for high Mass Uniformity (75%+) AND high Spacing Regularity (75%+) with planets packed inside Mercury\'s orbit.',
  },
  mercury_orbit: {
    id: 'mercury_orbit',
    title: "Mercury's Orbit (0.39 AU)",
    badge: 'Scale Benchmark',
    plainDefinition:
      '1 AU (Astronomical Unit) is the distance from Earth to the Sun. Mercury is our closest planet at 0.39 AU. Inside that dashed amber line, our Solar System is completely empty!',
    realWorldLink:
      'In systems like TRAPPIST-1 and Kepler-11, entire families of 5 to 7 planets are packed inside that tiny 0.39 AU zone.',
    quickTip:
      'Use the amber 0.39 AU line to spot compact systems instantly.',
  },
  super_earth: {
    id: 'super_earth',
    title: 'Super-Earth & Sub-Neptune',
    badge: 'Planet Types',
    plainDefinition:
      'A Super-Earth is a rocky world bigger than Earth (about 1.2–2× Earth\'s width). A Sub-Neptune is a bit bigger (2–4× Earth\'s width) with a puffy gas blanket.',
    realWorldLink:
      'Even though Super-Earths are the most common planet type in the Milky Way, our Solar System doesn\'t have a single one!',
    quickTip:
      'Glowing cyan nodes are Super-Earths; bright violet-blue nodes are puffy Sub-Neptunes.',
  },
  log_scale: {
    id: 'log_scale',
    title: 'Log Scale vs. Linear Scale',
    badge: 'Astronomer Tool',
    plainDefinition:
      'Space is HUGE! On a Linear scale, inner planets squish right on top of the star. A Logarithmic (Log) scale multiplies distance by 10 at each major step (0.01 → 0.1 → 1 → 10 AU) so you can see both tight inner orbits and wide outer giants clearly.',
    realWorldLink:
      'Real astrophysicists use log-scale charts to compare planetary spacing patterns across wildly different star systems.',
    quickTip:
      'Toggle between LOG and LINEAR to feel how unimaginably tiny compact systems are compared to Jupiter\'s orbit!',
  },
  orbital_resonance: {
    id: 'orbital_resonance',
    title: 'Orbital Resonance',
    badge: 'Cosmic Rhythm',
    plainDefinition:
      'When two neighboring planets orbit in a simple whole-number beat—like 3:2 (the inner planet circles 3 times while the outer circles 2 times)—their gentle gravity nudges keep them synchronized like clockwork.',
    realWorldLink:
      'HD 110067 and TRAPPIST-1 are locked in multi-planet resonance chains that have stayed stable for billions of years!',
    quickTip:
      'Watch for glowing harmonic tags (3:2, 2:1, 4:3) connecting resonant planet pairs.',
  },
  outer_giant_shield: {
    id: 'outer_giant_shield',
    title: 'The Jupiter Shield (Outer Giant)',
    badge: 'Solar System Clue',
    plainDefinition:
      'A massive outer gas giant (like Jupiter at 5.2 AU) acts like a gravitational dam during a star system\'s birth. It blocks icy pebbles from drifting inward, starving the inner zone so Super-Earths never form.',
    realWorldLink:
      'This is a leading reason why our Solar System has small, widely spaced rocky planets instead of a packed pod of Super-Earths!',
    quickTip:
      'In the System Builder, raise Disk Mass high enough to unlock a Gas Giant and test the Jupiter Shield yourself.',
  },
  disk_mass: {
    id: 'disk_mass',
    title: 'Protoplanetary Disk Mass',
    badge: 'System Origin',
    plainDefinition:
      'Every star system starts as a swirling pancake of gas and dust called a protoplanetary disk. Low-mass disks usually build compact rocky worlds; high-mass disks have enough material to build giant planets too.',
    realWorldLink:
      'Different early disk masses explain why star systems diverge into compact pods, giant-dominated systems, or hybrids like Kepler-90.',
    quickTip:
      'Adjust the Disk Mass slider in System Builder to balance your planet budget!',
  },
  hill_radius: {
    id: 'hill_radius',
    title: 'Hill Sphere & Safe Spacing',
    badge: 'Stability Rule',
    plainDefinition:
      'Every planet controls a bubble of gravity around itself called its Hill Sphere. If two planets orbit too close, their gravity bubbles tug on each other until their orbits cross, causing collisions or ejections!',
    realWorldLink:
      'Astronomers measure the gap in "Mutual Hill Radii" (Δ). Gaps under Δ = 3.5 destabilize fast; gaps above Δ = 10 stay safe for millions of years.',
    quickTip:
      'If you see red warning rings in System Builder, drag planets farther apart or lower their mass.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    stepIndex: 0,
    title: 'Welcome, Exoplanet Architect!',
    body: 'Each horizontal row on this blueprint is a real star system. The glowing dots are planets orbiting from left (close to their star) to right (far out). Notice the dashed amber line: that is Mercury\'s Orbit (0.39 AU)—nothing orbits inside it in our Solar System!',
    actionPrompt: 'Click or tap any glowing planet on Nova-4 to inspect it.',
    conceptId: 'mercury_orbit',
    targetHighlight: 'planet',
  },
  {
    stepIndex: 1,
    title: 'Spotting "Peas in a Pod"',
    body: 'Look at Nova-4\'s four planets: they are nearly identical in size (high Mass Uniformity) and evenly spaced (high Spacing Regularity)—all packed inside Mercury\'s orbit! Most real exoplanet systems look like this.',
    actionPrompt: 'Toggle the Scale switch (LOG ↔ LINEAR) in the top bar to see the true scale difference.',
    conceptId: 'log_scale',
    targetHighlight: 'scale',
  },
  {
    stepIndex: 2,
    title: 'Side-by-Side Comparison',
    body: 'Real astronomers compare systems side-by-side to uncover how early disk mass and giant planets shape orbits. You can drag any row onto another row—or click "Compare Side-by-Side"—to line up their orbits directly!',
    actionPrompt: 'Click "Open Side-by-Side Compare" below to stack Nova-4 against our Solar System.',
    targetHighlight: 'compare',
  },
  {
    stepIndex: 3,
    title: 'Ready to Map 10 Real Systems!',
    body: 'Great work! You now have full access to the 10-System Blueprint Chart, Side-by-Side Comparison Lab, and the Stable System Builder where you can design your own star systems.',
    actionPrompt: 'Click "Launch Full Observatory" to begin your mission!',
    targetHighlight: 'builder',
  },
];

export const BUILDER_CONTRACTS: BuilderContract[] = [
  {
    id: 'contract-pod',
    title: 'Contract 1: Compact Peas-in-a-Pod',
    description: 'Build a stable system with 4+ planets packed inside Mercury\'s orbit (0.39 AU) and Mass Uniformity ≥ 80%.',
    hint: 'Use Super-Earths or Rocky planets of similar mass, spaced neatly between 0.04 AU and 0.36 AU.',
    reward: 250,
    check: (planets, report) =>
      report.overall === 'stable' &&
      planets.length >= 4 &&
      report.metrics.insideMercuryCount >= 4 &&
      report.metrics.massUniformity >= 80,
  },
  {
    id: 'contract-jupiter-shield',
    title: 'Contract 2: The Jupiter Shield',
    description: 'Build a stable Solar-like system: at least 2 inner rocky worlds (0.3–1.8 AU) plus a Gas Giant beyond 3.5 AU.',
    hint: 'Raise Disk Mass to High (≥ 500 M⊕), place Rocky worlds near 0.5–1.5 AU, then place a Gas Giant at 4–8 AU.',
    reward: 300,
    check: (planets, report) => {
      if (report.overall !== 'stable') return false;
      const innerRocky = planets.filter(
        (p) => (p.type === 'rocky' || p.type === 'super-earth') && p.distanceAU >= 0.25 && p.distanceAU <= 2.0
      ).length;
      const outerGiant = planets.some((p) => p.type === 'gas-giant' && p.distanceAU >= 3.5);
      return innerRocky >= 2 && outerGiant;
    },
  },
  {
    id: 'contract-resonance',
    title: 'Contract 3: Resonant Harmony',
    description: 'Build a stable 4+ planet system with Spacing Regularity ≥ 82% and at least one Orbital Resonance (3:2 or 2:1).',
    hint: 'Place 4 planets where each orbit is ~1.31× (3:2 resonance) or ~1.59× (2:1 resonance) wider than the previous one!',
    reward: 350,
    check: (planets, report) =>
      report.overall === 'stable' &&
      planets.length >= 4 &&
      report.metrics.spacingRegularity >= 82 &&
      report.metrics.resonances.length >= 1 &&
      planets.every((p) => p.distanceAU <= 15 && p.distanceAU >= 0.02),
  },
];

export const PLANET_PALETTE: Array<{
  type: 'rocky' | 'super-earth' | 'sub-neptune' | 'gas-giant';
  label: string;
  massEarth: number;
  radiusEarth: number;
  color: string;
  desc: string;
}> = [
  {
    type: 'rocky',
    label: 'Rocky World',
    massEarth: 1.0,
    radiusEarth: 1.0,
    color: '#e8a86b',
    desc: 'Earth-sized (1 M⊕). Light and easy to pack safely.',
  },
  {
    type: 'super-earth',
    label: 'Super-Earth',
    massEarth: 4.0,
    radiusEarth: 1.6,
    color: '#4de1ff',
    desc: 'Heavy rocky world (4 M⊕). Classic pea-in-a-pod size!',
  },
  {
    type: 'sub-neptune',
    label: 'Sub-Neptune',
    massEarth: 10.0,
    radiusEarth: 2.7,
    color: '#7f8cff',
    desc: 'Puffy gas-wrapped world (10 M⊕). Needs wider spacing.',
  },
  {
    type: 'gas-giant',
    label: 'Gas Giant',
    massEarth: 300.0,
    radiusEarth: 11.0,
    color: '#ff9457',
    desc: 'Jupiter-class (300 M⊕). Needs High Disk Mass & huge clearance!',
  },
];

export const SYSTEM_CLASS_OPTIONS: Array<{
  value: 'peas-in-a-pod' | 'wide-giant-shielded' | 'hybrid-giant';
  label: string;
  shortDesc: string;
}> = [
  {
    value: 'peas-in-a-pod',
    label: 'Compact Peas-in-a-Pod',
    shortDesc: 'Similar sizes, even spacing, mostly inside Mercury\'s orbit, no outer giant.',
  },
  {
    value: 'wide-giant-shielded',
    label: 'Wide Giant-Shielded',
    shortDesc: 'Wide spacing beyond Mercury\'s orbit with massive outer gas giants.',
  },
  {
    value: 'hybrid-giant',
    label: 'Giant-Dominated / Hybrid',
    shortDesc: 'Mix of inner compact worlds AND gas giants with large mass contrasts.',
  },
];

export { MERCURY_ORBIT_AU };
