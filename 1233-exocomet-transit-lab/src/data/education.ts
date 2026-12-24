import type { GlossaryTerm, TutorialStep, WizardConfig } from '../types';

export const GLOSSARY_TERMS: Record<string, GlossaryTerm> = {
  exocomet: {
    id: 'exocomet',
    term: 'Exocomet',
    plain:
      'An icy comet orbiting a star outside our own Solar System. Just like comets around our Sun, exocomets are frozen mixtures of water ice, rock, and dust.',
    realScience:
      'Astronomers have spotted hundreds of exocomets plunging toward Beta Pictoris every year using space telescopes like TESS and Hubble.',
  },
  transit: {
    id: 'transit',
    term: 'Transit',
    plain:
      'When a planet or comet passes directly between its star and our telescope, blocking a tiny sliver of starlight like a moth flying across a porch lamp.',
    realScience:
      'Because Beta Pictoris and its debris disk are tilted nearly edge-on toward Earth, transits happen frequently and are easy for telescopes to catch.',
  },
  shark_fin: {
    id: 'shark_fin',
    term: 'Shark-Fin Light Curve',
    plain:
      'The lop-sided dip in starlight made by an evaporating comet: brightness drops steeply when the comet head crosses the star, then rises slowly as its long tail clears out.',
    realScience:
      'Planets make symmetrical U-shaped dips, so a sharp-drop, slow-recovery "shark-fin" shape is the unmistakable fingerprint of a dusty exocomet tail.',
  },
  redshift: {
    id: 'redshift',
    term: 'Redshift',
    plain:
      'When a glowing or absorbing gas cloud moves away from Earth, its light waves stretch slightly longer—shifting toward the red end of the rainbow.',
    realScience:
      'Comet gas plunging from our line of sight straight into Beta Pictoris moves away from us at 20 to 100 km/s, creating a clear redshifted signal!',
  },
  calcium_gas: {
    id: 'calcium_gas',
    term: 'Calcium II Gas',
    plain:
      'Vaporized calcium atoms released when starlight bakes an icy comet near the star. Even tiny amounts absorb a very sharp, bright fingerprint of violet starlight.',
    realScience:
      'At 393.4 nanometers (the Calcium II K line), spectrographs detect fleeting redshifted absorption dips almost every week around Beta Pictoris.',
  },
  debris_disk: {
    id: 'debris_disk',
    term: 'Debris Disk',
    plain:
      'A giant pancake-shaped ring of leftover cosmic dust, ice, and rocky boulders orbiting a young star while newborn planets are still growing.',
    realScience:
      'Beta Pictoris is only about 20 million years old—a cosmic toddler compared to our 4.6-billion-year-old Sun—so its debris disk glows brightly.',
  },
  shepherding: {
    id: 'shepherding',
    term: 'Orbital Shepherding',
    plain:
      'When a heavy giant planet uses its gravity to nudge smaller icy bodies out of calm outer orbits and send them diving inward toward the star.',
    realScience:
      'Giant planet Beta Pictoris b (~11 times Jupiter\'s mass) tugs on icy swarms through orbital resonances, steering comets toward the inner rocky zone.',
  },
  feb: {
    id: 'feb',
    term: 'Falling Evaporating Body (FEB)',
    plain:
      'The formal astronomy nickname for an exocomet diving closely toward its star while boiling away into a bright trail of gas and dust.',
    realScience:
      'Astronomers first coined "FEB" in the 1980s after watching weekly redshifted calcium events around Beta Pictoris.',
  },
  hydration: {
    id: 'hydration',
    term: 'Planetary Hydration',
    plain:
      'Delivering water to dry, newborn rocky planets via impacts from icy comets and asteroids—turning parched worlds into future ocean worlds.',
    realScience:
      'Many planetary scientists think early Earth received a major share of its ocean water from icy comets and outer-disk bodies during its youth.',
  },
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    stepNum: 1,
    totalSteps: 4,
    bodyHtml:
      'Welcome to <strong>Beta Pictoris</strong>! We are viewing its glowing <span class="vocab-term" data-term="debris_disk">debris disk</span> edge-on. Your mission: catch diving <span class="vocab-term" data-term="exocomet">exocomets</span> and track how they deliver water to newborn rocky world <strong>Pic-1</strong>.',
    requiresAction: false,
  },
  {
    id: 'spot_dip',
    stepNum: 2,
    totalSteps: 4,
    bodyHtml:
      'Look at the <strong>Starlight Curve</strong> below! An evaporating comet is crossing the star, carving an asymmetric <span class="vocab-term" data-term="shark_fin">shark-fin dip</span>. <strong>Click the glowing FEB dip tag</strong> (or click the dip on the graph) to lock onto the signal!',
    requiresAction: true,
    actionHint: 'Click the pulsing FEB dip button below the Light Curve',
  },
  {
    id: 'match_comet',
    stepNum: 3,
    totalSteps: 4,
    bodyHtml:
      'Signal locked! Now look at the orbital view above and <strong>click the highlighted diving exocomet</strong> streaking past Beta Pictoris to log your detection and deliver <strong>H2O</strong> to Pic-1!',
    requiresAction: true,
    actionHint: 'Click the highlighted diving exocomet near the star',
  },
  {
    id: 'shepherd_intro',
    stepNum: 4,
    totalSteps: 4,
    bodyHtml:
      'Awesome catch! Now meet giant planet <strong>Beta Pictoris b</strong>. Click <strong>Shepherd Pulse</strong> (or click the amber giant planet) to use <span class="vocab-term" data-term="shepherding">orbital shepherding</span> and send a fresh swarm of icy comets inward!',
    requiresAction: true,
    actionHint: 'Click Shepherd Pulse or Beta Pictoris b',
  },
];

