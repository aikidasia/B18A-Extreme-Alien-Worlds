import { ConceptPopup, GlossaryEntry, TutorialStep, WorldMission } from '../types';

export const GLOSSARY: Record<string, GlossaryEntry> = {
  photosynthesis: {
    id: 'photosynthesis',
    term: 'Photosynthesis',
    plainDefinition:
      'How plants, algae, and alien surface flora capture starlight to turn water and carbon dioxide into food energy.',
    analogy:
      'Think of every leaf as a tiny solar panel powering an entire forest food web!'
  },
  chemosynthesis: {
    id: 'chemosynthesis',
    term: 'Chemosynthesis',
    plainDefinition:
      'Making food energy in total darkness using chemical reactions from hot minerals pouring out of seafloor hydrothermal vents.',
    analogy:
      'Like a chemical battery on the ocean floor—no sunlight needed, just mineral-rich hot water!'
  },
  radiolysis: {
    id: 'radiolysis',
    term: 'Radiolysis',
    plainDefinition:
      'When space radiation splits water ice molecules into oxygen and hydrogen, creating a trickle of chemical fuel beneath frozen crusts.',
    analogy:
      'Imagine cosmic rays slowly charging a tiny trickle-charger inside an icy moon like Europa.'
  },
  wattage: {
    id: 'wattage',
    term: 'Wattage (W/m²)',
    plainDefinition:
      'A measure of power—how much energy flows onto one square meter every second. 1 Watt (W) = 1,000 milliwatts (mW).',
    analogy:
      'Sunlight delivers hundreds of Watts per square meter (like bright floodlights), while vents average fractions of a Watt (like a tiny nightlight).'
  },
  trophic: {
    id: 'trophic',
    term: 'Trophic Levels',
    plainDefinition:
      'Steps in a food web: producers (microbes/plants) -> grazers -> predators. Only about 10% of energy moves up each step.',
    analogy:
      'Because 90% of energy is lost at each step, big forests and animals need huge starting wattage from starlight!'
  },
  thermal: {
    id: 'thermal',
    term: 'Thermal Stability',
    plainDefinition:
      'Keeping seafloor vent heat balanced with cold ocean water so microbes and tube worms thrive without getting boiled.',
    analogy:
      'Just like Goldilocks—too cold and life freezes; too hot and fragile vent ecosystems overheat!'
  }
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'tut_cutaway',
    badge: 'Step 1 of 4 • Welcome, Astrobiologist!',
    title: 'Explore the Dual-Biome World',
    body: 'Look at the cutaway behind this window: a sunlit alien forest above, a frozen ice crust in the middle, and glowing deep-ocean vents at the bottom. Your job is to model how much biological power each zone gets!',
    tip: 'Watch the world come alive! As you add energy to a zone, forests, ice microbes, and vent tube worms will grow right before your eyes.',
    highlightZone: 'surface'
  },
  {
    id: 'tut_sliders',
    badge: 'Step 2 of 4 • Energy Budgets',
    title: 'Dial In Biological Wattage',
    body: 'Use the wattage sliders along the bottom to adjust energy in Watts per square meter (W/m²). Start by raising Photosynthetic Surface wattage and Tidal-Vent Seafloor wattage.',
    tip: 'Click any dotted blue word (like Photosynthesis or Wattage) anytime for a plain-language definition!',
    highlightZone: 'vents'
  },
  {
    id: 'tut_fulcrum',
    badge: 'Step 3 of 4 • The Big Discovery',
    title: 'Watch the Balance Scale Fulcrum',
    body: 'On the upper-left, the Balance Scale compares Surface Starlight against Deep-Sea Vents. Notice how sunlight delivers hundreds to thousands of times more raw power than seafloor vents!',
    tip: 'That huge energy gap explains why sunlit planets grow towering forests while dark ocean moons mostly host microbial mats and small vent oases.',
    highlightZone: 'fulcrum'
  },
  {
    id: 'tut_goals',
    badge: 'Step 4 of 4 • Thermal Safety & Goals',
    title: 'Keep Thermal Stability Safe',
    body: 'Check your Mission Goals on the upper-right. Pushing seafloor vents too high triggers a Thermal Stability Alert—if stability drops too low, vent life overheats!',
    tip: 'Ready? Complete Kepler-442b’s goals to unlock Europa-Prime, Pelagia-9, and the Astrobiologist’s Lab!',
    highlightZone: 'goals'
  }
];

