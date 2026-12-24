import { ScenarioConfig } from '../types';

export const SCENARIOS: ScenarioConfig[] = [
  {
    id: 0,
    name: '1. The Shrinking Hill Sphere',
    shortTag: 'Tutorial • Hill Sphere Escape',
    goalText: 'Guide Luna-I into the green Ploonet Orbit Zone and hold a smooth orbit.',
    starMass: 420000,
    giantMass: 26000,
    giantStartRadius: 235,
    giantMinRadius: 118,
    giantMigrationRate: 4.8,
    giantStartAngle: -0.6,
    targetMinRadius: 255,
    targetMaxRadius: 340,
    targetMaxEccentricity: 0.24,
    fuelBudget: 120,
    moons: [
      {
        id: 'luna-1',
        name: 'Luna-I',
        textureKey: 'moon_ice',
        orbitAroundGiant: 56,
        angleOffset: 0.3,
        lockRequired: 3.0
      }
    ],
    debrisEnabled: false,
    initialDebrisCount: 0,
    targetRingsBonus: 0,
    solarFlareInterval: 0,
    conceptsToIntroduce: ['hill_sphere'],
    tutorialSteps: [
      {
        id: 'tut-1',
        tag: 'TUTORIAL 1/3 • WATCH THE HILL SPHERE',
        message: 'The amber Hot Jupiter is spiraling inward. As it nears the star, its dashed cyan Hill Sphere shrinks until Luna-I escapes!',
        trigger: 'start'
      },
      {
        id: 'tut-2',
        tag: 'TUTORIAL 2/3 • STEER INTO THE GREEN ZONE',
        message: 'Luna-I is escaping! Drag directly from Luna-I (or tap +v Prograde / Outward) to shape its dotted arc into the green Ploonet Zone.',
        trigger: 'escaped'
      },
      {
        id: 'tut-3',
        tag: 'TUTORIAL 3/3 • CIRCULARIZE & LOCK',
        message: 'Nice burn! Keep Luna-I smoothly inside the green band (low eccentricity e < 0.24) until the Ploonet Lock bar fills!',
        trigger: 'burned'
      }
    ]
  },
  {
    id: 1,
    name: '2. Slingshot & Solar Storm',
    shortTag: 'Gravity Assist • Solar Flares',
    goalText: 'Use Cerulean-IV\'s gravity assist to save fuel and survive solar flare reboots.',
    starMass: 440000,
    giantMass: 28000,
    giantStartRadius: 225,
    giantMinRadius: 115,
    giantMigrationRate: 5.5,
    giantStartAngle: -0.9,
    targetMinRadius: 265,
    targetMaxRadius: 350,
    targetMaxEccentricity: 0.23,
    fuelBudget: 105,
    moons: [
      {
        id: 'glacia-2',
        name: 'Glacia-II',
        textureKey: 'moon_ice',
        orbitAroundGiant: 54,
        angleOffset: 0.6,
        lockRequired: 3.2
      }
    ],
    neighbor: {
      name: 'Cerulean-IV',
      mass: 16500,
      orbitRadius: 315,
      startAngle: 0.55,
      assistRadius: 72
    },
    debrisEnabled: false,
    initialDebrisCount: 0,
    targetRingsBonus: 0,
    solarFlareInterval: 17,
    conceptsToIntroduce: ['gravity_assist', 'solar_flare']
  },
  {
    id: 2,
    name: '3. Rings of the Roche Limit',
    shortTag: 'Tidal Debris • Ring Shepherding',
    goalText: 'Stabilize Pyro-I as a Ploonet and shepherd tidal debris into planetary rings!',
    starMass: 450000,
    giantMass: 30000,
    giantStartRadius: 230,
    giantMinRadius: 112,
    giantMigrationRate: 5.8,
    giantStartAngle: 0.4,
    targetMinRadius: 260,
    targetMaxRadius: 345,
    targetMaxEccentricity: 0.23,
    fuelBudget: 115,
    moons: [
      {
        id: 'pyro-1',
        name: 'Pyro-I',
        textureKey: 'moon_volcanic',
        orbitAroundGiant: 52,
        angleOffset: -0.4,
        lockRequired: 3.2
      }
    ],
    debrisEnabled: true,
    initialDebrisCount: 10,
    targetRingsBonus: 6,
    solarFlareInterval: 22,
    conceptsToIntroduce: ['roche_rings']
  },
  {
    id: 3,
    name: '4. Twin Ploonets',
    shortTag: 'Multi-Moon • Shared Δv Budget',
    goalText: 'Save BOTH Cryo-II and Pyro-III onto stable independent Ploonet orbits!',
    starMass: 460000,
    giantMass: 31000,
    giantStartRadius: 235,
    giantMinRadius: 115,
    giantMigrationRate: 5.2,
    giantStartAngle: -1.1,
    targetMinRadius: 258,
    targetMaxRadius: 355,
    targetMaxEccentricity: 0.25,
    fuelBudget: 165,
    moons: [
      {
        id: 'cryo-2',
        name: 'Cryo-II',
        textureKey: 'moon_ice',
        orbitAroundGiant: 57,
        angleOffset: 0.2,
        lockRequired: 3.0
      },
      {
        id: 'pyro-3',
        name: 'Pyro-III',
        textureKey: 'moon_volcanic',
        orbitAroundGiant: 46,
        angleOffset: 3.3,
        lockRequired: 3.0
      }
    ],
    debrisEnabled: true,
    initialDebrisCount: 8,
    targetRingsBonus: 5,
    solarFlareInterval: 21,
    conceptsToIntroduce: ['eccentricity', 'delta_v']
  },
  {
    id: 4,
    name: '5. Grand Astrodynamics',
    shortTag: 'Master Sim • All Systems Active',
    goalText: 'Stabilize twin moons using flybys, ring shepherding, and flare reboots!',
    starMass: 470000,
    giantMass: 32000,
    giantStartRadius: 232,
    giantMinRadius: 110,
    giantMigrationRate: 6.0,
    giantStartAngle: 0.8,
    targetMinRadius: 265,
    targetMaxRadius: 358,
    targetMaxEccentricity: 0.22,
    fuelBudget: 170,
    moons: [
      {
        id: 'nova-a',
        name: 'Nova-A',
        textureKey: 'moon_ice',
        orbitAroundGiant: 56,
        angleOffset: 0.5,
        lockRequired: 3.4
      },
      {
        id: 'ember-b',
        name: 'Ember-B',
        textureKey: 'moon_volcanic',
        orbitAroundGiant: 45,
        angleOffset: 3.7,
        lockRequired: 3.4
      }
    ],
    neighbor: {
      name: 'Azure-V',
      mass: 18000,
      orbitRadius: 325,
      startAngle: -1.6,
      assistRadius: 74
    },
    debrisEnabled: true,
    initialDebrisCount: 12,
    targetRingsBonus: 8,
    solarFlareInterval: 16,
    conceptsToIntroduce: ['eccentricity']
  }
];
