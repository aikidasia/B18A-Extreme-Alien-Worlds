import type { ConceptPopup, GlossaryTerm, SectorDef, TutorialStep } from './types';

export const RANKS = [
  { minRep: 0, title: 'Junior Listener' },
  { minRep: 200, title: 'Radio Analyst' },
  { minRep: 500, title: 'Spectrogram Specialist' },
  { minRep: 900, title: 'Senior Astrobiologist' },
  { minRep: 1400, title: 'Chief SETI Director' },
];

export function getRankForReputation(rep: number): string {
  let title = RANKS[0].title;
  for (const r of RANKS) {
    if (rep >= r.minRep) title = r.title;
  }
  return title;
}

/** Normalized frequency intervals [start, end] for Earth RFI & Hydroxyl Maser bands */
export const EARTH_RFI_BANDS: ReadonlyArray<[number, number]> = [
  [0.08, 0.20],
  [0.74, 0.86],
];

export const HYDROXYL_MASER_BANDS: ReadonlyArray<[number, number]> = [
  [0.44, 0.56],
];

export const SECTORS: SectorDef[] = [
  {
    id: 1,
    name: 'Sector 1: Proxima Training Array',
    starSystem: 'Proxima Centauri',
    distanceLy: '4.2 ly',
    baseMhz: 1420.0,
    spanKhz: 500,
    description: 'Calm nearby red dwarf sector. Learn to separate vertical Earth interference from slanted narrowband beacons.',
    targetDiscoveries: 3,
    maxActiveSignals: 3,
    baseNoise: 0.16,
    stormIntervalSec: 0,
    stormDurationSec: 0,
    allowPulsars: false,
    allowMasers: false,
    allowStorms: false,
    allowMultiBeam: false,
    minReputation: 0,
  },
  {
    id: 2,
    name: 'Sector 2: Tau Ceti Quiet Zone',
    starSystem: 'Tau Ceti',
    distanceLy: '11.9 ly',
    baseMhz: 1420.5,
    spanKhz: 500,
    description: 'Sun-like star with natural cosmic Pulsars and Hydroxyl Masers entering the band.',
    targetDiscoveries: 4,
    maxActiveSignals: 4,
    baseNoise: 0.22,
    stormIntervalSec: 28,
    stormDurationSec: 12,
    allowPulsars: true,
    allowMasers: true,
    allowStorms: true,
    allowMultiBeam: false,
    minReputation: 150,
  },
  {
    id: 3,
    name: 'Sector 3: TRAPPIST-1 Multi-World',
    starSystem: 'TRAPPIST-1',
    distanceLy: '40.7 ly',
    baseMhz: 1421.0,
    spanKhz: 500,
    description: 'Seven Earth-sized planets! Beware of sneaky drifting satellites—use Multi-Beam Verification to check off-target.',
    targetDiscoveries: 4,
    maxActiveSignals: 5,
    baseNoise: 0.27,
    stormIntervalSec: 24,
    stormDurationSec: 13,
    allowPulsars: true,
    allowMasers: true,
    allowStorms: true,
    allowMultiBeam: true,
    minReputation: 400,
  },
  {
    id: 4,
    name: 'Sector 4: Kepler-186 Deep Water Hole',
    starSystem: 'Kepler-186',
    distanceLy: '582 ly',
    baseMhz: 1421.5,
    spanKhz: 500,
    description: 'Fainter deep-space technosignatures buried in frequent solar storms and crowded maser clouds.',
    targetDiscoveries: 5,
    maxActiveSignals: 5,
    baseNoise: 0.32,
    stormIntervalSec: 20,
    stormDurationSec: 14,
    allowPulsars: true,
    allowMasers: true,
    allowStorms: true,
    allowMultiBeam: true,
    minReputation: 750,
  },
];

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    title: 'Step 1 of 4: Reading the Waterfall',
    instruction:
      'Welcome, Analyst! This scrolling screen is a Spectrogram (waterfall). Frequency runs left-to-right, and time flows downward. Click or drag anywhere on the waterfall to move your amber Lock-On Reticle.',
    hint: 'Click on the bright straight vertical line in the blue-marked Earth band to inspect it.',
    targetControl: 'waterfall',
  },
  {
    id: 1,
    title: 'Step 2 of 4: Filtering Earth Interference',
    instruction:
      'Notice how that signal goes straight down with 0.00 Hz/s Doppler Drift? Earth cell towers and satellites move with us, so they draw vertical lines! Turn ON the Earth RFI Filter or classify it as Earth RFI.',
    hint: 'Click "Earth RFI" in the Classify & Publish deck (or toggle Earth RFI Filter).',
    targetControl: 'classify-earth',
  },
  {
    id: 2,
    title: 'Step 3 of 4: Spotting a Doppler-Drifting Beacon',
    instruction:
      'Now look for a razor-thin glowing amber line that SLANTS diagonally as it scrolls down! That slant is Doppler Drift—caused by a distant planet spinning as it transmits.',
    hint: 'Click the slanted narrowband line on the waterfall to lock onto it.',
    targetControl: 'waterfall',
  },
  {
    id: 3,
    title: 'Step 4 of 4: Publish Your Discovery!',
    instruction:
      'Locked on! Check the readout: tiny Bandwidth (< 5 Hz) and steady non-zero Doppler Drift. That matches an artificial Technosignature! Click "Technosignature" to publish and earn Observatory Reputation.',
    hint: 'Click "Technosignature" to complete your training!',
    targetControl: 'classify-techno',
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  pulsar: {
    id: 'pulsar',
    title: 'New Phenomenon: Cosmic Pulsar!',
    badge: 'NATURAL COSMIC',
    badgeColor: '#A855F7',
    summary:
      'A Pulsar is a rapidly spinning dead star (neutron star) that sweeps a lighthouse beam of radio waves across space. Because it is natural, its energy spreads across a wide Broadband flash—lighting up a whole horizontal stripe every beat!',
    tip: 'Lock onto the rhythmic wide flashing band and classify it as Natural Cosmic to keep our catalog clean.',
    glossaryId: 'pulsar',
  },
  hydroxyl_maser: {
    id: 'hydroxyl_maser',
    title: 'New Phenomenon: Hydroxyl Maser!',
    badge: 'NATURAL COSMIC',
    badgeColor: '#A855F7',
    summary:
      'Space clouds containing hydroxyl (OH) molecules can act like natural microwave lasers—called Masers! They look narrow at first glance, but they are slightly fuzzier (wider bandwidth) and sit inside the natural Maser band without smooth planetary Doppler drift.',
    tip: 'You can toggle the Maser Filter to dim natural OH clouds, or lock on and classify them as Natural Cosmic.',
    glossaryId: 'hydroxyl_maser',
  },
  solar_storm: {
    id: 'solar_storm',
    title: 'Alert: Solar Static Storm!',
    badge: 'SOLAR WEATHER',
    badgeColor: '#F43F5E',
    summary:
      'A burst of charged particles from our Sun is flooding the radio telescope with heavy broadband static! Faint technosignatures will vanish into the red-violet snow.',
    tip: 'Turn ON Signal Averaging (Integration) in the control deck! Averaging blends multiple scans together—random static cancels out while real narrowband lines stay bright.',
    glossaryId: 'signal_averaging',
  },
  multi_beam: {
    id: 'multi_beam',
    title: 'Upgrade Unlocked: Multi-Beam Check!',
    badge: 'REAL SETI WORKFLOW',
    badgeColor: '#10B981',
    summary:
      'Some orbiting Earth satellites also show Doppler drift as they fly overhead! Real SETI astronomers solve this by pointing the dish OFF-TARGET for a moment. A real alien beacon disappears off-target, while a nearby satellite leaks into every beam.',
    tip: 'Before publishing a slanted signal in Sector 3+, click "Multi-Beam Check"! If it stays visible OFF-SOURCE, it is Earth RFI—not an alien beacon!',
    glossaryId: 'multi_beam',
  },
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'spectrogram',
    term: 'Spectrogram (Waterfall)',
    shortTag: 'VISUAL TOOL',
    color: '#FFB000',
    plainDefinition:
      'A live heat-map of radio waves. Left-to-right shows radio frequency (like tuning a car radio), and top-to-bottom shows time scrolling like a waterfall.',
    howToSpot: 'Bright glowing lines mean strong radio energy at that exact frequency.',
    realWorldNote: 'SETI projects like Breakthrough Listen inspect millions of waterfall plots every night.',
  },
  {
    id: 'narrowband',
    term: 'Narrowband Signal',
    shortTag: 'ARTIFICIAL CLUE',
    color: '#10B981',
    plainDefinition:
      'A radio signal squeezed into a razor-thin frequency channel (around 1 Hz wide). Nature rarely makes signals this tight—transmitters built by technology do!',
    howToSpot: 'Looks like a crisp, needle-thin bright amber thread on the waterfall.',
    realWorldNote: 'Human spacecraft like Voyager 1 transmit narrowband tones just a few Hz wide.',
  },
  {
    id: 'broadband',
    term: 'Broadband Noise',
    shortTag: 'NATURAL STATIC',
    color: '#F43F5E',
    plainDefinition:
      'Radio energy spread messy and wide across many frequencies at once—like the static hiss between radio stations.',
    howToSpot: 'Fills large chunks of the screen with speckles or wide horizontal flashes.',
    realWorldNote: 'Stars, lightning, galaxies, and the Big Bang afterglow all emit broadband radio waves.',
  },
  {
    id: 'doppler_drift',
    term: 'Doppler Drift',
    shortTag: 'PLANET MOTION',
    color: '#FFB000',
    plainDefinition:
      'A smooth, gradual shift in a signal’s frequency caused by movement—just like how a passing ambulance siren changes pitch. A spinning alien planet shifts its transmitter’s frequency steadily.',
    howToSpot: 'Draws a clean, slanted (diagonal) line on the waterfall instead of going straight down.',
    realWorldNote: 'Zero drift (straight vertical line) usually means the signal is sitting right here on Earth!',
  },
  {
    id: 'earth_rfi',
    term: 'Earth Interference (RFI)',
    shortTag: 'HUMAN NOISE',
    color: '#38BDF8',
    plainDefinition:
      'Radio Frequency Interference from human tech—cell towers, Wi-Fi, radar, and GPS satellites. It is the #1 false alarm in SETI searches.',
    howToSpot: 'Often straight vertical lines (0 Hz/s drift), or inside known cyan Earth bands.',
    realWorldNote: 'Even a microwave oven opened early at Parkes Observatory once fooled astronomers!',
  },
  {
    id: 'pulsar',
    term: 'Pulsar',
    shortTag: 'NEUTRON STAR',
    color: '#A855F7',
    plainDefinition:
      'A super-dense spinning star remnant that flashes regular radio pulses like a cosmic lighthouse.',
    howToSpot: 'Wide horizontal purple-amber flashes repeating on a steady rhythm.',
    realWorldNote: 'When the first pulsar was discovered in 1967, astronomers playfully nicknamed it LGM-1 ("Little Green Men")!',
  },
  {
    id: 'hydroxyl_maser',
    term: 'Hydroxyl Maser',
    shortTag: 'SPACE CLOUD',
    color: '#A855F7',
    plainDefinition:
      'A giant cloud of hydroxyl (OH) gas in space that naturally amplifies radio waves at specific frequencies, like a cosmic microwave laser.',
    howToSpot: 'Slightly fuzzy narrow line sitting in the violet Maser band with near-zero drift.',
    realWorldNote: 'The quiet band between Hydrogen (1420 MHz) and Hydroxyl (1665 MHz) is called the Cosmic Water Hole.',
  },
  {
    id: 'snr',
    term: 'Signal-to-Noise Ratio (SNR)',
    shortTag: 'CLARITY METER',
    color: '#FFB000',
    plainDefinition:
      'Measures how much stronger a signal is compared to the background static, measured in decibels (dB). Higher SNR means a clearer, more trustworthy detection.',
    howToSpot: 'Watch the SNR meter in the top bar—aim for strong positive dB when locking on.',
    realWorldNote: 'Astronomers usually require a high SNR before announcing a candidate discovery.',
  },
  {
    id: 'signal_averaging',
    term: 'Signal Averaging',
    shortTag: 'NOISE REDUCTION',
    color: '#10B981',
    plainDefinition:
      'Combining multiple snapshots of the sky over time (integration). Random static averages out to flat grey, while steady signals add up and shine brightly!',
    howToSpot: 'Toggle Signal Averaging ON during Solar Static Storms to reveal hidden slanted lines.',
    realWorldNote: 'Real radio observatories integrate faint signals for minutes or hours to boost SNR.',
  },
  {
    id: 'multi_beam',
    term: 'Multi-Beam Verification',
    shortTag: 'FALSE-POSITIVE CHECK',
    color: '#10B981',
    plainDefinition:
      'Checking whether a signal disappears when the telescope looks slightly away from the target star (OFF-SOURCE).',
    howToSpot: 'True deep-space beacons vanish OFF-SOURCE; orbiting Earth satellites stay visible in both beams.',
    realWorldNote: 'The famous "BLC1" candidate from Proxima Centauri was later ruled out using ON/OFF source checks!',
  },
];

export const SETI_FUN_FACTS: string[] = [
  'The 1420 MHz frequency is emitted by neutral hydrogen—the most common element in the universe—making it a natural meeting spot on the cosmic radio dial.',
  'Voyager 1 is over 24 billion kilometers away, yet NASA hears its 20-watt narrowband transmitter because all its power is focused into a tiny channel.',
  'In 1977, the Big Ear radio telescope detected a 72-second narrowband signal so striking that astronomer Jerry Ehman circled it and wrote "Wow!" in red ink.',
  'Real SETI pipelines scan billions of 1-Hz channels simultaneously using supercomputers and machine learning to filter out satellites.',
];
