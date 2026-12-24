import type { MilestoneProgress, PropulsionId } from '../types';

export interface ConceptCard {
  kicker: string;
  title: string;
  body: string;
  callout: string;
}

export const TUTORIAL_STEPS: ConceptCard[] = [
  {
    kicker: 'GUIDED TOUR · STEP 1 OF 3',
    title: 'The Super-Earth Mystery',
    body: 'Right now, your launchpad sits on a rocky Super-Earth with 10× Earth’s mass and 2× Earth’s radius. Standing on its surface only feels about 2.5× heavier than Earth—so why might aliens living here be trapped forever?',
    callout: 'Key Fact: Bigger planets have much deeper gravity wells. To stay in orbit here, a satellite must fly at 17.7 km/s—more than DOUBLE Earth’s orbital speed!',
  },
  {
    kicker: 'GUIDED TOUR · STEP 2 OF 3',
    title: 'Watch the Fuel Weight Gauge',
    body: 'To fly faster, a rocket needs more fuel. But fuel is heavy—so you need extra fuel just to lift your fuel! That snowball effect is called the Tsiolkovsky Rocket Equation.',
    callout: 'Look at the rocket on the launchpad: on a Super-Earth, a Chemical Rocket swells to MOUNTAIN SIZE just to lift a tiny 100 kg satellite!',
  },
  {
    kicker: 'GUIDED TOUR · STEP 3 OF 3',
    title: 'Test & Conquer the Gravity Well',
    body: 'Try pressing LAUNCH with the Chemical Rocket first to see the Rocket Equation Trap in action. Then switch to Nuclear-Thermal, Laser-Beam, or an Orbital Tether—or tune the planet sliders—to complete all 4 Lab Goals!',
    callout: 'Tip: Click any blue telemetry readout or "What’s this?" button anytime for plain-English science definitions.',
  },
];

export const PROPULSION_EXPLANATIONS: Record<PropulsionId, ConceptCard> = {
  chemical: {
    kicker: 'PROPULSION BRIEFING · CHEMICAL',
    title: 'Chemical Rocket (Classic Fuel)',
    body: 'Chemical rockets burn liquid fuel and oxygen for huge liftoff thrust, just like Earth’s space rockets. However, their exhaust leaves the nozzle at a modest speed (Isp ≈ 450 s).',
    callout: 'Why it gets trapped: On a Super-Earth, modest exhaust speed causes the fuel-to-payload mass ratio to explode exponentially—requiring an impossibly giant rocket!',
  },
  nuclear: {
    kicker: 'PROPULSION BRIEFING · NUCLEAR-THERMAL',
    title: 'Nuclear-Thermal Rocket',
    body: 'Instead of burning chemical fuel, a compact nuclear reactor superheats lightweight hydrogen gas and shoots it out the nozzle TWICE as fast (Isp ≈ 900 s).',
    callout: 'Big Payoff: Doubling exhaust speed slashes the exponential fuel penalty! A mountain-sized chemical rocket shrinks into a sleek, launchable spacecraft.',
  },
  laser: {
    kicker: 'PROPULSION BRIEFING · BEAMED ENERGY',
    title: 'Laser-Beam Lightcraft',
    body: 'Why carry heavy power plants and oxidizer aboard the rocket? A ground-based phased-array laser station beams intense light onto a mirror underneath the craft, superheating air or reaction mass.',
    callout: 'Real-World Idea: Leaving the energy source on the ground breaks the Rocket Equation trap—even on massive Mega-Earths!',
  },
  tether: {
    kicker: 'PROPULSION BRIEFING · ORBITAL TETHER',
    title: 'Orbital Tether / Skyhook',
    body: 'A giant rotating space station in orbit dips a super-strong tether cable down to the upper atmosphere. A small shuttle only has to fly halfway to orbital speed, grab the tip, and get slung into orbit!',
    callout: 'Momentum Exchange: Cutting the rocket’s required speed (Δv) by 45% shrinks its fuel needs by more than 100×!',
  },
};

