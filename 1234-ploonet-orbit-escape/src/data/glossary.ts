export interface ConceptEntry {
  id: string;
  term: string;
  title: string;
  plainDefinition: string;
  realWorldConnection: string;
}

export const GLOSSARY_CONCEPTS: ConceptEntry[] = [
  {
    id: 'hill_sphere',
    term: 'Hill Sphere',
    title: 'What is a Hill Sphere?',
    plainDefinition:
      'A planet\'s Hill Sphere is its gravitational "safe zone" where its pull is stronger than the star\'s pull. As a giant planet spirals closer to its star, the star\'s gravity gets stronger and shrinks the planet\'s Hill Sphere!',
    realWorldConnection:
      'Real-World Link: Earth\'s Hill Sphere stretches about 1.5 million km out—which is why our Moon stays safely bound to Earth instead of being pulled away by the Sun.'
  },
  {
    id: 'ploonet',
    term: 'Ploonet (Moon-Turned-Planet)',
    title: 'Meet the Ploonet!',
    plainDefinition:
      'When a migrating giant planet\'s Hill Sphere shrinks past a moon\'s orbit, the moon breaks free and orbits the star on its own. Astronomers nickname these reborn worlds "Ploonets" (Planet + Moon)!',
    realWorldConnection:
      'Real-World Link: Astrophysicists use computer models of Hot Jupiters to explain why we haven\'t spotted many moons around them yet—many may have escaped to become Ploonets or crashed into their stars!'
  },
  {
    id: 'delta_v',
    term: 'Delta-v (Δv) & Orbital Burns',
    title: 'Steering with Delta-v (Δv)',
    plainDefinition:
      'Delta-v simply means "change in speed or direction." Firing Prograde (+v) speeds a moon up to widen the opposite side of its orbit; Retrograde (-v) slows it down to shrink the opposite side.',
    realWorldConnection:
      'Real-World Link: Mission planners at NASA and ESA budget every spacecraft\'s fuel in meters-per-second of Δv, timing small burns carefully instead of blasting engines nonstop.'
  },
  {
    id: 'gravity_assist',
    term: 'Gravity Assist (Slingshot)',
    title: 'Free Speed from a Gravity Assist!',
    plainDefinition:
      'Flying close past a neighboring planet lets you borrow a tiny bit of its gravitational pull to bend your path and boost or slow your speed—saving precious thruster fuel!',
    realWorldConnection:
      'Real-World Link: The Voyager, Cassini, and Juno spacecraft used gravity-assist flybys of Venus, Earth, and Jupiter to reach the outer solar system on much smaller rockets.'
  },
  {
    id: 'roche_rings',
    term: 'Roche Limit & Planetary Rings',
    title: 'Tidal Debris & Planetary Rings',
    plainDefinition:
      'If a moon drifts too close to a giant planet (near the Roche Limit), tidal stretching tears loose rocky and icy chunks. Shepherding those fragments spreads them into a glittering planetary ring!',
    realWorldConnection:
      'Real-World Link: Saturn\'s spectacular rings likely formed when an icy moon wandered inside Saturn\'s Roche Limit and broke apart into billions of orbiting ice fragments.'
  },
  {
    id: 'solar_flare',
    term: 'Solar Flare & Space Weather',
    title: 'Solar Flare Pulses!',
    plainDefinition:
      'Stars sometimes blast out sudden waves of radiation and charged particles called solar flares. These storms can scramble a spacecraft\'s navigation sensors until engineers run a quick diagnostic reboot.',
    realWorldConnection:
      'Real-World Link: Real satellites enter "safe mode" during solar storms while ground controllers recalibrate radio frequencies and power buses to bring instruments back online.'
  },
  {
    id: 'eccentricity',
    term: 'Eccentricity (e) & Safe Orbit',
    title: 'Reading Orbit Shape (e) & Size (a)',
    plainDefinition:
      'Semi-major axis (a) measures how wide an orbit is. Eccentricity (e) measures how stretched it is: e = 0.00 is a perfect circle, while e = 0.60 is a stretched oval that risks crossing another planet\'s path!',
    realWorldConnection:
      'Real-World Link: Earth\'s orbit has an eccentricity of just 0.017—nearly circular—keeping our climate steady year-round. Comets have high eccentricity (e > 0.7).'
  }
];

export function getConceptById(id: string): ConceptEntry | undefined {
  return GLOSSARY_CONCEPTS.find((c) => c.id === id);
}
