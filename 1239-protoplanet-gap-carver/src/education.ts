import type { ConceptEntry, ConceptId, QuizQuestion, ResearchPaper } from './types';

export const CONCEPTS: Record<ConceptId, ConceptEntry> = {
  interferometry: {
    id: 'interferometry',
    tag: 'OBSERVATORY TECH',
    title: 'Millimeter-Wave Interferometry',
    plainEnglish:
      'Linking dozens of radio dishes together so they act like one giant telescope capable of seeing through thick space dust.',
    summary:
      'Ordinary visible-light telescopes get blocked by dense clouds of dust around newborn stars. Chile\'s ALMA observatory uses 66 radio antennas working together at millimeter wavelengths (around 1.3 mm) to detect the warm glow of pebble-sized dust grains.',
    realWorldAlma:
      'ALMA sits 5,000 meters high in Chile\'s Atacama Desert, where the dry air lets faint millimeter radio waves reach the dishes clearly.',
  },
  annular_gaps: {
    id: 'annular_gaps',
    tag: 'PLANET FORMATION',
    title: 'Annular Gaps (Carved Lanes)',
    plainEnglish:
      'A dark, ring-shaped empty lane swept clear inside a dusty disk by the gravity of a growing baby planet.',
    summary:
      'As a protoplanet orbits its newborn star, its gravity acts like a cosmic snowplow—pulling nearby dust inward or pushing it outward onto bright ring edges. Heavier planets carve wider, deeper gaps!',
    realWorldAlma:
      'When ALMA photographed HL Tauri in 2014, astronomers were amazed to see crisp dark concentric lanes around a star less than 1 million years old.',
  },
  spiral_waves: {
    id: 'spiral_waves',
    tag: 'ORBITAL PHYSICS',
    title: 'Spiral Density Waves',
    plainEnglish:
      'Glowing curved ripples of bunched-up dust trailing behind an orbiting planet—just like the V-shaped wake behind a boat on water.',
    summary:
      'Inner dust orbits faster than outer dust (Kepler\'s laws). When a protoplanet\'s gravity tugs on nearby dust, those gravity ripples get stretched into luminous golden spiral arms!',
    realWorldAlma:
      'Astronomers look for spiral arms and velocity "kinks" in ALMA data to pinpoint hidden planets that are too faint to see directly.',
  },
  moon_disks: {
    id: 'moon_disks',
    tag: 'MOON BIRTH',
    title: 'Circumplanetary Moon-Disks',
    plainEnglish:
      'A miniature glowing ring of dust and gas swirling around a giant baby planet—the birthplace of future moons!',
    summary:
      'While a giant protoplanet clears its lane, some of the swept-up dust falls into orbit around the planet itself. Over millions of years, that mini-disk clumps together into moons.',
    realWorldAlma:
      'In 2021, ALMA captured the first unmistakable image of a moon-forming disk around exoplanet PDS 70c—big enough to build three moons the size of Earth\'s Moon!',
  },
  dust_storms: {
    id: 'dust_storms',
    tag: 'DYNAMIC HAZARD',
    title: 'Radial Dust Storm Drift',
    plainEnglish:
      'Headwinds from swirling gas slow dust pebbles down, making them drift inward toward the star and refill empty lanes.',
    summary:
      'Dust grains feel friction from the disk\'s gas and slowly spiral inward. During a Dust Storm Drift wave, cleared gaps begin filling back in unless a heavier protoplanet or shepherd planet traps the dust at a pressure bump.',
    realWorldAlma:
      'Dust traps created by planet-carved rings are essential in real astronomy—without them, pebbles would fall into the star before planets could finish growing!',
  },
};

