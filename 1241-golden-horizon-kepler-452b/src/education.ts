import type { ConceptCard, TutorialStep } from './types';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    badge: 'Step 1 of 4 · Mission Briefing',
    title: 'Welcome to Kepler-452b!',
    body:
      'You are a Stellar-Climate Futurist observing Kepler-452b—a rocky ocean world orbiting a Sun-like star that is 1.5 billion years older than our Sun. Watch the glowing rings around the star: the green band is the Habitable Zone where liquid oceans can survive.',
    tip: 'As the star ages from 4.5 to 10.0 billion years (Gyr), it steadily grows brighter and pushes the Habitable Zone outward!'
  },
  {
    badge: 'Step 2 of 4 · Balance Scale Fulcrum',
    title: 'Balance Heat Against Cooling',
    body:
      'Look at the Thermal Balance bar at the top of your screen. It works like a balance scale: Incoming Stellar Heat pulls left, while Planetary Cooling pulls right. If heat tips too far left, temperatures rise past 67 °C and oceans enter a Moist Greenhouse phase!',
    tip: 'Keep the golden marker near the center or toward Cooling to protect liquid water.'
  },
  {
    badge: 'Step 3 of 4 · Climate Controls & Radiators',
    body:
      'Use the Albedo Reflectors slider to bounce extra sunlight back into space, and the Vapor Retention slider to tune how much heat the atmosphere traps. Spend Energy to deploy Thermal Radiators—orbital satellites that shed excess heat into deep space.',
    title: 'Tune Climate & Deploy Radiators',
    tip: 'You can advance time smoothly (1× or 2×), pause to think, or click "+0.25 Gyr" to step forward epoch by epoch.'
  },
  {
    badge: 'Step 4 of 4 · Active Planetary Shields',
    title: 'Deflect Solar Ejections!',
    body:
      'Older stars still unleash bursts of hot plasma called Solar Ejections. Activate Magnetic Pulse to strengthen the blue magnetosphere, and fire a Resonant Flash (Spacebar or button) right as a flare approaches to ripple a golden shockwave that deflects it!',
    tip: 'Guide Kepler-452b’s oceans safely to 10.0 Gyr to complete the simulation!'
  }
];

export const CONCEPT_CARDS: Record<string, ConceptCard> = {
  luminosity: {
    id: 'luminosity',
    badge: 'Stellar Physics · 6.0 Gyr Milestone',
    title: 'Luminosity & Helium Ash',
    plainDefinition:
      'Luminosity is the total amount of light and heat energy a star radiates every second.',
    howItWorks:
      'As a Sun-like star fuses hydrogen into helium, dense "helium ash" packs into its core. That squeezes the core hotter, making the star slowly brighten by about 10% every billion years. At 6.0 Gyr—Kepler-452b’s real age today—the star is already 20% brighter than our Sun!',
    realWorldConnection:
      'Studying Kepler-452b gives astronomers a real cosmic preview of what Earth will experience roughly 1.5 billion years from now.'
  },
  habitable_zone: {
    id: 'habitable_zone',
    badge: 'Planetary Science · Shifting Rings',
    title: 'The Outward-Marching Habitable Zone',
    plainDefinition:
      'The Habitable Zone (or "Goldilocks Zone") is the ring-shaped region around a star where temperatures allow liquid water on a planet’s surface.',
    howItWorks:
      'Because a brightening star pours out more heat over time, the Habitable Zone does not stay in one place—it slowly marches outward! A planet that starts comfortably inside the green zone eventually finds itself near the hot inner edge.',
    realWorldConnection:
      'Space telescopes like Kepler and TESS measure star brightness and orbital distance to map Habitable Zones around thousands of distant stars.'
  },
  solar_ejection: {
    id: 'solar_ejection',
    badge: 'Space Weather · Incoming Plasma',
    title: 'Solar Ejection (CME)',
    plainDefinition:
      'A Solar Ejection (Coronal Mass Ejection) is a huge wave of magnetized hot gas blasted off a star’s surface.',
    howItWorks:
      'When a Solar Ejection slams into an unprotected planet, it heats the upper atmosphere and strips away light hydrogen atoms from water vapor. Trigger a Resonant Flash when the wave nears Kepler-452b—or raise your Magnetic Pulse—to deflect the blast!',
    realWorldConnection:
      'Earth’s magnetic field deflects most solar storms, creating colorful auroras near the poles while protecting our atmosphere and satellites.'
  },
  moist_greenhouse: {
    id: 'moist_greenhouse',
    badge: 'Climate Threshold · Amber Zone',
    title: 'Moist Greenhouse Phase',
    plainDefinition:
      'A Moist Greenhouse happens when warm oceans evaporate so much water vapor that moisture climbs high into the upper atmosphere.',
    howItWorks:
      'Water vapor is a strong greenhouse gas—it traps even more heat! Once surface temperatures climb past ~60–67 °C, sunlight splits high-altitude water molecules and hydrogen escapes to space. Increase Albedo Reflectors and deploy Thermal Radiators to cool the planet down!',
    realWorldConnection:
      'Climate scientists model water-vapor feedback on Earth and exoplanets using the same energy-balance equations you are managing here.'
  },
  radiators: {
    id: 'radiators',
    badge: 'Climate Engineering · Cooling Network',
    title: 'Orbital Thermal Radiators',
    plainDefinition:
      'Thermal Radiators are spacecraft panels that glow with infrared heat to dump unwanted warmth into cold deep space.',
    howItWorks:
      'Space is a vacuum, so heat cannot blow away in the wind—it must be radiated away as infrared light. Deploying more radiator satellites around Kepler-452b tips your Thermal Balance Scale toward Cooling, buying precious billions of years for the oceans.',
    realWorldConnection:
      'Real spacecraft—including the International Space Station—use large white and gold radiator panels to stay cool in direct sunlight.'
  },
  albedo: {
    id: 'albedo',
    badge: 'Energy Balance · Reflectivity',
    title: 'Planetary Albedo',
    plainDefinition:
      'Albedo measures how much incoming starlight a planet reflects back into space instead of absorbing as heat.',
    howItWorks:
      'Bright white clouds, sea ice, and orbital sunshades have high albedo (reflecting heat away). Dark oceans have low albedo (absorbing heat). Raising Albedo helps counter a brightening star—just watch out not to over-cool the planet in early epochs!',
    realWorldConnection:
      'Earth reflects about 30% of sunlight today. Satellites measure Earth’s albedo every day to track clouds, snow cover, and global energy balance.'
  }
};

export const GLOSSARY_LIST: ConceptCard[] = [
  CONCEPT_CARDS.habitable_zone,
  CONCEPT_CARDS.luminosity,
  CONCEPT_CARDS.moist_greenhouse,
  CONCEPT_CARDS.albedo,
  CONCEPT_CARDS.radiators,
  CONCEPT_CARDS.solar_ejection
];
