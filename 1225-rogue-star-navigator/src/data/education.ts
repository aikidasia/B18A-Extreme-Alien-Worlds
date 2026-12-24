import type { ConceptEntry, TutorialStep, UpgradeConfig } from '../types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome, Gaia Astrometry Navigator!',
    body: 'Stars in our Milky Way are always moving! Over millions of years, neighboring rogue stars slice near our Solar System and stir up icy comets in the Oort Cloud. Your mission: track 8 past and future flybys across -5 to +5 million years.',
    hint: 'Click "Next" to learn your observatory controls.',
    focusTarget: 'scene',
  },
  {
    id: 'orbit_view',
    title: 'Explore the 3D Oort Cloud',
    body: 'The golden Sun sits at the center, surrounded by the glowing cyan Inner Oort Cloud and blue Outer Oort Cloud—a giant bubble of icy comets. Drag the 3D view to orbit and scroll or pinch to zoom.',
    hint: 'Try orbiting the 3D star map, then click "Next".',
    focusTarget: 'scene',
  },
  {
    id: 'trace_vector',
    title: "Step 1: Trace Scholz's Star",
    body: "Scholz's Star (selected now!) grazed our Outer Oort Cloud 70,000 years ago. Click 'Trace Vector' on the right panel (or press SPACE) to lock onto its 3D Gaia velocity path and reveal its closest approach distance.",
    hint: 'Click "Trace Vector" to lock its glowing 3D path!',
    focusTarget: 'trace-btn',
  },
  {
    id: 'timeline_and_mitigate',
    title: 'Step 2: Scrub Time, Forecast & Dampen Waves',
    body: "Use the Timeline Scrubber at the bottom to travel from -5 Myr to +5 Myr—including orange dwarf Gliese 710's dramatic +1.29 Myr plunge! When a traced star nears closest approach, click 'Forecast Pass' (F) for bonus Research Points and fire the 'Perturbation Dampener' (D) to calm comet waves before Oort Stability drops to 0%.",
    hint: 'You are ready! Click "Start Mission" to take command.',
    focusTarget: 'timeline',
  },
];

