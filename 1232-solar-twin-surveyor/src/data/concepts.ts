import { ConceptEntry, ConceptId } from '../types';

export const CONCEPTS: Record<ConceptId, ConceptEntry> = {
  g_star: {
    id: 'g_star',
    title: 'G-Type Star (Solar Twin)',
    badge: 'STAR CLASSIFICATION',
    summary:
      'A G-type star is a warm, steady yellow-white star just like our own Sun. Because G-stars shine steadily for billions of years without violent flares, they are top priority targets when hunting for Earth 2.0.',
    realWorld:
      'Astronomers use spectral letters (O, B, A, F, G, K, M) from hottest to coolest. Our Sun is a G2V star, while slightly cooler K-type orange dwarfs are also promising hosts for temperate worlds.',
  },
  coronagraph: {
    id: 'coronagraph',
    title: 'Internal Coronagraph Mask',
    badge: 'OPTICAL INSTRUMENT',
    summary:
      'A coronagraph is a precision mask placed inside the telescope that blocks out a star’s blinding central glare — just like holding up your thumb to block the Sun so you can spot a distant airplane.',
    realWorld:
      'The planned 6-meter Habitable Worlds Observatory will use deformable mirrors controlled to picometer precision (smaller than a single atom!) to cancel stray starlight.',
  },
  contrast: {
    id: 'contrast',
    title: '10-Billion-to-1 Contrast',
    badge: 'DEEP-SPACE CHALLENGE',
    summary:
      'An Earth-like planet is 10 billion times dimmer than its Sun-like host star! Seeing it from light-years away is like trying to spot a tiny firefly hovering right next to a giant stadium searchlight thousands of miles away.',
    realWorld:
      'Without blocking 99.99999999% of the star’s light, an orbiting Earth twin is completely drowned out in the telescope’s camera.',
  },
  habitable_zone: {
    id: 'habitable_zone',
    title: 'The Habitable Zone',
    badge: 'ORBITAL SCIENCE',
    summary:
      'Shown as the soft green ring around the star, the Habitable Zone (or "Goldilocks Zone") is the orbital region where a rocky planet gets just enough starlight for liquid water to exist on its surface — not too hot, not too cold.',
    realWorld:
      'Being inside the Habitable Zone does not automatically mean a planet has life! Venus and Mars sit near our Sun’s edges, so we must check each planet’s atmosphere with spectroscopy.',
  },
  snr: {
    id: 'snr',
    title: 'Signal-to-Noise Ratio (SNR)',
    badge: 'EXPOSURE PLANNING',
    summary:
      'Faint planets send only a trickle of photons to our 6-meter mirror. Holding the camera shutter open longer (Deep Exposure) collects more planet light ("signal") so it stands out cleanly above random background "noise".',
    realWorld:
      'Telescope time is precious! Mission architects balance quick Short Scans for bright nearby stars against Deep Exposures for fainter or dustier star systems.',
  },
  spectra: {
    id: 'spectra',
    title: 'Biosignature Spectra',
    badge: 'ATMOSPHERIC ANALYSIS',
    summary:
      'When starlight reflects off a planet’s atmosphere, different gases absorb specific wavelengths of light, leaving dark dips in the spectrum. Finding Oxygen (O₂), Water vapor (H₂O), and Methane (CH₄) together is a strong clue for a living, temperate Earth 2.0!',
    realWorld:
      'Oxygen and methane normally destroy each other over time, so seeing both in an exoplanet’s spectrum suggests active biological or geological processes constantly replenishing them.',
  },
  slew_time: {
    id: 'slew_time',
    title: 'Telescope Slew Time',
    badge: 'MISSION OPERATIONS',
    summary:
      'A 6-meter space telescope cannot snap instantly across the sky. Turning its giant sunshield and stabilizing its mirrors to point at a new star sector uses mission days — so grouping nearby sky sectors in your queue saves valuable time!',
    realWorld:
      'Real space observatories at the Sun-Earth L2 point must always keep their sunshield facing the Sun while planning efficient multi-year observing schedules.',
  },
  dust: {
    id: 'dust',
    title: 'Exozodiacal Dust',
    badge: 'OBSERVING CONSTRAINT',
    summary:
      'Many star systems have faint belts of asteroid and comet dust orbiting in their Habitable Zone. This warm dust glows in starlight and adds noise to our images, requiring a Deep or Ultra-Deep Exposure to clearly measure planet spectra.',
    realWorld:
      'Measuring exozodiacal dust around nearby Sun-like stars is one of the biggest factors determining how long the Habitable Worlds Observatory must stare at each target.',
  },
};

export const CONCEPT_ORDER: ConceptId[] = [
  'g_star',
  'coronagraph',
  'contrast',
  'habitable_zone',
  'snr',
  'spectra',
  'slew_time',
  'dust',
];
