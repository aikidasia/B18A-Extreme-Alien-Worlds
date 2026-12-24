import { PlanetData } from '../types';

export interface SpectrumRenderState {
  planet: PlanetData | null;
  scanProgress: number; // 0..1 during active scan, 1 when scanned
  isScanning: boolean;
  time: number;
}

interface GasBand {
  label: string;
  wavelength: number; // micrometers (0.5 to 2.0)
  width: number;
  color: string;
  depthKey: 'o2Depth' | 'h2oDepth' | 'ch4Depth' | 'co2Depth';
}

const GAS_BANDS: GasBand[] = [
  { label: 'O₂', wavelength: 0.76, width: 0.045, color: '#38bdf8', depthKey: 'o2Depth' },
  { label: 'H₂O', wavelength: 0.94, width: 0.055, color: '#34d399', depthKey: 'h2oDepth' },
  { label: 'H₂O', wavelength: 1.38, width: 0.06, color: '#34d399', depthKey: 'h2oDepth' },
  { label: 'CO₂', wavelength: 1.56, width: 0.05, color: '#fb923c', depthKey: 'co2Depth' },
  { label: 'CH₄', wavelength: 1.76, width: 0.058, color: '#c084fc', depthKey: 'ch4Depth' },
];

export function renderSpectrumChart(
  canvas: HTMLCanvasElement,
  state: SpectrumRenderState
): void {
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(rect.width * dpr);
  const h = Math.round(rect.height * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(dpr, dpr);

  const cw = rect.width;
  const ch = rect.height;

  // Background plate
  ctx.fillStyle = '#071122';
  ctx.fillRect(0, 0, cw, ch);

  const padL = 32;
  const padR = 12;
  const padT = 22;
  const padB = 24;
  const plotW = Math.max(40, cw - padL - padR);
  const plotH = Math.max(40, ch - padT - padB);

  // Subtle blueprint grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const x = padL + (plotW * i) / 6;
    ctx.beginPath();
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
    ctx.stroke();
  }

  // Axis labels
  ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
  ctx.font = '10px "Space Mono", monospace';
  ctx.textAlign = 'center';
  const ticks = [0.5, 0.8, 1.1, 1.4, 1.7, 2.0];
  for (const wl of ticks) {
    const x = padL + ((wl - 0.5) / 1.5) * plotW;
    ctx.fillText(`${wl.toFixed(1)}μm`, x, ch - 7);
  }

  ctx.save();
  ctx.translate(11, padT + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillText('FLUX', 0, 0);
  ctx.restore();

  const { planet, scanProgress, isScanning, time } = state;

  // Vertical reference gas bands
  for (const band of GAS_BANDS) {
    const xCenter = padL + ((band.wavelength - 0.5) / 1.5) * plotW;
    const bw = (band.width / 1.5) * plotW;
    ctx.fillStyle = `${band.color}18`;
    ctx.fillRect(xCenter - bw, padT, bw * 2, plotH);

    ctx.fillStyle = band.color;
    ctx.font = 'bold 10px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(band.label, xCenter, padT - 6);
  }

  if (!planet || (!planet.spectraScanned && !isScanning)) {
    // Standby message
    ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.font = plotW < 190 ? '11px "Chakra Petch", sans-serif' : '12px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    const msg = planet
      ? plotW < 190
        ? 'Run Spectral Scan'
        : 'Run Spectral Scan for O₂, H₂O & CH₄'
      : plotW < 190
      ? 'Select a planet to scan'
      : 'Select a revealed planet to inspect spectra';
    ctx.fillText(msg, padL + plotW / 2, padT + plotH / 2 + 4);
    ctx.restore();
    return;
  }

  // Compute spectrum curve
  const samples = 96;
  const revealLimit = isScanning ? scanProgress : 1;
  const snrFactor = Math.max(0.25, Math.min(1, planet.spectraSnr / 85));
  const noiseAmp = (1 - snrFactor) * 0.22 + 0.018;

  const getFlux = (wl: number, idx: number): number => {
    let flux = 0.86 - 0.05 * Math.sin((wl - 0.5) * 2.1);
    for (const band of GAS_BANDS) {
      const dist = (wl - band.wavelength) / (band.width * 0.72);
      const dip = planet[band.depthKey] * Math.exp(-dist * dist * 1.4);
      flux -= dip * 0.68;
    }
    // Deterministic subtle photon noise
    const seedNoise =
      Math.sin(idx * 17.3 + planet.tempK * 0.31) * 0.6 +
      Math.cos(idx * 31.7 + time * (isScanning ? 8 : 1.2)) * 0.4;
    flux += seedNoise * noiseAmp;
    return Math.max(0.06, Math.min(0.96, flux));
  };

  // Draw uncertainty ribbon (SNR band)
  ctx.beginPath();
  const maxSample = Math.max(2, Math.floor(samples * revealLimit));
  for (let i = 0; i <= maxSample; i++) {
    const t = i / samples;
    const wl = 0.5 + t * 1.5;
    const x = padL + t * plotW;
    const y = padT + (1 - Math.min(0.98, getFlux(wl, i) + noiseAmp * 0.9)) * plotH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = maxSample; i >= 0; i--) {
    const t = i / samples;
    const wl = 0.5 + t * 1.5;
    const x = padL + t * plotW;
    const y = padT + (1 - Math.max(0.03, getFlux(wl, i) - noiseAmp * 0.9)) * plotH;
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fill();

  // Draw main spectrum line
  ctx.beginPath();
  for (let i = 0; i <= maxSample; i++) {
    const t = i / samples;
    const wl = 0.5 + t * 1.5;
    const x = padL + t * plotW;
    const y = padT + (1 - getFlux(wl, i)) * plotH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Highlight strong absorption dips with glowing markers
  if (!isScanning) {
    for (const band of GAS_BANDS) {
      const depth = planet[band.depthKey];
      if (depth >= 0.35) {
        const t = (band.wavelength - 0.5) / 1.5;
        const x = padL + t * plotW;
        const y = padT + (1 - Math.max(0.08, 0.85 - depth * 0.68)) * plotH;
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = band.color;
        ctx.fill();
        ctx.strokeStyle = '#071122';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  } else {
    // Active scan vertical laser beam
    const scanX = padL + revealLimit * plotW;
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(scanX, padT);
    ctx.lineTo(scanX, padT + plotH);
    ctx.stroke();
  }

  ctx.restore();
}
