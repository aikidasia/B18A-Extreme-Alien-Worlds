import { STARS } from './astronomyData';
import { PlottedPlanet } from './types';

export interface SkyViewStats {
  hostLabel: string;
  companionLabel: string;
  nightBrightnessLabel: string;
  explainer: string;
}

export class SkyViewRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private starsBg: Array<{ x: number; y: number; r: number; a: number }> = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for SkyViewRenderer');
    this.ctx = ctx;
    // Deterministic background starfield
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 110; i++) {
      this.starsBg.push({
        x: rand(),
        y: rand() * 0.68,
        r: 0.6 + rand() * 1.4,
        a: 0.35 + rand() * 0.65,
      });
    }
  }

  render(planet: PlottedPlanet, localHour: number, binaryPhaseRad: number): SkyViewStats {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;
    const horizonY = h * 0.68;

    const hostId = planet.host;
    const compId = hostId === 'A' ? 'B' : 'A';
    const hostStar = STARS[hostId];
    const compStar = STARS[compId];

    // Host sun altitude from localHour (noon = 12)
    const hostAngle = ((localHour - 6) / 24) * Math.PI * 2;
    const hostAlt = Math.sin(hostAngle); // -1..1
    const hostAz = 0.5 - 0.38 * Math.cos(hostAngle);

    // Companion beacon offset by binary phase so both twin suns share the sky and also light up twilight!
    const compOffsetRad = 0.68 + Math.sin(binaryPhaseRad) * 0.28;
    const compAngle = hostAngle - compOffsetRad;
    const compAlt = Math.sin(compAngle);
    const compAz = 0.5 - 0.38 * Math.cos(compAngle);

    // Proxima faint crimson star high in sky
    const proxAngle = hostAngle + 2.3;
    const proxAlt = Math.sin(proxAngle);
    const proxAz = 0.5 - 0.4 * Math.cos(proxAngle);

    // Binary separation in AU (11.2 to 35.6 AU)
    const sepAU = 23.4 * (1 - 0.518 * Math.cos(binaryPhaseRad));
    const hostFlux = hostStar.luminositySolar / Math.max(0.15, planet.semiMajorAU * planet.semiMajorAU);
    const compFlux = compStar.luminositySolar / Math.max(100, sepAU * sepAU);
    const hostMag = (-26.74 - 2.5 * Math.log10(Math.max(0.01, hostFlux))).toFixed(1);
    const compMag = (-26.74 - 2.5 * Math.log10(Math.max(1e-6, compFlux))).toFixed(1);
    const fullMoons = Math.max(40, Math.round(compFlux * 400000));

    // Sky gradient blends host daylight + companion golden/orange twilight + deep cosmic night
    const dayFactor = Math.max(0, Math.min(1, (hostAlt + 0.14) / 0.55));
    const compGlow = Math.max(0, Math.min(1, (compAlt + 0.12) / 0.65));

    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    if (dayFactor > 0.25) {
      const topR = Math.round(18 + dayFactor * (hostId === 'A' ? 54 : 74));
      const topG = Math.round(28 + dayFactor * (hostId === 'A' ? 92 : 66));
      const topB = Math.round(62 + dayFactor * (hostId === 'A' ? 128 : 88));
      const botR = Math.round(68 + dayFactor * (hostId === 'A' ? 170 : 178));
      const botG = Math.round(52 + dayFactor * (hostId === 'A' ? 132 : 102));
      const botB = Math.round(74 + dayFactor * (hostId === 'A' ? 88 : 54));
      skyGrad.addColorStop(0, `rgb(${topR},${topG},${topB})`);
      skyGrad.addColorStop(1, `rgb(${botR},${botG},${botB})`);
    } else {
      const twR = Math.round(14 + compGlow * (compId === 'A' ? 68 : 78));
      const twG = Math.round(16 + compGlow * (compId === 'A' ? 52 : 36));
      const twB = Math.round(42 + compGlow * 24);
      skyGrad.addColorStop(0, '#090d22');
      skyGrad.addColorStop(1, `rgb(${twR},${twG},${twB})`);
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY);

    // Background stars fade during host daylight
    const starVis = Math.max(0.08, 1 - dayFactor * 0.92);
    ctx.fillStyle = '#fff8e8';
    for (const s of this.starsBg) {
      ctx.globalAlpha = s.a * starVis;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Distant Proxima Centauri (crimson glint)
    if (proxAlt > -0.05) {
      const px = proxAz * w;
      const py = horizonY - proxAlt * (horizonY * 0.82);
      const pGrad = ctx.createRadialGradient(px, py, 0, px, py, 12);
      pGrad.addColorStop(0, '#ff7b96');
      pGrad.addColorStop(0.4, 'rgba(255,59,92,0.55)');
      pGrad.addColorStop(1, 'rgba(255,59,92,0)');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(px, py, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffb3c1';
      ctx.font = 'bold 11px "Chakra Petch", sans-serif';
      ctx.fillText('Proxima (Red Dwarf)', Math.min(w - 125, Math.max(8, px + 10)), Math.max(16, py + 4));
    }

    // Companion Twin Beacon (Alpha Cen B or A)
    if (compAlt > -0.1) {
      const cx = compAz * w;
      const cy = horizonY - compAlt * (horizonY * 0.84);
      const beaconR = compId === 'A' ? 11 : 9;
      const haloR = compId === 'A' ? 62 : 52;
      const halo = ctx.createRadialGradient(cx, cy, beaconR * 0.2, cx, cy, haloR);
      halo.addColorStop(0, '#ffffff');
      halo.addColorStop(0.25, compStar.colorCss);
      halo.addColorStop(0.55, compId === 'A' ? 'rgba(255,213,100,0.28)' : 'rgba(255,140,56,0.28)');
      halo.addColorStop(1, 'rgba(255,140,56,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Starburst diffraction spikes for blazing twin beacon
      ctx.strokeStyle = compId === 'A' ? 'rgba(255,240,180,0.75)' : 'rgba(255,180,110,0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy);
      ctx.lineTo(cx + 24, cy);
      ctx.moveTo(cx, cy - 24);
      ctx.lineTo(cx, cy + 24);
      ctx.stroke();

      ctx.fillStyle = '#fff7e6';
      ctx.font = 'bold 12px "Chakra Petch", sans-serif';
      ctx.fillText(
        `${compStar.name} (Twin Beacon)`,
        Math.min(w - 175, Math.max(8, cx + 16)),
        Math.max(18, cy - 12),
      );
    }

    // Host Sun (Primary disc)
    if (hostAlt > -0.15) {
      const sx = hostAz * w;
      const sy = horizonY - hostAlt * (horizonY * 0.82);
      const discR = Math.max(18, Math.min(34, 24 / Math.sqrt(planet.semiMajorAU)));
      const glow = ctx.createRadialGradient(sx, sy, discR * 0.3, sx, sy, discR * 3.4);
      glow.addColorStop(0, '#fffef2');
      glow.addColorStop(0.32, hostStar.colorCss);
      glow.addColorStop(0.65, hostId === 'A' ? 'rgba(255,204,88,0.26)' : 'rgba(255,128,44,0.26)');
      glow.addColorStop(1, 'rgba(255,140,56,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, discR * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff9de';
      ctx.beginPath();
      ctx.arc(sx, sy, discR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fffdf2';
      ctx.font = 'bold 12px "Chakra Petch", sans-serif';
      ctx.fillText(
        `${hostStar.name} (Host Sun)`,
        Math.min(w - 165, Math.max(8, sx + discR + 8)),
        Math.max(18, sy - discR * 0.4),
      );
    }

    // Planetary Landscape Silhouette matched to PlanetTypeId
    const groundGrad = ctx.createLinearGradient(0, horizonY - 18, 0, h);
    if (planet.planetType === 'iceworld') {
      groundGrad.addColorStop(0, dayFactor > 0.2 ? '#4d7c99' : '#243a54');
      groundGrad.addColorStop(1, '#101c2e');
    } else if (planet.planetType === 'superearth') {
      groundGrad.addColorStop(0, dayFactor > 0.2 ? '#4e6e58' : '#1f332c');
      groundGrad.addColorStop(1, '#101c1a');
    } else {
      groundGrad.addColorStop(0, dayFactor > 0.2 ? '#7a523c' : '#2e202c');
      groundGrad.addColorStop(1, '#16111c');
    }

    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, horizonY + 8);
    const peaks =
      planet.planetType === 'iceworld'
        ? [0.1, 0.22, 0.36, 0.52, 0.67, 0.81, 0.93, 1]
        : [0.14, 0.28, 0.44, 0.6, 0.76, 0.89, 1];
    peaks.forEach((px, idx) => {
      const ridgeH =
        planet.planetType === 'iceworld'
          ? (idx % 2 === 0 ? -36 : -10)
          : (idx % 2 === 0 ? -24 : -6);
      ctx.lineTo(px * w, horizonY + ridgeH);
    });
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Rim-light along the horizon from whichever star is up
    ctx.strokeStyle =
      dayFactor > 0.2
        ? hostStar.colorCss
        : compGlow > 0.1
          ? compStar.colorCss
          : 'rgba(130, 150, 210, 0.35)';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    peaks.forEach((px, idx) => {
      const ridgeH =
        planet.planetType === 'iceworld'
          ? (idx % 2 === 0 ? -36 : -10)
          : (idx % 2 === 0 ? -24 : -6);
      ctx.lineTo(px * w, horizonY + ridgeH);
    });
    ctx.stroke();
    ctx.globalAlpha = 1;

    const skyPhaseDesc =
      hostAlt > 0 && compAlt > 0
        ? `Both ${hostStar.properName} and ${compStar.properName} are shining in the sky at once—casting double shadows across the landscape!`
        : hostAlt <= 0 && compAlt > 0
          ? `Your host sun has set, but ${compStar.name} shines like a dazzling golden-orange beacon (~${fullMoons}× brighter than Earth's full Moon)—there is no true pitch-black night right now!`
          : hostAlt > 0
            ? `${hostStar.name} dominates the daytime sky while ${compStar.name} is currently below the horizon.`
            : `Both bright stars are temporarily below the horizon, leaving deep space and faint crimson Proxima visible overhead.`;

    return {
      hostLabel: `${hostStar.name} · ${hostMag} mag`,
      companionLabel: `${compStar.name} · ${compMag} mag`,
      nightBrightnessLabel: `~${fullMoons}× Full Moon`,
      explainer: skyPhaseDesc,
    };
  }
}
