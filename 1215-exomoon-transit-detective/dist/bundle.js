(() => {
  // src/data/cases.ts
  var CONCEPT_POPUPS = {
    intro_lightcurve: {
      id: "intro_lightcurve",
      badge: "CONCEPT 01 \u2022 TRANSIT PHOTOMETRY",
      title: "Reading a Star's Light Curve",
      body: "When a giant planet passes in front of its star, it blocks a tiny fraction of starlight \u2014 creating a U-shaped dip in brightness called a Transit Light Curve.",
      tip: "If a planet orbits alone, every transit arrives right on schedule at the dashed Expected Mid-Transit (0 min) line. An unseen moon tugs on the planet, making it arrive early (\u2212) or late (+)!"
    },
    starspot_noise: {
      id: "starspot_noise",
      badge: "CONCEPT 02 \u2022 STARSPOT NOISE",
      title: "Watch Out for Starspot Decoys!",
      body: "Young, magnetically active stars have cool, dark patches called Starspots. As the star spins, starspots create random bumps or jagged dips in brightness that can look like fake timing shifts.",
      tip: "Select the Mask Starspot tool and click irregular bumps or off-center dips to filter them out. True exomoons create smooth, repeating waves \u2014 starspots are random scatter!"
    },
    shoulder_phase: {
      id: "shoulder_phase",
      badge: "CONCEPT 03 \u2022 DOUBLE-DIP SHOULDERS",
      title: "Spotting Moon Shoulder Dips",
      body: 'A Mars- or Earth-sized exomoon blocks a tiny extra bit of starlight just before or just after its gas giant crosses the star \u2014 forming a faint "shoulder dip" on the edge of the main transit.',
      tip: "Toggle Shoulder Zoom to magnify the top edges of the transit dip! Notice how a real moon's shoulder switches sides (leading vs. trailing) as the moon orbits."
    },
    null_control: {
      id: "null_control",
      badge: "CONCEPT 04 \u2022 CONTROL SYSTEMS",
      title: 'Why "No Moon" Matters in Science',
      body: "Real exoplanet telescopes like Kepler, TESS, and JWST scan hundreds of habitable-zone giants. Most have no detectable large moon, showing flat O-C timing right near 0 minutes.",
      tip: 'Confirming a clean "No Moon Detected" baseline prevents false alarms and helps astronomers focus precious telescope time on the best ocean-world candidates.'
    },
    real_workflow: {
      id: "real_workflow",
      badge: "CONCEPT 05 \u2022 DEEP-SPACE TTV FIT",
      title: "Final Survey: Subtle Habitable Exomoon",
      body: "In real observatory data, an Earth-sized moon around a distant gas giant creates a delicate signal buried inside photon noise and starspots.",
      tip: "Combine all three detective skills: mask the starspots first, mark every transit midpoint carefully to check the O-C Sine Fit %, and use Shoulder Zoom to confirm the faint moon dip!"
    }
  };
  var GLOSSARY_ENTRIES = [
    {
      term: "Transit Light Curve",
      shortDef: "A graph showing a star's brightness over time as a planet crosses in front of it, creating a smooth U-shaped dip.",
      example: "Like watching a moth fly across a distant porch light \u2014 the light dims slightly for a few hours.",
      accent: "cyan"
    },
    {
      term: "Expected Mid-Transit (C)",
      shortDef: 'The exact clockwork time ("Calculated" time) a planet would cross the center of its star if no moon were tugging on it.',
      example: "Shown as the vertical dashed amber line at 0 minutes on the Light-Curve Inspector.",
      accent: "amber"
    },
    {
      term: "O \u2212 C (Observed minus Calculated)",
      shortDef: "The difference in minutes between when a transit actually happened (Observed) and when it was expected (Calculated).",
      example: "\u221215 min means the planet arrived 15 minutes early; +15 min means 15 minutes late.",
      accent: "cyan"
    },
    {
      term: "Transit Timing Variation (TTV)",
      shortDef: "A repeating early-and-late sine wave in O \u2212 C arrival times caused by an orbiting moon's gravitational tug on its host planet.",
      example: "Because the planet and moon orbit their shared center of mass, the planet wobbles ahead and behind schedule.",
      accent: "emerald"
    },
    {
      term: "Transit Shoulder Dip (Double-Dip)",
      shortDef: "A tiny secondary brightness dip right before (leading) or after (trailing) the main gas giant transit when the moon itself blocks starlight.",
      example: "Use Shoulder Zoom to magnify the edges of the main U-dip and spot these faint steps!",
      accent: "emerald"
    },
    {
      term: "Starspot Noise",
      shortDef: "Random brightness bumps or irregular dips caused by dark magnetic spots on a spinning star, not by a moon.",
      example: "Starspots produce messy scatter on the O \u2212 C plot rather than a smooth repeating sine wave.",
      accent: "amber"
    },
    {
      term: "Habitable Zone",
      shortDef: 'The "Goldilocks" distance around a star where temperatures allow liquid water oceans to exist on a rocky world.',
      example: "Even if a gas giant has no solid ground, a large rocky exomoon orbiting it in the habitable zone could host lush oceans!",
      accent: "emerald"
    },
    {
      term: "Sine Fit % (Periodicity)",
      shortDef: "How closely your plotted O \u2212 C points match a smooth, repeating gravitational wave. High Sine Fit % (70%+) strongly points to a real orbiting companion.",
      example: "Random starspots usually score below 40% Sine Fit because they don't repeat cleanly.",
      accent: "cyan"
    }
  ];
  var RANKS = [
    { minScore: 0, title: "Cadet Observer" },
    { minScore: 800, title: "Junior Analyst" },
    { minScore: 1700, title: "Photometry Specialist" },
    { minScore: 2700, title: "Senior Exomoon Detective" },
    { minScore: 3700, title: "Chief TTV Astronomer" }
  ];
  function getRankForScore(totalScore) {
    let rank = RANKS[0].title;
    for (const r of RANKS) {
      if (totalScore >= r.minScore) rank = r.title;
    }
    return rank;
  }
  var CASES = [
    {
      id: "aurelia-7b",
      caseNumber: 1,
      name: "AURELIA-7b",
      sector: "Aurelia Habitable Sector",
      starType: "Calm G2V Yellow-Gold Star",
      orbitalPeriodDays: 294.2,
      transitDurationHours: 4.2,
      transitDepth: 0.0135,
      correctVerdict: "exomoon",
      hasMoon: true,
      moonName: "Aurelia-7b I (Pelagia)",
      moonSizeLabel: "1.15\xD7 Earth Radius \u2022 Deep Ocean World",
      ttvAmplitudeMin: 18,
      ttvPeriodEpochs: 4,
      ttvPhaseOffset: 0.35,
      briefing: "A calm habitable-zone gas giant showing suspiciously early and late transit arrivals. Perfect training case to learn TTV hunting!",
      debriefSummary: "Exomoon Confirmed! Aurelia-7b I is a warm, Earth-sized ocean exomoon whose gravitational tug pulls its gas giant \xB118 minutes ahead and behind schedule in a clean periodic sine wave.",
      scienceFact: "When a gas giant and a large exomoon orbit their shared center of mass (barycenter), the planet speeds up and slows down \u2014 creating measurable Transit Timing Variations!",
      conceptPopupId: "intro_lightcurve",
      starTint: "#FBBF24",
      planetTint: "#38BDF8",
      epochs: [
        {
          epochIndex: 1,
          trueOCMinutes: 17,
          moonPhaseRad: 1.25,
          noiseSeed: 101,
          noiseLevel: 18e-5,
          features: [
            { id: "c1e1_sh", kind: "shoulder", timeHours: -2.45, widthHours: 0.48, depth: -22e-4, label: "Leading Moon Shoulder" }
          ]
        },
        {
          epochIndex: 2,
          trueOCMinutes: 5.5,
          moonPhaseRad: 2.82,
          noiseSeed: 102,
          noiseLevel: 18e-5,
          features: []
        },
        {
          epochIndex: 3,
          trueOCMinutes: -16.8,
          moonPhaseRad: 4.39,
          noiseSeed: 103,
          noiseLevel: 18e-5,
          features: [
            { id: "c1e3_sh", kind: "shoulder", timeHours: 2.45, widthHours: 0.48, depth: -22e-4, label: "Trailing Moon Shoulder" }
          ]
        },
        {
          epochIndex: 4,
          trueOCMinutes: -6.2,
          moonPhaseRad: 5.96,
          noiseSeed: 104,
          noiseLevel: 18e-5,
          features: []
        },
        {
          epochIndex: 5,
          trueOCMinutes: 17.2,
          moonPhaseRad: 1.25,
          noiseSeed: 105,
          noiseLevel: 18e-5,
          features: [
            { id: "c1e5_sh", kind: "shoulder", timeHours: -2.42, widthHours: 0.48, depth: -22e-4, label: "Leading Moon Shoulder" }
          ]
        },
        {
          epochIndex: 6,
          trueOCMinutes: 6,
          moonPhaseRad: 2.82,
          noiseSeed: 106,
          noiseLevel: 18e-5,
          features: []
        }
      ]
    },
    {
      id: "kestrel-4c",
      caseNumber: 2,
      name: "KESTREL-4c",
      sector: "Kestrel Young Cluster",
      starType: "Active K1V Orange Dwarf",
      orbitalPeriodDays: 162.8,
      transitDurationHours: 3.8,
      transitDepth: 0.0115,
      correctVerdict: "starspot",
      hasMoon: false,
      ttvAmplitudeMin: 0,
      ttvPeriodEpochs: 0,
      ttvPhaseOffset: 0,
      briefing: "Automated alerts flagged erratic timing shifts around Kestrel-4c \u2014 but this young orange star is covered in spinning magnetic starspots. Check if the signal is real!",
      debriefSummary: "False Positive: Starspot Noise! Once the irregular starspot bumps were masked, the O-C timing showed random scatter with no periodic sine wave and no true moon shoulders.",
      scienceFact: "Starspot crossings are the #1 impostor in exomoon hunts! When a planet passes over a dark spot on a star, the light curve briefly bumps upward, distorting the measured midpoint.",
      conceptPopupId: "starspot_noise",
      starTint: "#F59E0B",
      planetTint: "#818CF8",
      epochs: [
        {
          epochIndex: 1,
          trueOCMinutes: -5.5,
          moonPhaseRad: 0.4,
          noiseSeed: 201,
          noiseLevel: 38e-5,
          features: [
            { id: "c2e1_sp", kind: "starspot", timeHours: -3.4, widthHours: 0.42, depth: -28e-4, label: "Off-Transit Starspot Dip" }
          ]
        },
        {
          epochIndex: 2,
          trueOCMinutes: 8.2,
          moonPhaseRad: 1.5,
          noiseSeed: 202,
          noiseLevel: 42e-5,
          features: [
            { id: "c2e2_sp", kind: "starspot", timeHours: 0.65, widthHours: 0.35, depth: 34e-4, label: "Starspot Crossing Bump" }
          ]
        },
        {
          epochIndex: 3,
          trueOCMinutes: 4.8,
          moonPhaseRad: 2.7,
          noiseSeed: 203,
          noiseLevel: 38e-5,
          features: []
        },
        {
          epochIndex: 4,
          trueOCMinutes: -9.4,
          moonPhaseRad: 3.8,
          noiseSeed: 204,
          noiseLevel: 44e-5,
          features: [
            { id: "c2e4_sp", kind: "starspot", timeHours: -0.75, widthHours: 0.36, depth: 32e-4, label: "Starspot Crossing Bump" }
          ]
        },
        {
          epochIndex: 5,
          trueOCMinutes: 2.1,
          moonPhaseRad: 4.9,
          noiseSeed: 205,
          noiseLevel: 4e-4,
          features: [
            { id: "c2e5_sp", kind: "starspot", timeHours: 3.2, widthHours: 0.45, depth: -26e-4, label: "Rotating Starspot Dip" }
          ]
        },
        {
          epochIndex: 6,
          trueOCMinutes: -3.2,
          moonPhaseRad: 5.8,
          noiseSeed: 206,
          noiseLevel: 38e-5,
          features: []
        }
      ]
    },
    {
      id: "vespers-11b",
      caseNumber: 3,
      name: "VESPERS-11b",
      sector: "Vespers Drift",
      starType: "Moderately Active G8V Star",
      orbitalPeriodDays: 218.5,
      transitDurationHours: 4,
      transitDepth: 0.0125,
      correctVerdict: "exomoon",
      hasMoon: true,
      moonName: "Vespers-11b I (Calypso)",
      moonSizeLabel: "0.78\xD7 Earth Radius \u2022 Mars-Plus Archipelago Moon",
      ttvAmplitudeMin: 12.5,
      ttvPeriodEpochs: 3.5,
      ttvPhaseOffset: 0.9,
      briefing: "Vespers-11b orbits in the temperate zone of a moderately spotted star. Separate the occasional starspot noise from any repeating exomoon timing wave!",
      debriefSummary: "Exomoon Confirmed! Despite two starspot anomalies, Vespers-11b shows a clear \xB112.5 minute repeating TTV oscillation backed by alternating leading and trailing shoulder dips.",
      scienceFact: "A Mars-to-Earth-sized exomoon can hold onto a thick atmosphere and liquid surface water for billions of years if it receives both starlight and gentle tidal warmth from its gas giant.",
      conceptPopupId: "shoulder_phase",
      starTint: "#FCD34D",
      planetTint: "#2DD4BF",
      epochs: [
        {
          epochIndex: 1,
          trueOCMinutes: 12.2,
          moonPhaseRad: 1.4,
          noiseSeed: 301,
          noiseLevel: 3e-4,
          features: [
            { id: "c3e1_sh", kind: "shoulder", timeHours: -2.35, widthHours: 0.42, depth: -17e-4, label: "Leading Moon Shoulder" }
          ]
        },
        {
          epochIndex: 2,
          trueOCMinutes: -6.4,
          moonPhaseRad: 3.2,
          noiseSeed: 302,
          noiseLevel: 32e-5,
          features: [
            { id: "c3e2_sp", kind: "starspot", timeHours: 3.35, widthHours: 0.38, depth: -24e-4, label: "Off-Transit Starspot" }
          ]
        },
        {
          epochIndex: 3,
          trueOCMinutes: -10.8,
          moonPhaseRad: 4.9,
          noiseSeed: 303,
          noiseLevel: 28e-5,
          features: [
            { id: "c3e3_sh", kind: "shoulder", timeHours: 2.38, widthHours: 0.42, depth: -17e-4, label: "Trailing Moon Shoulder" }
          ]
        },
        {
          epochIndex: 4,
          trueOCMinutes: 9.2,
          moonPhaseRad: 0.5,
          noiseSeed: 304,
          noiseLevel: 34e-5,
          features: [
            { id: "c3e4_sp", kind: "starspot", timeHours: 0.45, widthHours: 0.34, depth: 28e-4, label: "Starspot Crossing Bump" }
          ]
        },
        {
          epochIndex: 5,
          trueOCMinutes: 8.8,
          moonPhaseRad: 2.2,
          noiseSeed: 305,
          noiseLevel: 28e-5,
          features: [
            { id: "c3e5_sh", kind: "shoulder", timeHours: -2.3, widthHours: 0.42, depth: -16e-4, label: "Leading Moon Shoulder" }
          ]
        },
        {
          epochIndex: 6,
          trueOCMinutes: -12.1,
          moonPhaseRad: 4.1,
          noiseSeed: 306,
          noiseLevel: 28e-5,
          features: []
        }
      ]
    },
    {
      id: "thalassa-9d",
      caseNumber: 4,
      name: "THALASSA-9d",
      sector: "Thalassa Quiet Rim",
      starType: "Quiet G5V Sun-Like Star",
      orbitalPeriodDays: 340.1,
      transitDurationHours: 4.4,
      transitDepth: 0.011,
      correctVerdict: "none",
      hasMoon: false,
      ttvAmplitudeMin: 0,
      ttvPeriodEpochs: 0,
      ttvPhaseOffset: 0,
      briefing: "A prime habitable-zone gas giant around a very quiet sun-like star. Inspect all six epochs carefully \u2014 is there a hidden exomoon, or is this giant traveling solo?",
      debriefSummary: "No Moon Detected! Thalassa-9d transits like cosmic clockwork right on the 0-minute Expected Mid-Transit line with clean symmetric shoulders and no periodic TTV wave.",
      scienceFact: 'In astronomy, a confirmed "null result" is valuable scientific data! It sets strict upper limits on how big a moon could be around that planet.',
      conceptPopupId: "null_control",
      starTint: "#FDE68A",
      planetTint: "#60A5FA",
      epochs: [
        { epochIndex: 1, trueOCMinutes: 0.8, moonPhaseRad: 0.2, noiseSeed: 401, noiseLevel: 22e-5, features: [] },
        { epochIndex: 2, trueOCMinutes: -1.1, moonPhaseRad: 1.1, noiseSeed: 402, noiseLevel: 22e-5, features: [] },
        { epochIndex: 3, trueOCMinutes: 0.4, moonPhaseRad: 2.3, noiseSeed: 403, noiseLevel: 24e-5, features: [] },
        { epochIndex: 4, trueOCMinutes: -0.6, moonPhaseRad: 3.4, noiseSeed: 404, noiseLevel: 22e-5, features: [] },
        { epochIndex: 5, trueOCMinutes: 1.2, moonPhaseRad: 4.5, noiseSeed: 405, noiseLevel: 22e-5, features: [] },
        { epochIndex: 6, trueOCMinutes: -0.9, moonPhaseRad: 5.6, noiseSeed: 406, noiseLevel: 24e-5, features: [] }
      ]
    },
    {
      id: "helios-22b",
      caseNumber: 5,
      name: "HELIOS-22b",
      sector: "Deep Observatory Frontier",
      starType: "Distant F9V Star (Faint Photometry)",
      orbitalPeriodDays: 412.6,
      transitDurationHours: 4.6,
      transitDepth: 0.0105,
      correctVerdict: "exomoon",
      hasMoon: true,
      moonName: "Helios-22b I (Veridia)",
      moonSizeLabel: "0.96\xD7 Earth Radius \u2022 Temperate Biosphere",
      ttvAmplitudeMin: 9,
      ttvPeriodEpochs: 4.5,
      ttvPhaseOffset: -0.4,
      briefing: "Final Deep-Space Survey! Helios-22b is faint and noisy with starspot decoys, but hints of a subtle Earth-sized ocean exomoon lurk in the timing residuals. Use every tool!",
      debriefSummary: "Breakthrough Discovery! You isolated Helios-22b I \u2014 a subtle Earth-sized habitable-zone exomoon \u2014 by filtering out 3 starspot decoys, fitting the \xB19 min TTV wave, and confirming the faint shoulder dips!",
      scienceFact: "Next-generation space telescopes combine TTV timing with ultra-precise photometry to hunt Earth-sized exomoons hundreds of light-years away.",
      conceptPopupId: "real_workflow",
      starTint: "#FEF08A",
      planetTint: "#34D399",
      epochs: [
        {
          epochIndex: 1,
          trueOCMinutes: -3.6,
          moonPhaseRad: 5.9,
          noiseSeed: 501,
          noiseLevel: 34e-5,
          features: [
            { id: "c5e1_sp", kind: "starspot", timeHours: -3.6, widthHours: 0.4, depth: -23e-4, label: "Starspot Anomaly" }
          ]
        },
        {
          epochIndex: 2,
          trueOCMinutes: 7.4,
          moonPhaseRad: 1,
          noiseSeed: 502,
          noiseLevel: 34e-5,
          features: [
            { id: "c5e2_sh", kind: "shoulder", timeHours: -2.62, widthHours: 0.44, depth: -145e-5, label: "Faint Leading Shoulder" }
          ]
        },
        {
          epochIndex: 3,
          trueOCMinutes: 7.2,
          moonPhaseRad: 2.3,
          noiseSeed: 503,
          noiseLevel: 36e-5,
          features: [
            { id: "c5e3_sp", kind: "starspot", timeHours: 0.5, widthHours: 0.34, depth: 26e-4, label: "Starspot Crossing Bump" }
          ]
        },
        {
          epochIndex: 4,
          trueOCMinutes: -4.2,
          moonPhaseRad: 3.7,
          noiseSeed: 504,
          noiseLevel: 34e-5,
          features: [
            { id: "c5e4_sh", kind: "shoulder", timeHours: 2.65, widthHours: 0.44, depth: -145e-5, label: "Faint Trailing Shoulder" }
          ]
        },
        {
          epochIndex: 5,
          trueOCMinutes: -8.9,
          moonPhaseRad: 5,
          noiseSeed: 505,
          noiseLevel: 34e-5,
          features: [
            { id: "c5e5_sp", kind: "starspot", timeHours: 3.55, widthHours: 0.4, depth: -22e-4, label: "Starspot Anomaly" }
          ]
        },
        {
          epochIndex: 6,
          trueOCMinutes: 1.5,
          moonPhaseRad: 0.1,
          noiseSeed: 506,
          noiseLevel: 34e-5,
          features: [
            { id: "c5e6_sh", kind: "shoulder", timeHours: -2.6, widthHours: 0.44, depth: -14e-4, label: "Faint Leading Shoulder" }
          ]
        }
      ]
    }
  ];

  // src/render/lightCurveCanvas.ts
  function computeLightCurveLayout(width, height, shoulderZoom2) {
    const padLeft = width < 480 ? 52 : 58;
    const padRight = 18;
    const padTop = 26;
    const padBottom = 34;
    const plotW = Math.max(40, width - padLeft - padRight);
    const plotH = Math.max(40, height - padTop - padBottom);
    const tMin = shoulderZoom2 ? -4.2 : -5;
    const tMax = shoulderZoom2 ? 4.2 : 5;
    const fMin = shoulderZoom2 ? 0.9935 : 0.9835;
    const fMax = shoulderZoom2 ? 1.0038 : 1.0045;
    return { padLeft, padRight, padTop, padBottom, plotW, plotH, tMin, tMax, fMin, fMax };
  }
  function timeToX(t, lay) {
    return lay.padLeft + (t - lay.tMin) / (lay.tMax - lay.tMin) * lay.plotW;
  }
  function xToTime(x, lay) {
    return lay.tMin + (x - lay.padLeft) / lay.plotW * (lay.tMax - lay.tMin);
  }
  function fluxToY(f, lay) {
    return lay.padTop + (1 - (f - lay.fMin) / (lay.fMax - lay.fMin)) * lay.plotH;
  }
  function renderLightCurve(p) {
    const {
      ctx,
      width,
      height,
      epoch,
      points,
      analysis,
      toolMode: toolMode2,
      shoulderZoom: shoulderZoom2,
      showRefLine: showRefLine2,
      hoverTimeHours: hoverTimeHours2,
      timeSec: timeSec2,
      tutorialPulse
    } = p;
    const lay = computeLightCurveLayout(width, height, shoulderZoom2);
    if (width <= 0 || height <= 0) return lay;
    ctx.save();
    ctx.fillStyle = "#0D142E";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.10)";
    ctx.lineWidth = 1;
    const tStep = 1;
    ctx.font = '11px "Space Mono", monospace';
    ctx.fillStyle = "#94A3B8";
    ctx.textAlign = "center";
    for (let t = Math.ceil(lay.tMin); t <= Math.floor(lay.tMax); t += tStep) {
      const x = timeToX(t, lay);
      ctx.beginPath();
      ctx.moveTo(x, lay.padTop);
      ctx.lineTo(x, lay.padTop + lay.plotH);
      ctx.stroke();
      const label = t === 0 ? "0h" : `${t > 0 ? "+" : ""}${t}h`;
      ctx.fillText(label, x, lay.padTop + lay.plotH + 16);
    }
    const fSteps = shoulderZoom2 ? [1.002, 1, 0.998, 0.996, 0.994] : [1.002, 1, 0.996, 0.992, 0.988, 0.984];
    ctx.textAlign = "right";
    for (const f of fSteps) {
      const y = fluxToY(f, lay);
      if (y < lay.padTop - 2 || y > lay.padTop + lay.plotH + 2) continue;
      ctx.strokeStyle = f === 1 ? "rgba(56, 189, 248, 0.22)" : "rgba(148, 163, 184, 0.10)";
      ctx.beginPath();
      ctx.moveTo(lay.padLeft, y);
      ctx.lineTo(lay.padLeft + lay.plotW, y);
      ctx.stroke();
      const pct = (f * 100).toFixed(1) + "%";
      ctx.fillStyle = f === 1 ? "#BAE6FD" : "#94A3B8";
      ctx.fillText(pct, lay.padLeft - 6, y + 4);
    }
    ctx.fillStyle = "#64748B";
    ctx.font = '600 10px "Chakra Petch", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(
      shoulderZoom2 ? "BRIGHTNESS (SHOULDER ZOOM 2.5\xD7)" : "RELATIVE STAR BRIGHTNESS",
      lay.padLeft,
      15
    );
    ctx.textAlign = "right";
    ctx.fillText("TIME FROM EXPECTED MID-TRANSIT", lay.padLeft + lay.plotW, lay.padTop + lay.plotH + 30);
    ctx.save();
    ctx.beginPath();
    ctx.rect(lay.padLeft, lay.padTop, lay.plotW, lay.plotH);
    ctx.clip();
    for (const f of epoch.features) {
      const fx = timeToX(f.timeHours, lay);
      const halfBand = Math.max(16, f.widthHours * 2.1 / (lay.tMax - lay.tMin) * lay.plotW);
      const isMasked = analysis.maskedFeatureIds.includes(f.id);
      const isTagged = analysis.taggedShoulderIds.includes(f.id);
      if (f.kind === "starspot" && isMasked) {
        ctx.fillStyle = "rgba(251, 191, 36, 0.12)";
        ctx.fillRect(fx - halfBand, lay.padTop, halfBand * 2, lay.plotH);
        ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(fx - halfBand, lay.padTop + 1, halfBand * 2, lay.plotH - 2);
        ctx.setLineDash([]);
        ctx.fillStyle = "#FBBF24";
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("MASKED SPOT", fx, lay.padTop + 14);
      } else if (f.kind === "shoulder" && isTagged) {
        ctx.fillStyle = "rgba(52, 211, 153, 0.14)";
        ctx.fillRect(fx - halfBand, lay.padTop, halfBand * 2, lay.plotH);
        ctx.strokeStyle = "rgba(52, 211, 153, 0.7)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(fx - halfBand, lay.padTop + 1, halfBand * 2, lay.plotH - 2);
        ctx.fillStyle = "#34D399";
        ctx.font = '700 10px "Chakra Petch", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("MOON SHOULDER", fx, lay.padTop + 14);
      } else if (tutorialPulse === "shoulder" && f.kind === "shoulder") {
        const pulse = 0.5 + 0.5 * Math.sin(timeSec2 * 5);
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.35 + pulse * 0.55})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(fx, fluxToY(0.998, lay), 16 + pulse * 6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (showRefLine2) {
      const x0 = timeToX(0, lay);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.78)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(x0, lay.padTop);
      ctx.lineTo(x0, lay.padTop + lay.plotH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(251, 191, 36, 0.92)";
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillText("EXPECTED (C=0m)", x0 + 5, lay.padTop + 13);
    }
    ctx.beginPath();
    let started = false;
    for (const pt of points) {
      if (pt.timeHours < lay.tMin - 0.1 || pt.timeHours > lay.tMax + 0.1) continue;
      const x = timeToX(pt.timeHours, lay);
      const y = Math.min(lay.padTop + lay.plotH + 8, fluxToY(pt.flux, lay));
      if (!started) {
        ctx.moveTo(x, fluxToY(1, lay));
        ctx.lineTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    if (started) {
      const lastPt = points[points.length - 1];
      ctx.lineTo(timeToX(Math.min(lay.tMax, lastPt.timeHours), lay), fluxToY(1, lay));
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, fluxToY(1, lay), 0, lay.padTop + lay.plotH);
      grad.addColorStop(0, "rgba(56, 189, 248, 0.04)");
      grad.addColorStop(1, "rgba(56, 189, 248, 0.22)");
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    started = false;
    for (const pt of points) {
      if (pt.timeHours < lay.tMin - 0.1 || pt.timeHours > lay.tMax + 0.1) continue;
      const x = timeToX(pt.timeHours, lay);
      const y = fluxToY(pt.flux, lay);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.fillStyle = "#E0F2FE";
    for (let i = 0; i < points.length; i += 2) {
      const pt = points[i];
      if (pt.timeHours < lay.tMin || pt.timeHours > lay.tMax) continue;
      const x = timeToX(pt.timeHours, lay);
      const y = fluxToY(pt.flux, lay);
      if (y < lay.padTop - 4 || y > lay.padTop + lay.plotH + 4) continue;
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (tutorialPulse === "midpoint" && analysis.markedOCMinutes === null) {
      const tx = timeToX(epoch.trueOCMinutes / 60, lay);
      const pulse = 0.5 + 0.5 * Math.sin(timeSec2 * 5);
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.4 + pulse * 0.55})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx, lay.padTop + lay.plotH * 0.65, 16 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (analysis.markedOCMinutes !== null) {
      const obsHours = analysis.markedOCMinutes / 60;
      const xm = timeToX(obsHours, lay);
      const x0 = timeToX(0, lay);
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(xm, lay.padTop);
      ctx.lineTo(xm, lay.padTop + lay.plotH);
      ctx.stroke();
      const bracketY = lay.padTop + lay.plotH - 22;
      ctx.strokeStyle = "#34D399";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, bracketY);
      ctx.lineTo(xm, bracketY);
      ctx.stroke();
      const sign = analysis.markedOCMinutes >= 0 ? "+" : "";
      const ocLabel = `O\u2212C: ${sign}${analysis.markedOCMinutes.toFixed(1)}m`;
      ctx.font = '700 11px "Space Mono", monospace';
      const tw = ctx.measureText(ocLabel).width + 12;
      const pillX = Math.max(lay.padLeft + 4, Math.min(lay.padLeft + lay.plotW - tw - 4, xm - tw * 0.5));
      const pillY = lay.padTop + lay.plotH - 44;
      ctx.fillStyle = "rgba(11, 16, 38, 0.92)";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1;
      ctx.fillRect(pillX, pillY, tw, 18);
      ctx.strokeRect(pillX, pillY, tw, 18);
      ctx.fillStyle = "#38BDF8";
      ctx.textAlign = "center";
      ctx.fillText(ocLabel, pillX + tw * 0.5, pillY + 13);
    }
    if (hoverTimeHours2 !== null && hoverTimeHours2 >= lay.tMin && hoverTimeHours2 <= lay.tMax) {
      const hx = timeToX(hoverTimeHours2, lay);
      const color = toolMode2 === "midpoint" ? "rgba(56, 189, 248, 0.6)" : toolMode2 === "starspot" ? "rgba(251, 191, 36, 0.65)" : "rgba(52, 211, 153, 0.65)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(hx, lay.padTop);
      ctx.lineTo(hx, lay.padTop + lay.plotH);
      ctx.stroke();
      ctx.setLineDash([]);
      const mins = hoverTimeHours2 * 60;
      const sign = mins >= 0 ? "+" : "";
      const tag = `${sign}${mins.toFixed(0)}m`;
      ctx.font = '600 10px "Space Mono", monospace';
      ctx.fillStyle = color;
      ctx.textAlign = hx > lay.padLeft + lay.plotW - 56 ? "right" : "left";
      ctx.fillText(tag, hx + (hx > lay.padLeft + lay.plotW - 56 ? -6 : 6), lay.padTop + 28);
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
    ctx.lineWidth = 1;
    ctx.strokeRect(lay.padLeft, lay.padTop, lay.plotW, lay.plotH);
    ctx.restore();
    return lay;
  }

  // src/render/orbitalCanvas.ts
  function loadOrbitalSprites() {
    const bg = new Image();
    const star = new Image();
    const giant = new Image();
    const moon = new Image();
    const bundle = { bg, star, giant, moon, ready: false };
    let loadedCount = 0;
    const onLoad = () => {
      loadedCount++;
      if (loadedCount >= 4) bundle.ready = true;
    };
    for (const img of [bg, star, giant, moon]) {
      img.onload = onLoad;
      img.onerror = onLoad;
    }
    bg.src = "assets/bg_observatory.png";
    star.src = "assets/host_star.png";
    giant.src = "assets/gas_giant.png";
    moon.src = "assets/exomoon.png";
    return bundle;
  }
  function renderOrbitalView(p) {
    const { ctx, width, height, timeSec: timeSec2, sprites: sprites2, sys, epoch, scrubHours, revealMoon, isTitleBackdrop } = p;
    if (width <= 0 || height <= 0) return;
    ctx.save();
    ctx.fillStyle = "#0B1026";
    ctx.fillRect(0, 0, width, height);
    if (sprites2.bg.complete && sprites2.bg.naturalWidth > 0) {
      const imgRatio = sprites2.bg.naturalWidth / sprites2.bg.naturalHeight;
      const viewRatio = width / height;
      let dw = width;
      let dh = height;
      let dx = 0;
      let dy = 0;
      if (viewRatio > imgRatio) {
        dh = width / imgRatio;
        dy = (height - dh) * 0.5;
      } else {
        dw = height * imgRatio;
        dx = (width - dw) * 0.5;
      }
      ctx.globalAlpha = isTitleBackdrop ? 0.85 : 0.65;
      ctx.drawImage(sprites2.bg, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }
    const cx = width * 0.5;
    const cy = isTitleBackdrop ? height * 0.25 : height * 0.52;
    const minDim = Math.min(width, height);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
    ctx.lineWidth = 1;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.16 * r, 0, Math.PI * 2);
      ctx.stroke();
    }
    const starRadius = isTitleBackdrop ? minDim * 0.13 : minDim * 0.22;
    const orbitRx = isTitleBackdrop ? Math.min(width * 0.36, minDim * 0.54) : width * 0.42;
    const orbitRy = isTitleBackdrop ? minDim * 0.085 : height * 0.14;
    let planetNormX;
    let inFront = true;
    let orbitAngle = 0;
    if (scrubHours !== null && sys && epoch) {
      const centerHours = epoch.trueOCMinutes / 60;
      const relHours = scrubHours - centerHours;
      planetNormX = Math.max(-1.05, Math.min(1.05, relHours / 3.8));
      orbitAngle = Math.asin(Math.max(-1, Math.min(1, planetNormX)));
      inFront = true;
    } else {
      const speed = isTitleBackdrop ? 0.38 : 0.65;
      const startOffset = isTitleBackdrop ? 0.85 : 0;
      orbitAngle = (timeSec2 * speed + startOffset) % (Math.PI * 2);
      planetNormX = Math.sin(orbitAngle);
      inFront = Math.cos(orbitAngle) >= 0;
    }
    const px = cx + Math.sin(orbitAngle) * orbitRx;
    const py = cy + Math.cos(orbitAngle) * orbitRy;
    const giantRadius = starRadius * 0.34;
    const showMoon = revealMoon && (isTitleBackdrop || (sys?.hasMoon ?? false));
    const moonPhase = isTitleBackdrop ? timeSec2 * 1.45 : (epoch?.moonPhaseRad ?? 0) + (scrubHours !== null ? scrubHours * 0.18 : timeSec2 * 1.15);
    const moonOrbitRx = giantRadius * 2.55;
    const moonOrbitRy = giantRadius * 0.72;
    const mx = px + Math.cos(moonPhase) * moonOrbitRx;
    const my = py + Math.sin(moonPhase) * moonOrbitRy;
    const moonInFrontOfPlanet = Math.sin(moonPhase) >= 0;
    const moonRadius = giantRadius * 0.38;
    ctx.strokeStyle = "rgba(52, 211, 153, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, orbitRx, orbitRy, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (!inFront) {
      drawPlanetSystem(ctx, sprites2, px, py, giantRadius, mx, my, moonRadius, moonOrbitRx, moonOrbitRy, showMoon, moonInFrontOfPlanet, false);
    }
    const pulse = 1 + Math.sin(timeSec2 * 2.2) * 0.03;
    const glow = ctx.createRadialGradient(cx, cy, starRadius * 0.4, cx, cy, starRadius * 1.85 * pulse);
    glow.addColorStop(0, "rgba(251, 191, 36, 0.42)");
    glow.addColorStop(0.55, "rgba(251, 191, 36, 0.12)");
    glow.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, starRadius * 1.85 * pulse, 0, Math.PI * 2);
    ctx.fill();
    if (sprites2.star.complete && sprites2.star.naturalWidth > 0) {
      const sSize = starRadius * 2.35;
      ctx.drawImage(sprites2.star, cx - sSize * 0.5, cy - sSize * 0.5, sSize, sSize);
    } else {
      ctx.fillStyle = sys?.starTint ?? "#FBBF24";
      ctx.beginPath();
      ctx.arc(cx, cy, starRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    const hasStarspots = Boolean(sys && sys.epochs.some((e) => e.features.some((f) => f.kind === "starspot")));
    if (hasStarspots && !isTitleBackdrop) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, starRadius * 0.92, 0, Math.PI * 2);
      ctx.clip();
      const rot = timeSec2 * 0.25 % (Math.PI * 2);
      const spotX = cx + Math.sin(rot) * starRadius * 0.65;
      const spotY = cy - starRadius * 0.22;
      if (Math.cos(rot) > -0.2) {
        ctx.fillStyle = "rgba(45, 20, 10, 0.55)";
        ctx.beginPath();
        ctx.ellipse(spotX, spotY, starRadius * 0.16, starRadius * 0.12, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.strokeStyle = "rgba(56, 189, 248, 0.32)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, orbitRx, orbitRy, 0, 0, Math.PI);
    ctx.stroke();
    if (inFront) {
      const isTransiting = Math.abs(px - cx) < starRadius + giantRadius;
      if (isTransiting && !isTitleBackdrop) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, giantRadius * 1.28, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawPlanetSystem(ctx, sprites2, px, py, giantRadius, mx, my, moonRadius, moonOrbitRx, moonOrbitRy, showMoon, moonInFrontOfPlanet, isTransiting);
    }
    if (isTitleBackdrop) {
      drawTitleLightCurveRibbon(ctx, width, height, timeSec2);
    } else if (sys) {
      ctx.font = '600 11px "Space Mono", monospace';
      ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
      ctx.textAlign = "left";
      const label = showMoon && sys.moonName ? `EXOMOON CONFIRMED: ${sys.moonName.toUpperCase()}` : `ORBITAL VIEW \u2022 P = ${sys.orbitalPeriodDays}d`;
      ctx.fillStyle = showMoon && sys.moonName ? "#34D399" : "#94A3B8";
      ctx.fillText(label, 12, 18);
      if (!showMoon && sys.hasMoon) {
        ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
        ctx.fillText("COMPANION: UNCONFIRMED", 12, height - 10);
      } else if (hasStarspots && !showMoon) {
        ctx.fillStyle = "rgba(251, 191, 36, 0.85)";
        ctx.fillText("STAR ACTIVITY: ACTIVE SPOTS", 12, height - 10);
      }
    }
    ctx.restore();
  }
  function drawPlanetSystem(ctx, sprites2, px, py, giantRadius, mx, my, moonRadius, moonOrbitRx, moonOrbitRy, showMoon, moonInFront, isTransiting) {
    if (showMoon) {
      ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(px, py, moonOrbitRx, moonOrbitRy, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (!moonInFront) {
        drawMoonSprite(ctx, sprites2, mx, my, moonRadius);
      }
    }
    if (sprites2.giant.complete && sprites2.giant.naturalWidth > 0) {
      const gSize = giantRadius * 2.15;
      ctx.drawImage(sprites2.giant, px - gSize * 0.5, py - gSize * 0.5, gSize, gSize);
      if (isTransiting) {
        ctx.fillStyle = "rgba(8, 14, 34, 0.32)";
        ctx.beginPath();
        ctx.arc(px, py, giantRadius * 0.96, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.arc(px, py, giantRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    if (showMoon && moonInFront) {
      drawMoonSprite(ctx, sprites2, mx, my, moonRadius);
    }
  }
  function drawMoonSprite(ctx, sprites2, mx, my, moonRadius) {
    const halo = ctx.createRadialGradient(mx, my, moonRadius * 0.5, mx, my, moonRadius * 2.2);
    halo.addColorStop(0, "rgba(52, 211, 153, 0.45)");
    halo.addColorStop(1, "rgba(52, 211, 153, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, moonRadius * 2.2, 0, Math.PI * 2);
    ctx.fill();
    if (sprites2.moon.complete && sprites2.moon.naturalWidth > 0) {
      const mSize = moonRadius * 2.2;
      ctx.drawImage(sprites2.moon, mx - mSize * 0.5, my - mSize * 0.5, mSize, mSize);
    } else {
      ctx.fillStyle = "#34D399";
      ctx.beginPath();
      ctx.arc(mx, my, moonRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function drawTitleLightCurveRibbon(ctx, width, height, timeSec2) {
    const baseY = height * 0.86;
    const amp = Math.min(42, height * 0.065);
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const phaseShift = timeSec2 * 0.08 % 1;
    for (let x = 0; x <= width; x += 4) {
      const u = (x / width + phaseShift) % 1;
      const dMain = Math.abs(u - 0.5);
      let dip = 0;
      if (dMain < 0.06) {
        const k = dMain / 0.06;
        dip += amp * (1 - k * k * k * k);
      }
      const dMoon = Math.abs(u - 0.415);
      if (dMoon < 0.018) {
        const k = dMoon / 0.018;
        dip += amp * 0.22 * (1 - k * k);
      }
      const jitter = Math.sin(x * 0.12 + timeSec2 * 2) * 1.4;
      const y = baseY + dip + jitter;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  // src/render/radarCanvas.ts
  function renderOCRadarPlot(p) {
    const { ctx, width, height, epochCount, currentEpoch, analyses, sineFit, timeSec: timeSec2 } = p;
    if (width <= 0 || height <= 0) return;
    ctx.save();
    ctx.fillStyle = "#0D142E";
    ctx.fillRect(0, 0, width, height);
    const showPolarInset = width >= 300 && height >= 135;
    const insetSize = showPolarInset ? Math.min(82, height - 34) : 0;
    const padLeft = 40;
    const padRight = showPolarInset ? insetSize + 18 : 14;
    const padTop = 26;
    const padBottom = 24;
    const plotW = Math.max(60, width - padLeft - padRight);
    const plotH = Math.max(50, height - padTop - padBottom);
    const maxOC = 25;
    const epochToX = (e) => padLeft + (e - 0.6) / (epochCount - 0.2) * plotW;
    const ocToY = (oc) => padTop + (0.5 - oc / (2 * maxOC)) * plotH;
    ctx.font = '700 10px "Chakra Petch", sans-serif';
    ctx.fillStyle = "#94A3B8";
    ctx.textAlign = "left";
    const leftTitle = plotW < 320 ? "O\u2212C TIMING" : "O\u2212C TIMING PLOT (EARLY \u2212 / LATE +)";
    ctx.fillText(leftTitle, padLeft, 15);
    const plottedCount = Object.values(analyses).filter((a) => a.markedOCMinutes !== null).length;
    ctx.textAlign = "right";
    if (plottedCount >= 3 && sineFit.valid) {
      const pct = Math.round(sineFit.rSquared * 100);
      const isWave = sineFit.rSquared >= 0.68 && sineFit.amplitudeMin >= 5;
      const isFlat = sineFit.rmsScatterMin < 3;
      ctx.fillStyle = isWave ? "#34D399" : isFlat ? "#38BDF8" : "#FBBF24";
      const status = isWave ? `SINE FIT ${pct}% \u2022 WAVE` : isFlat ? `FLAT (${sineFit.rmsScatterMin.toFixed(1)}m)` : `SCATTER (${pct}%)`;
      ctx.fillText(status, padLeft + plotW, 15);
    } else {
      ctx.fillStyle = "#64748B";
      ctx.fillText(`MARK ${Math.max(0, 3 - plottedCount)} MORE FOR FIT`, padLeft + plotW, 15);
    }
    ctx.font = '10px "Space Mono", monospace';
    for (const v of [20, 10, 0, -10, -20]) {
      const y = ocToY(v);
      ctx.strokeStyle = v === 0 ? "rgba(251, 191, 36, 0.55)" : "rgba(148, 163, 184, 0.12)";
      ctx.lineWidth = v === 0 ? 1.2 : 1;
      if (v === 0) ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = v === 0 ? "#FBBF24" : "#64748B";
      ctx.textAlign = "right";
      ctx.fillText(`${v > 0 ? "+" : ""}${v}m`, padLeft - 5, y + 3);
    }
    ctx.textAlign = "center";
    for (let e = 1; e <= epochCount; e++) {
      const x = epochToX(e);
      ctx.strokeStyle = e === currentEpoch ? "rgba(56, 189, 248, 0.25)" : "rgba(148, 163, 184, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, padTop + plotH);
      ctx.stroke();
      ctx.fillStyle = e === currentEpoch ? "#38BDF8" : "#64748B";
      ctx.fillText(`E${e}`, x, padTop + plotH + 14);
    }
    if (plottedCount >= 3 && sineFit.valid && sineFit.amplitudeMin >= 3.5) {
      const isStrong = sineFit.rSquared >= 0.68 && sineFit.amplitudeMin >= 5;
      ctx.strokeStyle = isStrong ? "rgba(52, 211, 153, 0.85)" : "rgba(251, 191, 36, 0.45)";
      ctx.lineWidth = isStrong ? 2 : 1.5;
      if (!isStrong) ctx.setLineDash([4, 4]);
      ctx.beginPath();
      const w = 2 * Math.PI / sineFit.periodEpochs;
      for (let i = 0; i <= 80; i++) {
        const e = 0.7 + i / 80 * (epochCount - 0.4);
        const yVal = Math.max(
          -maxOC,
          Math.min(maxOC, sineFit.amplitudeMin * Math.sin(w * e + sineFit.phaseRad) + sineFit.offsetMin)
        );
        const x = epochToX(e);
        const y = ocToY(yVal);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (let e = 1; e <= epochCount; e++) {
      const an = analyses[e];
      if (!an || an.markedOCMinutes === null) continue;
      const x = epochToX(e);
      const y = ocToY(Math.max(-maxOC, Math.min(maxOC, an.markedOCMinutes)));
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, ocToY(0));
      ctx.lineTo(x, y);
      ctx.stroke();
      const isActive = e === currentEpoch;
      ctx.fillStyle = isActive ? "#34D399" : "#38BDF8";
      ctx.beginPath();
      ctx.arc(x, y, isActive ? 5.2 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0B1026";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 1;
    ctx.strokeRect(padLeft, padTop, plotW, plotH);
    if (showPolarInset) {
      const rCx = width - insetSize * 0.5 - 8;
      const rCy = padTop + plotH * 0.5;
      const rad = insetSize * 0.46;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      ctx.lineWidth = 1;
      for (const frac of [0.35, 0.68, 1]) {
        ctx.beginPath();
        ctx.arc(rCx, rCy, rad * frac, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(rCx - rad, rCy);
      ctx.lineTo(rCx + rad, rCy);
      ctx.moveTo(rCx, rCy - rad);
      ctx.lineTo(rCx, rCy + rad);
      ctx.stroke();
      const sweep = timeSec2 * 1.3 % (Math.PI * 2);
      ctx.strokeStyle = "rgba(52, 211, 153, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rCx, rCy);
      ctx.lineTo(rCx + Math.cos(sweep) * rad, rCy + Math.sin(sweep) * rad);
      ctx.stroke();
      for (let e = 1; e <= epochCount; e++) {
        const an = analyses[e];
        if (!an || an.markedOCMinutes === null) continue;
        const angle = (e - 1) / epochCount * Math.PI * 2 - Math.PI * 0.5;
        const mag = Math.min(1, Math.abs(an.markedOCMinutes) / 22);
        const bx = rCx + Math.cos(angle) * rad * (0.2 + mag * 0.78);
        const by = rCy + Math.sin(angle) * rad * (0.2 + mag * 0.78);
        ctx.fillStyle = an.markedOCMinutes >= 0 ? "#38BDF8" : "#34D399";
        ctx.beginPath();
        ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = '600 9px "Chakra Petch", sans-serif';
      ctx.fillStyle = "#64748B";
      ctx.textAlign = "center";
      ctx.fillText("PHASE RADAR", rCx, padTop + plotH + 13);
    }
    ctx.restore();
  }

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/systems/audio.ts
  var TRACKS = {
    bgm: "assets/audio/observatory_bgm.mp3",
    tick: "assets/audio/sfx_tick.wav",
    mark: "assets/audio/sfx_mark.wav",
    filter: "assets/audio/sfx_filter.wav",
    shoulder: "assets/audio/sfx_shoulder.wav",
    confirm: "assets/audio/sfx_confirm.wav",
    wrong: "assets/audio/sfx_wrong.wav",
    popup: "assets/audio/sfx_popup.wav"
  };
  var ObservatoryAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.55,
        muted: initialMuted,
        muteStorageKey: "exomoon_hunter_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.mgr.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 900 });
      }
    }
    play(sfx) {
      this.mgr.unlock();
      this.mgr.playSfx(sfx, { jitter: sfx === "tick" ? 0.04 : 0.02 });
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    setMuted(muted) {
      this.mgr.setMuted(muted);
    }
  };

  // src/systems/simulation.ts
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function evaluateTransitDip(timeHours, centerHours, durationHours, depth) {
    const halfDur = durationHours * 0.5;
    const dist = Math.abs(timeHours - centerHours);
    if (dist >= halfDur) return 0;
    const u = dist / halfDur;
    const ingressWidth = 0.22;
    if (u > 1 - ingressWidth) {
      const k = (1 - u) / ingressWidth;
      const smooth = k * k * (3 - 2 * k);
      return -depth * 0.88 * smooth;
    }
    const limb = 1 - 0.12 * (u * u);
    return -depth * limb;
  }
  function evaluateFeature(timeHours, feature) {
    const dt = (timeHours - feature.timeHours) / feature.widthHours;
    return feature.depth * Math.exp(-0.5 * dt * dt);
  }
  function generateLightCurve(sys, epoch, maskedFeatureIds = [], numPoints = 181) {
    const rand = mulberry32(epoch.noiseSeed * 7919 + 17);
    const points = [];
    const tMin = -5;
    const tMax = 5;
    const centerHours = epoch.trueOCMinutes / 60;
    const maskedSet = new Set(maskedFeatureIds);
    for (let i = 0; i < numPoints; i++) {
      const timeHours = tMin + i / (numPoints - 1) * (tMax - tMin);
      const transitDip = evaluateTransitDip(
        timeHours,
        centerHours,
        sys.transitDurationHours,
        sys.transitDepth
      );
      let featureDelta = 0;
      let cleanDelta = 0;
      for (const f of epoch.features) {
        const val = evaluateFeature(timeHours, f);
        if (f.kind === "shoulder") {
          featureDelta += val;
          cleanDelta += val;
        } else {
          if (!maskedSet.has(f.id)) {
            featureDelta += val;
          }
        }
      }
      const u1 = Math.max(1e-6, rand());
      const u2 = rand();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const noise = z * epoch.noiseLevel;
      points.push({
        timeHours,
        flux: 1 + transitDip + featureDelta + noise,
        cleanFlux: 1 + transitDip + cleanDelta
      });
    }
    return points;
  }
  function fitSineWave(points) {
    if (points.length < 3) {
      return {
        valid: false,
        amplitudeMin: 0,
        periodEpochs: 4,
        phaseRad: 0,
        offsetMin: 0,
        rSquared: 0,
        rmsScatterMin: 0
      };
    }
    const n = points.length;
    const meanY = points.reduce((s, p) => s + p.ocMin, 0) / n;
    const ssTot = points.reduce((s, p) => s + (p.ocMin - meanY) ** 2, 0);
    const rmsScatterMin = Math.sqrt(points.reduce((s, p) => s + p.ocMin ** 2, 0) / n);
    if (ssTot < 1.5) {
      return {
        valid: true,
        amplitudeMin: 0,
        periodEpochs: 4,
        phaseRad: 0,
        offsetMin: meanY,
        rSquared: 0,
        rmsScatterMin
      };
    }
    let bestR2 = -1;
    let bestAmp = 0;
    let bestPeriod = 4;
    let bestPhase = 0;
    let bestOffset = meanY;
    for (let period = 2.6; period <= 6.2; period += 0.15) {
      const w = 2 * Math.PI / period;
      let s11 = 0, s12 = 0, s13 = 0;
      let s22 = 0, s23 = 0, s33 = n;
      let b1 = 0, b2 = 0, b3 = 0;
      for (const p of points) {
        const sn = Math.sin(w * p.epoch);
        const cs = Math.cos(w * p.epoch);
        s11 += sn * sn;
        s12 += sn * cs;
        s13 += sn;
        s22 += cs * cs;
        s23 += cs;
        b1 += sn * p.ocMin;
        b2 += cs * p.ocMin;
        b3 += p.ocMin;
      }
      const sol = solve3x3(
        [
          [s11 + 1e-5, s12, s13],
          [s12, s22 + 1e-5, s23],
          [s13, s23, s33 + 1e-5]
        ],
        [b1, b2, b3]
      );
      if (!sol) continue;
      const [A, B, C] = sol;
      let ssRes = 0;
      for (const p of points) {
        const pred = A * Math.sin(w * p.epoch) + B * Math.cos(w * p.epoch) + C;
        ssRes += (p.ocMin - pred) ** 2;
      }
      const amp = Math.hypot(A, B);
      if (amp > 28) continue;
      const r2 = Math.max(0, 1 - ssRes / ssTot);
      if (r2 > bestR2) {
        bestR2 = r2;
        bestAmp = amp;
        bestPeriod = period;
        bestPhase = Math.atan2(B, A);
        bestOffset = C;
      }
    }
    return {
      valid: true,
      amplitudeMin: bestAmp,
      periodEpochs: bestPeriod,
      phaseRad: bestPhase,
      offsetMin: bestOffset,
      rSquared: Math.max(0, Math.min(1, bestR2)),
      rmsScatterMin
    };
  }
  function solve3x3(m, b) {
    const a = [
      [m[0][0], m[0][1], m[0][2], b[0]],
      [m[1][0], m[1][1], m[1][2], b[1]],
      [m[2][0], m[2][1], m[2][2], b[2]]
    ];
    for (let col = 0; col < 3; col++) {
      let pivot = col;
      for (let row = col + 1; row < 3; row++) {
        if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
      }
      if (Math.abs(a[pivot][col]) < 1e-9) return null;
      [a[col], a[pivot]] = [a[pivot], a[col]];
      const div = a[col][col];
      for (let j = col; j < 4; j++) a[col][j] /= div;
      for (let row = 0; row < 3; row++) {
        if (row === col) continue;
        const factor = a[row][col];
        for (let j = col; j < 4; j++) {
          a[row][j] -= factor * a[col][j];
        }
      }
    }
    return [a[0][3], a[1][3], a[2][3]];
  }
  function evaluateCaseVerdict(sys, verdict, analyses) {
    const correct = verdict === sys.correctVerdict;
    const verdictPoints = correct ? 500 : 0;
    let totalErr = 0;
    let markedCount = 0;
    let starspotsTotal = 0;
    let starspotsFound = 0;
    let shouldersTotal = 0;
    let shouldersFound = 0;
    for (const ep of sys.epochs) {
      const an = analyses[ep.epochIndex];
      if (an && an.markedOCMinutes !== null) {
        markedCount++;
        totalErr += Math.abs(an.markedOCMinutes - ep.trueOCMinutes);
      }
      for (const f of ep.features) {
        if (f.kind === "starspot") {
          starspotsTotal++;
          if (an?.maskedFeatureIds.includes(f.id)) starspotsFound++;
        } else {
          shouldersTotal++;
          if (an?.taggedShoulderIds.includes(f.id)) shouldersFound++;
        }
      }
    }
    const avgTimingErrorMin = markedCount > 0 ? totalErr / markedCount : 25;
    const coverageRatio = markedCount / sys.epochs.length;
    const accuracyFactor = Math.max(0, Math.min(1, 1 - Math.max(0, avgTimingErrorMin - 2.5) / 14));
    const timingPoints = Math.round(300 * coverageRatio * accuracyFactor);
    const totalFeatures = starspotsTotal + shouldersTotal;
    const foundFeatures = starspotsFound + shouldersFound;
    const featurePoints = totalFeatures > 0 ? Math.round(200 * (foundFeatures / totalFeatures)) : Math.round(200 * coverageRatio);
    const score = verdictPoints + timingPoints + featurePoints;
    return {
      caseId: sys.id,
      verdict,
      correct,
      score,
      verdictPoints,
      timingPoints,
      featurePoints,
      avgTimingErrorMin: Math.round(avgTimingErrorMin * 10) / 10,
      starspotsFound,
      starspotsTotal,
      shouldersFound,
      shouldersTotal
    };
  }

  // src/systems/storage.ts
  var SAVE_KEY = "exomoon_hunter_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedCases: {},
    totalScore: 0,
    seenConcepts: [],
    tutorialCompleted: false,
    muted: false
  };
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const completedCases = {};
    if (raw.completedCases && typeof raw.completedCases === "object") {
      for (const [k, v] of Object.entries(raw.completedCases)) {
        if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
          completedCases[k] = Math.round(v);
        }
      }
    }
    const totalScore = Object.values(completedCases).reduce((a, b) => a + b, 0);
    return {
      schemaVersion: 1,
      completedCases,
      totalScore: Number.isFinite(raw.totalScore) ? Math.max(totalScore, raw.totalScore) : totalScore,
      seenConcepts: Array.isArray(raw.seenConcepts) ? raw.seenConcepts.filter((s) => typeof s === "string") : [],
      tutorialCompleted: Boolean(raw.tutorialCompleted),
      muted: Boolean(raw.muted)
    };
  }
  async function persistSave(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), { intervalMs: 12e3, key: SAVE_KEY });
  }

  // src/main.ts
  var el = (id) => document.getElementById(id);
  var titleScreen = el("title-screen");
  var titleCanvas = el("title-canvas");
  var workspace = el("workspace");
  var lcCanvas = el("lc-canvas");
  var orbitalCanvas = el("orbital-canvas");
  var radarCanvas = el("radar-canvas");
  var hudCasePill = el("hud-case-pill");
  var hudSysName = el("hud-sys-name");
  var hudSysMeta = el("hud-sys-meta");
  var hudRank = el("hud-rank");
  var hudScore = el("hud-score");
  var epochStrip = el("epoch-strip");
  var lcToast = el("lc-toast");
  var verdictProgress = el("verdict-progress");
  var tutorialBar = el("tutorial-bar");
  var tutStepBadge = el("tut-step-badge");
  var tutStepMsg = el("tut-step-msg");
  var btnStart = el("btn-start");
  var btnTitleGuide = el("btn-title-guide");
  var btnCases = el("btn-cases");
  var btnGuide = el("btn-guide");
  var btnMute = el("btn-mute");
  var btnTutSkip = el("btn-tut-skip");
  var toolMidpoint = el("tool-midpoint");
  var toolStarspot = el("tool-starspot");
  var toolShoulder = el("tool-shoulder");
  var btnZoom = el("btn-zoom");
  var btnRefline = el("btn-refline");
  var rightCol = el("right-col");
  var tabRadar = el("tab-radar");
  var tabOrbital = el("tab-orbital");
  var btnVerdictMoon = el("verdict-exomoon");
  var btnVerdictSpot = el("verdict-starspot");
  var btnVerdictNone = el("verdict-none");
  var conceptModal = el("concept-modal");
  var conceptBadge = el("concept-badge");
  var conceptTitle = el("concept-title");
  var conceptBody = el("concept-body");
  var conceptTip = el("concept-tip");
  var btnConceptOk = el("btn-concept-ok");
  var debriefModal = el("debrief-modal");
  var debriefBadge = el("debrief-badge");
  var debriefTitle = el("debrief-title");
  var debriefMoonBanner = el("debrief-moon-banner");
  var debriefSummary = el("debrief-summary");
  var debriefPtsVerdict = el("debrief-pts-verdict");
  var debriefPtsTiming = el("debrief-pts-timing");
  var debriefPtsFeatures = el("debrief-pts-features");
  var debriefScience = el("debrief-science");
  var btnDebriefRetry = el("btn-debrief-retry");
  var btnDebriefNext = el("btn-debrief-next");
  var glossaryModal = el("glossary-modal");
  var glossaryList = el("glossary-list");
  var btnGlossaryClose = el("btn-glossary-close");
  var casesModal = el("cases-modal");
  var casesList = el("cases-list");
  var btnCasesClose = el("btn-cases-close");
  var screen = "title";
  var paused = false;
  var timeSec = 0;
  var saveData = structuredClone(DEFAULT_SAVE);
  var caseIndex = 0;
  var currentEpochIndex = 1;
  var toolMode = "midpoint";
  var shoulderZoom = false;
  var showRefLine = true;
  var hoverTimeHours = null;
  var revealMoonInOrbital = false;
  var tutorialStep = 0;
  var toastTimer = null;
  var lastLcLayout = null;
  var analysesByCase = {};
  var cachedCurve = [];
  var sprites = loadOrbitalSprites();
  var audio = new ObservatoryAudio(false);
  var isCoarsePointer = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  function currentCase() {
    return CASES[caseIndex] ?? CASES[0];
  }
  function getCaseAnalyses(sys) {
    if (!analysesByCase[sys.id]) {
      const map = {};
      for (const ep of sys.epochs) {
        map[ep.epochIndex] = {
          markedOCMinutes: null,
          maskedFeatureIds: [],
          taggedShoulderIds: []
        };
      }
      analysesByCase[sys.id] = map;
    }
    return analysesByCase[sys.id];
  }
  function currentEpochData() {
    const sys = currentCase();
    return sys.epochs.find((e) => e.epochIndex === currentEpochIndex) ?? sys.epochs[0];
  }
  function currentEpochAnalysis() {
    const sys = currentCase();
    return getCaseAnalyses(sys)[currentEpochIndex];
  }
  function rebuildCurve() {
    const sys = currentCase();
    const ep = currentEpochData();
    const an = currentEpochAnalysis();
    cachedCurve = generateLightCurve(sys, ep, an.maskedFeatureIds);
  }
  function showToast(msg, durationMs = 2400) {
    lcToast.textContent = msg;
    lcToast.classList.add("visible");
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      lcToast.classList.remove("visible");
      toastTimer = null;
    }, durationMs);
  }
  function updateHud() {
    const sys = currentCase();
    hudCasePill.textContent = `CASE ${sys.caseNumber}/${CASES.length}`;
    hudSysName.textContent = sys.name;
    hudSysMeta.textContent = `${sys.sector} \u2022 ${sys.starType}`;
    hudScore.textContent = String(saveData.totalScore);
    hudRank.textContent = getRankForScore(saveData.totalScore);
    btnMute.textContent = audio.isMuted() ? "SFX OFF" : "SFX ON";
    const analyses = getCaseAnalyses(sys);
    let markedCount = 0;
    epochStrip.innerHTML = "";
    for (const ep of sys.epochs) {
      const an = analyses[ep.epochIndex];
      const isMarked = an.markedOCMinutes !== null;
      if (isMarked) markedCount++;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `epoch-btn${ep.epochIndex === currentEpochIndex ? " active" : ""}${isMarked ? " marked" : ""}`;
      btn.innerHTML = `E${ep.epochIndex}<span class="epoch-dot"></span>`;
      btn.addEventListener("click", () => selectEpoch(ep.epochIndex));
      epochStrip.appendChild(btn);
    }
    verdictProgress.textContent = `${markedCount}/${sys.epochs.length} EPOCHS`;
    toolMidpoint.className = `tool-btn${toolMode === "midpoint" ? " active-cyan" : ""}`;
    toolStarspot.className = `tool-btn${toolMode === "starspot" ? " active-amber" : ""}`;
    toolShoulder.className = `tool-btn${toolMode === "shoulder" ? " active-emerald" : ""}`;
    btnZoom.className = `tool-btn${shoulderZoom ? " active-emerald" : ""}`;
    btnRefline.className = `tool-btn${showRefLine ? " active-amber" : ""}`;
    updateTutorialBanner();
  }
  function updateTutorialBanner() {
    if (screen !== "playing" || tutorialStep <= 0 || caseIndex !== 0) {
      tutorialBar.classList.add("hidden");
      return;
    }
    tutorialBar.classList.remove("hidden");
    const verb = isCoarsePointer() ? "Tap" : "Click";
    tutStepBadge.textContent = `TUTORIAL ${tutorialStep}/5`;
    const steps = {
      1: `${verb} the bottom center of the deep U-shaped dip on Epoch 1 to mark its Observed Midpoint (T_obs). Notice it's shifted right of the dashed 0m line!`,
      2: `Great! Your first O\u2212C point appeared on the Radar Plot. Now switch to E2 and E3 above and mark their midpoints too!`,
      3: `Look at that O\u2212C wave forming! Now toggle "Shoulder Zoom" below to magnify the subtle secondary moon dip on Epoch 1 or 3.`,
      4: `Select "Tag Shoulder" and ${verb.toLowerCase()} the tiny dip just before Epoch 1's main transit (around \u22122.4h) to log the moon's shadow!`,
      5: `You found both a periodic TTV sine wave AND a moon shoulder dip! Press "Exomoon Confirmed" to submit your verdict.`
    };
    tutStepMsg.textContent = steps[tutorialStep] ?? "";
  }
  function advanceTutorialIfReady() {
    if (tutorialStep <= 0 || caseIndex !== 0) return;
    const sys = currentCase();
    const analyses = getCaseAnalyses(sys);
    const markedCount = Object.values(analyses).filter((a) => a.markedOCMinutes !== null).length;
    const shouldersTagged = Object.values(analyses).reduce((s, a) => s + a.taggedShoulderIds.length, 0);
    if (tutorialStep === 1 && markedCount >= 1) {
      tutorialStep = 2;
      audio.play("popup");
    } else if (tutorialStep === 2 && markedCount >= 3) {
      tutorialStep = 3;
      audio.play("popup");
    } else if (tutorialStep === 3 && shoulderZoom) {
      tutorialStep = 4;
      if (currentEpochIndex !== 1 && currentEpochIndex !== 3 && currentEpochIndex !== 5) {
        selectEpoch(1);
      }
      audio.play("popup");
    } else if (tutorialStep === 4 && shouldersTagged >= 1) {
      tutorialStep = 5;
      audio.play("popup");
    }
    updateTutorialBanner();
  }
  function maybeShowConceptPopup(conceptId) {
    if (!conceptId) return;
    if (saveData.seenConcepts.includes(conceptId)) return;
    const popup = CONCEPT_POPUPS[conceptId];
    if (!popup) return;
    saveData.seenConcepts.push(conceptId);
    void persistSave(saveData);
    conceptBadge.textContent = popup.badge;
    conceptTitle.textContent = popup.title;
    conceptBody.textContent = popup.body;
    conceptTip.textContent = `Detective Tip: ${popup.tip}`;
    conceptModal.classList.remove("hidden");
    audio.play("popup");
  }
  function openGlossary() {
    glossaryList.innerHTML = "";
    for (const g of GLOSSARY_ENTRIES) {
      const div = document.createElement("div");
      div.className = "glossary-item";
      div.innerHTML = `
      <div class="glossary-term ${g.accent}">${g.term}</div>
      <div>${g.shortDef}</div>
      <div class="glossary-ex">Example: ${g.example}</div>
    `;
      glossaryList.appendChild(div);
    }
    glossaryModal.classList.remove("hidden");
    audio.play("tick");
  }
  function openCaseSelector() {
    casesList.innerHTML = "";
    for (let i = 0; i < CASES.length; i++) {
      const c = CASES[i];
      const best = saveData.completedCases[c.id];
      const row = document.createElement("div");
      row.className = `case-row${i === caseIndex ? " current" : ""}`;
      row.innerHTML = `
      <div>
        <div style="font-weight:700; color:#FFF;">Case ${c.caseNumber}: ${c.name}</div>
        <div style="font-size:12px; color:#94A3B8;">${c.sector} \u2022 ${c.starType}</div>
      </div>
      <div style="text-align:right; font-family:'Space Mono',monospace; font-size:12px;">
        ${best !== void 0 ? `<span style="color:var(--emerald);">SOLVED \u2022 ${best} pts</span>` : `<span style="color:var(--amber);">OPEN</span>`}
      </div>
    `;
      row.addEventListener("click", () => {
        casesModal.classList.add("hidden");
        selectCase(i);
      });
      casesList.appendChild(row);
    }
    casesModal.classList.remove("hidden");
    audio.play("tick");
  }
  function showDebrief(result) {
    const sys = currentCase();
    screen = "debrief";
    revealMoonInOrbital = sys.hasMoon;
    debriefBadge.textContent = result.correct ? "VERDICT VERIFIED" : "VERDICT MISMATCH";
    debriefBadge.style.color = result.correct ? "var(--emerald)" : "var(--rose)";
    debriefTitle.textContent = result.correct ? `${sys.name}: Case Solved!` : `${sys.name}: Re-Check the Evidence`;
    if (sys.hasMoon && sys.moonName) {
      debriefMoonBanner.classList.remove("hidden");
      debriefMoonBanner.innerHTML = `<strong>EXOMOON REVEALED:</strong> ${sys.moonName} \u2014 ${sys.moonSizeLabel ?? "Habitable Ocean Exomoon"}`;
    } else {
      debriefMoonBanner.classList.add("hidden");
    }
    debriefSummary.textContent = result.correct ? sys.debriefSummary : `Your verdict was "${verdictLabel(result.verdict)}", but the data actually shows "${verdictLabel(sys.correctVerdict)}". ${sys.debriefSummary}`;
    debriefPtsVerdict.textContent = `+${result.verdictPoints}`;
    debriefPtsTiming.textContent = `+${result.timingPoints}`;
    debriefPtsFeatures.textContent = `+${result.featurePoints}`;
    debriefScience.textContent = `Real Astronomy: ${sys.scienceFact}`;
    const isLast = caseIndex >= CASES.length - 1;
    btnDebriefNext.textContent = isLast ? "SURVEY COMPLETE (CASE 1)" : `NEXT CASE (${CASES[caseIndex + 1].name})`;
    debriefModal.classList.remove("hidden");
  }
  function verdictLabel(v) {
    if (v === "exomoon") return "Exomoon Confirmed";
    if (v === "starspot") return "False Positive: Starspot Noise";
    return "No Moon Detected";
  }
  function startGame() {
    audio.unlockAndStartBgm();
    audio.play("confirm");
    titleScreen.classList.add("hidden");
    workspace.classList.remove("hidden");
    screen = "playing";
    selectCase(caseIndex);
    resizeAllCanvases();
  }
  function selectCase(index) {
    caseIndex = Math.max(0, Math.min(CASES.length - 1, index));
    currentEpochIndex = 1;
    toolMode = "midpoint";
    shoulderZoom = false;
    showRefLine = true;
    revealMoonInOrbital = Boolean(saveData.completedCases[currentCase().id] && currentCase().hasMoon);
    screen = "playing";
    if (caseIndex === 0 && !saveData.tutorialCompleted) {
      tutorialStep = 1;
    } else {
      tutorialStep = 0;
    }
    rebuildCurve();
    updateHud();
    showToast(`Loaded ${currentCase().name} \u2014 ${currentCase().briefing}`, 3600);
    if (caseIndex > 0) {
      maybeShowConceptPopup(currentCase().conceptPopupId);
    }
  }
  function selectEpoch(epochIdx) {
    const sys = currentCase();
    if (epochIdx < 1 || epochIdx > sys.epochs.length) return;
    currentEpochIndex = epochIdx;
    rebuildCurve();
    updateHud();
    audio.play("tick");
  }
  function markMidpoint(ocMinutes) {
    const clamped = Math.max(-28, Math.min(28, Math.round(ocMinutes * 10) / 10));
    const an = currentEpochAnalysis();
    an.markedOCMinutes = clamped;
    const sign = clamped >= 0 ? "+" : "";
    const dir = Math.abs(clamped) < 2 ? "on schedule" : clamped > 0 ? "late" : "early";
    showToast(`Epoch ${currentEpochIndex} midpoint marked: ${sign}${clamped.toFixed(1)}m (${dir})`);
    audio.play("mark");
    updateHud();
    advanceTutorialIfReady();
  }
  function handleLightCurveClick(clientX, clientY) {
    const rect = lcCanvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const lay = lastLcLayout ?? computeLightCurveLayout(rect.width, rect.height, shoulderZoom);
    if (x < lay.padLeft || x > lay.padLeft + lay.plotW || y < lay.padTop || y > lay.padTop + lay.plotH) {
      return;
    }
    const clickedHours = xToTime(x, lay);
    const ep = currentEpochData();
    const an = currentEpochAnalysis();
    if (toolMode === "midpoint") {
      markMidpoint(clickedHours * 60);
      return;
    }
    let closest = ep.features[0] ?? null;
    let bestDist = Infinity;
    for (const f of ep.features) {
      const d = Math.abs(f.timeHours - clickedHours);
      if (d < bestDist) {
        bestDist = d;
        closest = f;
      }
    }
    if (toolMode === "starspot") {
      if (closest && closest.kind === "starspot" && bestDist <= 0.8) {
        if (!an.maskedFeatureIds.includes(closest.id)) {
          an.maskedFeatureIds.push(closest.id);
          rebuildCurve();
          audio.play("filter");
          showToast(`Masked ${closest.label}! Photometry cleaned.`);
        } else {
          showToast("That starspot anomaly is already masked.");
        }
      } else if (closest && closest.kind === "shoulder" && bestDist <= 0.8) {
        audio.play("wrong");
        showToast("That smooth secondary dip looks like a Moon Shoulder \u2014 try Tag Shoulder!");
      } else {
        audio.play("wrong");
        showToast("No starspot here \u2014 look for jagged bumps or off-transit dips!");
      }
      updateHud();
      return;
    }
    if (toolMode === "shoulder") {
      if (closest && closest.kind === "shoulder" && bestDist <= 0.85) {
        if (!an.taggedShoulderIds.includes(closest.id)) {
          an.taggedShoulderIds.push(closest.id);
          audio.play("shoulder");
          showToast(`Confirmed ${closest.label}!`);
          advanceTutorialIfReady();
        } else {
          showToast("Shoulder dip already logged on this epoch.");
        }
      } else if (closest && closest.kind === "starspot" && bestDist <= 0.85) {
        audio.play("wrong");
        showToast("That irregular feature is Starspot Noise \u2014 try Mask Starspot!");
      } else {
        audio.play("wrong");
        showToast("No moon shoulder here \u2014 toggle Shoulder Zoom and check just before/after the main dip!");
      }
      updateHud();
    }
  }
  function submitVerdict(verdict) {
    const sys = currentCase();
    const analyses = getCaseAnalyses(sys);
    const result = evaluateCaseVerdict(sys, verdict, analyses);
    if (result.correct) {
      audio.play("confirm");
      const prevBest = saveData.completedCases[sys.id] ?? 0;
      if (result.score > prevBest) {
        saveData.completedCases[sys.id] = result.score;
      }
      saveData.totalScore = Object.values(saveData.completedCases).reduce((a, b) => a + b, 0);
      if (caseIndex === 0) {
        saveData.tutorialCompleted = true;
        tutorialStep = 0;
      }
      void persistSave(saveData);
    } else {
      audio.play("wrong");
    }
    updateHud();
    showDebrief(result);
    return result;
  }
  function resizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: rect.width, h: rect.height };
  }
  function resizeAllCanvases() {
    if (screen === "title") {
      resizeCanvas(titleCanvas);
    } else {
      resizeCanvas(lcCanvas);
      resizeCanvas(orbitalCanvas);
      resizeCanvas(radarCanvas);
    }
  }
  function renderFrame() {
    if (screen === "title") {
      const { w, h } = resizeCanvas(titleCanvas);
      const ctx = titleCanvas.getContext("2d");
      if (ctx) {
        renderOrbitalView({
          ctx,
          width: w,
          height: h,
          timeSec,
          sprites,
          sys: CASES[0],
          epoch: CASES[0].epochs[0],
          scrubHours: null,
          revealMoon: true,
          isTitleBackdrop: true
        });
      }
      return;
    }
    const sys = currentCase();
    const ep = currentEpochData();
    const analyses = getCaseAnalyses(sys);
    const an = analyses[currentEpochIndex];
    {
      const { w, h } = resizeCanvas(lcCanvas);
      const ctx = lcCanvas.getContext("2d");
      if (ctx && w > 0 && h > 0) {
        const tutorialPulse = tutorialStep === 1 || tutorialStep === 2 ? "midpoint" : tutorialStep === 4 ? "shoulder" : null;
        lastLcLayout = renderLightCurve({
          ctx,
          width: w,
          height: h,
          sys,
          epoch: ep,
          points: cachedCurve,
          analysis: an,
          toolMode,
          shoulderZoom,
          showRefLine,
          hoverTimeHours,
          timeSec,
          tutorialPulse
        });
      }
    }
    {
      const { w, h } = resizeCanvas(orbitalCanvas);
      const ctx = orbitalCanvas.getContext("2d");
      if (ctx && w > 4 && h > 4) {
        renderOrbitalView({
          ctx,
          width: w,
          height: h,
          timeSec,
          sprites,
          sys,
          epoch: ep,
          scrubHours: hoverTimeHours,
          revealMoon: revealMoonInOrbital,
          isTitleBackdrop: false
        });
      }
    }
    {
      const { w, h } = resizeCanvas(radarCanvas);
      const ctx = radarCanvas.getContext("2d");
      if (ctx && w > 4 && h > 4) {
        const markedPoints = [];
        for (const e of sys.epochs) {
          const m = analyses[e.epochIndex]?.markedOCMinutes;
          if (m !== null && m !== void 0) {
            markedPoints.push({ epoch: e.epochIndex, ocMin: m });
          }
        }
        const sineFit = fitSineWave(markedPoints);
        renderOCRadarPlot({
          ctx,
          width: w,
          height: h,
          epochCount: sys.epochs.length,
          currentEpoch: currentEpochIndex,
          analyses,
          sineFit,
          timeSec
        });
      }
    }
  }
  var lastPadButtons = [];
  function pollGamepad() {
    if (!navigator.getGamepads || screen !== "playing") return;
    const pads = navigator.getGamepads();
    const pad = pads[0];
    if (!pad) return;
    const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed && !lastPadButtons[idx]);
    if (pressed(4)) selectEpoch(Math.max(1, currentEpochIndex - 1));
    if (pressed(5)) selectEpoch(Math.min(currentCase().epochs.length, currentEpochIndex + 1));
    if (pressed(2)) {
      shoulderZoom = !shoulderZoom;
      audio.play("tick");
      updateHud();
      advanceTutorialIfReady();
    }
    if (pressed(3)) {
      showRefLine = !showRefLine;
      audio.play("tick");
      updateHud();
    }
    lastPadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }
  function bindEvents() {
    btnStart.addEventListener("click", () => startGame());
    btnTitleGuide.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      openGlossary();
    });
    btnGuide.addEventListener("click", () => openGlossary());
    btnCases.addEventListener("click", () => openCaseSelector());
    btnMute.addEventListener("click", () => {
      audio.unlockAndStartBgm();
      saveData.muted = audio.toggleMute();
      void persistSave(saveData);
      updateHud();
    });
    btnTutSkip.addEventListener("click", () => {
      tutorialStep = 0;
      saveData.tutorialCompleted = true;
      void persistSave(saveData);
      updateTutorialBanner();
    });
    toolMidpoint.addEventListener("click", () => {
      toolMode = "midpoint";
      audio.play("tick");
      updateHud();
    });
    toolStarspot.addEventListener("click", () => {
      toolMode = "starspot";
      audio.play("tick");
      updateHud();
      maybeShowConceptPopup("starspot_noise");
    });
    toolShoulder.addEventListener("click", () => {
      toolMode = "shoulder";
      audio.play("tick");
      updateHud();
      maybeShowConceptPopup("shoulder_phase");
    });
    btnZoom.addEventListener("click", () => {
      shoulderZoom = !shoulderZoom;
      audio.play("tick");
      updateHud();
      advanceTutorialIfReady();
    });
    btnRefline.addEventListener("click", () => {
      showRefLine = !showRefLine;
      audio.play("tick");
      updateHud();
    });
    tabRadar.addEventListener("click", () => {
      rightCol.dataset.mobileTab = "radar";
      tabRadar.classList.add("active");
      tabOrbital.classList.remove("active");
      audio.play("tick");
      resizeAllCanvases();
    });
    tabOrbital.addEventListener("click", () => {
      rightCol.dataset.mobileTab = "orbital";
      tabOrbital.classList.add("active");
      tabRadar.classList.remove("active");
      audio.play("tick");
      resizeAllCanvases();
    });
    btnVerdictMoon.addEventListener("click", () => submitVerdict("exomoon"));
    btnVerdictSpot.addEventListener("click", () => submitVerdict("starspot"));
    btnVerdictNone.addEventListener("click", () => submitVerdict("none"));
    btnConceptOk.addEventListener("click", () => {
      conceptModal.classList.add("hidden");
      audio.play("tick");
    });
    btnGlossaryClose.addEventListener("click", () => {
      glossaryModal.classList.add("hidden");
      audio.play("tick");
    });
    btnCasesClose.addEventListener("click", () => {
      casesModal.classList.add("hidden");
      audio.play("tick");
    });
    btnDebriefRetry.addEventListener("click", () => {
      debriefModal.classList.add("hidden");
      screen = "playing";
      audio.play("tick");
    });
    btnDebriefNext.addEventListener("click", () => {
      debriefModal.classList.add("hidden");
      const nextIdx = (caseIndex + 1) % CASES.length;
      selectCase(nextIdx);
    });
    lcCanvas.addEventListener("pointermove", (e) => {
      const rect = lcCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const lay = lastLcLayout ?? computeLightCurveLayout(rect.width, rect.height, shoulderZoom);
      if (x >= lay.padLeft && x <= lay.padLeft + lay.plotW) {
        hoverTimeHours = xToTime(x, lay);
      } else {
        hoverTimeHours = null;
      }
    });
    lcCanvas.addEventListener("pointerleave", () => {
      hoverTimeHours = null;
    });
    lcCanvas.addEventListener("pointerdown", (e) => {
      audio.unlockAndStartBgm();
      handleLightCurveClick(e.clientX, e.clientY);
    });
    window.addEventListener("keydown", (e) => {
      if (screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        startGame();
        return;
      }
      if (e.key === "Escape") {
        conceptModal.classList.add("hidden");
        glossaryModal.classList.add("hidden");
        casesModal.classList.add("hidden");
        if (screen === "debrief") {
          debriefModal.classList.add("hidden");
          screen = "playing";
        }
        return;
      }
      if (screen !== "playing") return;
      const key = e.key.toLowerCase();
      if (e.key >= "1" && e.key <= "6") {
        selectEpoch(Number(e.key));
      } else if (e.key === "ArrowRight" || key === "d") {
        const next = currentEpochIndex >= currentCase().epochs.length ? 1 : currentEpochIndex + 1;
        selectEpoch(next);
      } else if (e.key === "ArrowLeft" || key === "a") {
        const prev = currentEpochIndex <= 1 ? currentCase().epochs.length : currentEpochIndex - 1;
        selectEpoch(prev);
      } else if (e.key === "ArrowUp" || key === "w") {
        shoulderZoom = true;
        updateHud();
        advanceTutorialIfReady();
      } else if (e.key === "ArrowDown" || key === "s") {
        shoulderZoom = false;
        updateHud();
      } else if (e.key === " ") {
        e.preventDefault();
        const targetOC = hoverTimeHours !== null ? hoverTimeHours * 60 : currentEpochData().trueOCMinutes;
        markMidpoint(targetOC);
      } else if (key === "q") {
        toolMode = "midpoint";
        updateHud();
      } else if (key === "e") {
        toolMode = "shoulder";
        updateHud();
      } else if (key === "z") {
        shoulderZoom = !shoulderZoom;
        updateHud();
        advanceTutorialIfReady();
      } else if (key === "r") {
        showRefLine = !showRefLine;
        updateHud();
      } else if (key === "g") {
        openGlossary();
      } else if (key === "m") {
        saveData.muted = audio.toggleMute();
        updateHud();
      }
    });
    window.addEventListener("resize", () => resizeAllCanvases());
  }
  function registerGameHandle() {
    window.game = {
      get state() {
        return {
          screen,
          score: saveData.totalScore,
          lives: 3,
          caseIndex,
          caseId: currentCase().id,
          epochIndex: currentEpochIndex,
          toolMode,
          shoulderZoom,
          showRefLine,
          tutorialStep,
          rank: getRankForScore(saveData.totalScore),
          completedCount: Object.keys(saveData.completedCases).length,
          player: { x: currentEpochIndex, y: currentEpochAnalysis()?.markedOCMinutes ?? 0 }
        };
      },
      sim(seconds) {
        timeSec += Math.max(0, seconds);
        renderFrame();
      },
      pause() {
        paused = true;
      },
      resume() {
        paused = false;
      },
      startGame() {
        startGame();
      },
      selectCase(idx) {
        selectCase(idx);
      },
      selectEpoch(epochIdx) {
        selectEpoch(epochIdx);
      },
      markMidpoint(ocMinutes) {
        markMidpoint(ocMinutes);
      },
      submitVerdict(v) {
        return submitVerdict(v);
      }
    };
  }
  var lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
    lastTs = ts;
    if (!paused) {
      timeSec += dt;
      pollGamepad();
      renderFrame();
    }
    requestAnimationFrame(loop);
  }
  async function boot() {
    bindEvents();
    registerGameHandle();
    rebuildCurve();
    updateHud();
    resizeAllCanvases();
    requestAnimationFrame(loop);
    const [loadedSave] = await Promise.all([
      hydrateSave(),
      audio.preload(),
      document.fonts?.ready ?? Promise.resolve()
    ]);
    saveData = loadedSave;
    audio.setMuted(saveData.muted);
    if (Object.keys(saveData.completedCases).length > 0) {
      btnStart.textContent = "CONTINUE SURVEY";
    }
    bindAutoSave(() => saveData);
    updateHud();
    renderFrame();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RhdGEvY2FzZXMudHMiLCAiLi4vc3JjL3JlbmRlci9saWdodEN1cnZlQ2FudmFzLnRzIiwgIi4uL3NyYy9yZW5kZXIvb3JiaXRhbENhbnZhcy50cyIsICIuLi9zcmMvcmVuZGVyL3JhZGFyQ2FudmFzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3N0b3JhZ2UudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImltcG9ydCB0eXBlIHsgQ29uY2VwdFBvcHVwLCBHbG9zc2FyeUVudHJ5LCBTdGFyU3lzdGVtQ2FzZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENPTkNFUFRfUE9QVVBTOiBSZWNvcmQ8c3RyaW5nLCBDb25jZXB0UG9wdXA+ID0ge1xuICBpbnRyb19saWdodGN1cnZlOiB7XG4gICAgaWQ6ICdpbnRyb19saWdodGN1cnZlJyxcbiAgICBiYWRnZTogJ0NPTkNFUFQgMDEgXHUyMDIyIFRSQU5TSVQgUEhPVE9NRVRSWScsXG4gICAgdGl0bGU6ICdSZWFkaW5nIGEgU3RhclxcJ3MgTGlnaHQgQ3VydmUnLFxuICAgIGJvZHk6ICdXaGVuIGEgZ2lhbnQgcGxhbmV0IHBhc3NlcyBpbiBmcm9udCBvZiBpdHMgc3RhciwgaXQgYmxvY2tzIGEgdGlueSBmcmFjdGlvbiBvZiBzdGFybGlnaHQgXHUyMDE0IGNyZWF0aW5nIGEgVS1zaGFwZWQgZGlwIGluIGJyaWdodG5lc3MgY2FsbGVkIGEgVHJhbnNpdCBMaWdodCBDdXJ2ZS4nLFxuICAgIHRpcDogJ0lmIGEgcGxhbmV0IG9yYml0cyBhbG9uZSwgZXZlcnkgdHJhbnNpdCBhcnJpdmVzIHJpZ2h0IG9uIHNjaGVkdWxlIGF0IHRoZSBkYXNoZWQgRXhwZWN0ZWQgTWlkLVRyYW5zaXQgKDAgbWluKSBsaW5lLiBBbiB1bnNlZW4gbW9vbiB0dWdzIG9uIHRoZSBwbGFuZXQsIG1ha2luZyBpdCBhcnJpdmUgZWFybHkgKFx1MjIxMikgb3IgbGF0ZSAoKykhJ1xuICB9LFxuICBzdGFyc3BvdF9ub2lzZToge1xuICAgIGlkOiAnc3RhcnNwb3Rfbm9pc2UnLFxuICAgIGJhZGdlOiAnQ09OQ0VQVCAwMiBcdTIwMjIgU1RBUlNQT1QgTk9JU0UnLFxuICAgIHRpdGxlOiAnV2F0Y2ggT3V0IGZvciBTdGFyc3BvdCBEZWNveXMhJyxcbiAgICBib2R5OiAnWW91bmcsIG1hZ25ldGljYWxseSBhY3RpdmUgc3RhcnMgaGF2ZSBjb29sLCBkYXJrIHBhdGNoZXMgY2FsbGVkIFN0YXJzcG90cy4gQXMgdGhlIHN0YXIgc3BpbnMsIHN0YXJzcG90cyBjcmVhdGUgcmFuZG9tIGJ1bXBzIG9yIGphZ2dlZCBkaXBzIGluIGJyaWdodG5lc3MgdGhhdCBjYW4gbG9vayBsaWtlIGZha2UgdGltaW5nIHNoaWZ0cy4nLFxuICAgIHRpcDogJ1NlbGVjdCB0aGUgTWFzayBTdGFyc3BvdCB0b29sIGFuZCBjbGljayBpcnJlZ3VsYXIgYnVtcHMgb3Igb2ZmLWNlbnRlciBkaXBzIHRvIGZpbHRlciB0aGVtIG91dC4gVHJ1ZSBleG9tb29ucyBjcmVhdGUgc21vb3RoLCByZXBlYXRpbmcgd2F2ZXMgXHUyMDE0IHN0YXJzcG90cyBhcmUgcmFuZG9tIHNjYXR0ZXIhJ1xuICB9LFxuICBzaG91bGRlcl9waGFzZToge1xuICAgIGlkOiAnc2hvdWxkZXJfcGhhc2UnLFxuICAgIGJhZGdlOiAnQ09OQ0VQVCAwMyBcdTIwMjIgRE9VQkxFLURJUCBTSE9VTERFUlMnLFxuICAgIHRpdGxlOiAnU3BvdHRpbmcgTW9vbiBTaG91bGRlciBEaXBzJyxcbiAgICBib2R5OiAnQSBNYXJzLSBvciBFYXJ0aC1zaXplZCBleG9tb29uIGJsb2NrcyBhIHRpbnkgZXh0cmEgYml0IG9mIHN0YXJsaWdodCBqdXN0IGJlZm9yZSBvciBqdXN0IGFmdGVyIGl0cyBnYXMgZ2lhbnQgY3Jvc3NlcyB0aGUgc3RhciBcdTIwMTQgZm9ybWluZyBhIGZhaW50IFwic2hvdWxkZXIgZGlwXCIgb24gdGhlIGVkZ2Ugb2YgdGhlIG1haW4gdHJhbnNpdC4nLFxuICAgIHRpcDogJ1RvZ2dsZSBTaG91bGRlciBab29tIHRvIG1hZ25pZnkgdGhlIHRvcCBlZGdlcyBvZiB0aGUgdHJhbnNpdCBkaXAhIE5vdGljZSBob3cgYSByZWFsIG1vb25cXCdzIHNob3VsZGVyIHN3aXRjaGVzIHNpZGVzIChsZWFkaW5nIHZzLiB0cmFpbGluZykgYXMgdGhlIG1vb24gb3JiaXRzLidcbiAgfSxcbiAgbnVsbF9jb250cm9sOiB7XG4gICAgaWQ6ICdudWxsX2NvbnRyb2wnLFxuICAgIGJhZGdlOiAnQ09OQ0VQVCAwNCBcdTIwMjIgQ09OVFJPTCBTWVNURU1TJyxcbiAgICB0aXRsZTogJ1doeSBcIk5vIE1vb25cIiBNYXR0ZXJzIGluIFNjaWVuY2UnLFxuICAgIGJvZHk6ICdSZWFsIGV4b3BsYW5ldCB0ZWxlc2NvcGVzIGxpa2UgS2VwbGVyLCBURVNTLCBhbmQgSldTVCBzY2FuIGh1bmRyZWRzIG9mIGhhYml0YWJsZS16b25lIGdpYW50cy4gTW9zdCBoYXZlIG5vIGRldGVjdGFibGUgbGFyZ2UgbW9vbiwgc2hvd2luZyBmbGF0IE8tQyB0aW1pbmcgcmlnaHQgbmVhciAwIG1pbnV0ZXMuJyxcbiAgICB0aXA6ICdDb25maXJtaW5nIGEgY2xlYW4gXCJObyBNb29uIERldGVjdGVkXCIgYmFzZWxpbmUgcHJldmVudHMgZmFsc2UgYWxhcm1zIGFuZCBoZWxwcyBhc3Ryb25vbWVycyBmb2N1cyBwcmVjaW91cyB0ZWxlc2NvcGUgdGltZSBvbiB0aGUgYmVzdCBvY2Vhbi13b3JsZCBjYW5kaWRhdGVzLidcbiAgfSxcbiAgcmVhbF93b3JrZmxvdzoge1xuICAgIGlkOiAncmVhbF93b3JrZmxvdycsXG4gICAgYmFkZ2U6ICdDT05DRVBUIDA1IFx1MjAyMiBERUVQLVNQQUNFIFRUViBGSVQnLFxuICAgIHRpdGxlOiAnRmluYWwgU3VydmV5OiBTdWJ0bGUgSGFiaXRhYmxlIEV4b21vb24nLFxuICAgIGJvZHk6ICdJbiByZWFsIG9ic2VydmF0b3J5IGRhdGEsIGFuIEVhcnRoLXNpemVkIG1vb24gYXJvdW5kIGEgZGlzdGFudCBnYXMgZ2lhbnQgY3JlYXRlcyBhIGRlbGljYXRlIHNpZ25hbCBidXJpZWQgaW5zaWRlIHBob3RvbiBub2lzZSBhbmQgc3RhcnNwb3RzLicsXG4gICAgdGlwOiAnQ29tYmluZSBhbGwgdGhyZWUgZGV0ZWN0aXZlIHNraWxsczogbWFzayB0aGUgc3RhcnNwb3RzIGZpcnN0LCBtYXJrIGV2ZXJ5IHRyYW5zaXQgbWlkcG9pbnQgY2FyZWZ1bGx5IHRvIGNoZWNrIHRoZSBPLUMgU2luZSBGaXQgJSwgYW5kIHVzZSBTaG91bGRlciBab29tIHRvIGNvbmZpcm0gdGhlIGZhaW50IG1vb24gZGlwISdcbiAgfVxufTtcblxuZXhwb3J0IGNvbnN0IEdMT1NTQVJZX0VOVFJJRVM6IEdsb3NzYXJ5RW50cnlbXSA9IFtcbiAge1xuICAgIHRlcm06ICdUcmFuc2l0IExpZ2h0IEN1cnZlJyxcbiAgICBzaG9ydERlZjogJ0EgZ3JhcGggc2hvd2luZyBhIHN0YXJcXCdzIGJyaWdodG5lc3Mgb3ZlciB0aW1lIGFzIGEgcGxhbmV0IGNyb3NzZXMgaW4gZnJvbnQgb2YgaXQsIGNyZWF0aW5nIGEgc21vb3RoIFUtc2hhcGVkIGRpcC4nLFxuICAgIGV4YW1wbGU6ICdMaWtlIHdhdGNoaW5nIGEgbW90aCBmbHkgYWNyb3NzIGEgZGlzdGFudCBwb3JjaCBsaWdodCBcdTIwMTQgdGhlIGxpZ2h0IGRpbXMgc2xpZ2h0bHkgZm9yIGEgZmV3IGhvdXJzLicsXG4gICAgYWNjZW50OiAnY3lhbidcbiAgfSxcbiAge1xuICAgIHRlcm06ICdFeHBlY3RlZCBNaWQtVHJhbnNpdCAoQyknLFxuICAgIHNob3J0RGVmOiAnVGhlIGV4YWN0IGNsb2Nrd29yayB0aW1lIChcIkNhbGN1bGF0ZWRcIiB0aW1lKSBhIHBsYW5ldCB3b3VsZCBjcm9zcyB0aGUgY2VudGVyIG9mIGl0cyBzdGFyIGlmIG5vIG1vb24gd2VyZSB0dWdnaW5nIG9uIGl0LicsXG4gICAgZXhhbXBsZTogJ1Nob3duIGFzIHRoZSB2ZXJ0aWNhbCBkYXNoZWQgYW1iZXIgbGluZSBhdCAwIG1pbnV0ZXMgb24gdGhlIExpZ2h0LUN1cnZlIEluc3BlY3Rvci4nLFxuICAgIGFjY2VudDogJ2FtYmVyJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ08gXHUyMjEyIEMgKE9ic2VydmVkIG1pbnVzIENhbGN1bGF0ZWQpJyxcbiAgICBzaG9ydERlZjogJ1RoZSBkaWZmZXJlbmNlIGluIG1pbnV0ZXMgYmV0d2VlbiB3aGVuIGEgdHJhbnNpdCBhY3R1YWxseSBoYXBwZW5lZCAoT2JzZXJ2ZWQpIGFuZCB3aGVuIGl0IHdhcyBleHBlY3RlZCAoQ2FsY3VsYXRlZCkuJyxcbiAgICBleGFtcGxlOiAnXHUyMjEyMTUgbWluIG1lYW5zIHRoZSBwbGFuZXQgYXJyaXZlZCAxNSBtaW51dGVzIGVhcmx5OyArMTUgbWluIG1lYW5zIDE1IG1pbnV0ZXMgbGF0ZS4nLFxuICAgIGFjY2VudDogJ2N5YW4nXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVHJhbnNpdCBUaW1pbmcgVmFyaWF0aW9uIChUVFYpJyxcbiAgICBzaG9ydERlZjogJ0EgcmVwZWF0aW5nIGVhcmx5LWFuZC1sYXRlIHNpbmUgd2F2ZSBpbiBPIFx1MjIxMiBDIGFycml2YWwgdGltZXMgY2F1c2VkIGJ5IGFuIG9yYml0aW5nIG1vb25cXCdzIGdyYXZpdGF0aW9uYWwgdHVnIG9uIGl0cyBob3N0IHBsYW5ldC4nLFxuICAgIGV4YW1wbGU6ICdCZWNhdXNlIHRoZSBwbGFuZXQgYW5kIG1vb24gb3JiaXQgdGhlaXIgc2hhcmVkIGNlbnRlciBvZiBtYXNzLCB0aGUgcGxhbmV0IHdvYmJsZXMgYWhlYWQgYW5kIGJlaGluZCBzY2hlZHVsZS4nLFxuICAgIGFjY2VudDogJ2VtZXJhbGQnXG4gIH0sXG4gIHtcbiAgICB0ZXJtOiAnVHJhbnNpdCBTaG91bGRlciBEaXAgKERvdWJsZS1EaXApJyxcbiAgICBzaG9ydERlZjogJ0EgdGlueSBzZWNvbmRhcnkgYnJpZ2h0bmVzcyBkaXAgcmlnaHQgYmVmb3JlIChsZWFkaW5nKSBvciBhZnRlciAodHJhaWxpbmcpIHRoZSBtYWluIGdhcyBnaWFudCB0cmFuc2l0IHdoZW4gdGhlIG1vb24gaXRzZWxmIGJsb2NrcyBzdGFybGlnaHQuJyxcbiAgICBleGFtcGxlOiAnVXNlIFNob3VsZGVyIFpvb20gdG8gbWFnbmlmeSB0aGUgZWRnZXMgb2YgdGhlIG1haW4gVS1kaXAgYW5kIHNwb3QgdGhlc2UgZmFpbnQgc3RlcHMhJyxcbiAgICBhY2NlbnQ6ICdlbWVyYWxkJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ1N0YXJzcG90IE5vaXNlJyxcbiAgICBzaG9ydERlZjogJ1JhbmRvbSBicmlnaHRuZXNzIGJ1bXBzIG9yIGlycmVndWxhciBkaXBzIGNhdXNlZCBieSBkYXJrIG1hZ25ldGljIHNwb3RzIG9uIGEgc3Bpbm5pbmcgc3Rhciwgbm90IGJ5IGEgbW9vbi4nLFxuICAgIGV4YW1wbGU6ICdTdGFyc3BvdHMgcHJvZHVjZSBtZXNzeSBzY2F0dGVyIG9uIHRoZSBPIFx1MjIxMiBDIHBsb3QgcmF0aGVyIHRoYW4gYSBzbW9vdGggcmVwZWF0aW5nIHNpbmUgd2F2ZS4nLFxuICAgIGFjY2VudDogJ2FtYmVyJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ0hhYml0YWJsZSBab25lJyxcbiAgICBzaG9ydERlZjogJ1RoZSBcIkdvbGRpbG9ja3NcIiBkaXN0YW5jZSBhcm91bmQgYSBzdGFyIHdoZXJlIHRlbXBlcmF0dXJlcyBhbGxvdyBsaXF1aWQgd2F0ZXIgb2NlYW5zIHRvIGV4aXN0IG9uIGEgcm9ja3kgd29ybGQuJyxcbiAgICBleGFtcGxlOiAnRXZlbiBpZiBhIGdhcyBnaWFudCBoYXMgbm8gc29saWQgZ3JvdW5kLCBhIGxhcmdlIHJvY2t5IGV4b21vb24gb3JiaXRpbmcgaXQgaW4gdGhlIGhhYml0YWJsZSB6b25lIGNvdWxkIGhvc3QgbHVzaCBvY2VhbnMhJyxcbiAgICBhY2NlbnQ6ICdlbWVyYWxkJ1xuICB9LFxuICB7XG4gICAgdGVybTogJ1NpbmUgRml0ICUgKFBlcmlvZGljaXR5KScsXG4gICAgc2hvcnREZWY6ICdIb3cgY2xvc2VseSB5b3VyIHBsb3R0ZWQgTyBcdTIyMTIgQyBwb2ludHMgbWF0Y2ggYSBzbW9vdGgsIHJlcGVhdGluZyBncmF2aXRhdGlvbmFsIHdhdmUuIEhpZ2ggU2luZSBGaXQgJSAoNzAlKykgc3Ryb25nbHkgcG9pbnRzIHRvIGEgcmVhbCBvcmJpdGluZyBjb21wYW5pb24uJyxcbiAgICBleGFtcGxlOiAnUmFuZG9tIHN0YXJzcG90cyB1c3VhbGx5IHNjb3JlIGJlbG93IDQwJSBTaW5lIEZpdCBiZWNhdXNlIHRoZXkgZG9uXFwndCByZXBlYXQgY2xlYW5seS4nLFxuICAgIGFjY2VudDogJ2N5YW4nXG4gIH1cbl07XG5cbmV4cG9ydCBjb25zdCBSQU5LUyA9IFtcbiAgeyBtaW5TY29yZTogMCwgdGl0bGU6ICdDYWRldCBPYnNlcnZlcicgfSxcbiAgeyBtaW5TY29yZTogODAwLCB0aXRsZTogJ0p1bmlvciBBbmFseXN0JyB9LFxuICB7IG1pblNjb3JlOiAxNzAwLCB0aXRsZTogJ1Bob3RvbWV0cnkgU3BlY2lhbGlzdCcgfSxcbiAgeyBtaW5TY29yZTogMjcwMCwgdGl0bGU6ICdTZW5pb3IgRXhvbW9vbiBEZXRlY3RpdmUnIH0sXG4gIHsgbWluU2NvcmU6IDM3MDAsIHRpdGxlOiAnQ2hpZWYgVFRWIEFzdHJvbm9tZXInIH1cbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRSYW5rRm9yU2NvcmUodG90YWxTY29yZTogbnVtYmVyKTogc3RyaW5nIHtcbiAgbGV0IHJhbmsgPSBSQU5LU1swXS50aXRsZTtcbiAgZm9yIChjb25zdCByIG9mIFJBTktTKSB7XG4gICAgaWYgKHRvdGFsU2NvcmUgPj0gci5taW5TY29yZSkgcmFuayA9IHIudGl0bGU7XG4gIH1cbiAgcmV0dXJuIHJhbms7XG59XG5cbmV4cG9ydCBjb25zdCBDQVNFUzogU3RhclN5c3RlbUNhc2VbXSA9IFtcbiAge1xuICAgIGlkOiAnYXVyZWxpYS03YicsXG4gICAgY2FzZU51bWJlcjogMSxcbiAgICBuYW1lOiAnQVVSRUxJQS03YicsXG4gICAgc2VjdG9yOiAnQXVyZWxpYSBIYWJpdGFibGUgU2VjdG9yJyxcbiAgICBzdGFyVHlwZTogJ0NhbG0gRzJWIFllbGxvdy1Hb2xkIFN0YXInLFxuICAgIG9yYml0YWxQZXJpb2REYXlzOiAyOTQuMixcbiAgICB0cmFuc2l0RHVyYXRpb25Ib3VyczogNC4yLFxuICAgIHRyYW5zaXREZXB0aDogMC4wMTM1LFxuICAgIGNvcnJlY3RWZXJkaWN0OiAnZXhvbW9vbicsXG4gICAgaGFzTW9vbjogdHJ1ZSxcbiAgICBtb29uTmFtZTogJ0F1cmVsaWEtN2IgSSAoUGVsYWdpYSknLFxuICAgIG1vb25TaXplTGFiZWw6ICcxLjE1XHUwMEQ3IEVhcnRoIFJhZGl1cyBcdTIwMjIgRGVlcCBPY2VhbiBXb3JsZCcsXG4gICAgdHR2QW1wbGl0dWRlTWluOiAxOCxcbiAgICB0dHZQZXJpb2RFcG9jaHM6IDQuMCxcbiAgICB0dHZQaGFzZU9mZnNldDogMC4zNSxcbiAgICBicmllZmluZzogJ0EgY2FsbSBoYWJpdGFibGUtem9uZSBnYXMgZ2lhbnQgc2hvd2luZyBzdXNwaWNpb3VzbHkgZWFybHkgYW5kIGxhdGUgdHJhbnNpdCBhcnJpdmFscy4gUGVyZmVjdCB0cmFpbmluZyBjYXNlIHRvIGxlYXJuIFRUViBodW50aW5nIScsXG4gICAgZGVicmllZlN1bW1hcnk6ICdFeG9tb29uIENvbmZpcm1lZCEgQXVyZWxpYS03YiBJIGlzIGEgd2FybSwgRWFydGgtc2l6ZWQgb2NlYW4gZXhvbW9vbiB3aG9zZSBncmF2aXRhdGlvbmFsIHR1ZyBwdWxscyBpdHMgZ2FzIGdpYW50IFx1MDBCMTE4IG1pbnV0ZXMgYWhlYWQgYW5kIGJlaGluZCBzY2hlZHVsZSBpbiBhIGNsZWFuIHBlcmlvZGljIHNpbmUgd2F2ZS4nLFxuICAgIHNjaWVuY2VGYWN0OiAnV2hlbiBhIGdhcyBnaWFudCBhbmQgYSBsYXJnZSBleG9tb29uIG9yYml0IHRoZWlyIHNoYXJlZCBjZW50ZXIgb2YgbWFzcyAoYmFyeWNlbnRlciksIHRoZSBwbGFuZXQgc3BlZWRzIHVwIGFuZCBzbG93cyBkb3duIFx1MjAxNCBjcmVhdGluZyBtZWFzdXJhYmxlIFRyYW5zaXQgVGltaW5nIFZhcmlhdGlvbnMhJyxcbiAgICBjb25jZXB0UG9wdXBJZDogJ2ludHJvX2xpZ2h0Y3VydmUnLFxuICAgIHN0YXJUaW50OiAnI0ZCQkYyNCcsXG4gICAgcGxhbmV0VGludDogJyMzOEJERjgnLFxuICAgIGVwb2NoczogW1xuICAgICAge1xuICAgICAgICBlcG9jaEluZGV4OiAxLFxuICAgICAgICB0cnVlT0NNaW51dGVzOiAxNy4wLFxuICAgICAgICBtb29uUGhhc2VSYWQ6IDEuMjUsXG4gICAgICAgIG5vaXNlU2VlZDogMTAxLFxuICAgICAgICBub2lzZUxldmVsOiAwLjAwMDE4LFxuICAgICAgICBmZWF0dXJlczogW1xuICAgICAgICAgIHsgaWQ6ICdjMWUxX3NoJywga2luZDogJ3Nob3VsZGVyJywgdGltZUhvdXJzOiAtMi40NSwgd2lkdGhIb3VyczogMC40OCwgZGVwdGg6IC0wLjAwMjIsIGxhYmVsOiAnTGVhZGluZyBNb29uIFNob3VsZGVyJyB9XG4gICAgICAgIF1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDIsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IDUuNSxcbiAgICAgICAgbW9vblBoYXNlUmFkOiAyLjgyLFxuICAgICAgICBub2lzZVNlZWQ6IDEwMixcbiAgICAgICAgbm9pc2VMZXZlbDogMC4wMDAxOCxcbiAgICAgICAgZmVhdHVyZXM6IFtdXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBlcG9jaEluZGV4OiAzLFxuICAgICAgICB0cnVlT0NNaW51dGVzOiAtMTYuOCxcbiAgICAgICAgbW9vblBoYXNlUmFkOiA0LjM5LFxuICAgICAgICBub2lzZVNlZWQ6IDEwMyxcbiAgICAgICAgbm9pc2VMZXZlbDogMC4wMDAxOCxcbiAgICAgICAgZmVhdHVyZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzFlM19zaCcsIGtpbmQ6ICdzaG91bGRlcicsIHRpbWVIb3VyczogMi40NSwgd2lkdGhIb3VyczogMC40OCwgZGVwdGg6IC0wLjAwMjIsIGxhYmVsOiAnVHJhaWxpbmcgTW9vbiBTaG91bGRlcicgfVxuICAgICAgICBdXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBlcG9jaEluZGV4OiA0LFxuICAgICAgICB0cnVlT0NNaW51dGVzOiAtNi4yLFxuICAgICAgICBtb29uUGhhc2VSYWQ6IDUuOTYsXG4gICAgICAgIG5vaXNlU2VlZDogMTA0LFxuICAgICAgICBub2lzZUxldmVsOiAwLjAwMDE4LFxuICAgICAgICBmZWF0dXJlczogW11cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDUsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IDE3LjIsXG4gICAgICAgIG1vb25QaGFzZVJhZDogMS4yNSxcbiAgICAgICAgbm9pc2VTZWVkOiAxMDUsXG4gICAgICAgIG5vaXNlTGV2ZWw6IDAuMDAwMTgsXG4gICAgICAgIGZlYXR1cmVzOiBbXG4gICAgICAgICAgeyBpZDogJ2MxZTVfc2gnLCBraW5kOiAnc2hvdWxkZXInLCB0aW1lSG91cnM6IC0yLjQyLCB3aWR0aEhvdXJzOiAwLjQ4LCBkZXB0aDogLTAuMDAyMiwgbGFiZWw6ICdMZWFkaW5nIE1vb24gU2hvdWxkZXInIH1cbiAgICAgICAgXVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZXBvY2hJbmRleDogNixcbiAgICAgICAgdHJ1ZU9DTWludXRlczogNi4wLFxuICAgICAgICBtb29uUGhhc2VSYWQ6IDIuODIsXG4gICAgICAgIG5vaXNlU2VlZDogMTA2LFxuICAgICAgICBub2lzZUxldmVsOiAwLjAwMDE4LFxuICAgICAgICBmZWF0dXJlczogW11cbiAgICAgIH1cbiAgICBdXG4gIH0sXG4gIHtcbiAgICBpZDogJ2tlc3RyZWwtNGMnLFxuICAgIGNhc2VOdW1iZXI6IDIsXG4gICAgbmFtZTogJ0tFU1RSRUwtNGMnLFxuICAgIHNlY3RvcjogJ0tlc3RyZWwgWW91bmcgQ2x1c3RlcicsXG4gICAgc3RhclR5cGU6ICdBY3RpdmUgSzFWIE9yYW5nZSBEd2FyZicsXG4gICAgb3JiaXRhbFBlcmlvZERheXM6IDE2Mi44LFxuICAgIHRyYW5zaXREdXJhdGlvbkhvdXJzOiAzLjgsXG4gICAgdHJhbnNpdERlcHRoOiAwLjAxMTUsXG4gICAgY29ycmVjdFZlcmRpY3Q6ICdzdGFyc3BvdCcsXG4gICAgaGFzTW9vbjogZmFsc2UsXG4gICAgdHR2QW1wbGl0dWRlTWluOiAwLFxuICAgIHR0dlBlcmlvZEVwb2NoczogMCxcbiAgICB0dHZQaGFzZU9mZnNldDogMCxcbiAgICBicmllZmluZzogJ0F1dG9tYXRlZCBhbGVydHMgZmxhZ2dlZCBlcnJhdGljIHRpbWluZyBzaGlmdHMgYXJvdW5kIEtlc3RyZWwtNGMgXHUyMDE0IGJ1dCB0aGlzIHlvdW5nIG9yYW5nZSBzdGFyIGlzIGNvdmVyZWQgaW4gc3Bpbm5pbmcgbWFnbmV0aWMgc3RhcnNwb3RzLiBDaGVjayBpZiB0aGUgc2lnbmFsIGlzIHJlYWwhJyxcbiAgICBkZWJyaWVmU3VtbWFyeTogJ0ZhbHNlIFBvc2l0aXZlOiBTdGFyc3BvdCBOb2lzZSEgT25jZSB0aGUgaXJyZWd1bGFyIHN0YXJzcG90IGJ1bXBzIHdlcmUgbWFza2VkLCB0aGUgTy1DIHRpbWluZyBzaG93ZWQgcmFuZG9tIHNjYXR0ZXIgd2l0aCBubyBwZXJpb2RpYyBzaW5lIHdhdmUgYW5kIG5vIHRydWUgbW9vbiBzaG91bGRlcnMuJyxcbiAgICBzY2llbmNlRmFjdDogJ1N0YXJzcG90IGNyb3NzaW5ncyBhcmUgdGhlICMxIGltcG9zdG9yIGluIGV4b21vb24gaHVudHMhIFdoZW4gYSBwbGFuZXQgcGFzc2VzIG92ZXIgYSBkYXJrIHNwb3Qgb24gYSBzdGFyLCB0aGUgbGlnaHQgY3VydmUgYnJpZWZseSBidW1wcyB1cHdhcmQsIGRpc3RvcnRpbmcgdGhlIG1lYXN1cmVkIG1pZHBvaW50LicsXG4gICAgY29uY2VwdFBvcHVwSWQ6ICdzdGFyc3BvdF9ub2lzZScsXG4gICAgc3RhclRpbnQ6ICcjRjU5RTBCJyxcbiAgICBwbGFuZXRUaW50OiAnIzgxOENGOCcsXG4gICAgZXBvY2hzOiBbXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDEsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IC01LjUsXG4gICAgICAgIG1vb25QaGFzZVJhZDogMC40LFxuICAgICAgICBub2lzZVNlZWQ6IDIwMSxcbiAgICAgICAgbm9pc2VMZXZlbDogMC4wMDAzOCxcbiAgICAgICAgZmVhdHVyZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzJlMV9zcCcsIGtpbmQ6ICdzdGFyc3BvdCcsIHRpbWVIb3VyczogLTMuNCwgd2lkdGhIb3VyczogMC40MiwgZGVwdGg6IC0wLjAwMjgsIGxhYmVsOiAnT2ZmLVRyYW5zaXQgU3RhcnNwb3QgRGlwJyB9XG4gICAgICAgIF1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDIsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IDguMixcbiAgICAgICAgbW9vblBoYXNlUmFkOiAxLjUsXG4gICAgICAgIG5vaXNlU2VlZDogMjAyLFxuICAgICAgICBub2lzZUxldmVsOiAwLjAwMDQyLFxuICAgICAgICBmZWF0dXJlczogW1xuICAgICAgICAgIHsgaWQ6ICdjMmUyX3NwJywga2luZDogJ3N0YXJzcG90JywgdGltZUhvdXJzOiAwLjY1LCB3aWR0aEhvdXJzOiAwLjM1LCBkZXB0aDogMC4wMDM0LCBsYWJlbDogJ1N0YXJzcG90IENyb3NzaW5nIEJ1bXAnIH1cbiAgICAgICAgXVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZXBvY2hJbmRleDogMyxcbiAgICAgICAgdHJ1ZU9DTWludXRlczogNC44LFxuICAgICAgICBtb29uUGhhc2VSYWQ6IDIuNyxcbiAgICAgICAgbm9pc2VTZWVkOiAyMDMsXG4gICAgICAgIG5vaXNlTGV2ZWw6IDAuMDAwMzgsXG4gICAgICAgIGZlYXR1cmVzOiBbXVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZXBvY2hJbmRleDogNCxcbiAgICAgICAgdHJ1ZU9DTWludXRlczogLTkuNCxcbiAgICAgICAgbW9vblBoYXNlUmFkOiAzLjgsXG4gICAgICAgIG5vaXNlU2VlZDogMjA0LFxuICAgICAgICBub2lzZUxldmVsOiAwLjAwMDQ0LFxuICAgICAgICBmZWF0dXJlczogW1xuICAgICAgICAgIHsgaWQ6ICdjMmU0X3NwJywga2luZDogJ3N0YXJzcG90JywgdGltZUhvdXJzOiAtMC43NSwgd2lkdGhIb3VyczogMC4zNiwgZGVwdGg6IDAuMDAzMiwgbGFiZWw6ICdTdGFyc3BvdCBDcm9zc2luZyBCdW1wJyB9XG4gICAgICAgIF1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDUsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IDIuMSxcbiAgICAgICAgbW9vblBoYXNlUmFkOiA0LjksXG4gICAgICAgIG5vaXNlU2VlZDogMjA1LFxuICAgICAgICBub2lzZUxldmVsOiAwLjAwMDQwLFxuICAgICAgICBmZWF0dXJlczogW1xuICAgICAgICAgIHsgaWQ6ICdjMmU1X3NwJywga2luZDogJ3N0YXJzcG90JywgdGltZUhvdXJzOiAzLjIsIHdpZHRoSG91cnM6IDAuNDUsIGRlcHRoOiAtMC4wMDI2LCBsYWJlbDogJ1JvdGF0aW5nIFN0YXJzcG90IERpcCcgfVxuICAgICAgICBdXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBlcG9jaEluZGV4OiA2LFxuICAgICAgICB0cnVlT0NNaW51dGVzOiAtMy4yLFxuICAgICAgICBtb29uUGhhc2VSYWQ6IDUuOCxcbiAgICAgICAgbm9pc2VTZWVkOiAyMDYsXG4gICAgICAgIG5vaXNlTGV2ZWw6IDAuMDAwMzgsXG4gICAgICAgIGZlYXR1cmVzOiBbXVxuICAgICAgfVxuICAgIF1cbiAgfSxcbiAge1xuICAgIGlkOiAndmVzcGVycy0xMWInLFxuICAgIGNhc2VOdW1iZXI6IDMsXG4gICAgbmFtZTogJ1ZFU1BFUlMtMTFiJyxcbiAgICBzZWN0b3I6ICdWZXNwZXJzIERyaWZ0JyxcbiAgICBzdGFyVHlwZTogJ01vZGVyYXRlbHkgQWN0aXZlIEc4ViBTdGFyJyxcbiAgICBvcmJpdGFsUGVyaW9kRGF5czogMjE4LjUsXG4gICAgdHJhbnNpdER1cmF0aW9uSG91cnM6IDQuMCxcbiAgICB0cmFuc2l0RGVwdGg6IDAuMDEyNSxcbiAgICBjb3JyZWN0VmVyZGljdDogJ2V4b21vb24nLFxuICAgIGhhc01vb246IHRydWUsXG4gICAgbW9vbk5hbWU6ICdWZXNwZXJzLTExYiBJIChDYWx5cHNvKScsXG4gICAgbW9vblNpemVMYWJlbDogJzAuNzhcdTAwRDcgRWFydGggUmFkaXVzIFx1MjAyMiBNYXJzLVBsdXMgQXJjaGlwZWxhZ28gTW9vbicsXG4gICAgdHR2QW1wbGl0dWRlTWluOiAxMi41LFxuICAgIHR0dlBlcmlvZEVwb2NoczogMy41LFxuICAgIHR0dlBoYXNlT2Zmc2V0OiAwLjksXG4gICAgYnJpZWZpbmc6ICdWZXNwZXJzLTExYiBvcmJpdHMgaW4gdGhlIHRlbXBlcmF0ZSB6b25lIG9mIGEgbW9kZXJhdGVseSBzcG90dGVkIHN0YXIuIFNlcGFyYXRlIHRoZSBvY2Nhc2lvbmFsIHN0YXJzcG90IG5vaXNlIGZyb20gYW55IHJlcGVhdGluZyBleG9tb29uIHRpbWluZyB3YXZlIScsXG4gICAgZGVicmllZlN1bW1hcnk6ICdFeG9tb29uIENvbmZpcm1lZCEgRGVzcGl0ZSB0d28gc3RhcnNwb3QgYW5vbWFsaWVzLCBWZXNwZXJzLTExYiBzaG93cyBhIGNsZWFyIFx1MDBCMTEyLjUgbWludXRlIHJlcGVhdGluZyBUVFYgb3NjaWxsYXRpb24gYmFja2VkIGJ5IGFsdGVybmF0aW5nIGxlYWRpbmcgYW5kIHRyYWlsaW5nIHNob3VsZGVyIGRpcHMuJyxcbiAgICBzY2llbmNlRmFjdDogJ0EgTWFycy10by1FYXJ0aC1zaXplZCBleG9tb29uIGNhbiBob2xkIG9udG8gYSB0aGljayBhdG1vc3BoZXJlIGFuZCBsaXF1aWQgc3VyZmFjZSB3YXRlciBmb3IgYmlsbGlvbnMgb2YgeWVhcnMgaWYgaXQgcmVjZWl2ZXMgYm90aCBzdGFybGlnaHQgYW5kIGdlbnRsZSB0aWRhbCB3YXJtdGggZnJvbSBpdHMgZ2FzIGdpYW50LicsXG4gICAgY29uY2VwdFBvcHVwSWQ6ICdzaG91bGRlcl9waGFzZScsXG4gICAgc3RhclRpbnQ6ICcjRkNEMzREJyxcbiAgICBwbGFuZXRUaW50OiAnIzJERDRCRicsXG4gICAgZXBvY2hzOiBbXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDEsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IDEyLjIsXG4gICAgICAgIG1vb25QaGFzZVJhZDogMS40LFxuICAgICAgICBub2lzZVNlZWQ6IDMwMSxcbiAgICAgICAgbm9pc2VMZXZlbDogMC4wMDAzMCxcbiAgICAgICAgZmVhdHVyZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzNlMV9zaCcsIGtpbmQ6ICdzaG91bGRlcicsIHRpbWVIb3VyczogLTIuMzUsIHdpZHRoSG91cnM6IDAuNDIsIGRlcHRoOiAtMC4wMDE3LCBsYWJlbDogJ0xlYWRpbmcgTW9vbiBTaG91bGRlcicgfVxuICAgICAgICBdXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBlcG9jaEluZGV4OiAyLFxuICAgICAgICB0cnVlT0NNaW51dGVzOiAtNi40LFxuICAgICAgICBtb29uUGhhc2VSYWQ6IDMuMixcbiAgICAgICAgbm9pc2VTZWVkOiAzMDIsXG4gICAgICAgIG5vaXNlTGV2ZWw6IDAuMDAwMzIsXG4gICAgICAgIGZlYXR1cmVzOiBbXG4gICAgICAgICAgeyBpZDogJ2MzZTJfc3AnLCBraW5kOiAnc3RhcnNwb3QnLCB0aW1lSG91cnM6IDMuMzUsIHdpZHRoSG91cnM6IDAuMzgsIGRlcHRoOiAtMC4wMDI0LCBsYWJlbDogJ09mZi1UcmFuc2l0IFN0YXJzcG90JyB9XG4gICAgICAgIF1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDMsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IC0xMC44LFxuICAgICAgICBtb29uUGhhc2VSYWQ6IDQuOSxcbiAgICAgICAgbm9pc2VTZWVkOiAzMDMsXG4gICAgICAgIG5vaXNlTGV2ZWw6IDAuMDAwMjgsXG4gICAgICAgIGZlYXR1cmVzOiBbXG4gICAgICAgICAgeyBpZDogJ2MzZTNfc2gnLCBraW5kOiAnc2hvdWxkZXInLCB0aW1lSG91cnM6IDIuMzgsIHdpZHRoSG91cnM6IDAuNDIsIGRlcHRoOiAtMC4wMDE3LCBsYWJlbDogJ1RyYWlsaW5nIE1vb24gU2hvdWxkZXInIH1cbiAgICAgICAgXVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZXBvY2hJbmRleDogNCxcbiAgICAgICAgdHJ1ZU9DTWludXRlczogOS4yLFxuICAgICAgICBtb29uUGhhc2VSYWQ6IDAuNSxcbiAgICAgICAgbm9pc2VTZWVkOiAzMDQsXG4gICAgICAgIG5vaXNlTGV2ZWw6IDAuMDAwMzQsXG4gICAgICAgIGZlYXR1cmVzOiBbXG4gICAgICAgICAgeyBpZDogJ2MzZTRfc3AnLCBraW5kOiAnc3RhcnNwb3QnLCB0aW1lSG91cnM6IDAuNDUsIHdpZHRoSG91cnM6IDAuMzQsIGRlcHRoOiAwLjAwMjgsIGxhYmVsOiAnU3RhcnNwb3QgQ3Jvc3NpbmcgQnVtcCcgfVxuICAgICAgICBdXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBlcG9jaEluZGV4OiA1LFxuICAgICAgICB0cnVlT0NNaW51dGVzOiA4LjgsXG4gICAgICAgIG1vb25QaGFzZVJhZDogMi4yLFxuICAgICAgICBub2lzZVNlZWQ6IDMwNSxcbiAgICAgICAgbm9pc2VMZXZlbDogMC4wMDAyOCxcbiAgICAgICAgZmVhdHVyZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzNlNV9zaCcsIGtpbmQ6ICdzaG91bGRlcicsIHRpbWVIb3VyczogLTIuMzAsIHdpZHRoSG91cnM6IDAuNDIsIGRlcHRoOiAtMC4wMDE2LCBsYWJlbDogJ0xlYWRpbmcgTW9vbiBTaG91bGRlcicgfVxuICAgICAgICBdXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBlcG9jaEluZGV4OiA2LFxuICAgICAgICB0cnVlT0NNaW51dGVzOiAtMTIuMSxcbiAgICAgICAgbW9vblBoYXNlUmFkOiA0LjEsXG4gICAgICAgIG5vaXNlU2VlZDogMzA2LFxuICAgICAgICBub2lzZUxldmVsOiAwLjAwMDI4LFxuICAgICAgICBmZWF0dXJlczogW11cbiAgICAgIH1cbiAgICBdXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RoYWxhc3NhLTlkJyxcbiAgICBjYXNlTnVtYmVyOiA0LFxuICAgIG5hbWU6ICdUSEFMQVNTQS05ZCcsXG4gICAgc2VjdG9yOiAnVGhhbGFzc2EgUXVpZXQgUmltJyxcbiAgICBzdGFyVHlwZTogJ1F1aWV0IEc1ViBTdW4tTGlrZSBTdGFyJyxcbiAgICBvcmJpdGFsUGVyaW9kRGF5czogMzQwLjEsXG4gICAgdHJhbnNpdER1cmF0aW9uSG91cnM6IDQuNCxcbiAgICB0cmFuc2l0RGVwdGg6IDAuMDExMCxcbiAgICBjb3JyZWN0VmVyZGljdDogJ25vbmUnLFxuICAgIGhhc01vb246IGZhbHNlLFxuICAgIHR0dkFtcGxpdHVkZU1pbjogMCxcbiAgICB0dHZQZXJpb2RFcG9jaHM6IDAsXG4gICAgdHR2UGhhc2VPZmZzZXQ6IDAsXG4gICAgYnJpZWZpbmc6ICdBIHByaW1lIGhhYml0YWJsZS16b25lIGdhcyBnaWFudCBhcm91bmQgYSB2ZXJ5IHF1aWV0IHN1bi1saWtlIHN0YXIuIEluc3BlY3QgYWxsIHNpeCBlcG9jaHMgY2FyZWZ1bGx5IFx1MjAxNCBpcyB0aGVyZSBhIGhpZGRlbiBleG9tb29uLCBvciBpcyB0aGlzIGdpYW50IHRyYXZlbGluZyBzb2xvPycsXG4gICAgZGVicmllZlN1bW1hcnk6ICdObyBNb29uIERldGVjdGVkISBUaGFsYXNzYS05ZCB0cmFuc2l0cyBsaWtlIGNvc21pYyBjbG9ja3dvcmsgcmlnaHQgb24gdGhlIDAtbWludXRlIEV4cGVjdGVkIE1pZC1UcmFuc2l0IGxpbmUgd2l0aCBjbGVhbiBzeW1tZXRyaWMgc2hvdWxkZXJzIGFuZCBubyBwZXJpb2RpYyBUVFYgd2F2ZS4nLFxuICAgIHNjaWVuY2VGYWN0OiAnSW4gYXN0cm9ub215LCBhIGNvbmZpcm1lZCBcIm51bGwgcmVzdWx0XCIgaXMgdmFsdWFibGUgc2NpZW50aWZpYyBkYXRhISBJdCBzZXRzIHN0cmljdCB1cHBlciBsaW1pdHMgb24gaG93IGJpZyBhIG1vb24gY291bGQgYmUgYXJvdW5kIHRoYXQgcGxhbmV0LicsXG4gICAgY29uY2VwdFBvcHVwSWQ6ICdudWxsX2NvbnRyb2wnLFxuICAgIHN0YXJUaW50OiAnI0ZERTY4QScsXG4gICAgcGxhbmV0VGludDogJyM2MEE1RkEnLFxuICAgIGVwb2NoczogW1xuICAgICAgeyBlcG9jaEluZGV4OiAxLCB0cnVlT0NNaW51dGVzOiAwLjgsIG1vb25QaGFzZVJhZDogMC4yLCBub2lzZVNlZWQ6IDQwMSwgbm9pc2VMZXZlbDogMC4wMDAyMiwgZmVhdHVyZXM6IFtdIH0sXG4gICAgICB7IGVwb2NoSW5kZXg6IDIsIHRydWVPQ01pbnV0ZXM6IC0xLjEsIG1vb25QaGFzZVJhZDogMS4xLCBub2lzZVNlZWQ6IDQwMiwgbm9pc2VMZXZlbDogMC4wMDAyMiwgZmVhdHVyZXM6IFtdIH0sXG4gICAgICB7IGVwb2NoSW5kZXg6IDMsIHRydWVPQ01pbnV0ZXM6IDAuNCwgbW9vblBoYXNlUmFkOiAyLjMsIG5vaXNlU2VlZDogNDAzLCBub2lzZUxldmVsOiAwLjAwMDI0LCBmZWF0dXJlczogW10gfSxcbiAgICAgIHsgZXBvY2hJbmRleDogNCwgdHJ1ZU9DTWludXRlczogLTAuNiwgbW9vblBoYXNlUmFkOiAzLjQsIG5vaXNlU2VlZDogNDA0LCBub2lzZUxldmVsOiAwLjAwMDIyLCBmZWF0dXJlczogW10gfSxcbiAgICAgIHsgZXBvY2hJbmRleDogNSwgdHJ1ZU9DTWludXRlczogMS4yLCBtb29uUGhhc2VSYWQ6IDQuNSwgbm9pc2VTZWVkOiA0MDUsIG5vaXNlTGV2ZWw6IDAuMDAwMjIsIGZlYXR1cmVzOiBbXSB9LFxuICAgICAgeyBlcG9jaEluZGV4OiA2LCB0cnVlT0NNaW51dGVzOiAtMC45LCBtb29uUGhhc2VSYWQ6IDUuNiwgbm9pc2VTZWVkOiA0MDYsIG5vaXNlTGV2ZWw6IDAuMDAwMjQsIGZlYXR1cmVzOiBbXSB9XG4gICAgXVxuICB9LFxuICB7XG4gICAgaWQ6ICdoZWxpb3MtMjJiJyxcbiAgICBjYXNlTnVtYmVyOiA1LFxuICAgIG5hbWU6ICdIRUxJT1MtMjJiJyxcbiAgICBzZWN0b3I6ICdEZWVwIE9ic2VydmF0b3J5IEZyb250aWVyJyxcbiAgICBzdGFyVHlwZTogJ0Rpc3RhbnQgRjlWIFN0YXIgKEZhaW50IFBob3RvbWV0cnkpJyxcbiAgICBvcmJpdGFsUGVyaW9kRGF5czogNDEyLjYsXG4gICAgdHJhbnNpdER1cmF0aW9uSG91cnM6IDQuNixcbiAgICB0cmFuc2l0RGVwdGg6IDAuMDEwNSxcbiAgICBjb3JyZWN0VmVyZGljdDogJ2V4b21vb24nLFxuICAgIGhhc01vb246IHRydWUsXG4gICAgbW9vbk5hbWU6ICdIZWxpb3MtMjJiIEkgKFZlcmlkaWEpJyxcbiAgICBtb29uU2l6ZUxhYmVsOiAnMC45Nlx1MDBENyBFYXJ0aCBSYWRpdXMgXHUyMDIyIFRlbXBlcmF0ZSBCaW9zcGhlcmUnLFxuICAgIHR0dkFtcGxpdHVkZU1pbjogOS4wLFxuICAgIHR0dlBlcmlvZEVwb2NoczogNC41LFxuICAgIHR0dlBoYXNlT2Zmc2V0OiAtMC40LFxuICAgIGJyaWVmaW5nOiAnRmluYWwgRGVlcC1TcGFjZSBTdXJ2ZXkhIEhlbGlvcy0yMmIgaXMgZmFpbnQgYW5kIG5vaXN5IHdpdGggc3RhcnNwb3QgZGVjb3lzLCBidXQgaGludHMgb2YgYSBzdWJ0bGUgRWFydGgtc2l6ZWQgb2NlYW4gZXhvbW9vbiBsdXJrIGluIHRoZSB0aW1pbmcgcmVzaWR1YWxzLiBVc2UgZXZlcnkgdG9vbCEnLFxuICAgIGRlYnJpZWZTdW1tYXJ5OiAnQnJlYWt0aHJvdWdoIERpc2NvdmVyeSEgWW91IGlzb2xhdGVkIEhlbGlvcy0yMmIgSSBcdTIwMTQgYSBzdWJ0bGUgRWFydGgtc2l6ZWQgaGFiaXRhYmxlLXpvbmUgZXhvbW9vbiBcdTIwMTQgYnkgZmlsdGVyaW5nIG91dCAzIHN0YXJzcG90IGRlY295cywgZml0dGluZyB0aGUgXHUwMEIxOSBtaW4gVFRWIHdhdmUsIGFuZCBjb25maXJtaW5nIHRoZSBmYWludCBzaG91bGRlciBkaXBzIScsXG4gICAgc2NpZW5jZUZhY3Q6ICdOZXh0LWdlbmVyYXRpb24gc3BhY2UgdGVsZXNjb3BlcyBjb21iaW5lIFRUViB0aW1pbmcgd2l0aCB1bHRyYS1wcmVjaXNlIHBob3RvbWV0cnkgdG8gaHVudCBFYXJ0aC1zaXplZCBleG9tb29ucyBodW5kcmVkcyBvZiBsaWdodC15ZWFycyBhd2F5LicsXG4gICAgY29uY2VwdFBvcHVwSWQ6ICdyZWFsX3dvcmtmbG93JyxcbiAgICBzdGFyVGludDogJyNGRUYwOEEnLFxuICAgIHBsYW5ldFRpbnQ6ICcjMzREMzk5JyxcbiAgICBlcG9jaHM6IFtcbiAgICAgIHtcbiAgICAgICAgZXBvY2hJbmRleDogMSxcbiAgICAgICAgdHJ1ZU9DTWludXRlczogLTMuNixcbiAgICAgICAgbW9vblBoYXNlUmFkOiA1LjksXG4gICAgICAgIG5vaXNlU2VlZDogNTAxLFxuICAgICAgICBub2lzZUxldmVsOiAwLjAwMDM0LFxuICAgICAgICBmZWF0dXJlczogW1xuICAgICAgICAgIHsgaWQ6ICdjNWUxX3NwJywga2luZDogJ3N0YXJzcG90JywgdGltZUhvdXJzOiAtMy42LCB3aWR0aEhvdXJzOiAwLjQwLCBkZXB0aDogLTAuMDAyMywgbGFiZWw6ICdTdGFyc3BvdCBBbm9tYWx5JyB9XG4gICAgICAgIF1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDIsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IDcuNCxcbiAgICAgICAgbW9vblBoYXNlUmFkOiAxLjAsXG4gICAgICAgIG5vaXNlU2VlZDogNTAyLFxuICAgICAgICBub2lzZUxldmVsOiAwLjAwMDM0LFxuICAgICAgICBmZWF0dXJlczogW1xuICAgICAgICAgIHsgaWQ6ICdjNWUyX3NoJywga2luZDogJ3Nob3VsZGVyJywgdGltZUhvdXJzOiAtMi42Miwgd2lkdGhIb3VyczogMC40NCwgZGVwdGg6IC0wLjAwMTQ1LCBsYWJlbDogJ0ZhaW50IExlYWRpbmcgU2hvdWxkZXInIH1cbiAgICAgICAgXVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZXBvY2hJbmRleDogMyxcbiAgICAgICAgdHJ1ZU9DTWludXRlczogNy4yLFxuICAgICAgICBtb29uUGhhc2VSYWQ6IDIuMyxcbiAgICAgICAgbm9pc2VTZWVkOiA1MDMsXG4gICAgICAgIG5vaXNlTGV2ZWw6IDAuMDAwMzYsXG4gICAgICAgIGZlYXR1cmVzOiBbXG4gICAgICAgICAgeyBpZDogJ2M1ZTNfc3AnLCBraW5kOiAnc3RhcnNwb3QnLCB0aW1lSG91cnM6IDAuNSwgd2lkdGhIb3VyczogMC4zNCwgZGVwdGg6IDAuMDAyNiwgbGFiZWw6ICdTdGFyc3BvdCBDcm9zc2luZyBCdW1wJyB9XG4gICAgICAgIF1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDQsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IC00LjIsXG4gICAgICAgIG1vb25QaGFzZVJhZDogMy43LFxuICAgICAgICBub2lzZVNlZWQ6IDUwNCxcbiAgICAgICAgbm9pc2VMZXZlbDogMC4wMDAzNCxcbiAgICAgICAgZmVhdHVyZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzVlNF9zaCcsIGtpbmQ6ICdzaG91bGRlcicsIHRpbWVIb3VyczogMi42NSwgd2lkdGhIb3VyczogMC40NCwgZGVwdGg6IC0wLjAwMTQ1LCBsYWJlbDogJ0ZhaW50IFRyYWlsaW5nIFNob3VsZGVyJyB9XG4gICAgICAgIF1cbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGVwb2NoSW5kZXg6IDUsXG4gICAgICAgIHRydWVPQ01pbnV0ZXM6IC04LjksXG4gICAgICAgIG1vb25QaGFzZVJhZDogNS4wLFxuICAgICAgICBub2lzZVNlZWQ6IDUwNSxcbiAgICAgICAgbm9pc2VMZXZlbDogMC4wMDAzNCxcbiAgICAgICAgZmVhdHVyZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzVlNV9zcCcsIGtpbmQ6ICdzdGFyc3BvdCcsIHRpbWVIb3VyczogMy41NSwgd2lkdGhIb3VyczogMC40MCwgZGVwdGg6IC0wLjAwMjIsIGxhYmVsOiAnU3RhcnNwb3QgQW5vbWFseScgfVxuICAgICAgICBdXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBlcG9jaEluZGV4OiA2LFxuICAgICAgICB0cnVlT0NNaW51dGVzOiAxLjUsXG4gICAgICAgIG1vb25QaGFzZVJhZDogMC4xLFxuICAgICAgICBub2lzZVNlZWQ6IDUwNixcbiAgICAgICAgbm9pc2VMZXZlbDogMC4wMDAzNCxcbiAgICAgICAgZmVhdHVyZXM6IFtcbiAgICAgICAgICB7IGlkOiAnYzVlNl9zaCcsIGtpbmQ6ICdzaG91bGRlcicsIHRpbWVIb3VyczogLTIuNjAsIHdpZHRoSG91cnM6IDAuNDQsIGRlcHRoOiAtMC4wMDE0LCBsYWJlbDogJ0ZhaW50IExlYWRpbmcgU2hvdWxkZXInIH1cbiAgICAgICAgXVxuICAgICAgfVxuICAgIF1cbiAgfVxuXTtcbiIsICJpbXBvcnQgdHlwZSB7IEVwb2NoQW5hbHlzaXMsIEVwb2NoRGF0YSwgU3RhclN5c3RlbUNhc2UsIFRvb2xNb2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBMaWdodEN1cnZlUG9pbnQgfSBmcm9tICcuLi9zeXN0ZW1zL3NpbXVsYXRpb24nO1xuXG5leHBvcnQgaW50ZXJmYWNlIExpZ2h0Q3VydmVMYXlvdXQge1xuICBwYWRMZWZ0OiBudW1iZXI7XG4gIHBhZFJpZ2h0OiBudW1iZXI7XG4gIHBhZFRvcDogbnVtYmVyO1xuICBwYWRCb3R0b206IG51bWJlcjtcbiAgcGxvdFc6IG51bWJlcjtcbiAgcGxvdEg6IG51bWJlcjtcbiAgdE1pbjogbnVtYmVyO1xuICB0TWF4OiBudW1iZXI7XG4gIGZNaW46IG51bWJlcjtcbiAgZk1heDogbnVtYmVyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUxpZ2h0Q3VydmVMYXlvdXQoXG4gIHdpZHRoOiBudW1iZXIsXG4gIGhlaWdodDogbnVtYmVyLFxuICBzaG91bGRlclpvb206IGJvb2xlYW5cbik6IExpZ2h0Q3VydmVMYXlvdXQge1xuICBjb25zdCBwYWRMZWZ0ID0gd2lkdGggPCA0ODAgPyA1MiA6IDU4O1xuICBjb25zdCBwYWRSaWdodCA9IDE4O1xuICBjb25zdCBwYWRUb3AgPSAyNjtcbiAgY29uc3QgcGFkQm90dG9tID0gMzQ7XG4gIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoNDAsIHdpZHRoIC0gcGFkTGVmdCAtIHBhZFJpZ2h0KTtcbiAgY29uc3QgcGxvdEggPSBNYXRoLm1heCg0MCwgaGVpZ2h0IC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcbiAgY29uc3QgdE1pbiA9IHNob3VsZGVyWm9vbSA/IC00LjIgOiAtNS4wO1xuICBjb25zdCB0TWF4ID0gc2hvdWxkZXJab29tID8gNC4yIDogNS4wO1xuICAvLyBJbiBTaG91bGRlciBab29tLCBtYWduaWZ5IHRoZSB0b3AgZmx1eCByYW5nZSBhcm91bmQgYmFzZWxpbmUgKDAuOTk0Li4xLjAwMykgc28gbW9vbiBzaG91bGRlcnMgcG9wIVxuICBjb25zdCBmTWluID0gc2hvdWxkZXJab29tID8gMC45OTM1IDogMC45ODM1O1xuICBjb25zdCBmTWF4ID0gc2hvdWxkZXJab29tID8gMS4wMDM4IDogMS4wMDQ1O1xuICByZXR1cm4geyBwYWRMZWZ0LCBwYWRSaWdodCwgcGFkVG9wLCBwYWRCb3R0b20sIHBsb3RXLCBwbG90SCwgdE1pbiwgdE1heCwgZk1pbiwgZk1heCB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGltZVRvWCh0OiBudW1iZXIsIGxheTogTGlnaHRDdXJ2ZUxheW91dCk6IG51bWJlciB7XG4gIHJldHVybiBsYXkucGFkTGVmdCArICgodCAtIGxheS50TWluKSAvIChsYXkudE1heCAtIGxheS50TWluKSkgKiBsYXkucGxvdFc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB4VG9UaW1lKHg6IG51bWJlciwgbGF5OiBMaWdodEN1cnZlTGF5b3V0KTogbnVtYmVyIHtcbiAgcmV0dXJuIGxheS50TWluICsgKCh4IC0gbGF5LnBhZExlZnQpIC8gbGF5LnBsb3RXKSAqIChsYXkudE1heCAtIGxheS50TWluKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZsdXhUb1koZjogbnVtYmVyLCBsYXk6IExpZ2h0Q3VydmVMYXlvdXQpOiBudW1iZXIge1xuICByZXR1cm4gbGF5LnBhZFRvcCArICgxIC0gKGYgLSBsYXkuZk1pbikgLyAobGF5LmZNYXggLSBsYXkuZk1pbikpICogbGF5LnBsb3RIO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIExpZ2h0Q3VydmVSZW5kZXJQYXJhbXMge1xuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHN5czogU3RhclN5c3RlbUNhc2U7XG4gIGVwb2NoOiBFcG9jaERhdGE7XG4gIHBvaW50czogTGlnaHRDdXJ2ZVBvaW50W107XG4gIGFuYWx5c2lzOiBFcG9jaEFuYWx5c2lzO1xuICB0b29sTW9kZTogVG9vbE1vZGU7XG4gIHNob3VsZGVyWm9vbTogYm9vbGVhbjtcbiAgc2hvd1JlZkxpbmU6IGJvb2xlYW47XG4gIGhvdmVyVGltZUhvdXJzOiBudW1iZXIgfCBudWxsO1xuICB0aW1lU2VjOiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCB0dXRvcmlhbCBwdWxzZSBoaWdobGlnaHQgKCdtaWRwb2ludCcgfCAnc2hvdWxkZXInIHwgbnVsbCkgKi9cbiAgdHV0b3JpYWxQdWxzZTogJ21pZHBvaW50JyB8ICdzaG91bGRlcicgfCBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyTGlnaHRDdXJ2ZShwOiBMaWdodEN1cnZlUmVuZGVyUGFyYW1zKTogTGlnaHRDdXJ2ZUxheW91dCB7XG4gIGNvbnN0IHtcbiAgICBjdHgsXG4gICAgd2lkdGgsXG4gICAgaGVpZ2h0LFxuICAgIGVwb2NoLFxuICAgIHBvaW50cyxcbiAgICBhbmFseXNpcyxcbiAgICB0b29sTW9kZSxcbiAgICBzaG91bGRlclpvb20sXG4gICAgc2hvd1JlZkxpbmUsXG4gICAgaG92ZXJUaW1lSG91cnMsXG4gICAgdGltZVNlYyxcbiAgICB0dXRvcmlhbFB1bHNlXG4gIH0gPSBwO1xuXG4gIGNvbnN0IGxheSA9IGNvbXB1dGVMaWdodEN1cnZlTGF5b3V0KHdpZHRoLCBoZWlnaHQsIHNob3VsZGVyWm9vbSk7XG4gIGlmICh3aWR0aCA8PSAwIHx8IGhlaWdodCA8PSAwKSByZXR1cm4gbGF5O1xuXG4gIGN0eC5zYXZlKCk7XG4gIC8vIFBhbmVsIGJhY2tncm91bmRcbiAgY3R4LmZpbGxTdHlsZSA9ICcjMEQxNDJFJztcbiAgY3R4LmZpbGxSZWN0KDAsIDAsIHdpZHRoLCBoZWlnaHQpO1xuXG4gIC8vIFN1YnRsZSBncmlkIGluc2lkZSBwbG90IGFyZWFcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xMCknO1xuICBjdHgubGluZVdpZHRoID0gMTtcblxuICAvLyBWZXJ0aWNhbCB0aW1lIGdyaWRsaW5lc1xuICBjb25zdCB0U3RlcCA9IDEuMDtcbiAgY3R4LmZvbnQgPSAnMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgY3R4LmZpbGxTdHlsZSA9ICcjOTRBM0I4JztcbiAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICBmb3IgKGxldCB0ID0gTWF0aC5jZWlsKGxheS50TWluKTsgdCA8PSBNYXRoLmZsb29yKGxheS50TWF4KTsgdCArPSB0U3RlcCkge1xuICAgIGNvbnN0IHggPSB0aW1lVG9YKHQsIGxheSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCwgbGF5LnBhZFRvcCk7XG4gICAgY3R4LmxpbmVUbyh4LCBsYXkucGFkVG9wICsgbGF5LnBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY29uc3QgbGFiZWwgPSB0ID09PSAwID8gJzBoJyA6IGAke3QgPiAwID8gJysnIDogJyd9JHt0fWhgO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgeCwgbGF5LnBhZFRvcCArIGxheS5wbG90SCArIDE2KTtcbiAgfVxuXG4gIC8vIEhvcml6b250YWwgZmx1eCBncmlkbGluZXNcbiAgY29uc3QgZlN0ZXBzID0gc2hvdWxkZXJab29tXG4gICAgPyBbMS4wMDIsIDEuMCwgMC45OTgsIDAuOTk2LCAwLjk5NF1cbiAgICA6IFsxLjAwMiwgMS4wLCAwLjk5NiwgMC45OTIsIDAuOTg4LCAwLjk4NF07XG4gIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICBmb3IgKGNvbnN0IGYgb2YgZlN0ZXBzKSB7XG4gICAgY29uc3QgeSA9IGZsdXhUb1koZiwgbGF5KTtcbiAgICBpZiAoeSA8IGxheS5wYWRUb3AgLSAyIHx8IHkgPiBsYXkucGFkVG9wICsgbGF5LnBsb3RIICsgMikgY29udGludWU7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gZiA9PT0gMS4wID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjIyKScgOiAncmdiYSgxNDgsIDE2MywgMTg0LCAwLjEwKSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obGF5LnBhZExlZnQsIHkpO1xuICAgIGN0eC5saW5lVG8obGF5LnBhZExlZnQgKyBsYXkucGxvdFcsIHkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjb25zdCBwY3QgPSAoZiAqIDEwMCkudG9GaXhlZCgxKSArICclJztcbiAgICBjdHguZmlsbFN0eWxlID0gZiA9PT0gMS4wID8gJyNCQUU2RkQnIDogJyM5NEEzQjgnO1xuICAgIGN0eC5maWxsVGV4dChwY3QsIGxheS5wYWRMZWZ0IC0gNiwgeSArIDQpO1xuICB9XG5cbiAgLy8gQXhpcyBjYXB0aW9uc1xuICBjdHguZmlsbFN0eWxlID0gJyM2NDc0OEInO1xuICBjdHguZm9udCA9ICc2MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgY3R4LmZpbGxUZXh0KFxuICAgIHNob3VsZGVyWm9vbSA/ICdCUklHSFRORVNTIChTSE9VTERFUiBaT09NIDIuNVx1MDBENyknIDogJ1JFTEFUSVZFIFNUQVIgQlJJR0hUTkVTUycsXG4gICAgbGF5LnBhZExlZnQsXG4gICAgMTVcbiAgKTtcbiAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gIGN0eC5maWxsVGV4dCgnVElNRSBGUk9NIEVYUEVDVEVEIE1JRC1UUkFOU0lUJywgbGF5LnBhZExlZnQgKyBsYXkucGxvdFcsIGxheS5wYWRUb3AgKyBsYXkucGxvdEggKyAzMCk7XG5cbiAgLy8gQ2xpcCBwbG90IHJlZ2lvbiBmb3IgY3VydmUgYW5kIG1hcmtlcnNcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgucmVjdChsYXkucGFkTGVmdCwgbGF5LnBhZFRvcCwgbGF5LnBsb3RXLCBsYXkucGxvdEgpO1xuICBjdHguY2xpcCgpO1xuXG4gIC8vIERyYXcgbWFza2VkIHN0YXJzcG90cyAmIHRhZ2dlZCBzaG91bGRlcnMgaGlnaGxpZ2h0IGJhbmRzXG4gIGZvciAoY29uc3QgZiBvZiBlcG9jaC5mZWF0dXJlcykge1xuICAgIGNvbnN0IGZ4ID0gdGltZVRvWChmLnRpbWVIb3VycywgbGF5KTtcbiAgICBjb25zdCBoYWxmQmFuZCA9IE1hdGgubWF4KDE2LCAoKGYud2lkdGhIb3VycyAqIDIuMSkgLyAobGF5LnRNYXggLSBsYXkudE1pbikpICogbGF5LnBsb3RXKTtcbiAgICBjb25zdCBpc01hc2tlZCA9IGFuYWx5c2lzLm1hc2tlZEZlYXR1cmVJZHMuaW5jbHVkZXMoZi5pZCk7XG4gICAgY29uc3QgaXNUYWdnZWQgPSBhbmFseXNpcy50YWdnZWRTaG91bGRlcklkcy5pbmNsdWRlcyhmLmlkKTtcblxuICAgIGlmIChmLmtpbmQgPT09ICdzdGFyc3BvdCcgJiYgaXNNYXNrZWQpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMTIpJztcbiAgICAgIGN0eC5maWxsUmVjdChmeCAtIGhhbGZCYW5kLCBsYXkucGFkVG9wLCBoYWxmQmFuZCAqIDIsIGxheS5wbG90SCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNTUpJztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgICAgY3R4LnN0cm9rZVJlY3QoZnggLSBoYWxmQmFuZCwgbGF5LnBhZFRvcCArIDEsIGhhbGZCYW5kICogMiwgbGF5LnBsb3RIIC0gMik7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjRkJCRjI0JztcbiAgICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KCdNQVNLRUQgU1BPVCcsIGZ4LCBsYXkucGFkVG9wICsgMTQpO1xuICAgIH0gZWxzZSBpZiAoZi5raW5kID09PSAnc2hvdWxkZXInICYmIGlzVGFnZ2VkKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjE0KSc7XG4gICAgICBjdHguZmlsbFJlY3QoZnggLSBoYWxmQmFuZCwgbGF5LnBhZFRvcCwgaGFsZkJhbmQgKiAyLCBsYXkucGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjcpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguc3Ryb2tlUmVjdChmeCAtIGhhbGZCYW5kLCBsYXkucGFkVG9wICsgMSwgaGFsZkJhbmQgKiAyLCBsYXkucGxvdEggLSAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0RDM5OSc7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnTU9PTiBTSE9VTERFUicsIGZ4LCBsYXkucGFkVG9wICsgMTQpO1xuICAgIH0gZWxzZSBpZiAodHV0b3JpYWxQdWxzZSA9PT0gJ3Nob3VsZGVyJyAmJiBmLmtpbmQgPT09ICdzaG91bGRlcicpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZVNlYyAqIDUpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoNTIsIDIxMSwgMTUzLCAkezAuMzUgKyBwdWxzZSAqIDAuNTV9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZngsIGZsdXhUb1koMC45OTgsIGxheSksIDE2ICsgcHVsc2UgKiA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICB9XG5cbiAgLy8gRXhwZWN0ZWQgTWlkLVRyYW5zaXQgKEMgPSAwKSByZWZlcmVuY2UgbGluZVxuICBpZiAoc2hvd1JlZkxpbmUpIHtcbiAgICBjb25zdCB4MCA9IHRpbWVUb1goMCwgbGF5KTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNzgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHgwLCBsYXkucGFkVG9wKTtcbiAgICBjdHgubGluZVRvKHgwLCBsYXkucGFkVG9wICsgbGF5LnBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTEsIDE5MSwgMzYsIDAuOTIpJztcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dCgnRVhQRUNURUQgKEM9MG0pJywgeDAgKyA1LCBsYXkucGFkVG9wICsgMTMpO1xuICB9XG5cbiAgLy8gRHJhdyBhcmVhIGZpbGwgdW5kZXIgbGlnaHQgY3VydmVcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBsZXQgc3RhcnRlZCA9IGZhbHNlO1xuICBmb3IgKGNvbnN0IHB0IG9mIHBvaW50cykge1xuICAgIGlmIChwdC50aW1lSG91cnMgPCBsYXkudE1pbiAtIDAuMSB8fCBwdC50aW1lSG91cnMgPiBsYXkudE1heCArIDAuMSkgY29udGludWU7XG4gICAgY29uc3QgeCA9IHRpbWVUb1gocHQudGltZUhvdXJzLCBsYXkpO1xuICAgIGNvbnN0IHkgPSBNYXRoLm1pbihsYXkucGFkVG9wICsgbGF5LnBsb3RIICsgOCwgZmx1eFRvWShwdC5mbHV4LCBsYXkpKTtcbiAgICBpZiAoIXN0YXJ0ZWQpIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgZmx1eFRvWSgxLjAsIGxheSkpO1xuICAgICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICAgIHN0YXJ0ZWQgPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdHgubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgfVxuICBpZiAoc3RhcnRlZCkge1xuICAgIGNvbnN0IGxhc3RQdCA9IHBvaW50c1twb2ludHMubGVuZ3RoIC0gMV07XG4gICAgY3R4LmxpbmVUbyh0aW1lVG9YKE1hdGgubWluKGxheS50TWF4LCBsYXN0UHQudGltZUhvdXJzKSwgbGF5KSwgZmx1eFRvWSgxLjAsIGxheSkpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIGZsdXhUb1koMS4wLCBsYXkpLCAwLCBsYXkucGFkVG9wICsgbGF5LnBsb3RIKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMDQpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjIyKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICAvLyBEcmF3IGxpZ2h0IGN1cnZlIGxpbmVcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyMzOEJERjgnO1xuICBjdHgubGluZVdpZHRoID0gMjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBzdGFydGVkID0gZmFsc2U7XG4gIGZvciAoY29uc3QgcHQgb2YgcG9pbnRzKSB7XG4gICAgaWYgKHB0LnRpbWVIb3VycyA8IGxheS50TWluIC0gMC4xIHx8IHB0LnRpbWVIb3VycyA+IGxheS50TWF4ICsgMC4xKSBjb250aW51ZTtcbiAgICBjb25zdCB4ID0gdGltZVRvWChwdC50aW1lSG91cnMsIGxheSk7XG4gICAgY29uc3QgeSA9IGZsdXhUb1kocHQuZmx1eCwgbGF5KTtcbiAgICBpZiAoIXN0YXJ0ZWQpIHtcbiAgICAgIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBzdGFydGVkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gIH1cbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIERyYXcgZGlzY3JldGUgcGhvdG9tZXRyaWMgZGF0YSBkb3RzXG4gIGN0eC5maWxsU3R5bGUgPSAnI0UwRjJGRSc7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcG9pbnRzLmxlbmd0aDsgaSArPSAyKSB7XG4gICAgY29uc3QgcHQgPSBwb2ludHNbaV07XG4gICAgaWYgKHB0LnRpbWVIb3VycyA8IGxheS50TWluIHx8IHB0LnRpbWVIb3VycyA+IGxheS50TWF4KSBjb250aW51ZTtcbiAgICBjb25zdCB4ID0gdGltZVRvWChwdC50aW1lSG91cnMsIGxheSk7XG4gICAgY29uc3QgeSA9IGZsdXhUb1kocHQuZmx1eCwgbGF5KTtcbiAgICBpZiAoeSA8IGxheS5wYWRUb3AgLSA0IHx8IHkgPiBsYXkucGFkVG9wICsgbGF5LnBsb3RIICsgNCkgY29udGludWU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgMS44LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIC8vIFR1dG9yaWFsIHB1bHNlIG9uIGFjdHVhbCB0cmFuc2l0IG1pZHBvaW50IGlmIHJlcXVlc3RlZFxuICBpZiAodHV0b3JpYWxQdWxzZSA9PT0gJ21pZHBvaW50JyAmJiBhbmFseXNpcy5tYXJrZWRPQ01pbnV0ZXMgPT09IG51bGwpIHtcbiAgICBjb25zdCB0eCA9IHRpbWVUb1goZXBvY2gudHJ1ZU9DTWludXRlcyAvIDYwLCBsYXkpO1xuICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZVNlYyAqIDUpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDU2LCAxODksIDI0OCwgJHswLjQgKyBwdWxzZSAqIDAuNTV9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmModHgsIGxheS5wYWRUb3AgKyBsYXkucGxvdEggKiAwLjY1LCAxNiArIHB1bHNlICogOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIFVzZXIncyBtYXJrZWQgT2JzZXJ2ZWQgTWlkcG9pbnQgKFRfb2JzKVxuICBpZiAoYW5hbHlzaXMubWFya2VkT0NNaW51dGVzICE9PSBudWxsKSB7XG4gICAgY29uc3Qgb2JzSG91cnMgPSBhbmFseXNpcy5tYXJrZWRPQ01pbnV0ZXMgLyA2MDtcbiAgICBjb25zdCB4bSA9IHRpbWVUb1gob2JzSG91cnMsIGxheSk7XG4gICAgY29uc3QgeDAgPSB0aW1lVG9YKDAsIGxheSk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4QkRGOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeG0sIGxheS5wYWRUb3ApO1xuICAgIGN0eC5saW5lVG8oeG0sIGxheS5wYWRUb3AgKyBsYXkucGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIERlbHRhIGJyYWNrZXQgYmV0d2VlbiBDPTAgYW5kIFRfb2JzXG4gICAgY29uc3QgYnJhY2tldFkgPSBsYXkucGFkVG9wICsgbGF5LnBsb3RIIC0gMjI7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzNEQzOTknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHgwLCBicmFja2V0WSk7XG4gICAgY3R4LmxpbmVUbyh4bSwgYnJhY2tldFkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGNvbnN0IHNpZ24gPSBhbmFseXNpcy5tYXJrZWRPQ01pbnV0ZXMgPj0gMCA/ICcrJyA6ICcnO1xuICAgIGNvbnN0IG9jTGFiZWwgPSBgT1x1MjIxMkM6ICR7c2lnbn0ke2FuYWx5c2lzLm1hcmtlZE9DTWludXRlcy50b0ZpeGVkKDEpfW1gO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KG9jTGFiZWwpLndpZHRoICsgMTI7XG4gICAgY29uc3QgcGlsbFggPSBNYXRoLm1heChsYXkucGFkTGVmdCArIDQsIE1hdGgubWluKGxheS5wYWRMZWZ0ICsgbGF5LnBsb3RXIC0gdHcgLSA0LCB4bSAtIHR3ICogMC41KSk7XG4gICAgY29uc3QgcGlsbFkgPSBsYXkucGFkVG9wICsgbGF5LnBsb3RIIC0gNDQ7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDExLCAxNiwgMzgsIDAuOTIpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4QkRGOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmZpbGxSZWN0KHBpbGxYLCBwaWxsWSwgdHcsIDE4KTtcbiAgICBjdHguc3Ryb2tlUmVjdChwaWxsWCwgcGlsbFksIHR3LCAxOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhCREY4JztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LmZpbGxUZXh0KG9jTGFiZWwsIHBpbGxYICsgdHcgKiAwLjUsIHBpbGxZICsgMTMpO1xuICB9XG5cbiAgLy8gSG92ZXIgLyB0b3VjaCBjcm9zc2hhaXJcbiAgaWYgKGhvdmVyVGltZUhvdXJzICE9PSBudWxsICYmIGhvdmVyVGltZUhvdXJzID49IGxheS50TWluICYmIGhvdmVyVGltZUhvdXJzIDw9IGxheS50TWF4KSB7XG4gICAgY29uc3QgaHggPSB0aW1lVG9YKGhvdmVyVGltZUhvdXJzLCBsYXkpO1xuICAgIGNvbnN0IGNvbG9yID1cbiAgICAgIHRvb2xNb2RlID09PSAnbWlkcG9pbnQnID8gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjYpJyA6XG4gICAgICB0b29sTW9kZSA9PT0gJ3N0YXJzcG90JyA/ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC42NSknIDpcbiAgICAgICdyZ2JhKDUyLCAyMTEsIDE1MywgMC42NSknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGh4LCBsYXkucGFkVG9wKTtcbiAgICBjdHgubGluZVRvKGh4LCBsYXkucGFkVG9wICsgbGF5LnBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGNvbnN0IG1pbnMgPSBob3ZlclRpbWVIb3VycyAqIDYwO1xuICAgIGNvbnN0IHNpZ24gPSBtaW5zID49IDAgPyAnKycgOiAnJztcbiAgICBjb25zdCB0YWcgPSBgJHtzaWdufSR7bWlucy50b0ZpeGVkKDApfW1gO1xuICAgIGN0eC5mb250ID0gJzYwMCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gaHggPiBsYXkucGFkTGVmdCArIGxheS5wbG90VyAtIDU2ID8gJ3JpZ2h0JyA6ICdsZWZ0JztcbiAgICBjdHguZmlsbFRleHQodGFnLCBoeCArIChoeCA+IGxheS5wYWRMZWZ0ICsgbGF5LnBsb3RXIC0gNTYgPyAtNiA6IDYpLCBsYXkucGFkVG9wICsgMjgpO1xuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTsgLy8gZW5kIHBsb3QgY2xpcFxuXG4gIC8vIENyaXNwIHBsb3QgYm9yZGVyXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yOCknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgY3R4LnN0cm9rZVJlY3QobGF5LnBhZExlZnQsIGxheS5wYWRUb3AsIGxheS5wbG90VywgbGF5LnBsb3RIKTtcblxuICBjdHgucmVzdG9yZSgpO1xuICByZXR1cm4gbGF5O1xufVxuIiwgImltcG9ydCB0eXBlIHsgRXBvY2hEYXRhLCBTdGFyU3lzdGVtQ2FzZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBPcmJpdGFsU3ByaXRlcyB7XG4gIGJnOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBzdGFyOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBnaWFudDogSFRNTEltYWdlRWxlbWVudDtcbiAgbW9vbjogSFRNTEltYWdlRWxlbWVudDtcbiAgcmVhZHk6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBsb2FkT3JiaXRhbFNwcml0ZXMoKTogT3JiaXRhbFNwcml0ZXMge1xuICBjb25zdCBiZyA9IG5ldyBJbWFnZSgpO1xuICBjb25zdCBzdGFyID0gbmV3IEltYWdlKCk7XG4gIGNvbnN0IGdpYW50ID0gbmV3IEltYWdlKCk7XG4gIGNvbnN0IG1vb24gPSBuZXcgSW1hZ2UoKTtcbiAgY29uc3QgYnVuZGxlOiBPcmJpdGFsU3ByaXRlcyA9IHsgYmcsIHN0YXIsIGdpYW50LCBtb29uLCByZWFkeTogZmFsc2UgfTtcblxuICBsZXQgbG9hZGVkQ291bnQgPSAwO1xuICBjb25zdCBvbkxvYWQgPSAoKSA9PiB7XG4gICAgbG9hZGVkQ291bnQrKztcbiAgICBpZiAobG9hZGVkQ291bnQgPj0gNCkgYnVuZGxlLnJlYWR5ID0gdHJ1ZTtcbiAgfTtcbiAgZm9yIChjb25zdCBpbWcgb2YgW2JnLCBzdGFyLCBnaWFudCwgbW9vbl0pIHtcbiAgICBpbWcub25sb2FkID0gb25Mb2FkO1xuICAgIGltZy5vbmVycm9yID0gb25Mb2FkO1xuICB9XG4gIGJnLnNyYyA9ICdhc3NldHMvYmdfb2JzZXJ2YXRvcnkucG5nJztcbiAgc3Rhci5zcmMgPSAnYXNzZXRzL2hvc3Rfc3Rhci5wbmcnO1xuICBnaWFudC5zcmMgPSAnYXNzZXRzL2dhc19naWFudC5wbmcnO1xuICBtb29uLnNyYyA9ICdhc3NldHMvZXhvbW9vbi5wbmcnO1xuICByZXR1cm4gYnVuZGxlO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE9yYml0YWxSZW5kZXJQYXJhbXMge1xuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHRpbWVTZWM6IG51bWJlcjtcbiAgc3ByaXRlczogT3JiaXRhbFNwcml0ZXM7XG4gIHN5czogU3RhclN5c3RlbUNhc2UgfCBudWxsO1xuICBlcG9jaDogRXBvY2hEYXRhIHwgbnVsbDtcbiAgLyoqIFNjcnViYmVkIHRyYW5zaXQgcGhhc2UgaW4gaG91cnMgKC01Li4rNSkgb3IgbnVsbCB0byBhdXRvLWFuaW1hdGUgKi9cbiAgc2NydWJIb3VyczogbnVtYmVyIHwgbnVsbDtcbiAgLyoqIFdoZXRoZXIgdG8gcmV2ZWFsIHRoZSBleG9tb29uICh0cnVlIG9uIHRpdGxlIHNjcmVlbiBvciBhZnRlciBjb25maXJtZWQgdmVyZGljdCkgKi9cbiAgcmV2ZWFsTW9vbjogYm9vbGVhbjtcbiAgLyoqIFRydWUgd2hlbiByZW5kZXJpbmcgZnVsbC1zY3JlZW4gdGl0bGUgYmFja2dyb3VuZCAqL1xuICBpc1RpdGxlQmFja2Ryb3A6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJPcmJpdGFsVmlldyhwOiBPcmJpdGFsUmVuZGVyUGFyYW1zKTogdm9pZCB7XG4gIGNvbnN0IHsgY3R4LCB3aWR0aCwgaGVpZ2h0LCB0aW1lU2VjLCBzcHJpdGVzLCBzeXMsIGVwb2NoLCBzY3J1YkhvdXJzLCByZXZlYWxNb29uLCBpc1RpdGxlQmFja2Ryb3AgfSA9IHA7XG4gIGlmICh3aWR0aCA8PSAwIHx8IGhlaWdodCA8PSAwKSByZXR1cm47XG5cbiAgY3R4LnNhdmUoKTtcbiAgLy8gRGVlcCBpbmRpZ28gZmlsbFxuICBjdHguZmlsbFN0eWxlID0gJyMwQjEwMjYnO1xuICBjdHguZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG5cbiAgLy8gRHJhdyBuZWJ1bGEgYmFja2Ryb3AgY292ZXItZml0XG4gIGlmIChzcHJpdGVzLmJnLmNvbXBsZXRlICYmIHNwcml0ZXMuYmcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgIGNvbnN0IGltZ1JhdGlvID0gc3ByaXRlcy5iZy5uYXR1cmFsV2lkdGggLyBzcHJpdGVzLmJnLm5hdHVyYWxIZWlnaHQ7XG4gICAgY29uc3Qgdmlld1JhdGlvID0gd2lkdGggLyBoZWlnaHQ7XG4gICAgbGV0IGR3ID0gd2lkdGg7XG4gICAgbGV0IGRoID0gaGVpZ2h0O1xuICAgIGxldCBkeCA9IDA7XG4gICAgbGV0IGR5ID0gMDtcbiAgICBpZiAodmlld1JhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgIGRoID0gd2lkdGggLyBpbWdSYXRpbztcbiAgICAgIGR5ID0gKGhlaWdodCAtIGRoKSAqIDAuNTtcbiAgICB9IGVsc2Uge1xuICAgICAgZHcgPSBoZWlnaHQgKiBpbWdSYXRpbztcbiAgICAgIGR4ID0gKHdpZHRoIC0gZHcpICogMC41O1xuICAgIH1cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSBpc1RpdGxlQmFja2Ryb3AgPyAwLjg1IDogMC42NTtcbiAgICBjdHguZHJhd0ltYWdlKHNwcml0ZXMuYmcsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICB9XG5cbiAgLy8gU3VidGxlIG9ic2VydmF0b3J5IHJhZGFyIGNyb3NzaGFpciBncmlkXG4gIGNvbnN0IGN4ID0gd2lkdGggKiAwLjU7XG4gIGNvbnN0IGN5ID0gaXNUaXRsZUJhY2tkcm9wID8gaGVpZ2h0ICogMC4yNSA6IGhlaWdodCAqIDAuNTI7XG4gIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHdpZHRoLCBoZWlnaHQpO1xuXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4wOCknO1xuICBjdHgubGluZVdpZHRoID0gMTtcbiAgZm9yIChsZXQgciA9IDE7IHIgPD0gMzsgcisrKSB7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBtaW5EaW0gKiAwLjE2ICogciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIC8vIE9yYml0YWwgZ2VvbWV0cnlcbiAgY29uc3Qgc3RhclJhZGl1cyA9IGlzVGl0bGVCYWNrZHJvcCA/IG1pbkRpbSAqIDAuMTMgOiBtaW5EaW0gKiAwLjIyO1xuICBjb25zdCBvcmJpdFJ4ID0gaXNUaXRsZUJhY2tkcm9wID8gTWF0aC5taW4od2lkdGggKiAwLjM2LCBtaW5EaW0gKiAwLjU0KSA6IHdpZHRoICogMC40MjtcbiAgY29uc3Qgb3JiaXRSeSA9IGlzVGl0bGVCYWNrZHJvcCA/IG1pbkRpbSAqIDAuMDg1IDogaGVpZ2h0ICogMC4xNDtcblxuICAvLyBDb21wdXRlIHBsYW5ldCB0cmFuc2l0IGFuZ2xlICgwID0gZGlyZWN0bHkgaW4gZnJvbnQgb2Ygc3RhcilcbiAgbGV0IHBsYW5ldE5vcm1YOiBudW1iZXI7IC8vIC0xLi4rMSBhY3Jvc3MgZnJvbnQgb2Ygc3RhclxuICBsZXQgaW5Gcm9udCA9IHRydWU7XG4gIGxldCBvcmJpdEFuZ2xlID0gMDtcblxuICBpZiAoc2NydWJIb3VycyAhPT0gbnVsbCAmJiBzeXMgJiYgZXBvY2gpIHtcbiAgICBjb25zdCBjZW50ZXJIb3VycyA9IGVwb2NoLnRydWVPQ01pbnV0ZXMgLyA2MDtcbiAgICBjb25zdCByZWxIb3VycyA9IHNjcnViSG91cnMgLSBjZW50ZXJIb3VycztcbiAgICAvLyBNYXAgLTUuLis1IGhvdXJzIGFjcm9zcyB0aGUgZnJvbnQgdHJhbnNpdCBhcmNcbiAgICBwbGFuZXROb3JtWCA9IE1hdGgubWF4KC0xLjA1LCBNYXRoLm1pbigxLjA1LCByZWxIb3VycyAvIDMuOCkpO1xuICAgIG9yYml0QW5nbGUgPSBNYXRoLmFzaW4oTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIHBsYW5ldE5vcm1YKSkpO1xuICAgIGluRnJvbnQgPSB0cnVlO1xuICB9IGVsc2Uge1xuICAgIC8vIFNtb290aCBjb250aW51b3VzIG9yYml0IChzdGFydCBhdCBhbiBhbmdsZSB3aGVyZSBwbGFuZXQgJiBtb29uIGFyZSBjbGVhcmx5IHNlcGFyYXRlZCBmcm9tIHN0YXIgb24gdGl0bGUpXG4gICAgY29uc3Qgc3BlZWQgPSBpc1RpdGxlQmFja2Ryb3AgPyAwLjM4IDogMC42NTtcbiAgICBjb25zdCBzdGFydE9mZnNldCA9IGlzVGl0bGVCYWNrZHJvcCA/IDAuODUgOiAwO1xuICAgIG9yYml0QW5nbGUgPSAodGltZVNlYyAqIHNwZWVkICsgc3RhcnRPZmZzZXQpICUgKE1hdGguUEkgKiAyKTtcbiAgICBwbGFuZXROb3JtWCA9IE1hdGguc2luKG9yYml0QW5nbGUpO1xuICAgIGluRnJvbnQgPSBNYXRoLmNvcyhvcmJpdEFuZ2xlKSA+PSAwO1xuICB9XG5cbiAgY29uc3QgcHggPSBjeCArIE1hdGguc2luKG9yYml0QW5nbGUpICogb3JiaXRSeDtcbiAgY29uc3QgcHkgPSBjeSArIE1hdGguY29zKG9yYml0QW5nbGUpICogb3JiaXRSeTtcbiAgY29uc3QgZ2lhbnRSYWRpdXMgPSBzdGFyUmFkaXVzICogMC4zNDtcblxuICAvLyBNb29uIG9yYml0IGFyb3VuZCBnYXMgZ2lhbnRcbiAgY29uc3Qgc2hvd01vb24gPSByZXZlYWxNb29uICYmIChpc1RpdGxlQmFja2Ryb3AgfHwgKHN5cz8uaGFzTW9vbiA/PyBmYWxzZSkpO1xuICBjb25zdCBtb29uUGhhc2UgPVxuICAgIGlzVGl0bGVCYWNrZHJvcFxuICAgICAgPyB0aW1lU2VjICogMS40NVxuICAgICAgOiAoZXBvY2g/Lm1vb25QaGFzZVJhZCA/PyAwKSArIChzY3J1YkhvdXJzICE9PSBudWxsID8gc2NydWJIb3VycyAqIDAuMTggOiB0aW1lU2VjICogMS4xNSk7XG4gIGNvbnN0IG1vb25PcmJpdFJ4ID0gZ2lhbnRSYWRpdXMgKiAyLjU1O1xuICBjb25zdCBtb29uT3JiaXRSeSA9IGdpYW50UmFkaXVzICogMC43MjtcbiAgY29uc3QgbXggPSBweCArIE1hdGguY29zKG1vb25QaGFzZSkgKiBtb29uT3JiaXRSeDtcbiAgY29uc3QgbXkgPSBweSArIE1hdGguc2luKG1vb25QaGFzZSkgKiBtb29uT3JiaXRSeTtcbiAgY29uc3QgbW9vbkluRnJvbnRPZlBsYW5ldCA9IE1hdGguc2luKG1vb25QaGFzZSkgPj0gMDtcbiAgY29uc3QgbW9vblJhZGl1cyA9IGdpYW50UmFkaXVzICogMC4zODtcblxuICAvLyBEcmF3IGhhYml0YWJsZS16b25lIG9yYml0YWwgdHJhY2sgKGJhY2sgaGFsZilcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjIyKSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gIGN0eC5zZXRMaW5lRGFzaChbNSwgNV0pO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKGN4LCBjeSwgb3JiaXRSeCwgb3JiaXRSeSwgMCwgTWF0aC5QSSwgTWF0aC5QSSAqIDIpO1xuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgLy8gRHJhdyBwbGFuZXQgYmVoaW5kIHN0YXIgaWYgaW4gYmFjayBoYWxmXG4gIGlmICghaW5Gcm9udCkge1xuICAgIGRyYXdQbGFuZXRTeXN0ZW0oY3R4LCBzcHJpdGVzLCBweCwgcHksIGdpYW50UmFkaXVzLCBteCwgbXksIG1vb25SYWRpdXMsIG1vb25PcmJpdFJ4LCBtb29uT3JiaXRSeSwgc2hvd01vb24sIG1vb25JbkZyb250T2ZQbGFuZXQsIGZhbHNlKTtcbiAgfVxuXG4gIC8vIERyYXcgaG9zdCBzdGFyIGdsb3cgKyBzcHJpdGVcbiAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGltZVNlYyAqIDIuMikgKiAwLjAzO1xuICBjb25zdCBnbG93ID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGN4LCBjeSwgc3RhclJhZGl1cyAqIDAuNCwgY3gsIGN5LCBzdGFyUmFkaXVzICogMS44NSAqIHB1bHNlKTtcbiAgZ2xvdy5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjQyKScpO1xuICBnbG93LmFkZENvbG9yU3RvcCgwLjU1LCAncmdiYSgyNTEsIDE5MSwgMzYsIDAuMTIpJyk7XG4gIGdsb3cuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1MSwgMTkxLCAzNiwgMCknKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGdsb3c7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhjeCwgY3ksIHN0YXJSYWRpdXMgKiAxLjg1ICogcHVsc2UsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcblxuICBpZiAoc3ByaXRlcy5zdGFyLmNvbXBsZXRlICYmIHNwcml0ZXMuc3Rhci5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgY29uc3Qgc1NpemUgPSBzdGFyUmFkaXVzICogMi4zNTtcbiAgICBjdHguZHJhd0ltYWdlKHNwcml0ZXMuc3RhciwgY3ggLSBzU2l6ZSAqIDAuNSwgY3kgLSBzU2l6ZSAqIDAuNSwgc1NpemUsIHNTaXplKTtcbiAgfSBlbHNlIHtcbiAgICBjdHguZmlsbFN0eWxlID0gc3lzPy5zdGFyVGludCA/PyAnI0ZCQkYyNCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoY3gsIGN5LCBzdGFyUmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxuXG4gIC8vIElmIGN1cnJlbnQgY2FzZSBoYXMgc3RhcnNwb3RzLCBzaG93IHN1YnRsZSBkYXJrIHJvdGF0aW5nIHN0YXJzcG90cyBvbiB0aGUgc3RlbGxhciBkaXNrIVxuICBjb25zdCBoYXNTdGFyc3BvdHMgPSBCb29sZWFuKHN5cyAmJiBzeXMuZXBvY2hzLnNvbWUoKGUpID0+IGUuZmVhdHVyZXMuc29tZSgoZikgPT4gZi5raW5kID09PSAnc3RhcnNwb3QnKSkpO1xuICBpZiAoaGFzU3RhcnNwb3RzICYmICFpc1RpdGxlQmFja2Ryb3ApIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBjeSwgc3RhclJhZGl1cyAqIDAuOTIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguY2xpcCgpO1xuICAgIGNvbnN0IHJvdCA9ICh0aW1lU2VjICogMC4yNSkgJSAoTWF0aC5QSSAqIDIpO1xuICAgIGNvbnN0IHNwb3RYID0gY3ggKyBNYXRoLnNpbihyb3QpICogc3RhclJhZGl1cyAqIDAuNjU7XG4gICAgY29uc3Qgc3BvdFkgPSBjeSAtIHN0YXJSYWRpdXMgKiAwLjIyO1xuICAgIGlmIChNYXRoLmNvcyhyb3QpID4gLTAuMikge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDQ1LCAyMCwgMTAsIDAuNTUpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKHNwb3RYLCBzcG90WSwgc3RhclJhZGl1cyAqIDAuMTYsIHN0YXJSYWRpdXMgKiAwLjEyLCAwLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICAvLyBEcmF3IGhhYml0YWJsZS16b25lIG9yYml0YWwgdHJhY2sgKGZyb250IGhhbGYpXG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4zMiknO1xuICBjdHgubGluZVdpZHRoID0gMS41O1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKGN4LCBjeSwgb3JiaXRSeCwgb3JiaXRSeSwgMCwgMCwgTWF0aC5QSSk7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBEcmF3IHBsYW5ldCBpbiBmcm9udCBvZiBzdGFyICsgdHJhbnNpdCBzaWxob3VldHRlIGdsb3dcbiAgaWYgKGluRnJvbnQpIHtcbiAgICBjb25zdCBpc1RyYW5zaXRpbmcgPSBNYXRoLmFicyhweCAtIGN4KSA8IHN0YXJSYWRpdXMgKyBnaWFudFJhZGl1cztcbiAgICBpZiAoaXNUcmFuc2l0aW5nICYmICFpc1RpdGxlQmFja2Ryb3ApIHtcbiAgICAgIC8vIFN1YnRsZSB0cmFuc2l0IHNoYWRvdyBoaWdobGlnaHQgcmluZ1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQ1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIGdpYW50UmFkaXVzICogMS4yOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBkcmF3UGxhbmV0U3lzdGVtKGN0eCwgc3ByaXRlcywgcHgsIHB5LCBnaWFudFJhZGl1cywgbXgsIG15LCBtb29uUmFkaXVzLCBtb29uT3JiaXRSeCwgbW9vbk9yYml0UnksIHNob3dNb29uLCBtb29uSW5Gcm9udE9mUGxhbmV0LCBpc1RyYW5zaXRpbmcpO1xuICB9XG5cbiAgLy8gVGl0bGUgYmFja2Ryb3AgZGVjb3JhdGl2ZSBzY3JvbGxpbmcgbGlnaHQgY3VydmUgYWxvbmcgYm90dG9tXG4gIGlmIChpc1RpdGxlQmFja2Ryb3ApIHtcbiAgICBkcmF3VGl0bGVMaWdodEN1cnZlUmliYm9uKGN0eCwgd2lkdGgsIGhlaWdodCwgdGltZVNlYyk7XG4gIH0gZWxzZSBpZiAoc3lzKSB7XG4gICAgLy8gQ29tcGFjdCB0ZWxlbWV0cnkgY2FwdGlvbiBpbiB0b3AtbGVmdCBvZiBvcmJpdGFsIHZpZXdwb3J0XG4gICAgY3R4LmZvbnQgPSAnNjAwIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuOSknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY29uc3QgbGFiZWwgPSBzaG93TW9vbiAmJiBzeXMubW9vbk5hbWVcbiAgICAgID8gYEVYT01PT04gQ09ORklSTUVEOiAke3N5cy5tb29uTmFtZS50b1VwcGVyQ2FzZSgpfWBcbiAgICAgIDogYE9SQklUQUwgVklFVyBcdTIwMjIgUCA9ICR7c3lzLm9yYml0YWxQZXJpb2REYXlzfWRgO1xuICAgIGN0eC5maWxsU3R5bGUgPSBzaG93TW9vbiAmJiBzeXMubW9vbk5hbWUgPyAnIzM0RDM5OScgOiAnIzk0QTNCOCc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsLCAxMiwgMTgpO1xuXG4gICAgaWYgKCFzaG93TW9vbiAmJiBzeXMuaGFzTW9vbikge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNjUpJztcbiAgICAgIGN0eC5maWxsVGV4dCgnQ09NUEFOSU9OOiBVTkNPTkZJUk1FRCcsIDEyLCBoZWlnaHQgLSAxMCk7XG4gICAgfSBlbHNlIGlmIChoYXNTdGFyc3BvdHMgJiYgIXNob3dNb29uKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjg1KSc7XG4gICAgICBjdHguZmlsbFRleHQoJ1NUQVIgQUNUSVZJVFk6IEFDVElWRSBTUE9UUycsIDEyLCBoZWlnaHQgLSAxMCk7XG4gICAgfVxuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd1BsYW5ldFN5c3RlbShcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHNwcml0ZXM6IE9yYml0YWxTcHJpdGVzLFxuICBweDogbnVtYmVyLFxuICBweTogbnVtYmVyLFxuICBnaWFudFJhZGl1czogbnVtYmVyLFxuICBteDogbnVtYmVyLFxuICBteTogbnVtYmVyLFxuICBtb29uUmFkaXVzOiBudW1iZXIsXG4gIG1vb25PcmJpdFJ4OiBudW1iZXIsXG4gIG1vb25PcmJpdFJ5OiBudW1iZXIsXG4gIHNob3dNb29uOiBib29sZWFuLFxuICBtb29uSW5Gcm9udDogYm9vbGVhbixcbiAgaXNUcmFuc2l0aW5nOiBib29sZWFuXG4pOiB2b2lkIHtcbiAgaWYgKHNob3dNb29uKSB7XG4gICAgLy8gTW9vbiBvcmJpdCByaW5nXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5lbGxpcHNlKHB4LCBweSwgbW9vbk9yYml0UngsIG1vb25PcmJpdFJ5LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgaWYgKCFtb29uSW5Gcm9udCkge1xuICAgICAgZHJhd01vb25TcHJpdGUoY3R4LCBzcHJpdGVzLCBteCwgbXksIG1vb25SYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIC8vIERyYXcgR2FzIEdpYW50XG4gIGlmIChzcHJpdGVzLmdpYW50LmNvbXBsZXRlICYmIHNwcml0ZXMuZ2lhbnQubmF0dXJhbFdpZHRoID4gMCkge1xuICAgIGNvbnN0IGdTaXplID0gZ2lhbnRSYWRpdXMgKiAyLjE1O1xuICAgIGN0eC5kcmF3SW1hZ2Uoc3ByaXRlcy5naWFudCwgcHggLSBnU2l6ZSAqIDAuNSwgcHkgLSBnU2l6ZSAqIDAuNSwgZ1NpemUsIGdTaXplKTtcbiAgICBpZiAoaXNUcmFuc2l0aW5nKSB7XG4gICAgICAvLyBEYXJrZW4gc2xpZ2h0bHkgd2hlbiBzaWxob3VldHRlZCBhZ2FpbnN0IHN0YXJcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg4LCAxNCwgMzQsIDAuMzIpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocHgsIHB5LCBnaWFudFJhZGl1cyAqIDAuOTYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4QkRGOCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocHgsIHB5LCBnaWFudFJhZGl1cywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH1cblxuICBpZiAoc2hvd01vb24gJiYgbW9vbkluRnJvbnQpIHtcbiAgICBkcmF3TW9vblNwcml0ZShjdHgsIHNwcml0ZXMsIG14LCBteSwgbW9vblJhZGl1cyk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd01vb25TcHJpdGUoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBzcHJpdGVzOiBPcmJpdGFsU3ByaXRlcyxcbiAgbXg6IG51bWJlcixcbiAgbXk6IG51bWJlcixcbiAgbW9vblJhZGl1czogbnVtYmVyXG4pOiB2b2lkIHtcbiAgLy8gU3VidGxlIGVtZXJhbGQgaGFsbyBzbyB0aGUgb2NlYW4gbW9vbiBwb3BzXG4gIGNvbnN0IGhhbG8gPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQobXgsIG15LCBtb29uUmFkaXVzICogMC41LCBteCwgbXksIG1vb25SYWRpdXMgKiAyLjIpO1xuICBoYWxvLmFkZENvbG9yU3RvcCgwLCAncmdiYSg1MiwgMjExLCAxNTMsIDAuNDUpJyk7XG4gIGhhbG8uYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDUyLCAyMTEsIDE1MywgMCknKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGhhbG87XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyhteCwgbXksIG1vb25SYWRpdXMgKiAyLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcblxuICBpZiAoc3ByaXRlcy5tb29uLmNvbXBsZXRlICYmIHNwcml0ZXMubW9vbi5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgY29uc3QgbVNpemUgPSBtb29uUmFkaXVzICogMi4yO1xuICAgIGN0eC5kcmF3SW1hZ2Uoc3ByaXRlcy5tb29uLCBteCAtIG1TaXplICogMC41LCBteSAtIG1TaXplICogMC41LCBtU2l6ZSwgbVNpemUpO1xuICB9IGVsc2Uge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzM0RDM5OSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMobXgsIG15LCBtb29uUmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3VGl0bGVMaWdodEN1cnZlUmliYm9uKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgd2lkdGg6IG51bWJlcixcbiAgaGVpZ2h0OiBudW1iZXIsXG4gIHRpbWVTZWM6IG51bWJlclxuKTogdm9pZCB7XG4gIGNvbnN0IGJhc2VZID0gaGVpZ2h0ICogMC44NjtcbiAgY29uc3QgYW1wID0gTWF0aC5taW4oNDIsIGhlaWdodCAqIDAuMDY1KTtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjM1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAyO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGNvbnN0IHBoYXNlU2hpZnQgPSAodGltZVNlYyAqIDAuMDgpICUgMTtcbiAgZm9yIChsZXQgeCA9IDA7IHggPD0gd2lkdGg7IHggKz0gNCkge1xuICAgIGNvbnN0IHUgPSAoKHggLyB3aWR0aCkgKyBwaGFzZVNoaWZ0KSAlIDE7XG4gICAgLy8gTWFpbiBkaXAgYXQgdSA9IDAuNSwgbW9vbiBzaG91bGRlciBhdCB1ID0gMC40MlxuICAgIGNvbnN0IGRNYWluID0gTWF0aC5hYnModSAtIDAuNSk7XG4gICAgbGV0IGRpcCA9IDA7XG4gICAgaWYgKGRNYWluIDwgMC4wNikge1xuICAgICAgY29uc3QgayA9IGRNYWluIC8gMC4wNjtcbiAgICAgIGRpcCArPSBhbXAgKiAoMSAtIGsgKiBrICogayAqIGspO1xuICAgIH1cbiAgICBjb25zdCBkTW9vbiA9IE1hdGguYWJzKHUgLSAwLjQxNSk7XG4gICAgaWYgKGRNb29uIDwgMC4wMTgpIHtcbiAgICAgIGNvbnN0IGsgPSBkTW9vbiAvIDAuMDE4O1xuICAgICAgZGlwICs9IGFtcCAqIDAuMjIgKiAoMSAtIGsgKiBrKTtcbiAgICB9XG4gICAgY29uc3Qgaml0dGVyID0gTWF0aC5zaW4oeCAqIDAuMTIgKyB0aW1lU2VjICogMikgKiAxLjQ7XG4gICAgY29uc3QgeSA9IGJhc2VZICsgZGlwICsgaml0dGVyO1xuICAgIGlmICh4ID09PSAwKSBjdHgubW92ZVRvKHgsIHkpO1xuICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgfVxuICBjdHguc3Ryb2tlKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBFcG9jaEFuYWx5c2lzLCBTaW5lRml0UmVzdWx0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJhZGFyUmVuZGVyUGFyYW1zIHtcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBlcG9jaENvdW50OiBudW1iZXI7XG4gIGN1cnJlbnRFcG9jaDogbnVtYmVyO1xuICBhbmFseXNlczogUmVjb3JkPG51bWJlciwgRXBvY2hBbmFseXNpcz47XG4gIHNpbmVGaXQ6IFNpbmVGaXRSZXN1bHQ7XG4gIHRpbWVTZWM6IG51bWJlcjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlck9DUmFkYXJQbG90KHA6IFJhZGFyUmVuZGVyUGFyYW1zKTogdm9pZCB7XG4gIGNvbnN0IHsgY3R4LCB3aWR0aCwgaGVpZ2h0LCBlcG9jaENvdW50LCBjdXJyZW50RXBvY2gsIGFuYWx5c2VzLCBzaW5lRml0LCB0aW1lU2VjIH0gPSBwO1xuICBpZiAod2lkdGggPD0gMCB8fCBoZWlnaHQgPD0gMCkgcmV0dXJuO1xuXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzBEMTQyRSc7XG4gIGN0eC5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcblxuICBjb25zdCBzaG93UG9sYXJJbnNldCA9IHdpZHRoID49IDMwMCAmJiBoZWlnaHQgPj0gMTM1O1xuICBjb25zdCBpbnNldFNpemUgPSBzaG93UG9sYXJJbnNldCA/IE1hdGgubWluKDgyLCBoZWlnaHQgLSAzNCkgOiAwO1xuICBjb25zdCBwYWRMZWZ0ID0gNDA7XG4gIGNvbnN0IHBhZFJpZ2h0ID0gc2hvd1BvbGFySW5zZXQgPyBpbnNldFNpemUgKyAxOCA6IDE0O1xuICBjb25zdCBwYWRUb3AgPSAyNjtcbiAgY29uc3QgcGFkQm90dG9tID0gMjQ7XG4gIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoNjAsIHdpZHRoIC0gcGFkTGVmdCAtIHBhZFJpZ2h0KTtcbiAgY29uc3QgcGxvdEggPSBNYXRoLm1heCg1MCwgaGVpZ2h0IC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcblxuICBjb25zdCBtYXhPQyA9IDI1OyAvLyAtMjVtIC4uICsyNW1cbiAgY29uc3QgZXBvY2hUb1ggPSAoZTogbnVtYmVyKSA9PiBwYWRMZWZ0ICsgKChlIC0gMC42KSAvIChlcG9jaENvdW50IC0gMC4yKSkgKiBwbG90VztcbiAgY29uc3Qgb2NUb1kgPSAob2M6IG51bWJlcikgPT4gcGFkVG9wICsgKDAuNSAtIG9jIC8gKDIgKiBtYXhPQykpICogcGxvdEg7XG5cbiAgLy8gVGl0bGUgJiBTaW5lIEZpdCBpbmRpY2F0b3JcbiAgY3R4LmZvbnQgPSAnNzAwIDEwcHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gIGN0eC5maWxsU3R5bGUgPSAnIzk0QTNCOCc7XG4gIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gIGNvbnN0IGxlZnRUaXRsZSA9IHBsb3RXIDwgMzIwID8gJ09cdTIyMTJDIFRJTUlORycgOiAnT1x1MjIxMkMgVElNSU5HIFBMT1QgKEVBUkxZIFx1MjIxMiAvIExBVEUgKyknO1xuICBjdHguZmlsbFRleHQobGVmdFRpdGxlLCBwYWRMZWZ0LCAxNSk7XG5cbiAgLy8gRml0IHJlYWRvdXQgYmFkZ2VcbiAgY29uc3QgcGxvdHRlZENvdW50ID0gT2JqZWN0LnZhbHVlcyhhbmFseXNlcykuZmlsdGVyKChhKSA9PiBhLm1hcmtlZE9DTWludXRlcyAhPT0gbnVsbCkubGVuZ3RoO1xuICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgaWYgKHBsb3R0ZWRDb3VudCA+PSAzICYmIHNpbmVGaXQudmFsaWQpIHtcbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHNpbmVGaXQuclNxdWFyZWQgKiAxMDApO1xuICAgIGNvbnN0IGlzV2F2ZSA9IHNpbmVGaXQuclNxdWFyZWQgPj0gMC42OCAmJiBzaW5lRml0LmFtcGxpdHVkZU1pbiA+PSA1LjA7XG4gICAgY29uc3QgaXNGbGF0ID0gc2luZUZpdC5ybXNTY2F0dGVyTWluIDwgMy4wO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpc1dhdmUgPyAnIzM0RDM5OScgOiBpc0ZsYXQgPyAnIzM4QkRGOCcgOiAnI0ZCQkYyNCc7XG4gICAgY29uc3Qgc3RhdHVzID0gaXNXYXZlXG4gICAgICA/IGBTSU5FIEZJVCAke3BjdH0lIFx1MjAyMiBXQVZFYFxuICAgICAgOiBpc0ZsYXRcbiAgICAgICAgPyBgRkxBVCAoJHtzaW5lRml0LnJtc1NjYXR0ZXJNaW4udG9GaXhlZCgxKX1tKWBcbiAgICAgICAgOiBgU0NBVFRFUiAoJHtwY3R9JSlgO1xuICAgIGN0eC5maWxsVGV4dChzdGF0dXMsIHBhZExlZnQgKyBwbG90VywgMTUpO1xuICB9IGVsc2Uge1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Qic7XG4gICAgY3R4LmZpbGxUZXh0KGBNQVJLICR7TWF0aC5tYXgoMCwgMyAtIHBsb3R0ZWRDb3VudCl9IE1PUkUgRk9SIEZJVGAsIHBhZExlZnQgKyBwbG90VywgMTUpO1xuICB9XG5cbiAgLy8gR3JpZCAmIFkgbGFiZWxzXG4gIGN0eC5mb250ID0gJzEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gIGZvciAoY29uc3QgdiBvZiBbMjAsIDEwLCAwLCAtMTAsIC0yMF0pIHtcbiAgICBjb25zdCB5ID0gb2NUb1kodik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gdiA9PT0gMCA/ICdyZ2JhKDI1MSwgMTkxLCAzNiwgMC41NSknIDogJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSB2ID09PSAwID8gMS4yIDogMTtcbiAgICBpZiAodiA9PT0gMCkgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGFkTGVmdCwgeSk7XG4gICAgY3R4LmxpbmVUbyhwYWRMZWZ0ICsgcGxvdFcsIHkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IHYgPT09IDAgPyAnI0ZCQkYyNCcgOiAnIzY0NzQ4Qic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KGAke3YgPiAwID8gJysnIDogJyd9JHt2fW1gLCBwYWRMZWZ0IC0gNSwgeSArIDMpO1xuICB9XG5cbiAgLy8gWCBheGlzIEVwb2NoIGxhYmVsc1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGZvciAobGV0IGUgPSAxOyBlIDw9IGVwb2NoQ291bnQ7IGUrKykge1xuICAgIGNvbnN0IHggPSBlcG9jaFRvWChlKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBlID09PSBjdXJyZW50RXBvY2ggPyAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMjUpJyA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMDgpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4LCBwYWRUb3ApO1xuICAgIGN0eC5saW5lVG8oeCwgcGFkVG9wICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBlID09PSBjdXJyZW50RXBvY2ggPyAnIzM4QkRGOCcgOiAnIzY0NzQ4Qic7XG4gICAgY3R4LmZpbGxUZXh0KGBFJHtlfWAsIHgsIHBhZFRvcCArIHBsb3RIICsgMTQpO1xuICB9XG5cbiAgLy8gUGxvdCBmaXR0ZWQgc2luZSB3YXZlIHdoZW4gPj0gMyBwb2ludHNcbiAgaWYgKHBsb3R0ZWRDb3VudCA+PSAzICYmIHNpbmVGaXQudmFsaWQgJiYgc2luZUZpdC5hbXBsaXR1ZGVNaW4gPj0gMy41KSB7XG4gICAgY29uc3QgaXNTdHJvbmcgPSBzaW5lRml0LnJTcXVhcmVkID49IDAuNjggJiYgc2luZUZpdC5hbXBsaXR1ZGVNaW4gPj0gNS4wO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGlzU3Ryb25nID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjg1KScgOiAncmdiYSgyNTEsIDE5MSwgMzYsIDAuNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gaXNTdHJvbmcgPyAyIDogMS41O1xuICAgIGlmICghaXNTdHJvbmcpIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjb25zdCB3ID0gKDIgKiBNYXRoLlBJKSAvIHNpbmVGaXQucGVyaW9kRXBvY2hzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDgwOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSAwLjcgKyAoaSAvIDgwKSAqIChlcG9jaENvdW50IC0gMC40KTtcbiAgICAgIGNvbnN0IHlWYWwgPSBNYXRoLm1heChcbiAgICAgICAgLW1heE9DLFxuICAgICAgICBNYXRoLm1pbihtYXhPQywgc2luZUZpdC5hbXBsaXR1ZGVNaW4gKiBNYXRoLnNpbih3ICogZSArIHNpbmVGaXQucGhhc2VSYWQpICsgc2luZUZpdC5vZmZzZXRNaW4pXG4gICAgICApO1xuICAgICAgY29uc3QgeCA9IGVwb2NoVG9YKGUpO1xuICAgICAgY29uc3QgeSA9IG9jVG9ZKHlWYWwpO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICB9XG5cbiAgLy8gUGxvdCBtYXJrZWQgTy1DIHBvaW50c1xuICBmb3IgKGxldCBlID0gMTsgZSA8PSBlcG9jaENvdW50OyBlKyspIHtcbiAgICBjb25zdCBhbiA9IGFuYWx5c2VzW2VdO1xuICAgIGlmICghYW4gfHwgYW4ubWFya2VkT0NNaW51dGVzID09PSBudWxsKSBjb250aW51ZTtcbiAgICBjb25zdCB4ID0gZXBvY2hUb1goZSk7XG4gICAgY29uc3QgeSA9IG9jVG9ZKE1hdGgubWF4KC1tYXhPQywgTWF0aC5taW4obWF4T0MsIGFuLm1hcmtlZE9DTWludXRlcykpKTtcblxuICAgIC8vIFN0ZW0gdG8gMC1saW5lXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjQ1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4LCBvY1RvWSgwKSk7XG4gICAgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBQb2ludCBkb3RcbiAgICBjb25zdCBpc0FjdGl2ZSA9IGUgPT09IGN1cnJlbnRFcG9jaDtcbiAgICBjdHguZmlsbFN0eWxlID0gaXNBY3RpdmUgPyAnIzM0RDM5OScgOiAnIzM4QkRGOCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoeCwgeSwgaXNBY3RpdmUgPyA1LjIgOiA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzBCMTAyNic7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cblxuICAvLyBQbG90IGJvcmRlclxuICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMjUpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gIGN0eC5zdHJva2VSZWN0KHBhZExlZnQsIHBhZFRvcCwgcGxvdFcsIHBsb3RIKTtcblxuICAvLyBDb29yZGluYXRlIFJhZGFyIFBoYXNlIERpYWwgaW5zZXRcbiAgaWYgKHNob3dQb2xhckluc2V0KSB7XG4gICAgY29uc3QgckN4ID0gd2lkdGggLSBpbnNldFNpemUgKiAwLjUgLSA4O1xuICAgIGNvbnN0IHJDeSA9IHBhZFRvcCArIHBsb3RIICogMC41O1xuICAgIGNvbnN0IHJhZCA9IGluc2V0U2l6ZSAqIDAuNDY7XG5cbiAgICAvLyBSaW5nc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDU2LCAxODksIDI0OCwgMC4yMiknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGZvciAoY29uc3QgZnJhYyBvZiBbMC4zNSwgMC42OCwgMS4wXSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhyQ3gsIHJDeSwgcmFkICogZnJhYywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICAvLyBDcm9zc2hhaXJzXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ockN4IC0gcmFkLCByQ3kpO1xuICAgIGN0eC5saW5lVG8ockN4ICsgcmFkLCByQ3kpO1xuICAgIGN0eC5tb3ZlVG8ockN4LCByQ3kgLSByYWQpO1xuICAgIGN0eC5saW5lVG8ockN4LCByQ3kgKyByYWQpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFN3ZWVwaW5nIHJhZGFyIGJlYW1cbiAgICBjb25zdCBzd2VlcCA9ICh0aW1lU2VjICogMS4zKSAlIChNYXRoLlBJICogMik7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjY1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhyQ3gsIHJDeSk7XG4gICAgY3R4LmxpbmVUbyhyQ3ggKyBNYXRoLmNvcyhzd2VlcCkgKiByYWQsIHJDeSArIE1hdGguc2luKHN3ZWVwKSAqIHJhZCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gUGxvdHRlZCBwaGFzZSBibGlwc1xuICAgIGZvciAobGV0IGUgPSAxOyBlIDw9IGVwb2NoQ291bnQ7IGUrKykge1xuICAgICAgY29uc3QgYW4gPSBhbmFseXNlc1tlXTtcbiAgICAgIGlmICghYW4gfHwgYW4ubWFya2VkT0NNaW51dGVzID09PSBudWxsKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKChlIC0gMSkgLyBlcG9jaENvdW50KSAqIE1hdGguUEkgKiAyIC0gTWF0aC5QSSAqIDAuNTtcbiAgICAgIGNvbnN0IG1hZyA9IE1hdGgubWluKDEsIE1hdGguYWJzKGFuLm1hcmtlZE9DTWludXRlcykgLyAyMik7XG4gICAgICBjb25zdCBieCA9IHJDeCArIE1hdGguY29zKGFuZ2xlKSAqIHJhZCAqICgwLjIgKyBtYWcgKiAwLjc4KTtcbiAgICAgIGNvbnN0IGJ5ID0gckN5ICsgTWF0aC5zaW4oYW5nbGUpICogcmFkICogKDAuMiArIG1hZyAqIDAuNzgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGFuLm1hcmtlZE9DTWludXRlcyA+PSAwID8gJyMzOEJERjgnIDogJyMzNEQzOTknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhieCwgYnksIDIuOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHguZm9udCA9ICc2MDAgOXB4IFwiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzY0NzQ4Qic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5maWxsVGV4dCgnUEhBU0UgUkFEQVInLCByQ3gsIHBhZFRvcCArIHBsb3RIICsgMTMpO1xuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL29ic2VydmF0b3J5X2JnbS5tcDMnLFxuICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gIG1hcms6ICdhc3NldHMvYXVkaW8vc2Z4X21hcmsud2F2JyxcbiAgZmlsdGVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9maWx0ZXIud2F2JyxcbiAgc2hvdWxkZXI6ICdhc3NldHMvYXVkaW8vc2Z4X3Nob3VsZGVyLndhdicsXG4gIGNvbmZpcm06ICdhc3NldHMvYXVkaW8vc2Z4X2NvbmZpcm0ud2F2JyxcbiAgd3Jvbmc6ICdhc3NldHMvYXVkaW8vc2Z4X3dyb25nLndhdicsXG4gIHBvcHVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3B1cC53YXYnXG59O1xuXG5leHBvcnQgY2xhc3MgT2JzZXJ2YXRvcnlBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNTUsXG4gICAgICBtdXRlZDogaW5pdGlhbE11dGVkLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdleG9tb29uX2h1bnRlcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1XG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZChUUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIHByZWxvYWQgZmFpbHVyZXMgaW4gaGVhZGxlc3MvcmVzdHJpY3RlZCBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KHNmeDogJ3RpY2snIHwgJ21hcmsnIHwgJ2ZpbHRlcicgfCAnc2hvdWxkZXInIHwgJ2NvbmZpcm0nIHwgJ3dyb25nJyB8ICdwb3B1cCcpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KHNmeCwgeyBqaXR0ZXI6IHNmeCA9PT0gJ3RpY2snID8gMC4wNCA6IDAuMDIgfSk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5zZXRNdXRlZChtdXRlZCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEFub21hbHlGZWF0dXJlLFxuICBDYXNlUmVzdWx0LFxuICBFcG9jaEFuYWx5c2lzLFxuICBFcG9jaERhdGEsXG4gIFNpbmVGaXRSZXN1bHQsXG4gIFN0YXJTeXN0ZW1DYXNlLFxuICBWZXJkaWN0VHlwZVxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTGlnaHRDdXJ2ZVBvaW50IHtcbiAgdGltZUhvdXJzOiBudW1iZXI7XG4gIGZsdXg6IG51bWJlcjtcbiAgY2xlYW5GbHV4OiBudW1iZXI7XG59XG5cbmZ1bmN0aW9uIG11bGJlcnJ5MzIoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IGEgPSBzZWVkID4+PiAwO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIGEgfD0gMDtcbiAgICBhID0gKGEgKyAweDZkMmI3OWY1KSB8IDA7XG4gICAgbGV0IHQgPSBNYXRoLmltdWwoYSBeIChhID4+PiAxNSksIDEgfCBhKTtcbiAgICB0ID0gKHQgKyBNYXRoLmltdWwodCBeICh0ID4+PiA3KSwgNjEgfCB0KSkgXiB0O1xuICAgIHJldHVybiAoKHQgXiAodCA+Pj4gMTQpKSA+Pj4gMCkgLyA0Mjk0OTY3Mjk2O1xuICB9O1xufVxuXG4vKipcbiAqIFNtb290aCBsaW1iLWRhcmtlbmVkIFUtc2hhcGVkIHRyYW5zaXQgcHJvZmlsZSBjZW50ZXJlZCBhdCBgY2VudGVySG91cnNgLlxuICogUmV0dXJucyBmbHV4IGRpcCAoMCBvdXRzaWRlIHRyYW5zaXQsIG5lZ2F0aXZlIGluc2lkZSB0cmFuc2l0KS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlVHJhbnNpdERpcChcbiAgdGltZUhvdXJzOiBudW1iZXIsXG4gIGNlbnRlckhvdXJzOiBudW1iZXIsXG4gIGR1cmF0aW9uSG91cnM6IG51bWJlcixcbiAgZGVwdGg6IG51bWJlclxuKTogbnVtYmVyIHtcbiAgY29uc3QgaGFsZkR1ciA9IGR1cmF0aW9uSG91cnMgKiAwLjU7XG4gIGNvbnN0IGRpc3QgPSBNYXRoLmFicyh0aW1lSG91cnMgLSBjZW50ZXJIb3Vycyk7XG4gIGlmIChkaXN0ID49IGhhbGZEdXIpIHJldHVybiAwO1xuICBjb25zdCB1ID0gZGlzdCAvIGhhbGZEdXI7IC8vIDAgYXQgY2VudGVyLCAxIGF0IGluZ3Jlc3MvZWdyZXNzXG4gIC8vIEZsYXQtaXNoIGxpbWItZGFya2VuZWQgYm90dG9tIHdpdGggc21vb3RoIGluZ3Jlc3MvZWdyZXNzIHdhbGxzXG4gIGNvbnN0IGluZ3Jlc3NXaWR0aCA9IDAuMjI7XG4gIGlmICh1ID4gMSAtIGluZ3Jlc3NXaWR0aCkge1xuICAgIGNvbnN0IGsgPSAoMSAtIHUpIC8gaW5ncmVzc1dpZHRoOyAvLyAwIGF0IGVkZ2UsIDEgYXQgc2hvdWxkZXJcbiAgICBjb25zdCBzbW9vdGggPSBrICogayAqICgzIC0gMiAqIGspO1xuICAgIHJldHVybiAtZGVwdGggKiAwLjg4ICogc21vb3RoO1xuICB9XG4gIC8vIFN1YnRsZSBxdWFkcmF0aWMgbGltYiBkYXJrZW5pbmcgYWNyb3NzIHRoZSBzdGVsbGFyIGRpc2tcbiAgY29uc3QgbGltYiA9IDEgLSAwLjEyICogKHUgKiB1KTtcbiAgcmV0dXJuIC1kZXB0aCAqIGxpbWI7XG59XG5cbi8qKlxuICogRXZhbHVhdGVzIGEgc2luZ2xlIEdhdXNzaWFuIGFub21hbHkgZmVhdHVyZSAoc3RhcnNwb3QgYnVtcC9kaXAgb3IgbW9vbiBzaG91bGRlciBkaXApLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVGZWF0dXJlKHRpbWVIb3VyczogbnVtYmVyLCBmZWF0dXJlOiBBbm9tYWx5RmVhdHVyZSk6IG51bWJlciB7XG4gIGNvbnN0IGR0ID0gKHRpbWVIb3VycyAtIGZlYXR1cmUudGltZUhvdXJzKSAvIGZlYXR1cmUud2lkdGhIb3VycztcbiAgcmV0dXJuIGZlYXR1cmUuZGVwdGggKiBNYXRoLmV4cCgtMC41ICogZHQgKiBkdCk7XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIHRoZSBwaG90b21ldHJpYyBsaWdodCBjdXJ2ZSBmb3IgYW4gZXBvY2guXG4gKiBNYXNrZWQgc3RhcnNwb3RzIGFyZSBzdXBwcmVzc2VkIGluIGBmbHV4YCBzbyB0aGUgcGxheWVyIHNlZXMgdGhlIGNsZWFuZWQgY3VydmUhXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUxpZ2h0Q3VydmUoXG4gIHN5czogU3RhclN5c3RlbUNhc2UsXG4gIGVwb2NoOiBFcG9jaERhdGEsXG4gIG1hc2tlZEZlYXR1cmVJZHM6IHN0cmluZ1tdID0gW10sXG4gIG51bVBvaW50cyA9IDE4MVxuKTogTGlnaHRDdXJ2ZVBvaW50W10ge1xuICBjb25zdCByYW5kID0gbXVsYmVycnkzMihlcG9jaC5ub2lzZVNlZWQgKiA3OTE5ICsgMTcpO1xuICBjb25zdCBwb2ludHM6IExpZ2h0Q3VydmVQb2ludFtdID0gW107XG4gIGNvbnN0IHRNaW4gPSAtNS4wO1xuICBjb25zdCB0TWF4ID0gNS4wO1xuICBjb25zdCBjZW50ZXJIb3VycyA9IGVwb2NoLnRydWVPQ01pbnV0ZXMgLyA2MDtcbiAgY29uc3QgbWFza2VkU2V0ID0gbmV3IFNldChtYXNrZWRGZWF0dXJlSWRzKTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IG51bVBvaW50czsgaSsrKSB7XG4gICAgY29uc3QgdGltZUhvdXJzID0gdE1pbiArIChpIC8gKG51bVBvaW50cyAtIDEpKSAqICh0TWF4IC0gdE1pbik7XG4gICAgY29uc3QgdHJhbnNpdERpcCA9IGV2YWx1YXRlVHJhbnNpdERpcChcbiAgICAgIHRpbWVIb3VycyxcbiAgICAgIGNlbnRlckhvdXJzLFxuICAgICAgc3lzLnRyYW5zaXREdXJhdGlvbkhvdXJzLFxuICAgICAgc3lzLnRyYW5zaXREZXB0aFxuICAgICk7XG5cbiAgICBsZXQgZmVhdHVyZURlbHRhID0gMDtcbiAgICBsZXQgY2xlYW5EZWx0YSA9IDA7XG4gICAgZm9yIChjb25zdCBmIG9mIGVwb2NoLmZlYXR1cmVzKSB7XG4gICAgICBjb25zdCB2YWwgPSBldmFsdWF0ZUZlYXR1cmUodGltZUhvdXJzLCBmKTtcbiAgICAgIGlmIChmLmtpbmQgPT09ICdzaG91bGRlcicpIHtcbiAgICAgICAgZmVhdHVyZURlbHRhICs9IHZhbDtcbiAgICAgICAgY2xlYW5EZWx0YSArPSB2YWw7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTdGFyc3BvdDogb25seSBpbmNsdWRlZCBpbiBvYnNlcnZlZCBmbHV4IGlmIE5PVCBtYXNrZWRcbiAgICAgICAgaWYgKCFtYXNrZWRTZXQuaGFzKGYuaWQpKSB7XG4gICAgICAgICAgZmVhdHVyZURlbHRhICs9IHZhbDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFwcHJveGltYXRlIEdhdXNzaWFuIHBob3RvbiBub2lzZSB2aWEgQm94LU11bGxlclxuICAgIGNvbnN0IHUxID0gTWF0aC5tYXgoMWUtNiwgcmFuZCgpKTtcbiAgICBjb25zdCB1MiA9IHJhbmQoKTtcbiAgICBjb25zdCB6ID0gTWF0aC5zcXJ0KC0yICogTWF0aC5sb2codTEpKSAqIE1hdGguY29zKDIgKiBNYXRoLlBJICogdTIpO1xuICAgIGNvbnN0IG5vaXNlID0geiAqIGVwb2NoLm5vaXNlTGV2ZWw7XG5cbiAgICBwb2ludHMucHVzaCh7XG4gICAgICB0aW1lSG91cnMsXG4gICAgICBmbHV4OiAxLjAgKyB0cmFuc2l0RGlwICsgZmVhdHVyZURlbHRhICsgbm9pc2UsXG4gICAgICBjbGVhbkZsdXg6IDEuMCArIHRyYW5zaXREaXAgKyBjbGVhbkRlbHRhXG4gICAgfSk7XG4gIH1cblxuICByZXR1cm4gcG9pbnRzO1xufVxuXG4vKipcbiAqIEZpdHMgYSBzaW51c29pZGFsIG1vZGVsIHkoZSkgPSBBKnNpbih3KmUpICsgQipjb3ModyplKSArIEMgdG8gbWFya2VkIE8tQyBwb2ludHNcbiAqIGFjcm9zcyBjYW5kaWRhdGUgcGVyaW9kcyBQIGluIFsyLjUsIDYuNV0gZXBvY2hzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZml0U2luZVdhdmUocG9pbnRzOiBBcnJheTx7IGVwb2NoOiBudW1iZXI7IG9jTWluOiBudW1iZXIgfT4pOiBTaW5lRml0UmVzdWx0IHtcbiAgaWYgKHBvaW50cy5sZW5ndGggPCAzKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiBmYWxzZSxcbiAgICAgIGFtcGxpdHVkZU1pbjogMCxcbiAgICAgIHBlcmlvZEVwb2NoczogNCxcbiAgICAgIHBoYXNlUmFkOiAwLFxuICAgICAgb2Zmc2V0TWluOiAwLFxuICAgICAgclNxdWFyZWQ6IDAsXG4gICAgICBybXNTY2F0dGVyTWluOiAwXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IG4gPSBwb2ludHMubGVuZ3RoO1xuICBjb25zdCBtZWFuWSA9IHBvaW50cy5yZWR1Y2UoKHMsIHApID0+IHMgKyBwLm9jTWluLCAwKSAvIG47XG4gIGNvbnN0IHNzVG90ID0gcG9pbnRzLnJlZHVjZSgocywgcCkgPT4gcyArIChwLm9jTWluIC0gbWVhblkpICoqIDIsIDApO1xuICBjb25zdCBybXNTY2F0dGVyTWluID0gTWF0aC5zcXJ0KHBvaW50cy5yZWR1Y2UoKHMsIHApID0+IHMgKyBwLm9jTWluICoqIDIsIDApIC8gbik7XG5cbiAgaWYgKHNzVG90IDwgMS41KSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHZhbGlkOiB0cnVlLFxuICAgICAgYW1wbGl0dWRlTWluOiAwLFxuICAgICAgcGVyaW9kRXBvY2hzOiA0LFxuICAgICAgcGhhc2VSYWQ6IDAsXG4gICAgICBvZmZzZXRNaW46IG1lYW5ZLFxuICAgICAgclNxdWFyZWQ6IDAsXG4gICAgICBybXNTY2F0dGVyTWluXG4gICAgfTtcbiAgfVxuXG4gIGxldCBiZXN0UjIgPSAtMTtcbiAgbGV0IGJlc3RBbXAgPSAwO1xuICBsZXQgYmVzdFBlcmlvZCA9IDQ7XG4gIGxldCBiZXN0UGhhc2UgPSAwO1xuICBsZXQgYmVzdE9mZnNldCA9IG1lYW5ZO1xuXG4gIGZvciAobGV0IHBlcmlvZCA9IDIuNjsgcGVyaW9kIDw9IDYuMjsgcGVyaW9kICs9IDAuMTUpIHtcbiAgICBjb25zdCB3ID0gKDIgKiBNYXRoLlBJKSAvIHBlcmlvZDtcbiAgICAvLyBTb2x2ZSAzeDMgbm9ybWFsIGVxdWF0aW9ucyBmb3IgW0EsIEIsIENdIHdoZXJlIHkgPSBBKnNpbiArIEIqY29zICsgQ1xuICAgIGxldCBzMTEgPSAwLCBzMTIgPSAwLCBzMTMgPSAwO1xuICAgIGxldCBzMjIgPSAwLCBzMjMgPSAwLCBzMzMgPSBuO1xuICAgIGxldCBiMSA9IDAsIGIyID0gMCwgYjMgPSAwO1xuXG4gICAgZm9yIChjb25zdCBwIG9mIHBvaW50cykge1xuICAgICAgY29uc3Qgc24gPSBNYXRoLnNpbih3ICogcC5lcG9jaCk7XG4gICAgICBjb25zdCBjcyA9IE1hdGguY29zKHcgKiBwLmVwb2NoKTtcbiAgICAgIHMxMSArPSBzbiAqIHNuO1xuICAgICAgczEyICs9IHNuICogY3M7XG4gICAgICBzMTMgKz0gc247XG4gICAgICBzMjIgKz0gY3MgKiBjcztcbiAgICAgIHMyMyArPSBjcztcbiAgICAgIGIxICs9IHNuICogcC5vY01pbjtcbiAgICAgIGIyICs9IGNzICogcC5vY01pbjtcbiAgICAgIGIzICs9IHAub2NNaW47XG4gICAgfVxuXG4gICAgY29uc3Qgc29sID0gc29sdmUzeDMoXG4gICAgICBbXG4gICAgICAgIFtzMTEgKyAxZS01LCBzMTIsIHMxM10sXG4gICAgICAgIFtzMTIsIHMyMiArIDFlLTUsIHMyM10sXG4gICAgICAgIFtzMTMsIHMyMywgczMzICsgMWUtNV1cbiAgICAgIF0sXG4gICAgICBbYjEsIGIyLCBiM11cbiAgICApO1xuICAgIGlmICghc29sKSBjb250aW51ZTtcblxuICAgIGNvbnN0IFtBLCBCLCBDXSA9IHNvbDtcbiAgICBsZXQgc3NSZXMgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiBwb2ludHMpIHtcbiAgICAgIGNvbnN0IHByZWQgPSBBICogTWF0aC5zaW4odyAqIHAuZXBvY2gpICsgQiAqIE1hdGguY29zKHcgKiBwLmVwb2NoKSArIEM7XG4gICAgICBzc1JlcyArPSAocC5vY01pbiAtIHByZWQpICoqIDI7XG4gICAgfVxuXG4gICAgY29uc3QgYW1wID0gTWF0aC5oeXBvdChBLCBCKTtcbiAgICAvLyBQZW5hbGl6ZSBhYnN1cmRseSBsYXJnZSB1bnBoeXNpY2FsIGZpdHMgd2hlbiBmZXcgcG9pbnRzIGV4aXN0XG4gICAgaWYgKGFtcCA+IDI4KSBjb250aW51ZTtcblxuICAgIGNvbnN0IHIyID0gTWF0aC5tYXgoMCwgMSAtIHNzUmVzIC8gc3NUb3QpO1xuICAgIGlmIChyMiA+IGJlc3RSMikge1xuICAgICAgYmVzdFIyID0gcjI7XG4gICAgICBiZXN0QW1wID0gYW1wO1xuICAgICAgYmVzdFBlcmlvZCA9IHBlcmlvZDtcbiAgICAgIGJlc3RQaGFzZSA9IE1hdGguYXRhbjIoQiwgQSk7XG4gICAgICBiZXN0T2Zmc2V0ID0gQztcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHZhbGlkOiB0cnVlLFxuICAgIGFtcGxpdHVkZU1pbjogYmVzdEFtcCxcbiAgICBwZXJpb2RFcG9jaHM6IGJlc3RQZXJpb2QsXG4gICAgcGhhc2VSYWQ6IGJlc3RQaGFzZSxcbiAgICBvZmZzZXRNaW46IGJlc3RPZmZzZXQsXG4gICAgclNxdWFyZWQ6IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGJlc3RSMikpLFxuICAgIHJtc1NjYXR0ZXJNaW5cbiAgfTtcbn1cblxuZnVuY3Rpb24gc29sdmUzeDMobTogbnVtYmVyW11bXSwgYjogbnVtYmVyW10pOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0gfCBudWxsIHtcbiAgY29uc3QgYSA9IFtcbiAgICBbbVswXVswXSwgbVswXVsxXSwgbVswXVsyXSwgYlswXV0sXG4gICAgW21bMV1bMF0sIG1bMV1bMV0sIG1bMV1bMl0sIGJbMV1dLFxuICAgIFttWzJdWzBdLCBtWzJdWzFdLCBtWzJdWzJdLCBiWzJdXVxuICBdO1xuXG4gIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IDM7IGNvbCsrKSB7XG4gICAgbGV0IHBpdm90ID0gY29sO1xuICAgIGZvciAobGV0IHJvdyA9IGNvbCArIDE7IHJvdyA8IDM7IHJvdysrKSB7XG4gICAgICBpZiAoTWF0aC5hYnMoYVtyb3ddW2NvbF0pID4gTWF0aC5hYnMoYVtwaXZvdF1bY29sXSkpIHBpdm90ID0gcm93O1xuICAgIH1cbiAgICBpZiAoTWF0aC5hYnMoYVtwaXZvdF1bY29sXSkgPCAxZS05KSByZXR1cm4gbnVsbDtcbiAgICBbYVtjb2xdLCBhW3Bpdm90XV0gPSBbYVtwaXZvdF0sIGFbY29sXV07XG5cbiAgICBjb25zdCBkaXYgPSBhW2NvbF1bY29sXTtcbiAgICBmb3IgKGxldCBqID0gY29sOyBqIDwgNDsgaisrKSBhW2NvbF1bal0gLz0gZGl2O1xuXG4gICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgMzsgcm93KyspIHtcbiAgICAgIGlmIChyb3cgPT09IGNvbCkgY29udGludWU7XG4gICAgICBjb25zdCBmYWN0b3IgPSBhW3Jvd11bY29sXTtcbiAgICAgIGZvciAobGV0IGogPSBjb2w7IGogPCA0OyBqKyspIHtcbiAgICAgICAgYVtyb3ddW2pdIC09IGZhY3RvciAqIGFbY29sXVtqXTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIFthWzBdWzNdLCBhWzFdWzNdLCBhWzJdWzNdXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlQ2FzZVZlcmRpY3QoXG4gIHN5czogU3RhclN5c3RlbUNhc2UsXG4gIHZlcmRpY3Q6IFZlcmRpY3RUeXBlLFxuICBhbmFseXNlczogUmVjb3JkPG51bWJlciwgRXBvY2hBbmFseXNpcz5cbik6IENhc2VSZXN1bHQge1xuICBjb25zdCBjb3JyZWN0ID0gdmVyZGljdCA9PT0gc3lzLmNvcnJlY3RWZXJkaWN0O1xuICBjb25zdCB2ZXJkaWN0UG9pbnRzID0gY29ycmVjdCA/IDUwMCA6IDA7XG5cbiAgbGV0IHRvdGFsRXJyID0gMDtcbiAgbGV0IG1hcmtlZENvdW50ID0gMDtcbiAgbGV0IHN0YXJzcG90c1RvdGFsID0gMDtcbiAgbGV0IHN0YXJzcG90c0ZvdW5kID0gMDtcbiAgbGV0IHNob3VsZGVyc1RvdGFsID0gMDtcbiAgbGV0IHNob3VsZGVyc0ZvdW5kID0gMDtcblxuICBmb3IgKGNvbnN0IGVwIG9mIHN5cy5lcG9jaHMpIHtcbiAgICBjb25zdCBhbiA9IGFuYWx5c2VzW2VwLmVwb2NoSW5kZXhdO1xuICAgIGlmIChhbiAmJiBhbi5tYXJrZWRPQ01pbnV0ZXMgIT09IG51bGwpIHtcbiAgICAgIG1hcmtlZENvdW50Kys7XG4gICAgICB0b3RhbEVyciArPSBNYXRoLmFicyhhbi5tYXJrZWRPQ01pbnV0ZXMgLSBlcC50cnVlT0NNaW51dGVzKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBmIG9mIGVwLmZlYXR1cmVzKSB7XG4gICAgICBpZiAoZi5raW5kID09PSAnc3RhcnNwb3QnKSB7XG4gICAgICAgIHN0YXJzcG90c1RvdGFsKys7XG4gICAgICAgIGlmIChhbj8ubWFza2VkRmVhdHVyZUlkcy5pbmNsdWRlcyhmLmlkKSkgc3RhcnNwb3RzRm91bmQrKztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNob3VsZGVyc1RvdGFsKys7XG4gICAgICAgIGlmIChhbj8udGFnZ2VkU2hvdWxkZXJJZHMuaW5jbHVkZXMoZi5pZCkpIHNob3VsZGVyc0ZvdW5kKys7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYXZnVGltaW5nRXJyb3JNaW4gPSBtYXJrZWRDb3VudCA+IDAgPyB0b3RhbEVyciAvIG1hcmtlZENvdW50IDogMjU7XG4gIGNvbnN0IGNvdmVyYWdlUmF0aW8gPSBtYXJrZWRDb3VudCAvIHN5cy5lcG9jaHMubGVuZ3RoO1xuICAvLyBQcmVjaXNpb24gc2NvcmU6IGZ1bGwgMzAwIGlmIGFsbCA2IG1hcmtlZCB3aXRoaW4gPD0gMy41IG1pbiBhdmVyYWdlIGVycm9yXG4gIGNvbnN0IGFjY3VyYWN5RmFjdG9yID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgMSAtIE1hdGgubWF4KDAsIGF2Z1RpbWluZ0Vycm9yTWluIC0gMi41KSAvIDE0KSk7XG4gIGNvbnN0IHRpbWluZ1BvaW50cyA9IE1hdGgucm91bmQoMzAwICogY292ZXJhZ2VSYXRpbyAqIGFjY3VyYWN5RmFjdG9yKTtcblxuICBjb25zdCB0b3RhbEZlYXR1cmVzID0gc3RhcnNwb3RzVG90YWwgKyBzaG91bGRlcnNUb3RhbDtcbiAgY29uc3QgZm91bmRGZWF0dXJlcyA9IHN0YXJzcG90c0ZvdW5kICsgc2hvdWxkZXJzRm91bmQ7XG4gIGNvbnN0IGZlYXR1cmVQb2ludHMgPVxuICAgIHRvdGFsRmVhdHVyZXMgPiAwID8gTWF0aC5yb3VuZCgyMDAgKiAoZm91bmRGZWF0dXJlcyAvIHRvdGFsRmVhdHVyZXMpKSA6IE1hdGgucm91bmQoMjAwICogY292ZXJhZ2VSYXRpbyk7XG5cbiAgY29uc3Qgc2NvcmUgPSB2ZXJkaWN0UG9pbnRzICsgdGltaW5nUG9pbnRzICsgZmVhdHVyZVBvaW50cztcblxuICByZXR1cm4ge1xuICAgIGNhc2VJZDogc3lzLmlkLFxuICAgIHZlcmRpY3QsXG4gICAgY29ycmVjdCxcbiAgICBzY29yZSxcbiAgICB2ZXJkaWN0UG9pbnRzLFxuICAgIHRpbWluZ1BvaW50cyxcbiAgICBmZWF0dXJlUG9pbnRzLFxuICAgIGF2Z1RpbWluZ0Vycm9yTWluOiBNYXRoLnJvdW5kKGF2Z1RpbWluZ0Vycm9yTWluICogMTApIC8gMTAsXG4gICAgc3RhcnNwb3RzRm91bmQsXG4gICAgc3RhcnNwb3RzVG90YWwsXG4gICAgc2hvdWxkZXJzRm91bmQsXG4gICAgc2hvdWxkZXJzVG90YWxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnZXhvbW9vbl9odW50ZXJfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb21wbGV0ZWRDYXNlczoge30sXG4gIHRvdGFsU2NvcmU6IDAsXG4gIHNlZW5Db25jZXB0czogW10sXG4gIHR1dG9yaWFsQ29tcGxldGVkOiBmYWxzZSxcbiAgbXV0ZWQ6IGZhbHNlXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCBjb21wbGV0ZWRDYXNlczogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICBpZiAocmF3LmNvbXBsZXRlZENhc2VzICYmIHR5cGVvZiByYXcuY29tcGxldGVkQ2FzZXMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMocmF3LmNvbXBsZXRlZENhc2VzKSkge1xuICAgICAgaWYgKHR5cGVvZiB2ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodikgJiYgdiA+PSAwKSB7XG4gICAgICAgIGNvbXBsZXRlZENhc2VzW2tdID0gTWF0aC5yb3VuZCh2KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgY29uc3QgdG90YWxTY29yZSA9IE9iamVjdC52YWx1ZXMoY29tcGxldGVkQ2FzZXMpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29tcGxldGVkQ2FzZXMsXG4gICAgdG90YWxTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbFNjb3JlKSA/IE1hdGgubWF4KHRvdGFsU2NvcmUsIHJhdy50b3RhbFNjb3JlIGFzIG51bWJlcikgOiB0b3RhbFNjb3JlLFxuICAgIHNlZW5Db25jZXB0czogQXJyYXkuaXNBcnJheShyYXcuc2VlbkNvbmNlcHRzKSA/IHJhdy5zZWVuQ29uY2VwdHMuZmlsdGVyKChzKSA9PiB0eXBlb2YgcyA9PT0gJ3N0cmluZycpIDogW10sXG4gICAgdHV0b3JpYWxDb21wbGV0ZWQ6IEJvb2xlYW4ocmF3LnR1dG9yaWFsQ29tcGxldGVkKSxcbiAgICBtdXRlZDogQm9vbGVhbihyYXcubXV0ZWQpXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBnZXRTbmFwc2hvdCgpLCB7IGludGVydmFsTXM6IDEyMDAwLCBrZXk6IFNBVkVfS0VZIH0pO1xufVxuIiwgImltcG9ydCB7IENBU0VTLCBDT05DRVBUX1BPUFVQUywgR0xPU1NBUllfRU5UUklFUywgZ2V0UmFua0ZvclNjb3JlIH0gZnJvbSAnLi9kYXRhL2Nhc2VzJztcbmltcG9ydCB7XG4gIGNvbXB1dGVMaWdodEN1cnZlTGF5b3V0LFxuICByZW5kZXJMaWdodEN1cnZlLFxuICB4VG9UaW1lLFxuICB0eXBlIExpZ2h0Q3VydmVMYXlvdXRcbn0gZnJvbSAnLi9yZW5kZXIvbGlnaHRDdXJ2ZUNhbnZhcyc7XG5pbXBvcnQgeyBsb2FkT3JiaXRhbFNwcml0ZXMsIHJlbmRlck9yYml0YWxWaWV3IH0gZnJvbSAnLi9yZW5kZXIvb3JiaXRhbENhbnZhcyc7XG5pbXBvcnQgeyByZW5kZXJPQ1JhZGFyUGxvdCB9IGZyb20gJy4vcmVuZGVyL3JhZGFyQ2FudmFzJztcbmltcG9ydCB7IE9ic2VydmF0b3J5QXVkaW8gfSBmcm9tICcuL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHtcbiAgZXZhbHVhdGVDYXNlVmVyZGljdCxcbiAgZml0U2luZVdhdmUsXG4gIGdlbmVyYXRlTGlnaHRDdXJ2ZSxcbiAgdHlwZSBMaWdodEN1cnZlUG9pbnRcbn0gZnJvbSAnLi9zeXN0ZW1zL3NpbXVsYXRpb24nO1xuaW1wb3J0IHsgYmluZEF1dG9TYXZlLCBERUZBVUxUX1NBVkUsIGh5ZHJhdGVTYXZlLCBwZXJzaXN0U2F2ZSB9IGZyb20gJy4vc3lzdGVtcy9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHtcbiAgQ2FzZVJlc3VsdCxcbiAgRXBvY2hBbmFseXNpcyxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlbk1vZGUsXG4gIFN0YXJTeXN0ZW1DYXNlLFxuICBUb29sTW9kZSxcbiAgVmVyZGljdFR5cGVcbn0gZnJvbSAnLi90eXBlcyc7XG5cbi8vIC0tLS0tLS0tLS0gRE9NIEVMRU1FTlRTIC0tLS0tLS0tLS1cbmNvbnN0IGVsID0gPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQgPT4gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpIGFzIFQ7XG5cbmNvbnN0IHRpdGxlU2NyZWVuID0gZWw8SFRNTERpdkVsZW1lbnQ+KCd0aXRsZS1zY3JlZW4nKTtcbmNvbnN0IHRpdGxlQ2FudmFzID0gZWw8SFRNTENhbnZhc0VsZW1lbnQ+KCd0aXRsZS1jYW52YXMnKTtcbmNvbnN0IHdvcmtzcGFjZSA9IGVsPEhUTUxEaXZFbGVtZW50Pignd29ya3NwYWNlJyk7XG5cbmNvbnN0IGxjQ2FudmFzID0gZWw8SFRNTENhbnZhc0VsZW1lbnQ+KCdsYy1jYW52YXMnKTtcbmNvbnN0IG9yYml0YWxDYW52YXMgPSBlbDxIVE1MQ2FudmFzRWxlbWVudD4oJ29yYml0YWwtY2FudmFzJyk7XG5jb25zdCByYWRhckNhbnZhcyA9IGVsPEhUTUxDYW52YXNFbGVtZW50PigncmFkYXItY2FudmFzJyk7XG5cbmNvbnN0IGh1ZENhc2VQaWxsID0gZWw8SFRNTFNwYW5FbGVtZW50PignaHVkLWNhc2UtcGlsbCcpO1xuY29uc3QgaHVkU3lzTmFtZSA9IGVsPEhUTUxEaXZFbGVtZW50PignaHVkLXN5cy1uYW1lJyk7XG5jb25zdCBodWRTeXNNZXRhID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdodWQtc3lzLW1ldGEnKTtcbmNvbnN0IGh1ZFJhbmsgPSBlbDxIVE1MRWxlbWVudD4oJ2h1ZC1yYW5rJyk7XG5jb25zdCBodWRTY29yZSA9IGVsPEhUTUxFbGVtZW50PignaHVkLXNjb3JlJyk7XG5jb25zdCBlcG9jaFN0cmlwID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdlcG9jaC1zdHJpcCcpO1xuY29uc3QgbGNUb2FzdCA9IGVsPEhUTUxEaXZFbGVtZW50PignbGMtdG9hc3QnKTtcbmNvbnN0IHZlcmRpY3RQcm9ncmVzcyA9IGVsPEhUTUxTcGFuRWxlbWVudD4oJ3ZlcmRpY3QtcHJvZ3Jlc3MnKTtcblxuY29uc3QgdHV0b3JpYWxCYXIgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ3R1dG9yaWFsLWJhcicpO1xuY29uc3QgdHV0U3RlcEJhZGdlID0gZWw8SFRNTFNwYW5FbGVtZW50PigndHV0LXN0ZXAtYmFkZ2UnKTtcbmNvbnN0IHR1dFN0ZXBNc2cgPSBlbDxIVE1MU3BhbkVsZW1lbnQ+KCd0dXQtc3RlcC1tc2cnKTtcblxuY29uc3QgYnRuU3RhcnQgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydCcpO1xuY29uc3QgYnRuVGl0bGVHdWlkZSA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXRpdGxlLWd1aWRlJyk7XG5jb25zdCBidG5DYXNlcyA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWNhc2VzJyk7XG5jb25zdCBidG5HdWlkZSA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWd1aWRlJyk7XG5jb25zdCBidG5NdXRlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbXV0ZScpO1xuY29uc3QgYnRuVHV0U2tpcCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXR1dC1za2lwJyk7XG5cbmNvbnN0IHRvb2xNaWRwb2ludCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PigndG9vbC1taWRwb2ludCcpO1xuY29uc3QgdG9vbFN0YXJzcG90ID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCd0b29sLXN0YXJzcG90Jyk7XG5jb25zdCB0b29sU2hvdWxkZXIgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ3Rvb2wtc2hvdWxkZXInKTtcbmNvbnN0IGJ0blpvb20gPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi16b29tJyk7XG5jb25zdCBidG5SZWZsaW5lID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVmbGluZScpO1xuXG5jb25zdCByaWdodENvbCA9IGVsPEhUTUxFbGVtZW50PigncmlnaHQtY29sJyk7XG5jb25zdCB0YWJSYWRhciA9IGVsPEhUTUxCdXR0b25FbGVtZW50PigndGFiLXJhZGFyJyk7XG5jb25zdCB0YWJPcmJpdGFsID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCd0YWItb3JiaXRhbCcpO1xuXG5jb25zdCBidG5WZXJkaWN0TW9vbiA9IGVsPEhUTUxCdXR0b25FbGVtZW50PigndmVyZGljdC1leG9tb29uJyk7XG5jb25zdCBidG5WZXJkaWN0U3BvdCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PigndmVyZGljdC1zdGFyc3BvdCcpO1xuY29uc3QgYnRuVmVyZGljdE5vbmUgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ3ZlcmRpY3Qtbm9uZScpO1xuXG5jb25zdCBjb25jZXB0TW9kYWwgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2NvbmNlcHQtbW9kYWwnKTtcbmNvbnN0IGNvbmNlcHRCYWRnZSA9IGVsPEhUTUxEaXZFbGVtZW50PignY29uY2VwdC1iYWRnZScpO1xuY29uc3QgY29uY2VwdFRpdGxlID0gZWw8SFRNTEhlYWRpbmdFbGVtZW50PignY29uY2VwdC10aXRsZScpO1xuY29uc3QgY29uY2VwdEJvZHkgPSBlbDxIVE1MUGFyYWdyYXBoRWxlbWVudD4oJ2NvbmNlcHQtYm9keScpO1xuY29uc3QgY29uY2VwdFRpcCA9IGVsPEhUTUxEaXZFbGVtZW50PignY29uY2VwdC10aXAnKTtcbmNvbnN0IGJ0bkNvbmNlcHRPayA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWNvbmNlcHQtb2snKTtcblxuY29uc3QgZGVicmllZk1vZGFsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdkZWJyaWVmLW1vZGFsJyk7XG5jb25zdCBkZWJyaWVmQmFkZ2UgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2RlYnJpZWYtYmFkZ2UnKTtcbmNvbnN0IGRlYnJpZWZUaXRsZSA9IGVsPEhUTUxIZWFkaW5nRWxlbWVudD4oJ2RlYnJpZWYtdGl0bGUnKTtcbmNvbnN0IGRlYnJpZWZNb29uQmFubmVyID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdkZWJyaWVmLW1vb24tYmFubmVyJyk7XG5jb25zdCBkZWJyaWVmU3VtbWFyeSA9IGVsPEhUTUxQYXJhZ3JhcGhFbGVtZW50PignZGVicmllZi1zdW1tYXJ5Jyk7XG5jb25zdCBkZWJyaWVmUHRzVmVyZGljdCA9IGVsPEhUTUxEaXZFbGVtZW50PignZGVicmllZi1wdHMtdmVyZGljdCcpO1xuY29uc3QgZGVicmllZlB0c1RpbWluZyA9IGVsPEhUTUxEaXZFbGVtZW50PignZGVicmllZi1wdHMtdGltaW5nJyk7XG5jb25zdCBkZWJyaWVmUHRzRmVhdHVyZXMgPSBlbDxIVE1MRGl2RWxlbWVudD4oJ2RlYnJpZWYtcHRzLWZlYXR1cmVzJyk7XG5jb25zdCBkZWJyaWVmU2NpZW5jZSA9IGVsPEhUTUxEaXZFbGVtZW50PignZGVicmllZi1zY2llbmNlJyk7XG5jb25zdCBidG5EZWJyaWVmUmV0cnkgPSBlbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1kZWJyaWVmLXJldHJ5Jyk7XG5jb25zdCBidG5EZWJyaWVmTmV4dCA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWRlYnJpZWYtbmV4dCcpO1xuXG5jb25zdCBnbG9zc2FyeU1vZGFsID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdnbG9zc2FyeS1tb2RhbCcpO1xuY29uc3QgZ2xvc3NhcnlMaXN0ID0gZWw8SFRNTERpdkVsZW1lbnQ+KCdnbG9zc2FyeS1saXN0Jyk7XG5jb25zdCBidG5HbG9zc2FyeUNsb3NlID0gZWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZ2xvc3NhcnktY2xvc2UnKTtcblxuY29uc3QgY2FzZXNNb2RhbCA9IGVsPEhUTUxEaXZFbGVtZW50PignY2FzZXMtbW9kYWwnKTtcbmNvbnN0IGNhc2VzTGlzdCA9IGVsPEhUTUxEaXZFbGVtZW50PignY2FzZXMtbGlzdCcpO1xuY29uc3QgYnRuQ2FzZXNDbG9zZSA9IGVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWNhc2VzLWNsb3NlJyk7XG5cbi8vIC0tLS0tLS0tLS0gR0FNRSBTVEFURSAtLS0tLS0tLS0tXG5sZXQgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbmxldCBwYXVzZWQgPSBmYWxzZTtcbmxldCB0aW1lU2VjID0gMDtcbmxldCBzYXZlRGF0YTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbmxldCBjYXNlSW5kZXggPSAwO1xubGV0IGN1cnJlbnRFcG9jaEluZGV4ID0gMTsgLy8gMS4uNlxubGV0IHRvb2xNb2RlOiBUb29sTW9kZSA9ICdtaWRwb2ludCc7XG5sZXQgc2hvdWxkZXJab29tID0gZmFsc2U7XG5sZXQgc2hvd1JlZkxpbmUgPSB0cnVlO1xubGV0IGhvdmVyVGltZUhvdXJzOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbmxldCByZXZlYWxNb29uSW5PcmJpdGFsID0gZmFsc2U7XG5sZXQgdHV0b3JpYWxTdGVwID0gMDsgLy8gMCA9IGluYWN0aXZlLCAxLi41ID0gYWN0aXZlIHN0ZXBzIG9uIENhc2UgMVxubGV0IHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xubGV0IGxhc3RMY0xheW91dDogTGlnaHRDdXJ2ZUxheW91dCB8IG51bGwgPSBudWxsO1xuXG4vLyBQZXItY2FzZSBlcG9jaCBhbmFseXNlczogYW5hbHlzZXNCeUNhc2VbY2FzZUlkXVtlcG9jaEluZGV4XVxuY29uc3QgYW5hbHlzZXNCeUNhc2U6IFJlY29yZDxzdHJpbmcsIFJlY29yZDxudW1iZXIsIEVwb2NoQW5hbHlzaXM+PiA9IHt9O1xubGV0IGNhY2hlZEN1cnZlOiBMaWdodEN1cnZlUG9pbnRbXSA9IFtdO1xuXG5jb25zdCBzcHJpdGVzID0gbG9hZE9yYml0YWxTcHJpdGVzKCk7XG5jb25zdCBhdWRpbyA9IG5ldyBPYnNlcnZhdG9yeUF1ZGlvKGZhbHNlKTtcblxuY29uc3QgaXNDb2Fyc2VQb2ludGVyID0gKCkgPT5cbiAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm1hdGNoTWVkaWEgJiYgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuZnVuY3Rpb24gY3VycmVudENhc2UoKTogU3RhclN5c3RlbUNhc2Uge1xuICByZXR1cm4gQ0FTRVNbY2FzZUluZGV4XSA/PyBDQVNFU1swXTtcbn1cblxuZnVuY3Rpb24gZ2V0Q2FzZUFuYWx5c2VzKHN5czogU3RhclN5c3RlbUNhc2UpOiBSZWNvcmQ8bnVtYmVyLCBFcG9jaEFuYWx5c2lzPiB7XG4gIGlmICghYW5hbHlzZXNCeUNhc2Vbc3lzLmlkXSkge1xuICAgIGNvbnN0IG1hcDogUmVjb3JkPG51bWJlciwgRXBvY2hBbmFseXNpcz4gPSB7fTtcbiAgICBmb3IgKGNvbnN0IGVwIG9mIHN5cy5lcG9jaHMpIHtcbiAgICAgIG1hcFtlcC5lcG9jaEluZGV4XSA9IHtcbiAgICAgICAgbWFya2VkT0NNaW51dGVzOiBudWxsLFxuICAgICAgICBtYXNrZWRGZWF0dXJlSWRzOiBbXSxcbiAgICAgICAgdGFnZ2VkU2hvdWxkZXJJZHM6IFtdXG4gICAgICB9O1xuICAgIH1cbiAgICBhbmFseXNlc0J5Q2FzZVtzeXMuaWRdID0gbWFwO1xuICB9XG4gIHJldHVybiBhbmFseXNlc0J5Q2FzZVtzeXMuaWRdO1xufVxuXG5mdW5jdGlvbiBjdXJyZW50RXBvY2hEYXRhKCkge1xuICBjb25zdCBzeXMgPSBjdXJyZW50Q2FzZSgpO1xuICByZXR1cm4gc3lzLmVwb2Nocy5maW5kKChlKSA9PiBlLmVwb2NoSW5kZXggPT09IGN1cnJlbnRFcG9jaEluZGV4KSA/PyBzeXMuZXBvY2hzWzBdO1xufVxuXG5mdW5jdGlvbiBjdXJyZW50RXBvY2hBbmFseXNpcygpOiBFcG9jaEFuYWx5c2lzIHtcbiAgY29uc3Qgc3lzID0gY3VycmVudENhc2UoKTtcbiAgcmV0dXJuIGdldENhc2VBbmFseXNlcyhzeXMpW2N1cnJlbnRFcG9jaEluZGV4XTtcbn1cblxuZnVuY3Rpb24gcmVidWlsZEN1cnZlKCk6IHZvaWQge1xuICBjb25zdCBzeXMgPSBjdXJyZW50Q2FzZSgpO1xuICBjb25zdCBlcCA9IGN1cnJlbnRFcG9jaERhdGEoKTtcbiAgY29uc3QgYW4gPSBjdXJyZW50RXBvY2hBbmFseXNpcygpO1xuICBjYWNoZWRDdXJ2ZSA9IGdlbmVyYXRlTGlnaHRDdXJ2ZShzeXMsIGVwLCBhbi5tYXNrZWRGZWF0dXJlSWRzKTtcbn1cblxuLy8gLS0tLS0tLS0tLSBVSSBTWU5DIC0tLS0tLS0tLS1cbmZ1bmN0aW9uIHNob3dUb2FzdChtc2c6IHN0cmluZywgZHVyYXRpb25NcyA9IDI0MDApOiB2b2lkIHtcbiAgbGNUb2FzdC50ZXh0Q29udGVudCA9IG1zZztcbiAgbGNUb2FzdC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gIGlmICh0b2FzdFRpbWVyICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRvYXN0VGltZXIpO1xuICB0b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgIGxjVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRvYXN0VGltZXIgPSBudWxsO1xuICB9LCBkdXJhdGlvbk1zKTtcbn1cblxuZnVuY3Rpb24gdXBkYXRlSHVkKCk6IHZvaWQge1xuICBjb25zdCBzeXMgPSBjdXJyZW50Q2FzZSgpO1xuICBodWRDYXNlUGlsbC50ZXh0Q29udGVudCA9IGBDQVNFICR7c3lzLmNhc2VOdW1iZXJ9LyR7Q0FTRVMubGVuZ3RofWA7XG4gIGh1ZFN5c05hbWUudGV4dENvbnRlbnQgPSBzeXMubmFtZTtcbiAgaHVkU3lzTWV0YS50ZXh0Q29udGVudCA9IGAke3N5cy5zZWN0b3J9IFx1MjAyMiAke3N5cy5zdGFyVHlwZX1gO1xuICBodWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzYXZlRGF0YS50b3RhbFNjb3JlKTtcbiAgaHVkUmFuay50ZXh0Q29udGVudCA9IGdldFJhbmtGb3JTY29yZShzYXZlRGF0YS50b3RhbFNjb3JlKTtcbiAgYnRuTXV0ZS50ZXh0Q29udGVudCA9IGF1ZGlvLmlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuXG4gIC8vIEVwb2NoIGJ1dHRvbnNcbiAgY29uc3QgYW5hbHlzZXMgPSBnZXRDYXNlQW5hbHlzZXMoc3lzKTtcbiAgbGV0IG1hcmtlZENvdW50ID0gMDtcbiAgZXBvY2hTdHJpcC5pbm5lckhUTUwgPSAnJztcbiAgZm9yIChjb25zdCBlcCBvZiBzeXMuZXBvY2hzKSB7XG4gICAgY29uc3QgYW4gPSBhbmFseXNlc1tlcC5lcG9jaEluZGV4XTtcbiAgICBjb25zdCBpc01hcmtlZCA9IGFuLm1hcmtlZE9DTWludXRlcyAhPT0gbnVsbDtcbiAgICBpZiAoaXNNYXJrZWQpIG1hcmtlZENvdW50Kys7XG4gICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICBidG4uY2xhc3NOYW1lID0gYGVwb2NoLWJ0biR7ZXAuZXBvY2hJbmRleCA9PT0gY3VycmVudEVwb2NoSW5kZXggPyAnIGFjdGl2ZScgOiAnJ30ke2lzTWFya2VkID8gJyBtYXJrZWQnIDogJyd9YDtcbiAgICBidG4uaW5uZXJIVE1MID0gYEUke2VwLmVwb2NoSW5kZXh9PHNwYW4gY2xhc3M9XCJlcG9jaC1kb3RcIj48L3NwYW4+YDtcbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzZWxlY3RFcG9jaChlcC5lcG9jaEluZGV4KSk7XG4gICAgZXBvY2hTdHJpcC5hcHBlbmRDaGlsZChidG4pO1xuICB9XG4gIHZlcmRpY3RQcm9ncmVzcy50ZXh0Q29udGVudCA9IGAke21hcmtlZENvdW50fS8ke3N5cy5lcG9jaHMubGVuZ3RofSBFUE9DSFNgO1xuXG4gIC8vIFRvb2wgYWN0aXZlIHN0eWxlc1xuICB0b29sTWlkcG9pbnQuY2xhc3NOYW1lID0gYHRvb2wtYnRuJHt0b29sTW9kZSA9PT0gJ21pZHBvaW50JyA/ICcgYWN0aXZlLWN5YW4nIDogJyd9YDtcbiAgdG9vbFN0YXJzcG90LmNsYXNzTmFtZSA9IGB0b29sLWJ0biR7dG9vbE1vZGUgPT09ICdzdGFyc3BvdCcgPyAnIGFjdGl2ZS1hbWJlcicgOiAnJ31gO1xuICB0b29sU2hvdWxkZXIuY2xhc3NOYW1lID0gYHRvb2wtYnRuJHt0b29sTW9kZSA9PT0gJ3Nob3VsZGVyJyA/ICcgYWN0aXZlLWVtZXJhbGQnIDogJyd9YDtcbiAgYnRuWm9vbS5jbGFzc05hbWUgPSBgdG9vbC1idG4ke3Nob3VsZGVyWm9vbSA/ICcgYWN0aXZlLWVtZXJhbGQnIDogJyd9YDtcbiAgYnRuUmVmbGluZS5jbGFzc05hbWUgPSBgdG9vbC1idG4ke3Nob3dSZWZMaW5lID8gJyBhY3RpdmUtYW1iZXInIDogJyd9YDtcblxuICB1cGRhdGVUdXRvcmlhbEJhbm5lcigpO1xufVxuXG5mdW5jdGlvbiB1cGRhdGVUdXRvcmlhbEJhbm5lcigpOiB2b2lkIHtcbiAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHR1dG9yaWFsU3RlcCA8PSAwIHx8IGNhc2VJbmRleCAhPT0gMCkge1xuICAgIHR1dG9yaWFsQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHJldHVybjtcbiAgfVxuICB0dXRvcmlhbEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgY29uc3QgdmVyYiA9IGlzQ29hcnNlUG9pbnRlcigpID8gJ1RhcCcgOiAnQ2xpY2snO1xuICB0dXRTdGVwQmFkZ2UudGV4dENvbnRlbnQgPSBgVFVUT1JJQUwgJHt0dXRvcmlhbFN0ZXB9LzVgO1xuICBjb25zdCBzdGVwczogUmVjb3JkPG51bWJlciwgc3RyaW5nPiA9IHtcbiAgICAxOiBgJHt2ZXJifSB0aGUgYm90dG9tIGNlbnRlciBvZiB0aGUgZGVlcCBVLXNoYXBlZCBkaXAgb24gRXBvY2ggMSB0byBtYXJrIGl0cyBPYnNlcnZlZCBNaWRwb2ludCAoVF9vYnMpLiBOb3RpY2UgaXQncyBzaGlmdGVkIHJpZ2h0IG9mIHRoZSBkYXNoZWQgMG0gbGluZSFgLFxuICAgIDI6IGBHcmVhdCEgWW91ciBmaXJzdCBPXHUyMjEyQyBwb2ludCBhcHBlYXJlZCBvbiB0aGUgUmFkYXIgUGxvdC4gTm93IHN3aXRjaCB0byBFMiBhbmQgRTMgYWJvdmUgYW5kIG1hcmsgdGhlaXIgbWlkcG9pbnRzIHRvbyFgLFxuICAgIDM6IGBMb29rIGF0IHRoYXQgT1x1MjIxMkMgd2F2ZSBmb3JtaW5nISBOb3cgdG9nZ2xlIFwiU2hvdWxkZXIgWm9vbVwiIGJlbG93IHRvIG1hZ25pZnkgdGhlIHN1YnRsZSBzZWNvbmRhcnkgbW9vbiBkaXAgb24gRXBvY2ggMSBvciAzLmAsXG4gICAgNDogYFNlbGVjdCBcIlRhZyBTaG91bGRlclwiIGFuZCAke3ZlcmIudG9Mb3dlckNhc2UoKX0gdGhlIHRpbnkgZGlwIGp1c3QgYmVmb3JlIEVwb2NoIDEncyBtYWluIHRyYW5zaXQgKGFyb3VuZCBcdTIyMTIyLjRoKSB0byBsb2cgdGhlIG1vb24ncyBzaGFkb3chYCxcbiAgICA1OiBgWW91IGZvdW5kIGJvdGggYSBwZXJpb2RpYyBUVFYgc2luZSB3YXZlIEFORCBhIG1vb24gc2hvdWxkZXIgZGlwISBQcmVzcyBcIkV4b21vb24gQ29uZmlybWVkXCIgdG8gc3VibWl0IHlvdXIgdmVyZGljdC5gXG4gIH07XG4gIHR1dFN0ZXBNc2cudGV4dENvbnRlbnQgPSBzdGVwc1t0dXRvcmlhbFN0ZXBdID8/ICcnO1xufVxuXG5mdW5jdGlvbiBhZHZhbmNlVHV0b3JpYWxJZlJlYWR5KCk6IHZvaWQge1xuICBpZiAodHV0b3JpYWxTdGVwIDw9IDAgfHwgY2FzZUluZGV4ICE9PSAwKSByZXR1cm47XG4gIGNvbnN0IHN5cyA9IGN1cnJlbnRDYXNlKCk7XG4gIGNvbnN0IGFuYWx5c2VzID0gZ2V0Q2FzZUFuYWx5c2VzKHN5cyk7XG4gIGNvbnN0IG1hcmtlZENvdW50ID0gT2JqZWN0LnZhbHVlcyhhbmFseXNlcykuZmlsdGVyKChhKSA9PiBhLm1hcmtlZE9DTWludXRlcyAhPT0gbnVsbCkubGVuZ3RoO1xuICBjb25zdCBzaG91bGRlcnNUYWdnZWQgPSBPYmplY3QudmFsdWVzKGFuYWx5c2VzKS5yZWR1Y2UoKHMsIGEpID0+IHMgKyBhLnRhZ2dlZFNob3VsZGVySWRzLmxlbmd0aCwgMCk7XG5cbiAgaWYgKHR1dG9yaWFsU3RlcCA9PT0gMSAmJiBtYXJrZWRDb3VudCA+PSAxKSB7XG4gICAgdHV0b3JpYWxTdGVwID0gMjtcbiAgICBhdWRpby5wbGF5KCdwb3B1cCcpO1xuICB9IGVsc2UgaWYgKHR1dG9yaWFsU3RlcCA9PT0gMiAmJiBtYXJrZWRDb3VudCA+PSAzKSB7XG4gICAgdHV0b3JpYWxTdGVwID0gMztcbiAgICBhdWRpby5wbGF5KCdwb3B1cCcpO1xuICB9IGVsc2UgaWYgKHR1dG9yaWFsU3RlcCA9PT0gMyAmJiBzaG91bGRlclpvb20pIHtcbiAgICB0dXRvcmlhbFN0ZXAgPSA0O1xuICAgIGlmIChjdXJyZW50RXBvY2hJbmRleCAhPT0gMSAmJiBjdXJyZW50RXBvY2hJbmRleCAhPT0gMyAmJiBjdXJyZW50RXBvY2hJbmRleCAhPT0gNSkge1xuICAgICAgc2VsZWN0RXBvY2goMSk7XG4gICAgfVxuICAgIGF1ZGlvLnBsYXkoJ3BvcHVwJyk7XG4gIH0gZWxzZSBpZiAodHV0b3JpYWxTdGVwID09PSA0ICYmIHNob3VsZGVyc1RhZ2dlZCA+PSAxKSB7XG4gICAgdHV0b3JpYWxTdGVwID0gNTtcbiAgICBhdWRpby5wbGF5KCdwb3B1cCcpO1xuICB9XG4gIHVwZGF0ZVR1dG9yaWFsQmFubmVyKCk7XG59XG5cbi8vIC0tLS0tLS0tLS0gTU9EQUxTIC0tLS0tLS0tLS1cbmZ1bmN0aW9uIG1heWJlU2hvd0NvbmNlcHRQb3B1cChjb25jZXB0SWQ/OiBzdHJpbmcpOiB2b2lkIHtcbiAgaWYgKCFjb25jZXB0SWQpIHJldHVybjtcbiAgaWYgKHNhdmVEYXRhLnNlZW5Db25jZXB0cy5pbmNsdWRlcyhjb25jZXB0SWQpKSByZXR1cm47XG4gIGNvbnN0IHBvcHVwID0gQ09OQ0VQVF9QT1BVUFNbY29uY2VwdElkXTtcbiAgaWYgKCFwb3B1cCkgcmV0dXJuO1xuXG4gIHNhdmVEYXRhLnNlZW5Db25jZXB0cy5wdXNoKGNvbmNlcHRJZCk7XG4gIHZvaWQgcGVyc2lzdFNhdmUoc2F2ZURhdGEpO1xuXG4gIGNvbmNlcHRCYWRnZS50ZXh0Q29udGVudCA9IHBvcHVwLmJhZGdlO1xuICBjb25jZXB0VGl0bGUudGV4dENvbnRlbnQgPSBwb3B1cC50aXRsZTtcbiAgY29uY2VwdEJvZHkudGV4dENvbnRlbnQgPSBwb3B1cC5ib2R5O1xuICBjb25jZXB0VGlwLnRleHRDb250ZW50ID0gYERldGVjdGl2ZSBUaXA6ICR7cG9wdXAudGlwfWA7XG4gIGNvbmNlcHRNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgYXVkaW8ucGxheSgncG9wdXAnKTtcbn1cblxuZnVuY3Rpb24gb3Blbkdsb3NzYXJ5KCk6IHZvaWQge1xuICBnbG9zc2FyeUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gIGZvciAoY29uc3QgZyBvZiBHTE9TU0FSWV9FTlRSSUVTKSB7XG4gICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZGl2LmNsYXNzTmFtZSA9ICdnbG9zc2FyeS1pdGVtJztcbiAgICBkaXYuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LXRlcm0gJHtnLmFjY2VudH1cIj4ke2cudGVybX08L2Rpdj5cbiAgICAgIDxkaXY+JHtnLnNob3J0RGVmfTwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWV4XCI+RXhhbXBsZTogJHtnLmV4YW1wbGV9PC9kaXY+XG4gICAgYDtcbiAgICBnbG9zc2FyeUxpc3QuYXBwZW5kQ2hpbGQoZGl2KTtcbiAgfVxuICBnbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICBhdWRpby5wbGF5KCd0aWNrJyk7XG59XG5cbmZ1bmN0aW9uIG9wZW5DYXNlU2VsZWN0b3IoKTogdm9pZCB7XG4gIGNhc2VzTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBDQVNFUy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IGMgPSBDQVNFU1tpXTtcbiAgICBjb25zdCBiZXN0ID0gc2F2ZURhdGEuY29tcGxldGVkQ2FzZXNbYy5pZF07XG4gICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgcm93LmNsYXNzTmFtZSA9IGBjYXNlLXJvdyR7aSA9PT0gY2FzZUluZGV4ID8gJyBjdXJyZW50JyA6ICcnfWA7XG4gICAgcm93LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXY+XG4gICAgICAgIDxkaXYgc3R5bGU9XCJmb250LXdlaWdodDo3MDA7IGNvbG9yOiNGRkY7XCI+Q2FzZSAke2MuY2FzZU51bWJlcn06ICR7Yy5uYW1lfTwvZGl2PlxuICAgICAgICA8ZGl2IHN0eWxlPVwiZm9udC1zaXplOjEycHg7IGNvbG9yOiM5NEEzQjg7XCI+JHtjLnNlY3Rvcn0gXHUyMDIyICR7Yy5zdGFyVHlwZX08L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBzdHlsZT1cInRleHQtYWxpZ246cmlnaHQ7IGZvbnQtZmFtaWx5OidTcGFjZSBNb25vJyxtb25vc3BhY2U7IGZvbnQtc2l6ZToxMnB4O1wiPlxuICAgICAgICAke2Jlc3QgIT09IHVuZGVmaW5lZCA/IGA8c3BhbiBzdHlsZT1cImNvbG9yOnZhcigtLWVtZXJhbGQpO1wiPlNPTFZFRCBcdTIwMjIgJHtiZXN0fSBwdHM8L3NwYW4+YCA6IGA8c3BhbiBzdHlsZT1cImNvbG9yOnZhcigtLWFtYmVyKTtcIj5PUEVOPC9zcGFuPmB9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICAgIHJvdy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNhc2VzTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBzZWxlY3RDYXNlKGkpO1xuICAgIH0pO1xuICAgIGNhc2VzTGlzdC5hcHBlbmRDaGlsZChyb3cpO1xuICB9XG4gIGNhc2VzTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIGF1ZGlvLnBsYXkoJ3RpY2snKTtcbn1cblxuZnVuY3Rpb24gc2hvd0RlYnJpZWYocmVzdWx0OiBDYXNlUmVzdWx0KTogdm9pZCB7XG4gIGNvbnN0IHN5cyA9IGN1cnJlbnRDYXNlKCk7XG4gIHNjcmVlbiA9ICdkZWJyaWVmJztcbiAgcmV2ZWFsTW9vbkluT3JiaXRhbCA9IHN5cy5oYXNNb29uO1xuXG4gIGRlYnJpZWZCYWRnZS50ZXh0Q29udGVudCA9IHJlc3VsdC5jb3JyZWN0ID8gJ1ZFUkRJQ1QgVkVSSUZJRUQnIDogJ1ZFUkRJQ1QgTUlTTUFUQ0gnO1xuICBkZWJyaWVmQmFkZ2Uuc3R5bGUuY29sb3IgPSByZXN1bHQuY29ycmVjdCA/ICd2YXIoLS1lbWVyYWxkKScgOiAndmFyKC0tcm9zZSknO1xuICBkZWJyaWVmVGl0bGUudGV4dENvbnRlbnQgPSByZXN1bHQuY29ycmVjdFxuICAgID8gYCR7c3lzLm5hbWV9OiBDYXNlIFNvbHZlZCFgXG4gICAgOiBgJHtzeXMubmFtZX06IFJlLUNoZWNrIHRoZSBFdmlkZW5jZWA7XG5cbiAgaWYgKHN5cy5oYXNNb29uICYmIHN5cy5tb29uTmFtZSkge1xuICAgIGRlYnJpZWZNb29uQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGRlYnJpZWZNb29uQmFubmVyLmlubmVySFRNTCA9IGA8c3Ryb25nPkVYT01PT04gUkVWRUFMRUQ6PC9zdHJvbmc+ICR7c3lzLm1vb25OYW1lfSBcdTIwMTQgJHtzeXMubW9vblNpemVMYWJlbCA/PyAnSGFiaXRhYmxlIE9jZWFuIEV4b21vb24nfWA7XG4gIH0gZWxzZSB7XG4gICAgZGVicmllZk1vb25CYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBkZWJyaWVmU3VtbWFyeS50ZXh0Q29udGVudCA9IHJlc3VsdC5jb3JyZWN0XG4gICAgPyBzeXMuZGVicmllZlN1bW1hcnlcbiAgICA6IGBZb3VyIHZlcmRpY3Qgd2FzIFwiJHt2ZXJkaWN0TGFiZWwocmVzdWx0LnZlcmRpY3QpfVwiLCBidXQgdGhlIGRhdGEgYWN0dWFsbHkgc2hvd3MgXCIke3ZlcmRpY3RMYWJlbChzeXMuY29ycmVjdFZlcmRpY3QpfVwiLiAke3N5cy5kZWJyaWVmU3VtbWFyeX1gO1xuXG4gIGRlYnJpZWZQdHNWZXJkaWN0LnRleHRDb250ZW50ID0gYCske3Jlc3VsdC52ZXJkaWN0UG9pbnRzfWA7XG4gIGRlYnJpZWZQdHNUaW1pbmcudGV4dENvbnRlbnQgPSBgKyR7cmVzdWx0LnRpbWluZ1BvaW50c31gO1xuICBkZWJyaWVmUHRzRmVhdHVyZXMudGV4dENvbnRlbnQgPSBgKyR7cmVzdWx0LmZlYXR1cmVQb2ludHN9YDtcbiAgZGVicmllZlNjaWVuY2UudGV4dENvbnRlbnQgPSBgUmVhbCBBc3Ryb25vbXk6ICR7c3lzLnNjaWVuY2VGYWN0fWA7XG5cbiAgY29uc3QgaXNMYXN0ID0gY2FzZUluZGV4ID49IENBU0VTLmxlbmd0aCAtIDE7XG4gIGJ0bkRlYnJpZWZOZXh0LnRleHRDb250ZW50ID0gaXNMYXN0ID8gJ1NVUlZFWSBDT01QTEVURSAoQ0FTRSAxKScgOiBgTkVYVCBDQVNFICgke0NBU0VTW2Nhc2VJbmRleCArIDFdLm5hbWV9KWA7XG4gIGRlYnJpZWZNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbn1cblxuZnVuY3Rpb24gdmVyZGljdExhYmVsKHY6IFZlcmRpY3RUeXBlKTogc3RyaW5nIHtcbiAgaWYgKHYgPT09ICdleG9tb29uJykgcmV0dXJuICdFeG9tb29uIENvbmZpcm1lZCc7XG4gIGlmICh2ID09PSAnc3RhcnNwb3QnKSByZXR1cm4gJ0ZhbHNlIFBvc2l0aXZlOiBTdGFyc3BvdCBOb2lzZSc7XG4gIHJldHVybiAnTm8gTW9vbiBEZXRlY3RlZCc7XG59XG5cbi8vIC0tLS0tLS0tLS0gR0FNRVBMQVkgQUNUSU9OUyAtLS0tLS0tLS0tXG5mdW5jdGlvbiBzdGFydEdhbWUoKTogdm9pZCB7XG4gIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gIGF1ZGlvLnBsYXkoJ2NvbmZpcm0nKTtcbiAgdGl0bGVTY3JlZW4uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIHdvcmtzcGFjZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICBzZWxlY3RDYXNlKGNhc2VJbmRleCk7XG4gIHJlc2l6ZUFsbENhbnZhc2VzKCk7XG59XG5cbmZ1bmN0aW9uIHNlbGVjdENhc2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICBjYXNlSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihDQVNFUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICBjdXJyZW50RXBvY2hJbmRleCA9IDE7XG4gIHRvb2xNb2RlID0gJ21pZHBvaW50JztcbiAgc2hvdWxkZXJab29tID0gZmFsc2U7XG4gIHNob3dSZWZMaW5lID0gdHJ1ZTtcbiAgcmV2ZWFsTW9vbkluT3JiaXRhbCA9IEJvb2xlYW4oc2F2ZURhdGEuY29tcGxldGVkQ2FzZXNbY3VycmVudENhc2UoKS5pZF0gJiYgY3VycmVudENhc2UoKS5oYXNNb29uKTtcbiAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuXG4gIGlmIChjYXNlSW5kZXggPT09IDAgJiYgIXNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkKSB7XG4gICAgdHV0b3JpYWxTdGVwID0gMTtcbiAgfSBlbHNlIHtcbiAgICB0dXRvcmlhbFN0ZXAgPSAwO1xuICB9XG5cbiAgcmVidWlsZEN1cnZlKCk7XG4gIHVwZGF0ZUh1ZCgpO1xuICBzaG93VG9hc3QoYExvYWRlZCAke2N1cnJlbnRDYXNlKCkubmFtZX0gXHUyMDE0ICR7Y3VycmVudENhc2UoKS5icmllZmluZ31gLCAzNjAwKTtcbiAgLy8gQ2FzZSAxIHN0YXJ0cyBkaXJlY3RseSB3aXRoIHRoZSBpbnRlcmFjdGl2ZSBUdXRvcmlhbCBCYW5uZXI7IENhc2VzIDItNSBhdXRvLXNob3cgdGhlaXIgbmV3IGNvbmNlcHQgZGlhbG9ndWVcbiAgaWYgKGNhc2VJbmRleCA+IDApIHtcbiAgICBtYXliZVNob3dDb25jZXB0UG9wdXAoY3VycmVudENhc2UoKS5jb25jZXB0UG9wdXBJZCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gc2VsZWN0RXBvY2goZXBvY2hJZHg6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBzeXMgPSBjdXJyZW50Q2FzZSgpO1xuICBpZiAoZXBvY2hJZHggPCAxIHx8IGVwb2NoSWR4ID4gc3lzLmVwb2Nocy5sZW5ndGgpIHJldHVybjtcbiAgY3VycmVudEVwb2NoSW5kZXggPSBlcG9jaElkeDtcbiAgcmVidWlsZEN1cnZlKCk7XG4gIHVwZGF0ZUh1ZCgpO1xuICBhdWRpby5wbGF5KCd0aWNrJyk7XG59XG5cbmZ1bmN0aW9uIG1hcmtNaWRwb2ludChvY01pbnV0ZXM6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoLTI4LCBNYXRoLm1pbigyOCwgTWF0aC5yb3VuZChvY01pbnV0ZXMgKiAxMCkgLyAxMCkpO1xuICBjb25zdCBhbiA9IGN1cnJlbnRFcG9jaEFuYWx5c2lzKCk7XG4gIGFuLm1hcmtlZE9DTWludXRlcyA9IGNsYW1wZWQ7XG4gIGNvbnN0IHNpZ24gPSBjbGFtcGVkID49IDAgPyAnKycgOiAnJztcbiAgY29uc3QgZGlyID0gTWF0aC5hYnMoY2xhbXBlZCkgPCAyID8gJ29uIHNjaGVkdWxlJyA6IGNsYW1wZWQgPiAwID8gJ2xhdGUnIDogJ2Vhcmx5JztcbiAgc2hvd1RvYXN0KGBFcG9jaCAke2N1cnJlbnRFcG9jaEluZGV4fSBtaWRwb2ludCBtYXJrZWQ6ICR7c2lnbn0ke2NsYW1wZWQudG9GaXhlZCgxKX1tICgke2Rpcn0pYCk7XG4gIGF1ZGlvLnBsYXkoJ21hcmsnKTtcbiAgdXBkYXRlSHVkKCk7XG4gIGFkdmFuY2VUdXRvcmlhbElmUmVhZHkoKTtcbn1cblxuZnVuY3Rpb24gaGFuZGxlTGlnaHRDdXJ2ZUNsaWNrKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IHJlY3QgPSBsY0NhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgY29uc3QgeCA9IGNsaWVudFggLSByZWN0LmxlZnQ7XG4gIGNvbnN0IHkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gIGNvbnN0IGxheSA9IGxhc3RMY0xheW91dCA/PyBjb21wdXRlTGlnaHRDdXJ2ZUxheW91dChyZWN0LndpZHRoLCByZWN0LmhlaWdodCwgc2hvdWxkZXJab29tKTtcblxuICBpZiAoeCA8IGxheS5wYWRMZWZ0IHx8IHggPiBsYXkucGFkTGVmdCArIGxheS5wbG90VyB8fCB5IDwgbGF5LnBhZFRvcCB8fCB5ID4gbGF5LnBhZFRvcCArIGxheS5wbG90SCkge1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IGNsaWNrZWRIb3VycyA9IHhUb1RpbWUoeCwgbGF5KTtcbiAgY29uc3QgZXAgPSBjdXJyZW50RXBvY2hEYXRhKCk7XG4gIGNvbnN0IGFuID0gY3VycmVudEVwb2NoQW5hbHlzaXMoKTtcblxuICBpZiAodG9vbE1vZGUgPT09ICdtaWRwb2ludCcpIHtcbiAgICBtYXJrTWlkcG9pbnQoY2xpY2tlZEhvdXJzICogNjApO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIEZpbmQgY2xvc2VzdCBhbm9tYWx5IGZlYXR1cmUgd2l0aGluIFx1MDBCMTAuNzUgaG91cnNcbiAgbGV0IGNsb3Nlc3QgPSBlcC5mZWF0dXJlc1swXSA/PyBudWxsO1xuICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgZm9yIChjb25zdCBmIG9mIGVwLmZlYXR1cmVzKSB7XG4gICAgY29uc3QgZCA9IE1hdGguYWJzKGYudGltZUhvdXJzIC0gY2xpY2tlZEhvdXJzKTtcbiAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICBjbG9zZXN0ID0gZjtcbiAgICB9XG4gIH1cblxuICBpZiAodG9vbE1vZGUgPT09ICdzdGFyc3BvdCcpIHtcbiAgICBpZiAoY2xvc2VzdCAmJiBjbG9zZXN0LmtpbmQgPT09ICdzdGFyc3BvdCcgJiYgYmVzdERpc3QgPD0gMC44KSB7XG4gICAgICBpZiAoIWFuLm1hc2tlZEZlYXR1cmVJZHMuaW5jbHVkZXMoY2xvc2VzdC5pZCkpIHtcbiAgICAgICAgYW4ubWFza2VkRmVhdHVyZUlkcy5wdXNoKGNsb3Nlc3QuaWQpO1xuICAgICAgICByZWJ1aWxkQ3VydmUoKTtcbiAgICAgICAgYXVkaW8ucGxheSgnZmlsdGVyJyk7XG4gICAgICAgIHNob3dUb2FzdChgTWFza2VkICR7Y2xvc2VzdC5sYWJlbH0hIFBob3RvbWV0cnkgY2xlYW5lZC5gKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNob3dUb2FzdCgnVGhhdCBzdGFyc3BvdCBhbm9tYWx5IGlzIGFscmVhZHkgbWFza2VkLicpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoY2xvc2VzdCAmJiBjbG9zZXN0LmtpbmQgPT09ICdzaG91bGRlcicgJiYgYmVzdERpc3QgPD0gMC44KSB7XG4gICAgICBhdWRpby5wbGF5KCd3cm9uZycpO1xuICAgICAgc2hvd1RvYXN0KCdUaGF0IHNtb290aCBzZWNvbmRhcnkgZGlwIGxvb2tzIGxpa2UgYSBNb29uIFNob3VsZGVyIFx1MjAxNCB0cnkgVGFnIFNob3VsZGVyIScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhdWRpby5wbGF5KCd3cm9uZycpO1xuICAgICAgc2hvd1RvYXN0KCdObyBzdGFyc3BvdCBoZXJlIFx1MjAxNCBsb29rIGZvciBqYWdnZWQgYnVtcHMgb3Igb2ZmLXRyYW5zaXQgZGlwcyEnKTtcbiAgICB9XG4gICAgdXBkYXRlSHVkKCk7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKHRvb2xNb2RlID09PSAnc2hvdWxkZXInKSB7XG4gICAgaWYgKGNsb3Nlc3QgJiYgY2xvc2VzdC5raW5kID09PSAnc2hvdWxkZXInICYmIGJlc3REaXN0IDw9IDAuODUpIHtcbiAgICAgIGlmICghYW4udGFnZ2VkU2hvdWxkZXJJZHMuaW5jbHVkZXMoY2xvc2VzdC5pZCkpIHtcbiAgICAgICAgYW4udGFnZ2VkU2hvdWxkZXJJZHMucHVzaChjbG9zZXN0LmlkKTtcbiAgICAgICAgYXVkaW8ucGxheSgnc2hvdWxkZXInKTtcbiAgICAgICAgc2hvd1RvYXN0KGBDb25maXJtZWQgJHtjbG9zZXN0LmxhYmVsfSFgKTtcbiAgICAgICAgYWR2YW5jZVR1dG9yaWFsSWZSZWFkeSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2hvd1RvYXN0KCdTaG91bGRlciBkaXAgYWxyZWFkeSBsb2dnZWQgb24gdGhpcyBlcG9jaC4nKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGNsb3Nlc3QgJiYgY2xvc2VzdC5raW5kID09PSAnc3RhcnNwb3QnICYmIGJlc3REaXN0IDw9IDAuODUpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3dyb25nJyk7XG4gICAgICBzaG93VG9hc3QoJ1RoYXQgaXJyZWd1bGFyIGZlYXR1cmUgaXMgU3RhcnNwb3QgTm9pc2UgXHUyMDE0IHRyeSBNYXNrIFN0YXJzcG90IScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhdWRpby5wbGF5KCd3cm9uZycpO1xuICAgICAgc2hvd1RvYXN0KCdObyBtb29uIHNob3VsZGVyIGhlcmUgXHUyMDE0IHRvZ2dsZSBTaG91bGRlciBab29tIGFuZCBjaGVjayBqdXN0IGJlZm9yZS9hZnRlciB0aGUgbWFpbiBkaXAhJyk7XG4gICAgfVxuICAgIHVwZGF0ZUh1ZCgpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHN1Ym1pdFZlcmRpY3QodmVyZGljdDogVmVyZGljdFR5cGUpOiBDYXNlUmVzdWx0IHwgbnVsbCB7XG4gIGNvbnN0IHN5cyA9IGN1cnJlbnRDYXNlKCk7XG4gIGNvbnN0IGFuYWx5c2VzID0gZ2V0Q2FzZUFuYWx5c2VzKHN5cyk7XG4gIGNvbnN0IHJlc3VsdCA9IGV2YWx1YXRlQ2FzZVZlcmRpY3Qoc3lzLCB2ZXJkaWN0LCBhbmFseXNlcyk7XG5cbiAgaWYgKHJlc3VsdC5jb3JyZWN0KSB7XG4gICAgYXVkaW8ucGxheSgnY29uZmlybScpO1xuICAgIGNvbnN0IHByZXZCZXN0ID0gc2F2ZURhdGEuY29tcGxldGVkQ2FzZXNbc3lzLmlkXSA/PyAwO1xuICAgIGlmIChyZXN1bHQuc2NvcmUgPiBwcmV2QmVzdCkge1xuICAgICAgc2F2ZURhdGEuY29tcGxldGVkQ2FzZXNbc3lzLmlkXSA9IHJlc3VsdC5zY29yZTtcbiAgICB9XG4gICAgc2F2ZURhdGEudG90YWxTY29yZSA9IE9iamVjdC52YWx1ZXMoc2F2ZURhdGEuY29tcGxldGVkQ2FzZXMpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICAgIGlmIChjYXNlSW5kZXggPT09IDApIHtcbiAgICAgIHNhdmVEYXRhLnR1dG9yaWFsQ29tcGxldGVkID0gdHJ1ZTtcbiAgICAgIHR1dG9yaWFsU3RlcCA9IDA7XG4gICAgfVxuICAgIHZvaWQgcGVyc2lzdFNhdmUoc2F2ZURhdGEpO1xuICB9IGVsc2Uge1xuICAgIGF1ZGlvLnBsYXkoJ3dyb25nJyk7XG4gIH1cblxuICB1cGRhdGVIdWQoKTtcbiAgc2hvd0RlYnJpZWYocmVzdWx0KTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuLy8gLS0tLS0tLS0tLSBDQU5WQVMgUkVTSVpJTkcgJiBSRU5ERVJJTkcgLS0tLS0tLS0tLVxuZnVuY3Rpb24gcmVzaXplQ2FudmFzKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpOiB7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0ge1xuICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgY29uc3QgdGFyZ2V0VyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQocmVjdC53aWR0aCAqIGRwcikpO1xuICBjb25zdCB0YXJnZXRIID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChyZWN0LmhlaWdodCAqIGRwcikpO1xuICBpZiAoY2FudmFzLndpZHRoICE9PSB0YXJnZXRXIHx8IGNhbnZhcy5oZWlnaHQgIT09IHRhcmdldEgpIHtcbiAgICBjYW52YXMud2lkdGggPSB0YXJnZXRXO1xuICAgIGNhbnZhcy5oZWlnaHQgPSB0YXJnZXRIO1xuICB9XG4gIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICBpZiAoY3R4KSBjdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgcmV0dXJuIHsgdzogcmVjdC53aWR0aCwgaDogcmVjdC5oZWlnaHQgfTtcbn1cblxuZnVuY3Rpb24gcmVzaXplQWxsQ2FudmFzZXMoKTogdm9pZCB7XG4gIGlmIChzY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICByZXNpemVDYW52YXModGl0bGVDYW52YXMpO1xuICB9IGVsc2Uge1xuICAgIHJlc2l6ZUNhbnZhcyhsY0NhbnZhcyk7XG4gICAgcmVzaXplQ2FudmFzKG9yYml0YWxDYW52YXMpO1xuICAgIHJlc2l6ZUNhbnZhcyhyYWRhckNhbnZhcyk7XG4gIH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gIGlmIChzY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICBjb25zdCB7IHcsIGggfSA9IHJlc2l6ZUNhbnZhcyh0aXRsZUNhbnZhcyk7XG4gICAgY29uc3QgY3R4ID0gdGl0bGVDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoY3R4KSB7XG4gICAgICByZW5kZXJPcmJpdGFsVmlldyh7XG4gICAgICAgIGN0eCxcbiAgICAgICAgd2lkdGg6IHcsXG4gICAgICAgIGhlaWdodDogaCxcbiAgICAgICAgdGltZVNlYyxcbiAgICAgICAgc3ByaXRlcyxcbiAgICAgICAgc3lzOiBDQVNFU1swXSxcbiAgICAgICAgZXBvY2g6IENBU0VTWzBdLmVwb2Noc1swXSxcbiAgICAgICAgc2NydWJIb3VyczogbnVsbCxcbiAgICAgICAgcmV2ZWFsTW9vbjogdHJ1ZSxcbiAgICAgICAgaXNUaXRsZUJhY2tkcm9wOiB0cnVlXG4gICAgICB9KTtcbiAgICB9XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgY29uc3Qgc3lzID0gY3VycmVudENhc2UoKTtcbiAgY29uc3QgZXAgPSBjdXJyZW50RXBvY2hEYXRhKCk7XG4gIGNvbnN0IGFuYWx5c2VzID0gZ2V0Q2FzZUFuYWx5c2VzKHN5cyk7XG4gIGNvbnN0IGFuID0gYW5hbHlzZXNbY3VycmVudEVwb2NoSW5kZXhdO1xuXG4gIC8vIDEuIExpZ2h0LUN1cnZlIEluc3BlY3RvclxuICB7XG4gICAgY29uc3QgeyB3LCBoIH0gPSByZXNpemVDYW52YXMobGNDYW52YXMpO1xuICAgIGNvbnN0IGN0eCA9IGxjQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKGN0eCAmJiB3ID4gMCAmJiBoID4gMCkge1xuICAgICAgY29uc3QgdHV0b3JpYWxQdWxzZSA9XG4gICAgICAgIHR1dG9yaWFsU3RlcCA9PT0gMSB8fCB0dXRvcmlhbFN0ZXAgPT09IDJcbiAgICAgICAgICA/ICdtaWRwb2ludCdcbiAgICAgICAgICA6IHR1dG9yaWFsU3RlcCA9PT0gNFxuICAgICAgICAgICAgPyAnc2hvdWxkZXInXG4gICAgICAgICAgICA6IG51bGw7XG4gICAgICBsYXN0TGNMYXlvdXQgPSByZW5kZXJMaWdodEN1cnZlKHtcbiAgICAgICAgY3R4LFxuICAgICAgICB3aWR0aDogdyxcbiAgICAgICAgaGVpZ2h0OiBoLFxuICAgICAgICBzeXMsXG4gICAgICAgIGVwb2NoOiBlcCxcbiAgICAgICAgcG9pbnRzOiBjYWNoZWRDdXJ2ZSxcbiAgICAgICAgYW5hbHlzaXM6IGFuLFxuICAgICAgICB0b29sTW9kZSxcbiAgICAgICAgc2hvdWxkZXJab29tLFxuICAgICAgICBzaG93UmVmTGluZSxcbiAgICAgICAgaG92ZXJUaW1lSG91cnMsXG4gICAgICAgIHRpbWVTZWMsXG4gICAgICAgIHR1dG9yaWFsUHVsc2VcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIDIuIE9yYml0YWwgVmlld3BvcnQgKG9ubHkgZHJhdyB3aGVuIHZpc2libGUpXG4gIHtcbiAgICBjb25zdCB7IHcsIGggfSA9IHJlc2l6ZUNhbnZhcyhvcmJpdGFsQ2FudmFzKTtcbiAgICBjb25zdCBjdHggPSBvcmJpdGFsQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKGN0eCAmJiB3ID4gNCAmJiBoID4gNCkge1xuICAgICAgcmVuZGVyT3JiaXRhbFZpZXcoe1xuICAgICAgICBjdHgsXG4gICAgICAgIHdpZHRoOiB3LFxuICAgICAgICBoZWlnaHQ6IGgsXG4gICAgICAgIHRpbWVTZWMsXG4gICAgICAgIHNwcml0ZXMsXG4gICAgICAgIHN5cyxcbiAgICAgICAgZXBvY2g6IGVwLFxuICAgICAgICBzY3J1YkhvdXJzOiBob3ZlclRpbWVIb3VycyxcbiAgICAgICAgcmV2ZWFsTW9vbjogcmV2ZWFsTW9vbkluT3JiaXRhbCxcbiAgICAgICAgaXNUaXRsZUJhY2tkcm9wOiBmYWxzZVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gMy4gTy1DIENvb3JkaW5hdGUgUmFkYXIgUGxvdHRlciAob25seSBkcmF3IHdoZW4gdmlzaWJsZSlcbiAge1xuICAgIGNvbnN0IHsgdywgaCB9ID0gcmVzaXplQ2FudmFzKHJhZGFyQ2FudmFzKTtcbiAgICBjb25zdCBjdHggPSByYWRhckNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmIChjdHggJiYgdyA+IDQgJiYgaCA+IDQpIHtcbiAgICAgIGNvbnN0IG1hcmtlZFBvaW50czogQXJyYXk8eyBlcG9jaDogbnVtYmVyOyBvY01pbjogbnVtYmVyIH0+ID0gW107XG4gICAgICBmb3IgKGNvbnN0IGUgb2Ygc3lzLmVwb2Nocykge1xuICAgICAgICBjb25zdCBtID0gYW5hbHlzZXNbZS5lcG9jaEluZGV4XT8ubWFya2VkT0NNaW51dGVzO1xuICAgICAgICBpZiAobSAhPT0gbnVsbCAmJiBtICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICBtYXJrZWRQb2ludHMucHVzaCh7IGVwb2NoOiBlLmVwb2NoSW5kZXgsIG9jTWluOiBtIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjb25zdCBzaW5lRml0ID0gZml0U2luZVdhdmUobWFya2VkUG9pbnRzKTtcbiAgICAgIHJlbmRlck9DUmFkYXJQbG90KHtcbiAgICAgICAgY3R4LFxuICAgICAgICB3aWR0aDogdyxcbiAgICAgICAgaGVpZ2h0OiBoLFxuICAgICAgICBlcG9jaENvdW50OiBzeXMuZXBvY2hzLmxlbmd0aCxcbiAgICAgICAgY3VycmVudEVwb2NoOiBjdXJyZW50RXBvY2hJbmRleCxcbiAgICAgICAgYW5hbHlzZXMsXG4gICAgICAgIHNpbmVGaXQsXG4gICAgICAgIHRpbWVTZWNcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxufVxuXG4vLyAtLS0tLS0tLS0tIEdBTUVQQUQgUE9MTElORyAtLS0tLS0tLS0tXG5sZXQgbGFzdFBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuZnVuY3Rpb24gcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gIGlmICghbmF2aWdhdG9yLmdldEdhbWVwYWRzIHx8IHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgaWYgKCFwYWQpIHJldHVybjtcblxuICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQgJiYgIWxhc3RQYWRCdXR0b25zW2lkeF0pO1xuICBpZiAocHJlc3NlZCg0KSkgc2VsZWN0RXBvY2goTWF0aC5tYXgoMSwgY3VycmVudEVwb2NoSW5kZXggLSAxKSk7IC8vIExCXG4gIGlmIChwcmVzc2VkKDUpKSBzZWxlY3RFcG9jaChNYXRoLm1pbihjdXJyZW50Q2FzZSgpLmVwb2Nocy5sZW5ndGgsIGN1cnJlbnRFcG9jaEluZGV4ICsgMSkpOyAvLyBSQlxuICBpZiAocHJlc3NlZCgyKSkge1xuICAgIC8vIFggYnV0dG9uIHRvZ2dsZXMgc2hvdWxkZXIgem9vbVxuICAgIHNob3VsZGVyWm9vbSA9ICFzaG91bGRlclpvb207XG4gICAgYXVkaW8ucGxheSgndGljaycpO1xuICAgIHVwZGF0ZUh1ZCgpO1xuICAgIGFkdmFuY2VUdXRvcmlhbElmUmVhZHkoKTtcbiAgfVxuICBpZiAocHJlc3NlZCgzKSkge1xuICAgIC8vIFkgYnV0dG9uIHRvZ2dsZXMgcmVmIGxpbmVcbiAgICBzaG93UmVmTGluZSA9ICFzaG93UmVmTGluZTtcbiAgICBhdWRpby5wbGF5KCd0aWNrJyk7XG4gICAgdXBkYXRlSHVkKCk7XG4gIH1cbiAgbGFzdFBhZEJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IEJvb2xlYW4oYi5wcmVzc2VkKSk7XG59XG5cbi8vIC0tLS0tLS0tLS0gRVZFTlRTIC0tLS0tLS0tLS1cbmZ1bmN0aW9uIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gIGJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc3RhcnRHYW1lKCkpO1xuICBidG5UaXRsZUd1aWRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgb3Blbkdsb3NzYXJ5KCk7XG4gIH0pO1xuICBidG5HdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IG9wZW5HbG9zc2FyeSgpKTtcbiAgYnRuQ2FzZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBvcGVuQ2FzZVNlbGVjdG9yKCkpO1xuICBidG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc2F2ZURhdGEubXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdm9pZCBwZXJzaXN0U2F2ZShzYXZlRGF0YSk7XG4gICAgdXBkYXRlSHVkKCk7XG4gIH0pO1xuICBidG5UdXRTa2lwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHR1dG9yaWFsU3RlcCA9IDA7XG4gICAgc2F2ZURhdGEudHV0b3JpYWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgIHZvaWQgcGVyc2lzdFNhdmUoc2F2ZURhdGEpO1xuICAgIHVwZGF0ZVR1dG9yaWFsQmFubmVyKCk7XG4gIH0pO1xuXG4gIHRvb2xNaWRwb2ludC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICB0b29sTW9kZSA9ICdtaWRwb2ludCc7XG4gICAgYXVkaW8ucGxheSgndGljaycpO1xuICAgIHVwZGF0ZUh1ZCgpO1xuICB9KTtcbiAgdG9vbFN0YXJzcG90LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHRvb2xNb2RlID0gJ3N0YXJzcG90JztcbiAgICBhdWRpby5wbGF5KCd0aWNrJyk7XG4gICAgdXBkYXRlSHVkKCk7XG4gICAgbWF5YmVTaG93Q29uY2VwdFBvcHVwKCdzdGFyc3BvdF9ub2lzZScpO1xuICB9KTtcbiAgdG9vbFNob3VsZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHRvb2xNb2RlID0gJ3Nob3VsZGVyJztcbiAgICBhdWRpby5wbGF5KCd0aWNrJyk7XG4gICAgdXBkYXRlSHVkKCk7XG4gICAgbWF5YmVTaG93Q29uY2VwdFBvcHVwKCdzaG91bGRlcl9waGFzZScpO1xuICB9KTtcbiAgYnRuWm9vbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBzaG91bGRlclpvb20gPSAhc2hvdWxkZXJab29tO1xuICAgIGF1ZGlvLnBsYXkoJ3RpY2snKTtcbiAgICB1cGRhdGVIdWQoKTtcbiAgICBhZHZhbmNlVHV0b3JpYWxJZlJlYWR5KCk7XG4gIH0pO1xuICBidG5SZWZsaW5lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHNob3dSZWZMaW5lID0gIXNob3dSZWZMaW5lO1xuICAgIGF1ZGlvLnBsYXkoJ3RpY2snKTtcbiAgICB1cGRhdGVIdWQoKTtcbiAgfSk7XG5cbiAgdGFiUmFkYXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgcmlnaHRDb2wuZGF0YXNldC5tb2JpbGVUYWIgPSAncmFkYXInO1xuICAgIHRhYlJhZGFyLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgIHRhYk9yYml0YWwuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgYXVkaW8ucGxheSgndGljaycpO1xuICAgIHJlc2l6ZUFsbENhbnZhc2VzKCk7XG4gIH0pO1xuICB0YWJPcmJpdGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIHJpZ2h0Q29sLmRhdGFzZXQubW9iaWxlVGFiID0gJ29yYml0YWwnO1xuICAgIHRhYk9yYml0YWwuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgdGFiUmFkYXIuY2xhc3NMaXN0LnJlbW92ZSgnYWN0aXZlJyk7XG4gICAgYXVkaW8ucGxheSgndGljaycpO1xuICAgIHJlc2l6ZUFsbENhbnZhc2VzKCk7XG4gIH0pO1xuXG4gIGJ0blZlcmRpY3RNb29uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc3VibWl0VmVyZGljdCgnZXhvbW9vbicpKTtcbiAgYnRuVmVyZGljdFNwb3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzdWJtaXRWZXJkaWN0KCdzdGFyc3BvdCcpKTtcbiAgYnRuVmVyZGljdE5vbmUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzdWJtaXRWZXJkaWN0KCdub25lJykpO1xuXG4gIGJ0bkNvbmNlcHRPay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBjb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgYXVkaW8ucGxheSgndGljaycpO1xuICB9KTtcbiAgYnRuR2xvc3NhcnlDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBnbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGF1ZGlvLnBsYXkoJ3RpY2snKTtcbiAgfSk7XG4gIGJ0bkNhc2VzQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgY2FzZXNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBhdWRpby5wbGF5KCd0aWNrJyk7XG4gIH0pO1xuXG4gIGJ0bkRlYnJpZWZSZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBkZWJyaWVmTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIGF1ZGlvLnBsYXkoJ3RpY2snKTtcbiAgfSk7XG4gIGJ0bkRlYnJpZWZOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGRlYnJpZWZNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBjb25zdCBuZXh0SWR4ID0gKGNhc2VJbmRleCArIDEpICUgQ0FTRVMubGVuZ3RoO1xuICAgIHNlbGVjdENhc2UobmV4dElkeCk7XG4gIH0pO1xuXG4gIC8vIFBvaW50ZXIgaW50ZXJhY3Rpb24gb24gTGlnaHQtQ3VydmUgSW5zcGVjdG9yXG4gIGxjQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICBjb25zdCByZWN0ID0gbGNDYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeCA9IGUuY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBsYXkgPSBsYXN0TGNMYXlvdXQgPz8gY29tcHV0ZUxpZ2h0Q3VydmVMYXlvdXQocmVjdC53aWR0aCwgcmVjdC5oZWlnaHQsIHNob3VsZGVyWm9vbSk7XG4gICAgaWYgKHggPj0gbGF5LnBhZExlZnQgJiYgeCA8PSBsYXkucGFkTGVmdCArIGxheS5wbG90Vykge1xuICAgICAgaG92ZXJUaW1lSG91cnMgPSB4VG9UaW1lKHgsIGxheSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGhvdmVyVGltZUhvdXJzID0gbnVsbDtcbiAgICB9XG4gIH0pO1xuXG4gIGxjQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IHtcbiAgICBob3ZlclRpbWVIb3VycyA9IG51bGw7XG4gIH0pO1xuXG4gIGxjQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGhhbmRsZUxpZ2h0Q3VydmVDbGljayhlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gIH0pO1xuXG4gIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHN0YXJ0R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICBjb25jZXB0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBnbG9zc2FyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgY2FzZXNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmIChzY3JlZW4gPT09ICdkZWJyaWVmJykge1xuICAgICAgICBkZWJyaWVmTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3Qga2V5ID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc2Jykge1xuICAgICAgc2VsZWN0RXBvY2goTnVtYmVyKGUua2V5KSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGtleSA9PT0gJ2QnKSB7XG4gICAgICBjb25zdCBuZXh0ID0gY3VycmVudEVwb2NoSW5kZXggPj0gY3VycmVudENhc2UoKS5lcG9jaHMubGVuZ3RoID8gMSA6IGN1cnJlbnRFcG9jaEluZGV4ICsgMTtcbiAgICAgIHNlbGVjdEVwb2NoKG5leHQpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGtleSA9PT0gJ2EnKSB7XG4gICAgICBjb25zdCBwcmV2ID0gY3VycmVudEVwb2NoSW5kZXggPD0gMSA/IGN1cnJlbnRDYXNlKCkuZXBvY2hzLmxlbmd0aCA6IGN1cnJlbnRFcG9jaEluZGV4IC0gMTtcbiAgICAgIHNlbGVjdEVwb2NoKHByZXYpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1VwJyB8fCBrZXkgPT09ICd3Jykge1xuICAgICAgc2hvdWxkZXJab29tID0gdHJ1ZTtcbiAgICAgIHVwZGF0ZUh1ZCgpO1xuICAgICAgYWR2YW5jZVR1dG9yaWFsSWZSZWFkeSgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0Rvd24nIHx8IGtleSA9PT0gJ3MnKSB7XG4gICAgICBzaG91bGRlclpvb20gPSBmYWxzZTtcbiAgICAgIHVwZGF0ZUh1ZCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgY29uc3QgdGFyZ2V0T0MgPSBob3ZlclRpbWVIb3VycyAhPT0gbnVsbCA/IGhvdmVyVGltZUhvdXJzICogNjAgOiBjdXJyZW50RXBvY2hEYXRhKCkudHJ1ZU9DTWludXRlcztcbiAgICAgIG1hcmtNaWRwb2ludCh0YXJnZXRPQyk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdxJykge1xuICAgICAgdG9vbE1vZGUgPSAnbWlkcG9pbnQnO1xuICAgICAgdXBkYXRlSHVkKCk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdlJykge1xuICAgICAgdG9vbE1vZGUgPSAnc2hvdWxkZXInO1xuICAgICAgdXBkYXRlSHVkKCk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICd6Jykge1xuICAgICAgc2hvdWxkZXJab29tID0gIXNob3VsZGVyWm9vbTtcbiAgICAgIHVwZGF0ZUh1ZCgpO1xuICAgICAgYWR2YW5jZVR1dG9yaWFsSWZSZWFkeSgpO1xuICAgIH0gZWxzZSBpZiAoa2V5ID09PSAncicpIHtcbiAgICAgIHNob3dSZWZMaW5lID0gIXNob3dSZWZMaW5lO1xuICAgICAgdXBkYXRlSHVkKCk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdnJykge1xuICAgICAgb3Blbkdsb3NzYXJ5KCk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdtJykge1xuICAgICAgc2F2ZURhdGEubXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB1cGRhdGVIdWQoKTtcbiAgICB9XG4gIH0pO1xuXG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiByZXNpemVBbGxDYW52YXNlcygpKTtcbn1cblxuLy8gLS0tLS0tLS0tLSBXSU5ET1cuR0FNRSBIQU5ETEUgLS0tLS0tLS0tLVxuZnVuY3Rpb24gcmVnaXN0ZXJHYW1lSGFuZGxlKCk6IHZvaWQge1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzYXZlRGF0YS50b3RhbFNjb3JlLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgY2FzZUluZGV4LFxuICAgICAgICBjYXNlSWQ6IGN1cnJlbnRDYXNlKCkuaWQsXG4gICAgICAgIGVwb2NoSW5kZXg6IGN1cnJlbnRFcG9jaEluZGV4LFxuICAgICAgICB0b29sTW9kZSxcbiAgICAgICAgc2hvdWxkZXJab29tLFxuICAgICAgICBzaG93UmVmTGluZSxcbiAgICAgICAgdHV0b3JpYWxTdGVwLFxuICAgICAgICByYW5rOiBnZXRSYW5rRm9yU2NvcmUoc2F2ZURhdGEudG90YWxTY29yZSksXG4gICAgICAgIGNvbXBsZXRlZENvdW50OiBPYmplY3Qua2V5cyhzYXZlRGF0YS5jb21wbGV0ZWRDYXNlcykubGVuZ3RoLFxuICAgICAgICBwbGF5ZXI6IHsgeDogY3VycmVudEVwb2NoSW5kZXgsIHk6IGN1cnJlbnRFcG9jaEFuYWx5c2lzKCk/Lm1hcmtlZE9DTWludXRlcyA/PyAwIH1cbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICB0aW1lU2VjICs9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgcmVuZGVyRnJhbWUoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgcGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBzZWxlY3RDYXNlKGlkeDogbnVtYmVyKSB7XG4gICAgICBzZWxlY3RDYXNlKGlkeCk7XG4gICAgfSxcbiAgICBzZWxlY3RFcG9jaChlcG9jaElkeDogbnVtYmVyKSB7XG4gICAgICBzZWxlY3RFcG9jaChlcG9jaElkeCk7XG4gICAgfSxcbiAgICBtYXJrTWlkcG9pbnQob2NNaW51dGVzOiBudW1iZXIpIHtcbiAgICAgIG1hcmtNaWRwb2ludChvY01pbnV0ZXMpO1xuICAgIH0sXG4gICAgc3VibWl0VmVyZGljdCh2OiBWZXJkaWN0VHlwZSkge1xuICAgICAgcmV0dXJuIHN1Ym1pdFZlcmRpY3Qodik7XG4gICAgfVxuICB9O1xufVxuXG4vLyAtLS0tLS0tLS0tIEJPT1RTVFJBUCAtLS0tLS0tLS0tXG5sZXQgbGFzdFRzID0gMDtcbmZ1bmN0aW9uIGxvb3AodHM6IG51bWJlcik6IHZvaWQge1xuICBpZiAoIWxhc3RUcykgbGFzdFRzID0gdHM7XG4gIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgKHRzIC0gbGFzdFRzKSAvIDEwMDApKTtcbiAgbGFzdFRzID0gdHM7XG5cbiAgaWYgKCFwYXVzZWQpIHtcbiAgICB0aW1lU2VjICs9IGR0O1xuICAgIHBvbGxHYW1lcGFkKCk7XG4gICAgcmVuZGVyRnJhbWUoKTtcbiAgfVxuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGJpbmRFdmVudHMoKTtcbiAgcmVnaXN0ZXJHYW1lSGFuZGxlKCk7XG4gIHJlYnVpbGRDdXJ2ZSgpO1xuICB1cGRhdGVIdWQoKTtcbiAgcmVzaXplQWxsQ2FudmFzZXMoKTtcblxuICAvLyBTdGFydCByZW5kZXIgbG9vcCBpbW1lZGlhdGVseSBzbyB0aXRsZSBzY3JlZW4gYW5pbWF0ZXMgcmlnaHQgYXdheVxuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG5cbiAgLy8gSHlkcmF0ZSBwZXJzaXN0ZW50IHNhdmUsIHByZWxvYWQgYXVkaW8sIGFuZCB3YWl0IGZvciBmb250cyBpbiBwYXJhbGxlbFxuICBjb25zdCBbbG9hZGVkU2F2ZV0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgaHlkcmF0ZVNhdmUoKSxcbiAgICBhdWRpby5wcmVsb2FkKCksXG4gICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5ID8/IFByb21pc2UucmVzb2x2ZSgpXG4gIF0pO1xuXG4gIHNhdmVEYXRhID0gbG9hZGVkU2F2ZTtcbiAgYXVkaW8uc2V0TXV0ZWQoc2F2ZURhdGEubXV0ZWQpO1xuICBpZiAoT2JqZWN0LmtleXMoc2F2ZURhdGEuY29tcGxldGVkQ2FzZXMpLmxlbmd0aCA+IDApIHtcbiAgICBidG5TdGFydC50ZXh0Q29udGVudCA9ICdDT05USU5VRSBTVVJWRVknO1xuICB9XG4gIGJpbmRBdXRvU2F2ZSgoKSA9PiBzYXZlRGF0YSk7XG4gIHVwZGF0ZUh1ZCgpO1xuICByZW5kZXJGcmFtZSgpO1xufVxuXG52b2lkIGJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBRU8sTUFBTSxpQkFBK0M7QUFBQSxJQUMxRCxrQkFBa0I7QUFBQSxNQUNoQixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsSUFDUDtBQUFBLElBQ0EsZ0JBQWdCO0FBQUEsTUFDZCxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsSUFDUDtBQUFBLElBQ0EsZ0JBQWdCO0FBQUEsTUFDZCxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixLQUFLO0FBQUEsSUFDUDtBQUFBLElBQ0EsY0FBYztBQUFBLE1BQ1osSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sS0FBSztBQUFBLElBQ1A7QUFBQSxJQUNBLGVBQWU7QUFBQSxNQUNiLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLEtBQUs7QUFBQSxJQUNQO0FBQUEsRUFDRjtBQUVPLE1BQU0sbUJBQW9DO0FBQUEsSUFDL0M7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxNQUNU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LHNCQUFrQjtBQUdsQiwwQkFBc0IsSUFBSTtBQUcxQixVQUFNLENBQUMsVUFBVSxJQUFJLE1BQU0sUUFBUSxJQUFJO0FBQUEsTUFDckMsWUFBWTtBQUFBLE1BQ1osTUFBTSxRQUFRO0FBQUEsTUFDZCxTQUFTLE9BQU8sU0FBUyxRQUFRLFFBQVE7QUFBQSxJQUMzQyxDQUFDO0FBRUQsZUFBVztBQUNYLFVBQU0sU0FBUyxTQUFTLEtBQUs7QUFDN0IsUUFBSSxPQUFPLEtBQUssU0FBUyxjQUFjLEVBQUUsU0FBUyxHQUFHO0FBQ25ELGVBQVMsY0FBYztBQUFBLElBQ3pCO0FBQ0EsaUJBQWEsTUFBTSxRQUFRO0FBQzNCLGNBQVU7QUFDVixnQkFBWTtBQUFBLEVBQ2Q7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbInNob3VsZGVyWm9vbSIsICJ0b29sTW9kZSIsICJzaG93UmVmTGluZSIsICJob3ZlclRpbWVIb3VycyIsICJ0aW1lU2VjIiwgInRpbWVTZWMiLCAic3ByaXRlcyIsICJ0aW1lU2VjIl0KfQo=
