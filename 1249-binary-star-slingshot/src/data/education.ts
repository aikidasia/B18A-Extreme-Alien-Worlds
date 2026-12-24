import type { ConceptContent, ConceptId, JournalEntry, MissionConfig, TutorialStep } from '../types';

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    title: 'First Hills Slingshot',
    goalText: 'Skim the Tidal Breakup Radius to eject a star at 1,000+ km/s, then trace it back to Sgr A*.',
    targetKmS: 1000,
    spawnPos: { x: -300, y: 165 },
    binaryRadius: 15,
    binaryTightnessBoost: 1.0,
    defaultAimAngleDeg: 11,
    defaultPower: 0.72,
    logId: 'log_hills_1988',
  },
  {
    id: 2,
    title: 'Tight Binary Boost',
    goalText: 'Tighter pairs store more orbital energy! Hit 1,250+ km/s and confirm its galactic-center origin.',
    targetKmS: 1250,
    spawnPos: { x: -315, y: -155 },
    binaryRadius: 12,
    binaryTightnessBoost: 1.15,
    defaultAimAngleDeg: -11,
    defaultPower: 0.72,
    logId: 'log_hvs1_2005',
  },
  {
    id: 3,
    title: 'Gaia Proper-Motion Trace',
    goalText: 'Launch from a steep approach to slingshot a runaway above 1,450 km/s and lock Reverse Telemetry.',
    targetKmS: 1450,
    spawnPos: { x: 285, y: 185 },
    binaryRadius: 10.5,
    binaryTightnessBoost: 1.26,
    defaultAimAngleDeg: 171,
    defaultPower: 0.72,
    logId: 'log_gaia_backtrace',
  },
  {
    id: 4,
    title: 'Extreme Galactic Escape',
    goalText: 'Graze the inner Tidal Zone with an ultra-tight pair to shatter 1,650+ km/s (S5-HVS1 class!).',
    targetKmS: 1650,
    spawnPos: { x: 300, y: -175 },
    binaryRadius: 9,
    binaryTightnessBoost: 1.38,
    defaultAimAngleDeg: -171,
    defaultPower: 0.72,
    logId: 'log_s5_hvs1',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Tutorial • Step 1 of 3 — Meet Sagittarius A*',
    body: 'At the center sits Sagittarius A* (Sgr A*), our Milky Way’s supermassive black hole—4 million times heavier than our Sun! Avoid its dark inner Event Horizon.',
    highlight: 'sgr_a',
  },
  {
    title: 'Tutorial • Step 2 of 3 — The Tidal Breakup Radius',
    body: 'The glowing dashed ring is the Tidal Breakup Radius (Hills Radius). If a binary star pair passes inside this sweet spot, intense gravity rips the pair apart!',
    highlight: 'hills_ring',
  },
  {
    title: 'Tutorial • Step 3 of 3 — Drag to Aim & Slingshot',
    body: 'Drag from the orbiting binary pair to aim the dashed path into the cyan-gold Tidal Zone, then release to launch. Watch one star get captured while its partner blasts away!',
    highlight: 'binary',
  },
];

export const CONCEPTS: Record<ConceptId, ConceptContent> = {
  tidal_breakup: {
    id: 'tidal_breakup',
    eyebrow: 'New Discovery • Gravitational Physics',
    title: 'The Hills Mechanism',
    summary:
      'When a tight binary star pair skims inside a black hole’s Tidal Breakup Radius, gravity pulls much harder on the closer star than the farther one. That tidal tug snaps their bond: one star is trapped in a tight orbit, while its partner steals the leftover orbital energy and rockets away!',
    vocab:
      'Tidal Force — the stretching pull of gravity when one side of an object (or star pair) is closer to a massive body than the other side.',
    realWorld:
      'Astronomer Jack Hills predicted this exact slingshot in 1988—and it also explains the fast "S-stars" orbiting tightly around Sagittarius A* today.',
  },
  hypervelocity_star: {
    id: 'hypervelocity_star',
    eyebrow: 'Milestone • 1,000+ km/s Achieved!',
    title: 'Hypervelocity Star (HVS)',
    summary:
      'Your ejected star is moving faster than 1,000 km/s—over 2 million miles per hour! That is well above the Milky Way’s escape speed (~550 km/s), meaning this star will leave our galaxy forever and sail into intergalactic space.',
    vocab:
      'Escape Velocity — the minimum speed needed to break completely free from a planet’s or galaxy’s gravitational pull without falling back.',
    realWorld:
      'At 1,000 km/s, a star could travel from Earth to the Moon in just 6 minutes. Dozens of real hypervelocity stars have been discovered streaking out of the Milky Way.',
  },
  reverse_telemetry: {
    id: 'reverse_telemetry',
    eyebrow: 'Astronomy Workflow • Origin Verification',
    title: 'Reverse Telemetry & Proper Motion',
    summary:
      'How do real astronomers prove a speeding star came from Sagittarius A*? They measure its sideways drift across the sky (proper motion) and its speed toward or away from us (radial velocity), then rewind its path millions of years backward!',
    vocab:
      'Proper Motion — a star’s tiny apparent sideways motion across the night sky, measured in milliarcseconds per year (mas/yr).',
    realWorld:
      'The European Space Agency’s Gaia space telescope tracks the 3D positions and motions of over a billion stars, letting investigators trace runaway stars straight back to the Galactic Center.',
  },
  horizon_capture: {
    id: 'horizon_capture',
    eyebrow: 'Too Close • Event Horizon',
    title: 'Horizon Capture',
    summary:
      'Your binary star pair crossed inside Sagittarius A*’s Event Horizon—the point of no return. Once anything crosses this boundary, even light moving at 300,000 km/s cannot escape.',
    vocab:
      'Event Horizon — the invisible boundary around a black hole beyond which gravity is so strong that nothing can ever escape.',
    realWorld:
      'Try aiming slightly wider so the dashed preview arc turns cyan-gold inside the Tidal Breakup Zone instead of red!',
  },
  intact_flyby: {
    id: 'intact_flyby',
    eyebrow: 'Safe Passage • Outside Hills Radius',
    title: 'Intact Binary Flyby',
    summary:
      'Your binary pair curved around Sagittarius A*, but stayed outside the Tidal Breakup Radius. Because tidal stretching drops off rapidly with distance (1/r³), the two stars stayed safely bound together.',
    vocab:
      'Periapsis — the closest point in an orbit to the central body (here, Sagittarius A*).',
    realWorld:
      'Most binary stars that pass near the galactic core stay outside the Hills Radius and survive intact. Aim closer to the glowing dashed ring to trigger a slingshot!',
  },
};

