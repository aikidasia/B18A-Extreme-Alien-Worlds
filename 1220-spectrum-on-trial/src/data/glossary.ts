import type { ConceptPopup, GlossaryEntry } from '../types';

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'transmission_spectrum',
    term: 'Transmission Spectrum',
    category: 'Spectroscopy',
    shortTag: 'Light Barcode',
    plainDefinition:
      'When an exoplanet passes in front of its star, starlight shines through the planet’s atmosphere. Different gases soak up specific colors (wavelengths) of light, leaving peaks in absorption that act like a chemical barcode.',
    realWorldNote:
      'Space telescopes like JWST measure these tiny dips—often just a few dozen parts per million (ppm) of starlight!',
  },
  {
    id: 'biosignature',
    term: 'Biosignature',
    category: 'Biosignatures',
    shortTag: 'Evidence of Life',
    plainDefinition:
      'A gas, molecule, or pattern in a planet’s atmosphere that strongly points to living organisms—such as forests, ocean algae, or microbes—actively changing the air.',
    realWorldNote:
      'Scientists never rely on one gas alone; they look for multiple matching clues and rule out non-living explanations first.',
  },
  {
    id: 'disequilibrium',
    term: 'Chemical Disequilibrium',
    category: 'Biosignatures',
    shortTag: 'O₂ + CH₄ Together',
    plainDefinition:
      'When two gases that normally destroy each other (like Oxygen and Methane) are both present at the same time. Without life constantly refilling both gases, they would quickly react and vanish!',
    realWorldNote:
      'On Earth, photosynthetic life pumps out O₂ while microbes release CH₄—keeping our atmosphere out of chemical balance.',
  },
  {
    id: 'abiotic_false_positive',
    term: 'Abiotic False Positive',
    category: 'False Positives',
    shortTag: 'Fake Life Signal',
    plainDefinition:
      'A non-living ("abiotic") natural process—like harsh starlight or volcanoes—that creates a gas we usually associate with life, fooling observers who don’t check the full evidence.',
    realWorldNote:
      'Ruling out abiotic false positives is the #1 challenge in modern exoplanet astrobiology.',
  },
  {
    id: 'photolysis',
    term: 'UV Photolysis',
    category: 'False Positives',
    shortTag: 'Starlight Splitting Air',
    plainDefinition:
      'High-energy ultraviolet (UV) starlight acts like tiny chemical scissors, snapping water vapor (H₂O) or carbon dioxide (CO₂) apart into pieces—leaving behind fake oxygen (O₂) with zero life needed.',
    realWorldNote:
      'If water is split, light hydrogen atoms escape to space while heavy oxygen stays behind, building a thick fake-O₂ atmosphere!',
  },
  {
    id: 'mdwarf_flares',
    term: 'Red Dwarf (M-Dwarf) UV Flares',
    category: 'False Positives',
    shortTag: 'Stormy Small Stars',
    plainDefinition:
      'Small, dim red stars (M-dwarfs) are famous for violent ultraviolet flares. Because habitable-zone planets orbit very close to them, those flares can blast atmospheres and create huge amounts of abiotic O₂.',
    realWorldNote:
      'Famous systems like TRAPPIST-1 orbit M-dwarfs, so astronomers carefully measure stellar UV activity before claiming life.',
  },
  {
    id: 'volcanism',
    term: 'Volcanic Outgassing',
    category: 'False Positives',
    shortTag: 'Geological Plumes',
    plainDefinition:
      'Active volcanoes release massive clouds of carbon dioxide (CO₂), sulfur dioxide (SO₂), and even non-living methane (CH₄) from deep inside a rocky planet—no biology required.',
    realWorldNote:
      'JWST actually detected photochemical SO₂ on an exoplanet (WASP-39b), proving we can spot sulfur chemistry from light-years away.',
  },
  {
    id: 'co2_photolysis',
    term: 'Desiccated CO₂ Photolysis',
    category: 'False Positives',
    shortTag: 'Dry-World Fake O₂',
    plainDefinition:
      'On a bone-dry planet with almost no water vapor, UV light splits CO₂ into Carbon Monoxide (CO) and Oxygen (O₂). Without water to help them recombine, both CO and fake O₂ build up together.',
    realWorldNote:
      'Detecting strong CO alongside O₂ (an "anti-biosignature" pair) immediately tips off judges that oxygen is non-living.',
  },
  {
    id: 'hwo_resolution',
    term: 'HWO High-Resolution Filter',
    category: 'Observatories',
    shortTag: 'Next-Gen Telescope',
    plainDefinition:
      'The Habitable Worlds Observatory (HWO) is NASA’s planned next-generation space telescope. Compared to JWST, HWO offers razor-sharp spectral resolution and lower noise, separating blended gas peaks like O₃, CH₄, and CO.',
    realWorldNote:
      'HWO is specifically designed to study Earth-sized worlds around Sun-like stars and search for true chemical disequilibrium.',
  },
  {
    id: 'photochemical_haze',
    term: 'Atmospheric Haze & Error Bars',
    category: 'Spectroscopy',
    shortTag: 'Cloudy Uncertainty',
    plainDefinition:
      'Thick high-altitude clouds or haze block starlight from reaching lower air layers, muting spectral peaks. When a faint gas signal stays smaller than the measurement error bars, real scientists call it Inconclusive and collect more data.',
    realWorldNote:
      'Saying "We need more data" is a hallmark of great science—preventing false headlines about alien life!',
  },
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  intro_spectrum: {
    id: 'intro_spectrum',
    glossaryIds: ['transmission_spectrum', 'biosignature', 'disequilibrium'],
    badge: 'NEW CONCEPT • SPECTROSCOPY 101',
    title: 'Welcome to the Astrobiology Court, Judge!',
    body: [
      'Your job is to inspect exoplanet atmospheres and decide whether a planet shows genuine evidence of life (a Biosignature) or a non-living trick (an Abiotic False Positive).',
      'On the bench is a Transmission Spectrum: when starlight passes through a planet’s air, each gas absorbs specific wavelengths, creating tall peaks on our graph.',
      'Remember the golden rule of astrobiology: Oxygen (O₂) alone is NOT proof of life! Look for Chemical Disequilibrium—like Oxygen (O₂) AND Methane (CH₄) coexisting—and always cross-examine the star first.',
    ],
    takeaway:
      'Plain-English Takeaway: Peaks on the graph are chemical fingerprints. Oxygen + Methane together under a calm star is a strong clue for life!',
    buttonLabel: 'Open Tutorial Case',
  },
  uv_photolysis: {
    id: 'uv_photolysis',
    glossaryIds: ['abiotic_false_positive', 'photolysis', 'mdwarf_flares'],
    badge: 'NEW HAZARD • ABIOTIC FALSE POSITIVE',
    title: 'Warning: Harsh UV Starlight Can Fake Oxygen!',
    body: [
      'This planet orbits an active Red Dwarf (M-Dwarf)—a small star known for blasting nearby worlds with intense Ultraviolet (UV) flares.',
      'Through a process called UV Photolysis, high-energy UV light snaps water vapor molecules (H₂O) apart. Tiny hydrogen atoms float away into space, leaving tons of leftover Oxygen (O₂) behind—with zero alien forests!',
    ],
    takeaway:
      'Plain-English Takeaway: Strong O₂ + H₂O under extreme UV flares (and NO Methane) is a classic fake-oxygen false positive.',
    buttonLabel: 'Inspect Pyros-d',
  },
  volcanic_outgassing: {
    id: 'volcanic_outgassing',
    glossaryIds: ['volcanism'],
    badge: 'NEW MECHANIC • GEOLOGICAL EVIDENCE',
    title: 'Not All Methane Comes From Living Microbes!',
    body: [
      'Methane (CH₄) can be produced by living organisms—but active volcanoes and hot underground rocks also pump out methane alongside Carbon Dioxide (CO₂) and pungent Sulfur Dioxide (SO₂).',
      'Use the "Check Volcanic Outgassing" button on the Cross-Examination Desk to test whether a planet’s gases come from fiery geology instead of biology.',
    ],
    takeaway:
      'Plain-English Takeaway: Methane + Sulfur Dioxide (SO₂) + CO₂ without Oxygen points to active volcanoes, not life.',
    buttonLabel: 'Inspect Vulcanis-9c',
  },
  co2_photolysis: {
    id: 'co2_photolysis',
    glossaryIds: ['co2_photolysis'],
    badge: 'NEW CLUE • ANTI-BIOSIGNATURE',
    title: 'Watch Out for Dry-World Carbon Monoxide (CO)!',
    body: [
      'Even without water vapor, UV starlight can still manufacture fake oxygen by splitting Carbon Dioxide (CO₂) into Oxygen (O₂) and Carbon Monoxide (CO).',
      'On a dry ("desiccated") world, CO piles up right next to O₂. Living microbes normally eat CO quickly, so seeing big CO + O₂ peaks together is an "anti-biosignature" warning!',
    ],
    takeaway:
      'Plain-English Takeaway: Strong CO₂ + CO + O₂ with no water vapor or methane means UV light is splitting CO₂ on a lifeless desert world.',
    buttonLabel: 'Inspect Aridia-7b',
  },
  hwo_upgrade: {
    id: 'hwo_upgrade',
    glossaryIds: ['hwo_resolution'],
    badge: 'OBSERVATORY UPGRADE UNLOCKED!',
    title: 'Habitable Worlds Observatory (HWO) Online!',
    body: [
      'In JWST Standard mode, noisy data and wider spectral bins can blur nearby gas peaks together—making Ozone (O₃, a proxy for O₂) and Methane (CH₄) hard to tell apart.',
      'You have unlocked the HWO High-Resolution Filter! Click the "HWO High-Res" toggle above the spectrograph (and try "Band Zoom") to sharpen the spectrum and cut measurement noise.',
    ],
    takeaway:
      'Plain-English Takeaway: Real astronomers upgrade from JWST to next-gen telescopes like HWO to separate overlapping gas fingerprints with confidence.',
    buttonLabel: 'Activate HWO Bench',
  },
  inconclusive_science: {
    id: 'inconclusive_science',
    glossaryIds: ['photochemical_haze'],
    badge: 'FINAL HEARING • SCIENTIFIC RIGOR',
    title: 'High-Stakes Case: Know When Evidence Isn’t Enough',
    body: [
      'Thick high-altitude haze can flatten spectral peaks, and noisy error bars can hide faint gases. Before certifying alien life—or dismissing a world forever—a great judge checks every forensic test AND HWO High-Res Zoom.',
      'If key gas signals remain buried inside measurement uncertainty, the bravest and most accurate ruling in science is: "Request More Data / Inconclusive"!',
    ],
    takeaway:
      'Plain-English Takeaway: Never guess when haze and error bars obscure the proof—combine UV, Volcanism, and HWO Zoom to judge fairly.',
    buttonLabel: 'Begin Final Hearing',
  },
};