export const PHASE_WIZARDS: Record<string, WizardConfig> = {
  phase2_spectrograph: {
    id: 'phase2_spectrograph',
    kicker: 'PHASE 2 UNLOCKED • SPECTROGRAPH WORKFLOW',
    title: 'Reading Redshifted Calcium Gas',
    pages: [
      {
        heading: 'Why Is the Comet Gas Redshifted?',
        bodyHtml:
          'You just logged multiple <span class="vocab-term" data-term="feb">Falling Evaporating Bodies</span>! Look at the <strong>Ca II Spectrograph</strong> on the bottom-right. As a comet plunges from our view straight into Beta Pictoris, its boiling <span class="vocab-term" data-term="calcium_gas">Calcium II gas</span> moves <em>away</em> from Earth.',
        calloutHtml:
          '<strong>Real Astronomer Rule:</strong> Light from gas moving away from our telescope stretches to longer wavelengths—that is <span class="vocab-term" data-term="redshift">Redshift</span>! Faster dives shift the dark absorption line further to the right.',
      },
      {
        heading: 'Spectrograph Bonus Active!',
        bodyHtml:
          'From now on, your observatory automatically logs the comet\'s radial velocity (in km/s) alongside every <span class="vocab-term" data-term="shark_fin">shark-fin</span> detection.',
        calloutHtml:
          '<strong>Upgrade Earned:</strong> High-speed redshifted comets (+50 km/s or faster) now award <strong>+10 Bonus H2O</strong> and extra Observatory Score!',
      },
    ],
  },
  phase3_hydration: {
    id: 'phase3_hydration',
    kicker: 'PHASE 3 UNLOCKED • OCEAN WORLD FORMED',
    title: 'Pic-1 Is Hydrated! Meet Pic-2',
    pages: [
      {
        heading: 'Water Delivery Complete on Pic-1!',
        bodyHtml:
          'Through steady <span class="vocab-term" data-term="hydration">planetary hydration</span>, icy exocomets have delivered enough water to transform dry, cratered <strong>Pic-1</strong> into a shimmering blue ocean world!',
        calloutHtml:
          '<strong>Real-World Connection:</strong> Young Earth likely received a huge share of its oceans the very same way—when giant planets like Jupiter nudged icy comets inward 4 billion years ago.',
      },
      {
        heading: 'Second Rocky World Discovered: Pic-2',
        bodyHtml:
          'Your deeper transit catalog has revealed a second rocky protoplanet, <strong>Pic-2</strong>, orbiting in the cooler habitable zone. Keep triggering <span class="vocab-term" data-term="shepherding">orbital shepherding</span> pulses with Beta Pictoris b to hydrate Pic-2 to 100%!',
        calloutHtml:
          '<strong>Pro Tip:</strong> Use <strong>2x</strong> or <strong>5x</strong> time speed between swarms, then slow down to <strong>1x</strong> when multiple shark-fin dips appear together.',
      },
    ],
  },
  phase4_complete: {
    id: 'phase4_complete',
    kicker: 'OBSERVATORY MISSION COMPLETE',
    title: 'Beta Pictoris Water Budget Mapped!',
    pages: [
      {
        heading: 'Both Rocky Worlds Hydrated!',
        bodyHtml:
          'Congratulations, Astronomer! You spotted <span class="vocab-term" data-term="shark_fin">shark-fin transit dips</span>, measured <span class="vocab-term" data-term="redshift">redshifted Calcium II gas</span>, and mapped how <strong>Beta Pictoris b</strong> shepherds icy comets to hydrate both <strong>Pic-1</strong> and <strong>Pic-2</strong>.',
        calloutHtml:
          '<strong>Keep Exploring:</strong> Close this report to continue free-play observing in the Beta Pictoris sandbox, or open the Glossary anytime to review astronomy terms with students and parents.',
      },
    ],
  },
};