export const GLOSSARY_TERMS: Record<string, ConceptCard> = {
  gravity: {
    kicker: 'EXOGEOPHYSICS GLOSSARY',
    title: 'Surface Gravity (g)',
    body: 'Surface gravity measures how hard a planet pulls you downward, compared to Earth (1.0 g). It depends on both mass and size: g = Mass ÷ Radius².',
    callout: 'Example: A Super-Earth with 10× mass and 2× radius has g = 10 ÷ 2² = 2.5 g—heavy, but a strong human or alien could still walk!',
  },
  orbitalVelocity: {
    kicker: 'EXOGEOPHYSICS GLOSSARY',
    title: 'Orbital Velocity (km/s)',
    body: 'To orbit a planet instead of falling back down, a satellite must move sideways so fast that as gravity curves its path, the planet curves away underneath it.',
    callout: 'Formula: Orbital speed grows with √(Mass ÷ Radius). On our Super-Earth, you need 17.7 km/s—over 50 times the speed of sound!',
  },
  deltaV: {
    kicker: 'EXOGEOPHYSICS GLOSSARY',
    title: 'Delta-v (Δv) — Speed Budget',
    body: 'Delta-v means "change in velocity." Think of it as the total speed budget your rocket must spend to reach orbital velocity PLUS fight gravity and air drag on the way up.',
    callout: 'Every extra km/s of Δv doesn’t just add a little fuel—it multiplies the total rocket weight!',
  },
  gravityWell: {
    kicker: 'EXOGEOPHYSICS GLOSSARY',
    title: 'Gravity Well',
    body: 'Imagine space as a stretchy sheet and planets as bowling balls making deep dips in it. A heavier planet makes a much deeper "gravity well" that rockets must climb out of.',
    callout: 'Compare the dotted Earth curve with your planet’s curve in the blueprint Gravity Well diagram on screen!',
  },
  isp: {
    kicker: 'EXOGEOPHYSICS GLOSSARY',
    title: 'Specific Impulse (Isp)',
    body: 'Specific Impulse (measured in seconds) is like "miles per gallon" for rocket engines. Higher Isp means exhaust shoots out faster, so every kilogram of fuel gives a bigger push.',
    callout: 'Chemical rockets get ~450 s. Nuclear-thermal rockets double that to ~900 s, which dramatically tames the Rocket Equation.',
  },
  rocketEquation: {
    kicker: 'EXOGEOPHYSICS GLOSSARY',
    title: 'Tsiolkovsky Rocket Equation',
    body: 'Discovered by Konstantin Tsiolkovsky in 1903: Mass Ratio = e^(Δv ÷ Exhaust Speed). Because it uses an exponent (e^x), doubling the required speed squares (or cubes!) the fuel needed.',
    callout: 'That’s the "Super-Earth Trap": a modest jump in planet size turns a normal rocket into a mountain of propellant.',
  },
};

export interface MilestoneInfo {
  key: keyof MilestoneProgress;
  title: string;
  desc: string;
}

export const MILESTONE_LIST: MilestoneInfo[] = [
  {
    key: 'earthBaseline',
    title: '1. Earth Baseline Orbit',
    desc: 'Launch the 100 kg satellite into stable orbit from Earth (1× Mass, 1× Radius) using a Chemical Rocket.',
  },
  {
    key: 'chemicalTrap',
    title: '2. Witness the Rocket Equation Trap',
    desc: 'Attempt a Chemical Rocket launch from a Super-Earth (≥ 8× Mass) and observe the exponential fuel wall.',
  },
  {
    key: 'superEarthOrbit',
    title: '3. Conquer Super-Earth Orbit',
    desc: 'Reach stable orbit from a Super-Earth (≥ 8× Mass) using Nuclear-Thermal, Laser-Beam, or Orbital Tether.',
  },
  {
    key: 'megaEarthOrbit',
    title: '4. Mega-Earth Mastery',
    desc: 'Escape a massive Mega-Earth (≥ 13× Mass) into stable orbit using advanced propulsion!',
  },
];
