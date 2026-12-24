import {
  ConceptPopup,
  DiscoveryLogDef,
  MedalDef,
  MissionConfig,
  SaveProgress,
  TutorialStep,
} from './types';

export const DEFAULT_SAVE: SaveProgress = {
  schemaVersion: 1,
  completedMissions: [],
  unlockedMedals: [],
  unlockedLogs: [],
  seenConcepts: [],
  bestHabitability: 0,
  flaresSurvived: 0,
  tutorialCompleted: false,
};

export const MISSIONS: MissionConfig[] = [
  {
    id: 'aurelia',
    index: 0,
    name: 'Aurelia-b',
    subtitle: 'Guided Calibration · Classic Eyeball World',
    starName: 'Gliese-412 Red Dwarf',
    baseFlux: 1.04,
    targetHabitability: 75,
    targetDuration: 18,
    greenhouseUnlocked: false,
    defaultControls: { oceanCurrents: 24, cloudAlbedo: 22, greenhouse: 48 },
    flareInterval: [16, 24],
    flareStrength: 0.34,
    medalId: 'terminator_steward',
    logId: 'log_eyeball_world',
    debriefSummary:
      'Brilliant calibration, Climatologist! Aurelia-b now maintains a lush, golden eternal-sunset twilight belt with flowing oceans and a stable atmosphere.',
    debriefScience:
      'Real-World Science: Around dim M-dwarf stars, habitable planets orbit so close that gravity locks one face to the star. Ocean heat transport and bright substellar clouds work together like a natural planetary thermostat.',
  },
  {
    id: 'ember',
    index: 1,
    name: 'Ember-d',
    subtitle: 'Inner-Edge Furnace · Greenhouse Control Unlocked',
    starName: 'Proxima-Class Red Dwarf',
    baseFlux: 1.24,
    targetHabitability: 78,
    targetDuration: 24,
    greenhouseUnlocked: true,
    defaultControls: { oceanCurrents: 36, cloudAlbedo: 30, greenhouse: 72 },
    flareInterval: [14, 20],
    flareStrength: 0.48,
    medalId: 'solar_shield',
    logId: 'log_cloud_albedo',
    debriefSummary:
      'Outstanding! You tamed Ember-d’s intense red-dwarf radiation by pairing reflective substellar clouds with careful greenhouse tuning.',
    debriefScience:
      'Real-World Science: NASA climate models show that thick reflective clouds forming right over the substellar ocean bounce away extra heat—actually widening the inner habitable zone of red dwarf stars!',
  },
  {
    id: 'glacis',
    index: 2,
    name: 'Glacis-c',
    subtitle: 'Frost-Edge Frontier · Freeze-Out & Superflares',
    starName: 'Trappist-Analog Red Dwarf',
    baseFlux: 0.85,
    targetHabitability: 80,
    targetDuration: 28,
    greenhouseUnlocked: true,
    defaultControls: { oceanCurrents: 22, cloudAlbedo: 58, greenhouse: 28 },
    flareInterval: [13, 19],
    flareStrength: 0.56,
    medalId: 'exoplanet_master',
    logId: 'log_freeze_out',
    debriefSummary:
      'Masterful planetary engineering! Even on the chilly outer edge of the habitable zone, you prevented atmospheric freeze-out and shielded Glacis-c from superflares.',
    debriefScience:
      'Real-World Science: Astronomers using the James Webb Space Telescope study nearby red-dwarf exoplanets like TRAPPIST-1e to test whether they kept thick atmospheres or froze out on their dark hemispheres.',
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'intro',
    title: 'STEP 1 OF 4 · MEET AN EYEBALL WORLD',
    body:
      '<strong>Aurelia-b</strong> is <strong>tidally locked</strong>—one side faces its red dwarf forever, while the back stays frozen night. Our goal is to keep the golden <strong>twilight ring</strong> between them thriving!',
    highlightControl: null,
    requiresAction: null,
  },
  {
    id: 'ocean',
    title: 'STEP 2 OF 4 · WARM THE FROZEN NIGHT',
    body:
      'Drag <strong>Ocean Heat Currents</strong> up to around <strong>55%–70%</strong>. Warm currents carry heat from the scorching day side toward the dark glaciers so the air doesn’t freeze solid.',
    highlightControl: 'ocean',
    requiresAction: 'ocean',
  },
  {
    id: 'clouds',
    title: 'STEP 3 OF 4 · RAISE REFLECTIVE CLOUDS',
    body:
      'Now raise <strong>Cloud Albedo</strong> to around <strong>48%–68%</strong>. Bright clouds over the sunny pupil bounce extra starlight back to space, cooling the twilight ring to a comfy <strong>10°C–26°C</strong>.',
    highlightControl: 'clouds',
    requiresAction: 'clouds',
  },
  {
    id: 'hold',
    title: 'STEP 4 OF 4 · HOLD THE HABITABLE RING',
    body:
      'Great balance! Keep <strong>Twilight Habitability at 75%+</strong> until the top timer fills. Watch for a <strong>Solar Flare</strong>—boost Cloud Albedo if a sudden heat wave arrives!',
    highlightControl: null,
    requiresAction: 'stabilize',
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  tidally_locked: {
    id: 'tidally_locked',
    kicker: 'CONCEPT UNLOCKED · PLANETARY ORBITS',
    title: 'Tidally Locked & The Twilight Ring',
    body:
      'Red dwarf stars are much smaller and dimmer than our Sun. For a planet to stay warm enough for liquid water, it must orbit very close—so close that gravity locks one side permanently toward the star!',
    vocab:
      '<strong>Substellar Point:</strong> The center of the permanent day side where the star sits directly overhead.<br><strong>Terminator:</strong> The golden twilight ring dividing eternal day from eternal night.',
    realWorld:
      'Earth’s Moon is tidally locked to Earth in the exact same way—that’s why we always see the same side of the Moon from our backyard!',
  },
  freeze_out: {
    id: 'freeze_out',
    kicker: 'CLIMATE ALERT · ATMOSPHERIC FREEZE-OUT',
    title: 'Warning: Atmospheric Freeze-Out!',
    body:
      'The dark night side has dropped below -65°C! When a tidally locked planet’s night side gets too cold, gases in the air literally freeze into snow and dry-ice glaciers, slowly draining the whole atmosphere.',
    vocab:
      '<strong>Atmospheric Freeze-Out:</strong> When a planet’s air condenses and freezes onto its cold night side, causing air pressure to collapse.',
    realWorld:
      'Solution: Increase <strong>Ocean Heat Currents</strong> (or Greenhouse Balance) to carry warm energy from the sunny side into the frozen night.',
  },
  solar_flare: {
    id: 'solar_flare',
    kicker: 'SPACE WEATHER ALERT · RED DWARF FLARE',
    title: 'Incoming Solar Flare!',
    body:
      'Young red dwarf stars are famous for sudden magnetic storms called solar flares! For the next few seconds, extra stellar heat will surge onto the day side and push twilight temperatures up.',
    vocab:
      '<strong>Albedo:</strong> How much sunlight a surface reflects. Bright white clouds have high albedo and act like a giant space umbrella!',
    realWorld:
      'Quick Tip: Temporarily raise <strong>Cloud Albedo</strong> during the flare to reflect the heat spike, then ease it back down once the star calms.',
  },
  greenhouse: {
    id: 'greenhouse',
    kicker: 'NEW INSTRUMENT · ATMOSPHERIC CONTROL',
    title: 'Greenhouse Balance Unlocked',
    body:
      'Welcome to Ember-d! You now have control over the planet’s <strong>Greenhouse Balance</strong>—how strongly atmospheric gases trap heat like a blanket around the globe.',
    vocab:
      '<strong>Greenhouse Effect:</strong> Heat-trapping gases (like water vapor and CO₂) keep a planet warm. Too little causes a deep freeze; too much causes a scorching runaway greenhouse.',
    realWorld:
      'Earth’s natural greenhouse effect keeps our average temperature around 15°C instead of a chilly -18°C—balance is everything!',
  },
};

export const MEDALS: MedalDef[] = [
  {
    id: 'terminator_steward',
    name: 'Terminator Steward',
    icon: '☀',
    description: 'Stabilized Aurelia-b and balanced your first Eyeball World.',
  },
  {
    id: 'solar_shield',
    name: 'Solar Shield Specialist',
    icon: '☁',
    description: 'Stabilized Ember-d on the hot inner edge of the habitable zone.',
  },
  {
    id: 'exoplanet_master',
    name: 'Master Exoplanet Climatologist',
    icon: '✦',
    description: 'Stabilized Glacis-c and prevented outer-edge atmospheric freeze-out.',
  },
  {
    id: 'flare_defender',
    name: 'Flare Defender',
    icon: '⚡',
    description: 'Survived a Red Dwarf Solar Flare while keeping habitability at 70%+.',
  },
  {
    id: 'golden_balance',
    name: 'Golden Sunset Harmony',
    icon: '◎',
    description: 'Achieved 95%+ Twilight Habitability on any exoplanet.',
  },
  {
    id: 'deep_space_scholar',
    name: 'Deep-Space Scholar',
    icon: '★',
    description: 'Unlocked all 3 Exoplanet Discovery Logs.',
  },
];

export const DISCOVERY_LOGS: DiscoveryLogDef[] = [
  {
    id: 'log_eyeball_world',
    title: 'Discovery Log #1: Anatomy of an Eyeball World',
    subtitle: 'Unlocked by stabilizing Aurelia-b',
    missionId: 'aurelia',
    body:
      'Because red dwarfs make up about 75% of all stars in the Milky Way, tidally locked Eyeball Worlds may be the most common potentially habitable planets in our galaxy! Their warm substellar ocean acts like a glowing pupil, surrounded by a ring of eternal golden sunset and a frozen icy backside.',
    funFact:
      'Fun Fact: On an Eyeball World’s twilight ring, the red star never rises or sets—it hangs forever near the horizon, casting long golden shadows!',
  },
  {
    id: 'log_cloud_albedo',
    title: 'Discovery Log #2: The Substellar Cloud Umbrella',
    subtitle: 'Unlocked by stabilizing Ember-d',
    missionId: 'ember',
    body:
      'At first, astronomers worried planets orbiting close to red dwarfs would boil dry. Later 3D climate simulations revealed a surprise: warm air rising directly under the star creates a thick, bright deck of reflective clouds! Those clouds bounce away excess starlight and double the safe inner habitable zone.',
    funFact:
      'Fun Fact: Just like white clothes keep you cooler in summer than black clothes, high-albedo clouds reflect solar energy back into space.',
  },
  {
    id: 'log_freeze_out',
    title: 'Discovery Log #3: Fighting Freeze-Out & Real Exoplanets',
    subtitle: 'Unlocked by stabilizing Glacis-c',
    missionId: 'glacis',
    body:
      'Without ocean currents and wind carrying heat to the dark side, an Eyeball World’s night hemisphere can plunge cold enough to freeze carbon dioxide into dry ice. Real exoplanets like Proxima Centauri b (just 4.2 light-years away) and TRAPPIST-1e are top targets for telescopes searching for stable atmospheres.',
    funFact:
      'Fun Fact: On Earth, ocean currents like the Gulf Stream work the same way—moving tropical heat toward northern Europe to keep winters milder!',
  },
];