export const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'log_hills_1988',
    title: 'Log #1: Jack Hills’ 1988 Prediction',
    year: '1988 • Theoretical Discovery',
    summary:
      'Astrophysicist Jack Hills calculated that a supermassive black hole could split a passing binary star system—capturing one star while launching its partner at over 1,000 km/s.',
    workflow: 'Method: 3-body gravitational simulation predicting tidal binary disruption around a central massive black hole.',
    unlockHint: 'Complete Mission 1: Eject a 1,000+ km/s star and trace it back to Sgr A*.',
  },
  {
    id: 'log_hvs1_2005',
    title: 'Log #2: HVS1 — The First Real Runaway',
    year: '2005 • MMT Observatory',
    summary:
      'Warren Brown and colleagues discovered HVS1, a massive blue star racing away from the Milky Way at ~709 km/s—the first confirmed proof that Hills’ black-hole slingshot actually happens!',
    workflow: 'Method: Optical spectroscopy measuring Doppler redshift to determine radial velocity.',
    unlockHint: 'Complete Mission 2: Reach 1,250+ km/s with a tighter binary and trace it back.',
  },
  {
    id: 'log_gaia_backtrace',
    title: 'Log #3: Gaia 3D Proper-Motion Back-Tracing',
    year: '2018–Present • ESA Gaia Mission',
    summary:
      'By combining ultra-precise proper motions from the Gaia spacecraft with ground-based spectra, astronomers rewind runaway star trajectories in 3D to pinpoint whether they launched from Sgr A* or a distant star cluster.',
    workflow: 'Method: Backward orbital integration through the Milky Way’s gravitational potential.',
    unlockHint: 'Complete Mission 3: Reach 1,450+ km/s and lock Reverse Telemetry.',
  },
  {
    id: 'log_s5_hvs1',
    title: 'Log #4: S5-HVS1 — 1,755 km/s Galactic Cannonball',
    year: '2019 • Southern Stellar Stream Spectroscopic Survey',
    summary:
      'Discovered streaking through the constellation Grus at an astonishing 1,755 km/s, S5-HVS1 traced cleanly back to Sagittarius A*—ejected roughly 4.8 million years ago!',
    workflow: 'Method: Combined Gaia astrometry + radial velocity confirming Galactic Center ejection.',
    unlockHint: 'Complete Mission 4: Shatter 1,650+ km/s and trace it back to Sgr A*.',
  },
  {
    id: 'log_event_horizon',
    title: 'Field Note A: Event Horizon & Tidal Stretching',
    year: 'Galactic Core Observation',
    summary:
      'Sagittarius A* packs 4.3 million solar masses into a radius smaller than Mercury’s orbit. Stars crossing its Event Horizon vanish forever; stars skimming just outside can be torn apart by extreme tides.',
    workflow: 'Observation: Event Horizon Telescope (EHT) radio interferometry imaged Sgr A*’s glowing ring in 2022.',
    unlockHint: 'Trigger a Horizon Capture to record this field note.',
  },
  {
    id: 'log_intact_flyby',
    title: 'Field Note B: Why Most Binaries Survive',
    year: 'Orbital Dynamics Note',
    summary:
      'Tidal gravity weakens with the cube of distance (1/r³). Even a small increase in periapsis distance outside the Hills Radius lets a binary pair swing around the black hole completely intact.',
    workflow: 'Observation: Infrared adaptive-optics monitoring of stars orbiting near the Galactic Center.',
    unlockHint: 'Observe an Intact Binary Flyby outside the Tidal Breakup Radius.',
  },
];