export const CONCEPT_POPUPS: Record<string, ConceptPopup> = {
  unlock_ice_crust: {
    id: 'unlock_ice_crust',
    badge: 'New Zone Unlocked • Europa-Prime',
    title: 'Radiolytic Ice Crust Active!',
    body: 'On icy moons like Jupiter’s Europa, a thick ice shell blocks 100% of surface starlight (0 W/m²). Instead, space radiation splits ice molecules—a process called Radiolysis—releasing oxygen that drifts down to help seafloor life breathe!',
    tip: 'Try raising both Radiolytic Ice Crust (mW/m²) and Tidal-Vent Seafloor wattage to sustain Simple Grazers in total darkness.'
  },
  thermal_alert: {
    id: 'thermal_alert',
    badge: 'Thermal Stability Alert!',
    title: 'Seafloor Vents Are Overheating!',
    body: 'Warning! Pushing hydrothermal vent wattage above this world’s safe limit superheats the deep ocean faster than cold water can mix it. Even heat-loving vent organisms struggle when Thermal Stability falls below 70%.',
    tip: 'Lower Tidal-Vent wattage into the safe zone—or boost Radiolytic Ice Crust circulation when unlocked—to cool the seafloor back to green!'
  },
  world_pelagia: {
    id: 'world_pelagia',
    badge: 'Mission 3 • Pelagia-9',
    title: 'Tidally Heated Ocean World',
    body: 'Pelagia-9 orbits close to a dim red-dwarf star with intense gravitational squeezing! Its seafloor vents are surging right now, triggering a live Thermal Stability Alert while dim surface twilight offers modest photosynthesis.',
    tip: 'First, dial back the roaring vents to stabilize the ocean. Then balance all three zones for a thriving Dual-Biome Food Web!'
  },
  world_lab: {
    id: 'world_lab',
    badge: 'Real-World Workflow • Exobiology Lab',
    title: 'Astrobiologist’s Modeling Workbench',
    body: 'All three zones are now fully unlocked! Real astrobiologists compare starlight, tidal heating, and ice radiolysis to predict whether an alien world can host microbial mats, tube-worm oases, or full forest biospheres.',
    tip: 'Test real-world planetary presets (Earth, Europa, Enceladus, Red-Dwarf World) or tune your own model, then click Publish Report!'
  },
  trophic_forest: {
    id: 'trophic_forest',
    badge: 'Milestone • Trophic Cascade',
    title: 'Complex Forest Biosphere Reached!',
    body: 'Because each step in a food web (plants -> grazers -> predators) keeps only ~10% of the energy below it, reaching a Complex Forest Biosphere takes massive surface starlight wattage!',
    tip: 'Compare the Balance Scale Fulcrum now—sunlight is powering thousands of times more biomass than the deep seafloor vents.'
  }
};