export const QUIZZES: QuizQuestion[] = [
  {
    id: 'quiz_hl_tauri',
    missionId: 'hl_tauri_starter',
    title: 'HL Tauri Data Check',
    question:
      'In ALMA\'s glowing amber image of HL Tauri, what most likely carved the dark circular gaps between the bright dust rings?',
    options: [
      'Growing baby planets (protoplanets) sweeping dust out of their orbital lanes',
      'Giant black holes passing through the middle of the disk',
      'Shadows cast by asteroids blocking sunlight from behind',
    ],
    correctIndex: 0,
    explanation:
      'Spot on! Orbiting protoplanets act like cosmic snowplows, using gravity to sweep dust out of their paths and carve crisp annular gaps.',
  },
  {
    id: 'quiz_pds_70',
    missionId: 'pds_70_moons',
    title: 'PDS 70 Moon-Disk Check',
    question:
      'What is a "circumplanetary disk" like the one ALMA discovered around baby planet PDS 70c?',
    options: [
      'A belt of comets orbiting far outside the entire star system',
      'A miniature ring of dust and gas swirling around a giant planet where moons can form',
      'A solar flare erupting from the central newborn star',
    ],
    correctIndex: 1,
    explanation:
      'Exactly right! Just as planets form in a disk around a star, moons like Jupiter\'s Europa and Ganymede form in a mini-disk around a giant baby planet.',
  },
  {
    id: 'quiz_as_209',
    missionId: 'as_209_mystery',
    title: 'Interferometry & Profile Check',
    question:
      'Why does Chile\'s ALMA observatory use millimeter-wave radio light instead of ordinary visible light to study baby solar systems?',
    options: [
      'Visible light is too slow to travel from distant stars',
      'Millimeter radio waves pierce through thick dust clouds and detect the warm glow of pebble-sized dust',
      'Radio telescopes only work during daytime in Chile',
    ],
    correctIndex: 1,
    explanation:
      'Great reasoning! Thick cosmic dust blocks visible light, but millimeter-wave radio telescopes like ALMA see straight into the dusty nursery.',
  },
  {
    id: 'quiz_tw_hydrae',
    missionId: 'tw_hydrae_storm',
    title: 'Dust Drift & Mass Check',
    question:
      'If you increase a protoplanet\'s gravitational mass (from 0.5 M_J to 5.0 M_J), how does its carved gap change?',
    options: [
      'The gap becomes narrower and disappears completely',
      'The gap becomes wider and deeper, trapping more drifting dust at its edges',
      'The planet stops orbiting the central star',
    ],
    correctIndex: 1,
    explanation:
      'Correct! Stronger gravity extends a protoplanet\'s Hill sphere, carving a wider, deeper gap and creating stronger pressure-bump dust traps.',
  },
  {
    id: 'quiz_master_survey',
    missionId: 'hl_tauri_deep',
    title: 'Spiral Wave Astronomy Check',
    question:
      'Why do gravity ripples from an orbiting protoplanet curve into spiral density waves instead of straight lines?',
    options: [
      'Because inner dust orbits faster than outer dust, shearing the wave into a spiral',
      'Because the telescope camera spins while taking the photo',
      'Because gravity only pulls in curved circles',
    ],
    correctIndex: 0,
    explanation:
      'Brilliant! By Kepler\'s laws, dust closer to the star orbits faster than dust farther out, twisting gravity wakes into graceful golden spiral arms.',
  },
];

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    id: 'paper_hl_tauri',
    number: 'PAPER #01',
    title: 'First Light: Concentric Annular Gaps Around HL Tauri',
    journalLine: 'ALMA Junior Observatory Letters • Band 6 (1.3 mm)',
    unlockRequirement: 'Complete Mission 1 (HL Tauri: First Light)',
    abstractText:
      'Using millimeter-wave interferometry, we placed growing protoplanets inside HL Tauri\'s dusty disk and reproduced two crisp concentric gaps matching ALMA\'s famous 2014 observation.',
    realWorldLink: 'Inspired by the ALMA Partnership (2015) landmark HL Tauri science verification campaign.',
  },
  {
    id: 'paper_pds_70',
    number: 'PAPER #02',
    title: 'Moon Nurseries: Circumplanetary Accretion in PDS 70',
    journalLine: 'Exoplanet Origins Bulletin • Band 7 (0.87 mm)',
    unlockRequirement: 'Complete Mission 2 (PDS 70: Moon Nursery)',
    abstractText:
      'High-mass protoplanets cleared a wide orbital cavity around PDS 70 while gathering luminous circumplanetary moon-disks capable of assembling future exomoons.',
    realWorldLink: 'Connects directly to Benisty et al. (2021), who imaged PDS 70c\'s moon-forming disk with ALMA.',
  },
  {
    id: 'paper_as_209',
    number: 'PAPER #03',
    title: 'Hidden Worlds Deduced from Radial Brightness Profiles',
    journalLine: 'Interferometry Data Journal • Mystery Survey',
    unlockRequirement: 'Complete Mission 3 (AS 209: Hidden Worlds)',
    abstractText:
      'By reading dips in the millimeter-wave radial brightness profile, we inferred the orbital radii and masses of three unseen planets sculpting the AS 209 dust disk.',
    realWorldLink: 'Mirrors real ALMA DSHARP survey workflows where astronomers fit models to radial intensity profiles.',
  },
  {
    id: 'paper_tw_hydrae',
    number: 'PAPER #04',
    title: 'Shepherding Dust Traps Against Radial Drift Storms',
    journalLine: 'Planetary Dynamics Review • Nearest Disk Study',
    unlockRequirement: 'Complete Mission 4 (TW Hydrae: Dust Storm Drift)',
    abstractText:
      'Under active inward dust drift, tuned shepherd protoplanets maintained stable pressure-bump rings, preventing pebble-sized dust from spiraling into the host star.',
    realWorldLink: 'Demonstrates how planet-induced dust traps solve the "radial drift barrier" in planet formation.',
  },
  {
    id: 'paper_master_survey',
    number: 'PAPER #05',
    title: 'Full Multi-Ring Architecture & Spiral Wave Synthesis',
    journalLine: 'Atacama Lead Astronomer Monograph • Deep Survey',
    unlockRequirement: 'Complete Mission 5 (HL Tauri Deep Band 7 Survey)',
    abstractText:
      'A four-planet resonant architecture sustained four annular lanes, coherent spiral density waves, and active moon-disk growth across a 110 AU protoplanetary disk.',
    realWorldLink: 'Celebrates mastering the full ALMA observational pipeline from raw dust emission to published findings.',
  },
];

export interface TutorialStep {
  title: string;
  body: string;
  waitForAction?: 'place_planet' | 'adjust_mass';
  nextLabel: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Welcome to the ALMA Observatory!',
    body: 'You are viewing newborn star HL Tauri in glowing amber millimeter-wave radio light. Bright gold rings are cosmic dust; dashed cyan circles show the dark gaps observed by ALMA.',
    nextLabel: 'Got It',
  },
  {
    title: 'Place Your First Baby Planet',
    body: 'Click or tap directly inside one of the dashed cyan target rings to drop a growing protoplanet into orbit!',
    waitForAction: 'place_planet',
    nextLabel: 'Skip Step',
  },
  {
    title: 'Carve the Gap & Tune Mass',
    body: 'Watch your protoplanet sweep a dark annular lane and stir up golden spiral density waves! Try sliding the Mass bar below to see how heavier planets carve wider gaps.',
    waitForAction: 'adjust_mass',
    nextLabel: 'Next',
  },
  {
    title: 'Match the ALMA Scan!',
    body: 'Place a second protoplanet in the other cyan lane and watch the ALMA Match % climb. Reach 78% to complete the observation and publish your first Research Paper!',
    nextLabel: 'Start Observing',
  },
];
