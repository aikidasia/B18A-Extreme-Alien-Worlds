import type { ConceptPopup, GlossaryEntry, StarSystemCase } from '../types';

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  intro_lightcurve: {
    id: 'intro_lightcurve',
    badge: 'CONCEPT 01 • TRANSIT PHOTOMETRY',
    title: 'Reading a Star\'s Light Curve',
    body: 'When a giant planet passes in front of its star, it blocks a tiny fraction of starlight — creating a U-shaped dip in brightness called a Transit Light Curve.',
    tip: 'If a planet orbits alone, every transit arrives right on schedule at the dashed Expected Mid-Transit (0 min) line. An unseen moon tugs on the planet, making it arrive early (−) or late (+)!'
  },
  starspot_noise: {
    id: 'starspot_noise',
    badge: 'CONCEPT 02 • STARSPOT NOISE',
    title: 'Watch Out for Starspot Decoys!',
    body: 'Young, magnetically active stars have cool, dark patches called Starspots. As the star spins, starspots create random bumps or jagged dips in brightness that can look like fake timing shifts.',
    tip: 'Select the Mask Starspot tool and click irregular bumps or off-center dips to filter them out. True exomoons create smooth, repeating waves — starspots are random scatter!'
  },
  shoulder_phase: {
    id: 'shoulder_phase',
    badge: 'CONCEPT 03 • DOUBLE-DIP SHOULDERS',
    title: 'Spotting Moon Shoulder Dips',
    body: 'A Mars- or Earth-sized exomoon blocks a tiny extra bit of starlight just before or just after its gas giant crosses the star — forming a faint "shoulder dip" on the edge of the main transit.',
    tip: 'Toggle Shoulder Zoom to magnify the top edges of the transit dip! Notice how a real moon\'s shoulder switches sides (leading vs. trailing) as the moon orbits.'
  },
  null_control: {
    id: 'null_control',
    badge: 'CONCEPT 04 • CONTROL SYSTEMS',
    title: 'Why "No Moon" Matters in Science',
    body: 'Real exoplanet telescopes like Kepler, TESS, and JWST scan hundreds of habitable-zone giants. Most have no detectable large moon, showing flat O-C timing right near 0 minutes.',
    tip: 'Confirming a clean "No Moon Detected" baseline prevents false alarms and helps astronomers focus precious telescope time on the best ocean-world candidates.'
  },
  real_workflow: {
    id: 'real_workflow',
    badge: 'CONCEPT 05 • DEEP-SPACE TTV FIT',
    title: 'Final Survey: Subtle Habitable Exomoon',
    body: 'In real observatory data, an Earth-sized moon around a distant gas giant creates a delicate signal buried inside photon noise and starspots.',
    tip: 'Combine all three detective skills: mask the starspots first, mark every transit midpoint carefully to check the O-C Sine Fit %, and use Shoulder Zoom to confirm the faint moon dip!'
  }
};

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'Transit Light Curve',
    shortDef: 'A graph showing a star\'s brightness over time as a planet crosses in front of it, creating a smooth U-shaped dip.',
    example: 'Like watching a moth fly across a distant porch light — the light dims slightly for a few hours.',
    accent: 'cyan'
  },
  {
    term: 'Expected Mid-Transit (C)',
    shortDef: 'The exact clockwork time ("Calculated" time) a planet would cross the center of its star if no moon were tugging on it.',
    example: 'Shown as the vertical dashed amber line at 0 minutes on the Light-Curve Inspector.',
    accent: 'amber'
  },
  {
    term: 'O − C (Observed minus Calculated)',
    shortDef: 'The difference in minutes between when a transit actually happened (Observed) and when it was expected (Calculated).',
    example: '−15 min means the planet arrived 15 minutes early; +15 min means 15 minutes late.',
    accent: 'cyan'
  },
  {
    term: 'Transit Timing Variation (TTV)',
    shortDef: 'A repeating early-and-late sine wave in O − C arrival times caused by an orbiting moon\'s gravitational tug on its host planet.',
    example: 'Because the planet and moon orbit their shared center of mass, the planet wobbles ahead and behind schedule.',
    accent: 'emerald'
  },
  {
    term: 'Transit Shoulder Dip (Double-Dip)',
    shortDef: 'A tiny secondary brightness dip right before (leading) or after (trailing) the main gas giant transit when the moon itself blocks starlight.',
    example: 'Use Shoulder Zoom to magnify the edges of the main U-dip and spot these faint steps!',
    accent: 'emerald'
  },
  {
    term: 'Starspot Noise',
    shortDef: 'Random brightness bumps or irregular dips caused by dark magnetic spots on a spinning star, not by a moon.',
    example: 'Starspots produce messy scatter on the O − C plot rather than a smooth repeating sine wave.',
    accent: 'amber'
  },
  {
    term: 'Habitable Zone',
    shortDef: 'The "Goldilocks" distance around a star where temperatures allow liquid water oceans to exist on a rocky world.',
    example: 'Even if a gas giant has no solid ground, a large rocky exomoon orbiting it in the habitable zone could host lush oceans!',
    accent: 'emerald'
  },
  {
    term: 'Sine Fit % (Periodicity)',
    shortDef: 'How closely your plotted O − C points match a smooth, repeating gravitational wave. High Sine Fit % (70%+) strongly points to a real orbiting companion.',
    example: 'Random starspots usually score below 40% Sine Fit because they don\'t repeat cleanly.',
    accent: 'cyan'
  }
];