export const EDUCATIONAL_CONCEPTS: Record<string, ConceptEntry> = {
  oort_cloud: {
    id: 'oort_cloud',
    title: 'The Oort Cloud',
    badge: 'SOLAR SYSTEM BOUNDARY',
    summary:
      'A vast, spherical shell of trillions of icy objects surrounding our Solar System from about 2,000 AU out to 100,000 AU. It is the home of long-period comets.',
    analogy:
      'If Earth were a tiny marble 1 foot from the Sun, the Outer Oort Cloud would stretch nearly 20 miles away in every direction!',
    realWorldLink:
      'Astronomers study comet orbits to map the Oort Cloud because its icy objects are too faint and distant to see directly.',
  },
  astronomical_unit: {
    id: 'astronomical_unit',
    title: 'Astronomical Unit (AU)',
    badge: 'SPACE MEASUREMENT',
    summary:
      '1 AU is the average distance between Earth and the Sun—about 150 million kilometers (93 million miles).',
    analogy:
      'Light takes 8 minutes to travel 1 AU. At 10,000 AU (where Gliese 710 will pass), sunlight takes nearly two full months to arrive!',
    realWorldLink:
      'Astronomers use AU instead of miles or kilometers so Solar System distances stay easy to read and compare.',
  },
  proper_motion: {
    id: 'proper_motion',
    title: '3D Velocity & Proper Motion',
    badge: 'GAIA ASTROMETRY',
    summary:
      'Stars are not fixed in the sky! By combining sideways drift ("proper motion") with toward/away speed ("radial velocity"), the Gaia spacecraft calculates each star\'s true 3D path.',
    analogy:
      'It is like tracking an airplane from the ground—knowing both how fast it moves across the sky and whether it is flying closer or farther tells you where it will be later.',
    realWorldLink:
      'ESA\'s Gaia mission has measured the 3D positions and motions of nearly 2 billion stars in our galaxy.',
  },
  gravitational_perturbation: {
    id: 'gravitational_perturbation',
    title: 'Gravitational Perturbation',
    badge: 'ORBITAL PHYSICS',
    summary:
      'When a rogue star passes near the Oort Cloud, its gravity gently tugs on icy comets, nudging them out of their stable orbits and sending some diving toward the inner Solar System.',
    analogy:
      'Imagine a speedboat passing a calm pond covered in floating leaves—its wake ripples outward and pushes leaves into new paths.',
    realWorldLink:
      'Close stellar flybys happen roughly every few hundred thousand years and slowly refresh Earth\'s supply of bright long-period comets.',
  },
  scholz_star: {
    id: 'scholz_star',
    title: "Scholz's Star Binary (-70,000 yr)",
    badge: 'HISTORIC FLYBY',
    summary:
      'Just 70,000 years ago—when early humans lived on Earth—this tiny red dwarf and brown dwarf pair passed about 52,000 AU from our Sun, slicing through the Outer Oort Cloud.',
    analogy:
      'Even at its closest, it was 50 times too dim for human eyes—except during brief magnetic flares that might have made it twinkle faintly for minutes!',
    realWorldLink:
      'Discovered by astronomer Ralf-Dieter Scholz in 2013 and confirmed by 3D velocity tracing to be the closest known recent stellar visitor.',
  },
  gliese_710: {
    id: 'gliese_710',
    title: "Gliese 710's Future Plunge (+1.29 Myr)",
    badge: 'MAJOR FUTURE FLYBY',
    summary:
      'In 1.29 million years, orange dwarf Gliese 710 will plunge to roughly 10,600 AU from the Sun—deep inside the Inner Oort Cloud!',
    analogy:
      'That is about 350 times farther than Neptune, yet close enough to shine as brightly as Mars in Earth\'s night sky and trigger a comet shower lasting millions of years.',
    realWorldLink:
      'Gaia Data Release 3 refined Gliese 710\'s trajectory, making it the closest known future stellar encounter.',
  },
  upgrades_unlocked: {
    id: 'upgrades_unlocked',
    title: 'Observatory Upgrades Ready!',
    badge: 'ASTROMETRY TOOLS',
    summary:
      'You earned enough Research Points to upgrade your Gaia observatory! Open the Upgrades drawer to boost your Parallax Sensor, Perturbation Dampener, Prediction Lens, or Time-Scrub speed.',
    analogy:
      'Just like real space missions receive software and calibration upgrades while in orbit, better tools let you predict flybys sooner and protect the Oort Cloud more efficiently.',
    realWorldLink:
      'Real astrometry pipelines improve accuracy with each new Gaia Data Release (DR1, DR2, DR3, and upcoming DR4).',
  },
};

export const UPGRADE_CONFIGS: UpgradeConfig[] = [
  {
    id: 'parallax',
    name: 'Gaia Parallax Sensor',
    realWorldTool: 'Micro-arcsecond Stellar Parallax',
    description: 'Boosts star-vector scanning precision and awards +25% bonus Research Points per traced star.',
    maxLevel: 3,
    costs: [120, 240, 400],
    effectSummary: ['+25% Trace RP', '+50% Trace RP + Auto-Highlight', '+80% Trace RP + Full Deep Scan'],
  },
  {
    id: 'dampener',
    name: 'Perturbation Dampener',
    realWorldTool: 'Gravitational Tidal Modeling',
    description: 'Strengthens harmonic comet stabilization waves, restoring more Stability per pulse and lowering Energy cost.',
    maxLevel: 3,
    costs: [140, 260, 420],
    effectSummary: ['+14% Stability / 24 Energy', '+22% Stability / 20 Energy', '+30% Stability / 16 Energy'],
  },
  {
    id: 'prediction',
    name: 'Vector Prediction Lens',
    realWorldTool: 'N-Body Orbital Integrator',
    description: 'Widens the closest-approach forecast window and boosts Forecast accuracy bonus Research Points.',
    maxLevel: 3,
    costs: [130, 250, 380],
    effectSummary: ['1.5x Forecast Window + 30% Bonus', '2.2x Forecast Window + 60% Bonus', '3.0x Forecast Window + 100% Bonus'],
  },
  {
    id: 'timescrub',
    name: 'Time-Scrub Boost',
    realWorldTool: 'Ephemeris Fast-Forward Solver',
    description: 'Unlocks higher warp speeds across +/- 5 Myr and speeds up Astrometry Energy regeneration.',
    maxLevel: 3,
    costs: [110, 220, 360],
    effectSummary: ['Unlocks 6x Warp + 1.3x Energy', 'Unlocks 10x Warp + 1.6x Energy', 'Unlocks 16x Warp + 2.0x Energy'],
  },
];