export const MISSIONS: WorldMission[] = [
  {
    id: 'kepler_442b',
    index: 0,
    name: 'Kepler-442b',
    subtitle: 'Sunlit Exoplanet',
    description:
      'A warm, sunlit alien world with both coastal forests and deep volcanic seafloor vents. Compare starlight power against deep-sea chemosynthesis!',
    realWorldLink:
      'Real exoplanet Kepler-442b receives ~70% of Earth’s sunlight—plenty for photosynthesis to dwarf deep-ocean vent energy.',
    surfaceUnlocked: true,
    iceUnlocked: false,
    ventsUnlocked: true,
    maxSurfaceW: 400,
    maxVentsW: 2.0,
    maxIceW: 0,
    initialSurfaceW: 60,
    initialVentsW: 0.25,
    initialIceW: 0,
    safeVentLimitW: 1.25,
    iceCoolingFactor: 0,
    completionTakeaway:
      'Surface starlight delivered hundreds of times more biological wattage than the seafloor vents—unlocking a towering Complex Forest Biosphere while vents stayed a cozy microbial oasis!',
    goals: [
      {
        id: 'k_forest',
        label: 'Grow a Complex Forest Biosphere (Surface ≥ 260 W/m²)',
        check: (s) => s.surfaceTier >= 4
      },
      {
        id: 'k_vents',
        label: 'Sustain Vent Grazers on the seafloor (Vents ≥ 0.45 W/m²)',
        check: (s) => s.ventsTier >= 2
      },
      {
        id: 'k_ratio',
        label: 'Tip the Fulcrum to ≥ 300× more Surface Power',
        check: (s) => s.powerRatio >= 300
      },
      {
        id: 'k_stable',
        label: 'Keep Thermal Stability safe (≥ 75%)',
        check: (s) => s.thermalStability >= 75
      }
    ]
  },
  {
    id: 'europa_prime',
    index: 1,
    name: 'Europa-Prime',
    subtitle: 'Icy Subsurface Moon',
    description:
      'A frozen ocean moon where thick ice blocks all surface starlight. Unlock the Radiolytic Ice Crust to fuel deep-sea life in total darkness!',
    realWorldLink:
      'NASA’s Europa Clipper mission studies Jupiter’s moon Europa, where radiolysis in surface ice may supply oxidants to a hidden subsurface ocean.',
    surfaceUnlocked: false,
    iceUnlocked: true,
    ventsUnlocked: true,
    maxSurfaceW: 0,
    maxVentsW: 1.8,
    maxIceW: 0.20,
    initialSurfaceW: 0,
    initialVentsW: 0.20,
    initialIceW: 0.02,
    safeVentLimitW: 1.15,
    iceCoolingFactor: 1.4,
    introPopupId: 'unlock_ice_crust',
    completionTakeaway:
      'With zero starlight, Europa-Prime can’t grow forests—but pairing Hydrothermal Vents with Radiolytic Ice Crust oxidants supports vibrant Microbial Mats and Vent Grazers!',
    goals: [
      {
        id: 'e_ice',
        label: 'Activate Radiolytic Ice Crust (≥ 80 mW/m²)',
        check: (s) => s.iceW >= 0.08
      },
      {
        id: 'e_vents',
        label: 'Reach Vent Grazers on the seafloor (Tier 2+)',
        check: (s) => s.ventsTier >= 2
      },
      {
        id: 'e_stable',
        label: 'Maintain Thermal Stability ≥ 75%',
        check: (s) => s.thermalStability >= 75
      }
    ]
  },
  {
    id: 'pelagia_9',
    index: 2,
    name: 'Pelagia-9',
    subtitle: 'Tidally Heated Ocean World',
    description:
      'Intense tidal flexing has superheated the seafloor vents into a Thermal Alert! Cool the vents and balance dim twilight starlight with radiolytic ice.',
    realWorldLink:
      'Worlds orbiting red-dwarf stars often experience strong tidal heating—creating dramatic hydrothermal activity alongside dim twilight starlight.',
    surfaceUnlocked: true,
    iceUnlocked: true,
    ventsUnlocked: true,
    maxSurfaceW: 160,
    maxVentsW: 2.8,
    maxIceW: 0.25,
    initialSurfaceW: 25,
    initialVentsW: 2.35, // Starts in Thermal Alert!
    initialIceW: 0.04,
    safeVentLimitW: 1.35,
    iceCoolingFactor: 1.8,
    introPopupId: 'world_pelagia',
    completionTakeaway:
      'You tamed a runaway hydrothermal surge! Balancing tidal vent heat, ice radiolysis, and dim starlight let both sunlit groves and deep vent colonies coexist safely.',
    goals: [
      {
        id: 'p_cool',
        label: 'Resolve Thermal Alert (Stability ≥ 78%)',
        check: (s) => s.thermalStability >= 78
      },
      {
        id: 'p_surface',
        label: 'Grow Surface Twilight Groves (Surface ≥ 110 W/m²)',
        check: (s) => s.surfaceTier >= 3
      },
      {
        id: 'p_sub',
        label: 'Sustain both Vent Grazers & Ice Microbes',
        check: (s) => s.ventsTier >= 2 && s.iceTier >= 1
      }
    ]
  },
  {
    id: 'exobiology_lab',
    index: 3,
    name: 'Exobiology Lab',
    subtitle: 'Free-Model Workbench',
    description:
      'Use real astrobiology presets or tune all three energy zones freely to predict maximum ecosystem complexity on any alien world!',
    realWorldLink:
      'Astrobiologists combine stellar flux, tidal dissipation, and radiolysis models to prioritize which exoplanets and ocean moons to search for life.',
    surfaceUnlocked: true,
    iceUnlocked: true,
    ventsUnlocked: true,
    maxSurfaceW: 450,
    maxVentsW: 3.0,
    maxIceW: 0.30,
    initialSurfaceW: 280,
    initialVentsW: 0.65,
    initialIceW: 0.10,
    safeVentLimitW: 1.45,
    iceCoolingFactor: 1.6,
    introPopupId: 'world_lab',
    isLab: true,
    completionTakeaway:
      'Biosphere Prediction Report published! You’ve mastered how starlight, hydrothermal vents, and radiolytic ice shape alien ecosystems across the cosmos.',
    presets: [
      {
        id: 'earth',
        label: 'Earth-Like World',
        surfaceW: 340,
        ventsW: 0.25,
        iceW: 0.02,
        note: 'Massive starlight (~1,250× vents) powers complex forests & animals.'
      },
      {
        id: 'europa',
        label: 'Europa (Ice Moon)',
        surfaceW: 0,
        ventsW: 0.55,
        iceW: 0.12,
        note: 'Zero sunlight; chemosynthesis + radiolysis sustain microbial mats & local vent oases.'
      },
      {
        id: 'enceladus',
        label: 'Enceladus Plume',
        surfaceW: 0,
        ventsW: 0.35,
        iceW: 0.06,
        note: 'Gentle tidal vents beneath ice support thriving chemosynthetic microbes.'
      },
      {
        id: 'reddwarf',
        label: 'Red-Dwarf Twilight',
        surfaceW: 120,
        ventsW: 1.20,
        iceW: 0.15,
        note: 'Modest starlight paired with energetic vents creates a rich dual-biome world.'
      }
    ],
    goals: [
      {
        id: 'lab_report',
        label: 'Tune any stable world (Stability ≥ 70%) and Publish Report',
        check: (s) => s.labReportPublished && s.thermalStability >= 70
      }
    ]
  }
];