export const RANKS = [
  { minScore: 0, title: 'Cadet Observer' },
  { minScore: 800, title: 'Junior Analyst' },
  { minScore: 1700, title: 'Photometry Specialist' },
  { minScore: 2700, title: 'Senior Exomoon Detective' },
  { minScore: 3700, title: 'Chief TTV Astronomer' }
];

export function getRankForScore(totalScore: number): string {
  let rank = RANKS[0].title;
  for (const r of RANKS) {
    if (totalScore >= r.minScore) rank = r.title;
  }
  return rank;
}

export const CASES: StarSystemCase[] = [
  {
    id: 'aurelia-7b',
    caseNumber: 1,
    name: 'AURELIA-7b',
    sector: 'Aurelia Habitable Sector',
    starType: 'Calm G2V Yellow-Gold Star',
    orbitalPeriodDays: 294.2,
    transitDurationHours: 4.2,
    transitDepth: 0.0135,
    correctVerdict: 'exomoon',
    hasMoon: true,
    moonName: 'Aurelia-7b I (Pelagia)',
    moonSizeLabel: '1.15× Earth Radius • Deep Ocean World',
    ttvAmplitudeMin: 18,
    ttvPeriodEpochs: 4.0,
    ttvPhaseOffset: 0.35,
    briefing: 'A calm habitable-zone gas giant showing suspiciously early and late transit arrivals. Perfect training case to learn TTV hunting!',
    debriefSummary: 'Exomoon Confirmed! Aurelia-7b I is a warm, Earth-sized ocean exomoon whose gravitational tug pulls its gas giant ±18 minutes ahead and behind schedule in a clean periodic sine wave.',
    scienceFact: 'When a gas giant and a large exomoon orbit their shared center of mass (barycenter), the planet speeds up and slows down — creating measurable Transit Timing Variations!',
    conceptPopupId: 'intro_lightcurve',
    starTint: '#FBBF24',
    planetTint: '#38BDF8',
    epochs: [
      {
        epochIndex: 1,
        trueOCMinutes: 17.0,
        moonPhaseRad: 1.25,
        noiseSeed: 101,
        noiseLevel: 0.00018,
        features: [
          { id: 'c1e1_sh', kind: 'shoulder', timeHours: -2.45, widthHours: 0.48, depth: -0.0022, label: 'Leading Moon Shoulder' }
        ]
      },
      {
        epochIndex: 2,
        trueOCMinutes: 5.5,
        moonPhaseRad: 2.82,
        noiseSeed: 102,
        noiseLevel: 0.00018,
        features: []
      },
      {
        epochIndex: 3,
        trueOCMinutes: -16.8,
        moonPhaseRad: 4.39,
        noiseSeed: 103,
        noiseLevel: 0.00018,
        features: [
          { id: 'c1e3_sh', kind: 'shoulder', timeHours: 2.45, widthHours: 0.48, depth: -0.0022, label: 'Trailing Moon Shoulder' }
        ]
      },
      {
        epochIndex: 4,
        trueOCMinutes: -6.2,
        moonPhaseRad: 5.96,
        noiseSeed: 104,
        noiseLevel: 0.00018,
        features: []
      },
      {
        epochIndex: 5,
        trueOCMinutes: 17.2,
        moonPhaseRad: 1.25,
        noiseSeed: 105,
        noiseLevel: 0.00018,
        features: [
          { id: 'c1e5_sh', kind: 'shoulder', timeHours: -2.42, widthHours: 0.48, depth: -0.0022, label: 'Leading Moon Shoulder' }
        ]
      },
      {
        epochIndex: 6,
        trueOCMinutes: 6.0,
        moonPhaseRad: 2.82,
        noiseSeed: 106,
        noiseLevel: 0.00018,
        features: []
      }
    ]
  },
  {
    id: 'kestrel-4c',
    caseNumber: 2,
    name: 'KESTREL-4c',
    sector: 'Kestrel Young Cluster',
    starType: 'Active K1V Orange Dwarf',
    orbitalPeriodDays: 162.8,
    transitDurationHours: 3.8,
    transitDepth: 0.0115,
    correctVerdict: 'starspot',
    hasMoon: false,
    ttvAmplitudeMin: 0,
    ttvPeriodEpochs: 0,
    ttvPhaseOffset: 0,
    briefing: 'Automated alerts flagged erratic timing shifts around Kestrel-4c — but this young orange star is covered in spinning magnetic starspots. Check if the signal is real!',
    debriefSummary: 'False Positive: Starspot Noise! Once the irregular starspot bumps were masked, the O-C timing showed random scatter with no periodic sine wave and no true moon shoulders.',
    scienceFact: 'Starspot crossings are the #1 impostor in exomoon hunts! When a planet passes over a dark spot on a star, the light curve briefly bumps upward, distorting the measured midpoint.',
    conceptPopupId: 'starspot_noise',
    starTint: '#F59E0B',
    planetTint: '#818CF8',
    epochs: [
      {
        epochIndex: 1,
        trueOCMinutes: -5.5,
        moonPhaseRad: 0.4,
        noiseSeed: 201,
        noiseLevel: 0.00038,
        features: [
          { id: 'c2e1_sp', kind: 'starspot', timeHours: -3.4, widthHours: 0.42, depth: -0.0028, label: 'Off-Transit Starspot Dip' }
        ]
      },
      {
        epochIndex: 2,
        trueOCMinutes: 8.2,
        moonPhaseRad: 1.5,
        noiseSeed: 202,
        noiseLevel: 0.00042,
        features: [
          { id: 'c2e2_sp', kind: 'starspot', timeHours: 0.65, widthHours: 0.35, depth: 0.0034, label: 'Starspot Crossing Bump' }
        ]
      },
      {
        epochIndex: 3,
        trueOCMinutes: 4.8,
        moonPhaseRad: 2.7,
        noiseSeed: 203,
        noiseLevel: 0.00038,
        features: []
      },
      {
        epochIndex: 4,
        trueOCMinutes: -9.4,
        moonPhaseRad: 3.8,
        noiseSeed: 204,
        noiseLevel: 0.00044,
        features: [
          { id: 'c2e4_sp', kind: 'starspot', timeHours: -0.75, widthHours: 0.36, depth: 0.0032, label: 'Starspot Crossing Bump' }
        ]
      },
      {
        epochIndex: 5,
        trueOCMinutes: 2.1,
        moonPhaseRad: 4.9,
        noiseSeed: 205,
        noiseLevel: 0.00040,
        features: [
          { id: 'c2e5_sp', kind: 'starspot', timeHours: 3.2, widthHours: 0.45, depth: -0.0026, label: 'Rotating Starspot Dip' }
        ]
      },
      {
        epochIndex: 6,
        trueOCMinutes: -3.2,
        moonPhaseRad: 5.8,
        noiseSeed: 206,
        noiseLevel: 0.00038,
        features: []
      }
    ]
  },
  {
    id: 'vespers-11b',
    caseNumber: 3,
    name: 'VESPERS-11b',
    sector: 'Vespers Drift',
    starType: 'Moderately Active G8V Star',
    orbitalPeriodDays: 218.5,
    transitDurationHours: 4.0,
    transitDepth: 0.0125,
    correctVerdict: 'exomoon',
    hasMoon: true,
    moonName: 'Vespers-11b I (Calypso)',
    moonSizeLabel: '0.78× Earth Radius • Mars-Plus Archipelago Moon',
    ttvAmplitudeMin: 12.5,
    ttvPeriodEpochs: 3.5,
    ttvPhaseOffset: 0.9,
    briefing: 'Vespers-11b orbits in the temperate zone of a moderately spotted star. Separate the occasional starspot noise from any repeating exomoon timing wave!',
    debriefSummary: 'Exomoon Confirmed! Despite two starspot anomalies, Vespers-11b shows a clear ±12.5 minute repeating TTV oscillation backed by alternating leading and trailing shoulder dips.',
    scienceFact: 'A Mars-to-Earth-sized exomoon can hold onto a thick atmosphere and liquid surface water for billions of years if it receives both starlight and gentle tidal warmth from its gas giant.',
    conceptPopupId: 'shoulder_phase',
    starTint: '#FCD34D',
    planetTint: '#2DD4BF',
    epochs: [
      {
        epochIndex: 1,
        trueOCMinutes: 12.2,
        moonPhaseRad: 1.4,
        noiseSeed: 301,
        noiseLevel: 0.00030,
        features: [
          { id: 'c3e1_sh', kind: 'shoulder', timeHours: -2.35, widthHours: 0.42, depth: -0.0017, label: 'Leading Moon Shoulder' }
        ]
      },
      {
        epochIndex: 2,
        trueOCMinutes: -6.4,
        moonPhaseRad: 3.2,
        noiseSeed: 302,
        noiseLevel: 0.00032,
        features: [
          { id: 'c3e2_sp', kind: 'starspot', timeHours: 3.35, widthHours: 0.38, depth: -0.0024, label: 'Off-Transit Starspot' }
        ]
      },
      {
        epochIndex: 3,
        trueOCMinutes: -10.8,
        moonPhaseRad: 4.9,
        noiseSeed: 303,
        noiseLevel: 0.00028,
        features: [
          { id: 'c3e3_sh', kind: 'shoulder', timeHours: 2.38, widthHours: 0.42, depth: -0.0017, label: 'Trailing Moon Shoulder' }
        ]
      },
      {
        epochIndex: 4,
        trueOCMinutes: 9.2,
        moonPhaseRad: 0.5,
        noiseSeed: 304,
        noiseLevel: 0.00034,
        features: [
          { id: 'c3e4_sp', kind: 'starspot', timeHours: 0.45, widthHours: 0.34, depth: 0.0028, label: 'Starspot Crossing Bump' }
        ]
      },
      {
        epochIndex: 5,
        trueOCMinutes: 8.8,
        moonPhaseRad: 2.2,
        noiseSeed: 305,
        noiseLevel: 0.00028,
        features: [
          { id: 'c3e5_sh', kind: 'shoulder', timeHours: -2.30, widthHours: 0.42, depth: -0.0016, label: 'Leading Moon Shoulder' }
        ]
      },
      {
        epochIndex: 6,
        trueOCMinutes: -12.1,
        moonPhaseRad: 4.1,
        noiseSeed: 306,
        noiseLevel: 0.00028,
        features: []
      }
    ]
  },
  {
    id: 'thalassa-9d',
    caseNumber: 4,
    name: 'THALASSA-9d',
    sector: 'Thalassa Quiet Rim',
    starType: 'Quiet G5V Sun-Like Star',
    orbitalPeriodDays: 340.1,
    transitDurationHours: 4.4,
    transitDepth: 0.0110,
    correctVerdict: 'none',
    hasMoon: false,
    ttvAmplitudeMin: 0,
    ttvPeriodEpochs: 0,
    ttvPhaseOffset: 0,
    briefing: 'A prime habitable-zone gas giant around a very quiet sun-like star. Inspect all six epochs carefully — is there a hidden exomoon, or is this giant traveling solo?',
    debriefSummary: 'No Moon Detected! Thalassa-9d transits like cosmic clockwork right on the 0-minute Expected Mid-Transit line with clean symmetric shoulders and no periodic TTV wave.',
    scienceFact: 'In astronomy, a confirmed "null result" is valuable scientific data! It sets strict upper limits on how big a moon could be around that planet.',
    conceptPopupId: 'null_control',
    starTint: '#FDE68A',
    planetTint: '#60A5FA',
    epochs: [
      { epochIndex: 1, trueOCMinutes: 0.8, moonPhaseRad: 0.2, noiseSeed: 401, noiseLevel: 0.00022, features: [] },
      { epochIndex: 2, trueOCMinutes: -1.1, moonPhaseRad: 1.1, noiseSeed: 402, noiseLevel: 0.00022, features: [] },
      { epochIndex: 3, trueOCMinutes: 0.4, moonPhaseRad: 2.3, noiseSeed: 403, noiseLevel: 0.00024, features: [] },
      { epochIndex: 4, trueOCMinutes: -0.6, moonPhaseRad: 3.4, noiseSeed: 404, noiseLevel: 0.00022, features: [] },
      { epochIndex: 5, trueOCMinutes: 1.2, moonPhaseRad: 4.5, noiseSeed: 405, noiseLevel: 0.00022, features: [] },
      { epochIndex: 6, trueOCMinutes: -0.9, moonPhaseRad: 5.6, noiseSeed: 406, noiseLevel: 0.00024, features: [] }
    ]
  },
  {
    id: 'helios-22b',
    caseNumber: 5,
    name: 'HELIOS-22b',
    sector: 'Deep Observatory Frontier',
    starType: 'Distant F9V Star (Faint Photometry)',
    orbitalPeriodDays: 412.6,
    transitDurationHours: 4.6,
    transitDepth: 0.0105,
    correctVerdict: 'exomoon',
    hasMoon: true,
    moonName: 'Helios-22b I (Veridia)',
    moonSizeLabel: '0.96× Earth Radius • Temperate Biosphere',
    ttvAmplitudeMin: 9.0,
    ttvPeriodEpochs: 4.5,
    ttvPhaseOffset: -0.4,
    briefing: 'Final Deep-Space Survey! Helios-22b is faint and noisy with starspot decoys, but hints of a subtle Earth-sized ocean exomoon lurk in the timing residuals. Use every tool!',
    debriefSummary: 'Breakthrough Discovery! You isolated Helios-22b I — a subtle Earth-sized habitable-zone exomoon — by filtering out 3 starspot decoys, fitting the ±9 min TTV wave, and confirming the faint shoulder dips!',
    scienceFact: 'Next-generation space telescopes combine TTV timing with ultra-precise photometry to hunt Earth-sized exomoons hundreds of light-years away.',
    conceptPopupId: 'real_workflow',
    starTint: '#FEF08A',
    planetTint: '#34D399',
    epochs: [
      {
        epochIndex: 1,
        trueOCMinutes: -3.6,
        moonPhaseRad: 5.9,
        noiseSeed: 501,
        noiseLevel: 0.00034,
        features: [
          { id: 'c5e1_sp', kind: 'starspot', timeHours: -3.6, widthHours: 0.40, depth: -0.0023, label: 'Starspot Anomaly' }
        ]
      },
      {
        epochIndex: 2,
        trueOCMinutes: 7.4,
        moonPhaseRad: 1.0,
        noiseSeed: 502,
        noiseLevel: 0.00034,
        features: [
          { id: 'c5e2_sh', kind: 'shoulder', timeHours: -2.62, widthHours: 0.44, depth: -0.00145, label: 'Faint Leading Shoulder' }
        ]
      },
      {
        epochIndex: 3,
        trueOCMinutes: 7.2,
        moonPhaseRad: 2.3,
        noiseSeed: 503,
        noiseLevel: 0.00036,
        features: [
          { id: 'c5e3_sp', kind: 'starspot', timeHours: 0.5, widthHours: 0.34, depth: 0.0026, label: 'Starspot Crossing Bump' }
        ]
      },
      {
        epochIndex: 4,
        trueOCMinutes: -4.2,
        moonPhaseRad: 3.7,
        noiseSeed: 504,
        noiseLevel: 0.00034,
        features: [
          { id: 'c5e4_sh', kind: 'shoulder', timeHours: 2.65, widthHours: 0.44, depth: -0.00145, label: 'Faint Trailing Shoulder' }
        ]
      },
      {
        epochIndex: 5,
        trueOCMinutes: -8.9,
        moonPhaseRad: 5.0,
        noiseSeed: 505,
        noiseLevel: 0.00034,
        features: [
          { id: 'c5e5_sp', kind: 'starspot', timeHours: 3.55, widthHours: 0.40, depth: -0.0022, label: 'Starspot Anomaly' }
        ]
      },
      {
        epochIndex: 6,
        trueOCMinutes: 1.5,
        moonPhaseRad: 0.1,
        noiseSeed: 506,
        noiseLevel: 0.00034,
        features: [
          { id: 'c5e6_sh', kind: 'shoulder', timeHours: -2.60, widthHours: 0.44, depth: -0.0014, label: 'Faint Leading Shoulder' }
        ]
      }
    ]
  }
];
