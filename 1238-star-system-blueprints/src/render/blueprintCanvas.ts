import {
  EARTH_ORBIT_AU,
  JUPITER_ORBIT_AU,
  MERCURY_ORBIT_AU,
} from '../data/systems';
import type {
  BuilderPlanet,
  GameMode,
  GameScreen,
  PlanetData,
  PlanetType,
  ScaleMode,
  StabilityReport,
  StarSystemData,
} from '../types';

export interface PlanetHit {
  systemId: string;
  planet: PlanetData;
  x: number;
  y: number;
}

export interface BuilderSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface RenderContextState {
  screen: GameScreen;
  mode: GameMode;
  scaleMode: ScaleMode;
  logBlend: number;
  simTime: number;
  systems: StarSystemData[];
  selectedSystemId: string;
  selectedPlanetId: string | null;
  compareA: StarSystemData;
  compareB: StarSystemData;
  classifiedSystems: Record<string, boolean>;
  scrollY: number;
  maxScrollY: number;
  dragRowIndex: number | null;
  dragPointerY: number;
  dragHoverIndex: number | null;
  tutorialHighlight: string | null;
  // Builder
  builderPlanets: BuilderPlanet[];
  builderDiskMass: number;
  builderReport: StabilityReport;
  builderSelectedPlanetId: string | null;
  builderHoverAU: number | null;
  builderDraggingId: string | null;
  builderSimTestProgress: number; // 0 when idle, 0..1 when running stability test
  builderSparks: BuilderSpark[];
  // Insets reserved for HUD overlay
  topInset: number;
  bottomInset: number;
  leftInset: number;
  rightInset: number;
}

export const PLANET_COLORS: Record<PlanetType, { fill: string; glow: string }> = {
  rocky: { fill: '#f2b880', glow: 'rgba(242, 184, 128, 0.55)' },
  'super-earth': { fill: '#4de1ff', glow: 'rgba(77, 225, 255, 0.6)' },
  'sub-neptune': { fill: '#8e9aff', glow: 'rgba(142, 154, 255, 0.6)' },
  'ice-giant': { fill: '#7ef2e8', glow: 'rgba(126, 242, 232, 0.55)' },
  'gas-giant': { fill: '#ff965a', glow: 'rgba(255, 150, 90, 0.65)' },
};

const MIN_LOG_AU = 0.008;
const MAX_LOG_AU = 85;
const MAX_LINEAR_AU = 6.2;

export function auToNormalized(au: number, logBlend: number): number {
  const clamped = Math.max(MIN_LOG_AU, au);
  const logNorm =
    (Math.log10(clamped) - Math.log10(MIN_LOG_AU)) /
    (Math.log10(MAX_LOG_AU) - Math.log10(MIN_LOG_AU));
  const linNorm = Math.min(1.03, clamped / MAX_LINEAR_AU);
  return linNorm * (1 - logBlend) + logNorm * logBlend;
}

export function normalizedToBuilderAU(norm: number): number {
  const clamped = Math.max(0.03, Math.min(0.97, norm));
  const minLog = Math.log10(0.02);
  const maxLog = Math.log10(14.0);
  return Math.pow(10, minLog + clamped * (maxLog - minLog));
}

export function builderAUToNormalized(au: number): number {
  const minLog = Math.log10(0.02);
  const maxLog = Math.log10(14.0);
  const clamped = Math.max(0.02, Math.min(14.0, au));
  return (Math.log10(clamped) - minLog) / (maxLog - minLog);
}

export function planetDisplayRadius(radiusEarth: number, compact = false): number {
  const base = 3.8 + Math.log2(Math.max(0.4, radiusEarth) + 0.6) * 3.1;
  return compact ? Math.max(3.5, Math.min(13.5, base * 0.88)) : Math.max(4.5, Math.min(18, base));
}

interface StarDot {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
}

export class BlueprintCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stars: StarDot[] = [];
  public width = 1280;
  public height = 720;
  public dpr = 1;

  // Hitboxes cached each frame for pointer interaction
  public chartRowRects: Array<{
    index: number;
    systemId: string;
    x: number;
    y: number;
    w: number;
    h: number;
  }> = [];
  public planetHits: PlanetHit[] = [];
  public builderCenter = { x: 640, y: 360, maxRadius: 240 };
  public builderPlanetHits: Array<{ id: string; x: number; y: number; r: number }> = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = ctx;
    this.initStars();
  }

  private initStars(): void {
    this.stars = [];
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.6 + Math.random() * 1.4,
        alpha: 0.15 + Math.random() * 0.45,
        speed: 0.4 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public resize(width: number, height: number): void {
    this.width = Math.max(320, width);
    this.height = Math.max(240, height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  public render(state: RenderContextState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    this.chartRowRects = [];
    this.planetHits = [];
    this.builderPlanetHits = [];

    this.drawBackdrop(ctx, state.simTime);

    if (state.screen === 'title' || state.mode === 'chart' || state.mode === 'tutorial') {
      this.drawMultiRowChart(ctx, state);
    } else if (state.mode === 'compare') {
      this.drawCompareView(ctx, state);
    } else if (state.mode === 'builder') {
      this.drawBuilderView(ctx, state);
    }

    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D, simTime: number): void {
    const w = this.width;
    const h = this.height;
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    grad.addColorStop(0, '#0d1b33');
    grad.addColorStop(0.55, '#081122');
    grad.addColorStop(1, '#040914');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle blueprint grid
    const gridStep = w < 600 ? 36 : 48;
    ctx.strokeStyle = 'rgba(77, 225, 255, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += gridStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y <= h; y += gridStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Twinkling distant stars
    for (const st of this.stars) {
      const a = st.alpha * (0.65 + 0.35 * Math.sin(simTime * st.speed + st.phase));
      ctx.fillStyle = `rgba(210, 238, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawMultiRowChart(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
    const isNarrow = this.width < 680;
    const topY = state.topInset + 32;
    const bottomY = this.height - state.bottomInset;
    const availH = Math.max(180, bottomY - topY);

    const padX = isNarrow ? 12 : 24;
    const labelW = isNarrow ? 112 : 185;
    const metricW = this.width >= 960 ? 185 : 0;
    const trackX = padX + labelW;
    const trackW = Math.max(160, this.width - padX * 2 - labelW - metricW);

    // Axis markers at top of chart
    const markers =
      state.logBlend > 0.5
        ? [
            { au: 0.02, label: '0.02 AU', major: false },
            { au: 0.1, label: '0.1 AU', major: false },
            { au: MERCURY_ORBIT_AU, label: 'MERCURY 0.39', major: true },
            { au: EARTH_ORBIT_AU, label: '1 AU', major: false },
            { au: JUPITER_ORBIT_AU, label: 'JUPITER 5.2 AU', major: false },
            { au: 30, label: '30 AU', major: false },
          ]
        : [
            { au: MERCURY_ORBIT_AU, label: 'MERCURY 0.39', major: true },
            { au: EARTH_ORBIT_AU, label: '1 AU', major: false },
            { au: 2.5, label: '2.5 AU', major: false },
            { au: JUPITER_ORBIT_AU, label: 'JUPITER 5.2 AU', major: false },
          ];

    // Draw vertical grid reference lines across chart area
    ctx.save();
    for (const m of markers) {
      const norm = auToNormalized(m.au, state.logBlend);
      if (norm < 0 || norm > 1) continue;
      const mx = trackX + norm * trackW;

      ctx.beginPath();
      if (m.major) {
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle =
          state.tutorialHighlight === 'mercury'
            ? 'rgba(255, 200, 75, 0.95)'
            : 'rgba(255, 184, 77, 0.65)';
        ctx.lineWidth = state.tutorialHighlight === 'mercury' ? 2.5 : 1.6;
      } else {
        ctx.setLineDash([2, 6]);
        ctx.strokeStyle = 'rgba(110, 175, 225, 0.18)';
        ctx.lineWidth = 1;
      }
      ctx.moveTo(mx, topY - 8);
      ctx.lineTo(mx, bottomY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Top axis label
      ctx.font = m.major
        ? '700 10px "SpaceMono", monospace'
        : '400 10px "SpaceMono", monospace';
      ctx.textAlign = 'center';
      if (m.major) {
        const pillW = isNarrow ? 94 : 104;
        ctx.fillStyle = 'rgba(255, 174, 58, 0.18)';
        this.roundRect(ctx, mx - pillW / 2, topY - 26, pillW, 18, 6);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 184, 77, 0.7)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#ffd080';
        ctx.fillText(m.label, mx, topY - 13);
      } else {
        ctx.fillStyle = 'rgba(155, 198, 232, 0.78)';
        ctx.fillText(m.label, mx, topY - 13);
      }
    }
    ctx.restore();

    // Compute row layout
    const systems = state.systems;
    const baseRowH = state.mode === 'tutorial' ? Math.min(104, availH / 2 - 12) : isNarrow ? 54 : 56;
    const gap = state.mode === 'tutorial' ? 14 : 6;
    const totalContentH = systems.length * (baseRowH + gap);
    state.maxScrollY = Math.max(0, totalContentH - availH + 16);
    const scrollY = Math.max(0, Math.min(state.scrollY, state.maxScrollY));

    // Clip rows region
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, topY - 2, this.width, availH + 4);
    ctx.clip();

    systems.forEach((sys, idx) => {
      const y = topY + idx * (baseRowH + gap) - scrollY;
      if (y + baseRowH < topY - 10 || y > bottomY + 10) return;

      const isSelected = sys.id === state.selectedSystemId && state.screen === 'playing';
      const isDragging = state.dragRowIndex === idx;
      const isDropTarget = state.dragHoverIndex === idx && state.dragRowIndex !== null && state.dragRowIndex !== idx;

      this.chartRowRects.push({
        index: idx,
        systemId: sys.id,
        x: padX,
        y,
        w: this.width - padX * 2,
        h: baseRowH,
      });

      this.drawSystemRow(ctx, sys, {
        x: padX,
        y,
        w: this.width - padX * 2,
        h: baseRowH,
        labelW,
        trackX,
        trackW,
        metricW,
        isSelected,
        isDragging,
        isDropTarget,
        isClassified: Boolean(state.classifiedSystems[sys.id]),
        logBlend: state.logBlend,
        simTime: state.simTime,
        selectedPlanetId: state.selectedPlanetId,
        highlightPlanets: state.tutorialHighlight === 'planet' && Boolean(sys.isPractice),
        isNarrow,
        interactive: state.screen === 'playing',
      });
    });

    // Draw floating ghost row if dragging
    if (state.dragRowIndex !== null && systems[state.dragRowIndex]) {
      const sys = systems[state.dragRowIndex];
      const ghostY = Math.max(topY, Math.min(bottomY - baseRowH, state.dragPointerY - baseRowH / 2));
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.shadowColor = 'rgba(77, 225, 255, 0.45)';
      ctx.shadowBlur = 18;
      this.drawSystemRow(ctx, sys, {
        x: padX + 4,
        y: ghostY,
        w: this.width - padX * 2 - 8,
        h: baseRowH,
        labelW,
        trackX,
        trackW,
        metricW,
        isSelected: true,
        isDragging: false,
        isDropTarget: false,
        isClassified: Boolean(state.classifiedSystems[sys.id]),
        logBlend: state.logBlend,
        simTime: state.simTime,
        selectedPlanetId: null,
        highlightPlanets: false,
        isNarrow,
        interactive: false,
      });
      ctx.restore();
    }

    ctx.restore();

    // Subtle scroll indicator if scrollable
    if (state.maxScrollY > 4 && state.screen === 'playing') {
      const barH = Math.max(32, (availH / totalContentH) * availH);
      const barY = topY + (scrollY / state.maxScrollY) * (availH - barH);
      ctx.fillStyle = 'rgba(77, 225, 255, 0.28)';
      this.roundRect(ctx, this.width - 8, barY, 4, barH, 2);
      ctx.fill();
    }
  }

  private drawSystemRow(
    ctx: CanvasRenderingContext2D,
    sys: StarSystemData,
    opts: {
      x: number;
      y: number;
      w: number;
      h: number;
      labelW: number;
      trackX: number;
      trackW: number;
      metricW: number;
      isSelected: boolean;
      isDragging: boolean;
      isDropTarget: boolean;
      isClassified: boolean;
      logBlend: number;
      simTime: number;
      selectedPlanetId: string | null;
      highlightPlanets: boolean;
      isNarrow: boolean;
      interactive: boolean;
    }
  ): void {
    const { x, y, w, h, trackX, trackW, metricW } = opts;
    const midY = y + h * 0.5;

    ctx.save();
    if (opts.isDragging) ctx.globalAlpha = 0.25;

    // Row card background
    ctx.fillStyle = opts.isDropTarget
      ? 'rgba(77, 225, 255, 0.2)'
      : opts.isSelected
      ? 'rgba(24, 52, 92, 0.78)'
      : sys.isSolarReference
      ? 'rgba(34, 46, 74, 0.66)'
      : 'rgba(13, 25, 48, 0.62)';
    this.roundRect(ctx, x, y, w, h, 10);
    ctx.fill();

    ctx.strokeStyle = opts.isDropTarget
      ? '#4de1ff'
      : opts.isSelected
      ? 'rgba(77, 225, 255, 0.8)'
      : sys.isSolarReference
      ? 'rgba(255, 200, 95, 0.45)'
      : 'rgba(92, 154, 214, 0.22)';
    ctx.lineWidth = opts.isDropTarget || opts.isSelected ? 1.6 : 1;
    ctx.stroke();

    // Drag grip dots
    if (opts.interactive) {
      ctx.fillStyle = 'rgba(140, 185, 225, 0.45)';
      for (let gy = -6; gy <= 6; gy += 6) {
        ctx.fillRect(x + 8, midY + gy - 1, 2, 2);
        ctx.fillRect(x + 12, midY + gy - 1, 2, 2);
      }
    }

    // Star glow icon
    const starX = x + (opts.isNarrow ? 24 : 30);
    const starGrad = ctx.createRadialGradient(starX, midY, 1, starX, midY, 11);
    starGrad.addColorStop(0, '#ffffff');
    starGrad.addColorStop(0.35, sys.starColor);
    starGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = starGrad;
    ctx.beginPath();
    ctx.arc(starX, midY, 11, 0, Math.PI * 2);
    ctx.fill();

    // System Name & Subtitle
    const textX = starX + 14;
    ctx.textAlign = 'left';
    ctx.font = opts.isNarrow
      ? '700 12px "ChakraPetch", sans-serif'
      : '700 14px "ChakraPetch", sans-serif';
    ctx.fillStyle = sys.isSolarReference ? '#ffe099' : '#eaf4ff';
    ctx.fillText(sys.name, textX, midY - 3);

    ctx.font = '400 10px "SpaceMono", monospace';
    ctx.fillStyle = opts.isClassified ? '#63f5b2' : 'rgba(155, 195, 232, 0.72)';
    const subLabel = opts.isClassified
      ? `✓ ${sys.planets.length} planets`
      : sys.isSolarReference
      ? `REF • ${sys.planets.length} planets`
      : `${sys.planets.length} planets`;
    ctx.fillText(subLabel, textX, midY + 12);

    // Horizontal orbital ruler baseline
    ctx.strokeStyle = 'rgba(125, 185, 235, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(trackX, midY);
    ctx.lineTo(trackX + trackW, midY);
    ctx.stroke();

    // Resonance arcs between adjacent resonant planets
    for (let i = 0; i < sys.planets.length - 1; i++) {
      const p1 = sys.planets[i];
      const p2 = sys.planets[i + 1];
      const n1 = auToNormalized(p1.distanceAU, opts.logBlend);
      const n2 = auToNormalized(p2.distanceAU, opts.logBlend);
      if (n1 > 1 || n2 > 1) continue;
      const ratio = p2.periodDays / Math.max(0.1, p1.periodDays);
      if (Math.abs(ratio - 1.5) < 0.06 || Math.abs(ratio - 1.333) < 0.05 || Math.abs(ratio - 2.0) < 0.08) {
        const x1 = trackX + n1 * trackW;
        const x2 = trackX + n2 * trackW;
        ctx.strokeStyle = 'rgba(99, 245, 178, 0.38)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x1, midY - 5);
        ctx.quadraticCurveTo((x1 + x2) * 0.5, midY - 18, x2, midY - 5);
        ctx.stroke();
      }
    }

    // Draw planets along track
    let offscaleCount = 0;
    for (const p of sys.planets) {
      const norm = auToNormalized(p.distanceAU, opts.logBlend);
      if (norm > 1.0) {
        offscaleCount++;
        continue;
      }
      const px = trackX + norm * trackW;
      // Subtle orbital bobbing to show live motion without losing AU position
      const speed = Math.min(2.8, 0.45 / Math.pow(Math.max(0.02, p.distanceAU), 0.35));
      const py = midY + Math.sin(opts.simTime * speed + p.phase) * Math.min(7, h * 0.12);
      const pr = planetDisplayRadius(p.radiusEarth, h < 60);
      const col = PLANET_COLORS[p.type];
      const isPlanetSelected = opts.selectedPlanetId === p.id;

      // Highlight pulse during tutorial
      if (opts.highlightPlanets) {
        const pulse = 0.5 + 0.5 * Math.sin(opts.simTime * 5);
        ctx.strokeStyle = `rgba(77, 225, 255, ${(0.35 + pulse * 0.55).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(px, py, pr + 5 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Outer glow
      const glow = ctx.createRadialGradient(px, py, pr * 0.2, px, py, pr * 2.1);
      glow.addColorStop(0, col.glow);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, pr * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Core planet circle
      ctx.fillStyle = col.fill;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      // Crisp specular rim
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(px - pr * 0.28, py - pr * 0.28, pr * 0.32, 0, Math.PI * 2);
      ctx.fill();

      if (isPlanetSelected) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, pr + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (opts.interactive) {
        this.planetHits.push({ systemId: sys.id, planet: p, x: px, y: py });
      }
    }

    if (offscaleCount > 0) {
      ctx.font = '700 10px "SpaceMono", monospace';
      ctx.fillStyle = '#ffb85c';
      ctx.textAlign = 'right';
      ctx.fillText(`+${offscaleCount} outer →`, trackX + trackW - 4, midY - 10);
    }

    // Right-hand mini architecture metrics (on desktop)
    if (metricW > 0) {
      const mx = trackX + trackW + 14;
      const barW = 72;
      ctx.textAlign = 'left';
      ctx.font = '400 10px "SpaceMono", monospace';
      ctx.fillStyle = 'rgba(170, 206, 238, 0.85)';
      ctx.fillText('MASS', mx, midY - 6);
      ctx.fillText('SPACE', mx, midY + 12);

      // Mass uniformity bar
      this.drawMiniBar(ctx, mx + 38, midY - 14, barW, 8, sys.metrics.massUniformity, '#4de1ff');
      // Spacing regularity bar
      this.drawMiniBar(ctx, mx + 38, midY + 4, barW, 8, sys.metrics.spacingRegularity, '#63f5b2');

      // Outer giant shield indicator
      const shieldX = mx + 122;
      ctx.font = '700 10px "SpaceMono", monospace';
      ctx.fillStyle = sys.metrics.hasOuterGiant ? '#ffb85c' : 'rgba(130, 165, 200, 0.45)';
      ctx.fillText(sys.metrics.hasOuterGiant ? 'GIANT' : 'NO GNT', shieldX, midY + 3);
    }

    if (opts.isDropTarget) {
      ctx.font = '700 12px "ChakraPetch", sans-serif';
      ctx.fillStyle = '#4de1ff';
      ctx.textAlign = 'center';
      ctx.fillText('DROP TO COMPARE SIDE-BY-SIDE', trackX + trackW * 0.5, midY + 4);
    }

    ctx.restore();
  }

  private drawCompareView(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
    const topY = state.topInset + 10;
    const bottomY = this.height - state.bottomInset;
    const availH = Math.max(220, bottomY - topY);
    const isPortrait = this.width < 720;

    // Reserve lower strip for aligned dual blueprint ruler
    const rulerH = isPortrait ? 108 : 118;
    const orreryAreaH = Math.max(135, availH - rulerH - 26);

    const panelW = isPortrait ? this.width - 24 : (this.width - 48) * 0.5;
    const panelH = isPortrait ? (orreryAreaH - 10) * 0.5 : orreryAreaH;

    const ax = isPortrait ? 12 : 16;
    const ay = topY;
    const bx = isPortrait ? 12 : 32 + panelW;
    const by = isPortrait ? topY + panelH + 10 : topY;

    this.drawOrreryPanel(ctx, state.compareA, ax, ay, panelW, panelH, state, 'SYSTEM A');
    this.drawOrreryPanel(ctx, state.compareB, bx, by, panelW, panelH, state, 'SYSTEM B');

    // Aligned horizontal comparison tracks at bottom of canvas
    const rulerY = topY + orreryAreaH + 22;
    const padX = isPortrait ? 12 : 24;
    const labelW = isPortrait ? 96 : 150;
    const trackX = padX + labelW;
    const trackW = Math.max(150, this.width - padX * 2 - labelW);

    // Draw Mercury line across both aligned rows
    const mercNorm = auToNormalized(MERCURY_ORBIT_AU, state.logBlend);
    if (mercNorm >= 0 && mercNorm <= 1) {
      const mx = trackX + mercNorm * trackW;
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(255, 184, 77, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx, rulerY - 2);
      ctx.lineTo(mx, rulerY + rulerH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(10, 20, 40, 0.9)';
      this.roundRect(ctx, mx - 54, rulerY - 19, 108, 16, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 184, 77, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = '700 10px "SpaceMono", monospace';
      ctx.fillStyle = '#ffd080';
      ctx.textAlign = 'center';
      ctx.fillText('MERCURY 0.39 AU', mx, rulerY - 8);
      ctx.restore();
    }

    const rowH = Math.floor((rulerH - 8) / 2);
    this.drawSystemRow(ctx, state.compareA, {
      x: padX,
      y: rulerY,
      w: this.width - padX * 2,
      h: rowH,
      labelW,
      trackX,
      trackW,
      metricW: 0,
      isSelected: true,
      isDragging: false,
      isDropTarget: false,
      isClassified: Boolean(state.classifiedSystems[state.compareA.id]),
      logBlend: state.logBlend,
      simTime: state.simTime,
      selectedPlanetId: state.selectedPlanetId,
      highlightPlanets: false,
      isNarrow: isPortrait,
      interactive: true,
    });
    this.drawSystemRow(ctx, state.compareB, {
      x: padX,
      y: rulerY + rowH + 6,
      w: this.width - padX * 2,
      h: rowH,
      labelW,
      trackX,
      trackW,
      metricW: 0,
      isSelected: false,
      isDragging: false,
      isDropTarget: false,
      isClassified: Boolean(state.classifiedSystems[state.compareB.id]),
      logBlend: state.logBlend,
      simTime: state.simTime,
      selectedPlanetId: state.selectedPlanetId,
      highlightPlanets: false,
      isNarrow: isPortrait,
      interactive: true,
    });
  }

  private drawOrreryPanel(
    ctx: CanvasRenderingContext2D,
    sys: StarSystemData,
    x: number,
    y: number,
    w: number,
    h: number,
    state: RenderContextState,
    slotTag: string
  ): void {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 20, 40, 0.72)';
    this.roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = sys.isSolarReference
      ? 'rgba(255, 200, 95, 0.5)'
      : 'rgba(77, 225, 255, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    this.roundRect(ctx, x + 1, y + 1, w - 2, h - 2, 13);
    ctx.clip();

    // Header text inside orrery box
    ctx.textAlign = 'left';
    ctx.font = '700 10px "SpaceMono", monospace';
    ctx.fillStyle = '#4de1ff';
    ctx.fillText(slotTag, x + 12, y + 18);

    ctx.font = '700 15px "ChakraPetch", sans-serif';
    ctx.fillStyle = '#eef6ff';
    ctx.fillText(sys.name, x + 12, y + 36);

    ctx.font = '400 11px "SpaceMono", monospace';
    ctx.fillStyle = 'rgba(170, 210, 240, 0.8)';
    ctx.fillText(
      `Uniformity ${sys.metrics.massUniformity}% • Spacing ${sys.metrics.spacingRegularity}%`,
      x + 12,
      y + 52
    );

    const cx = x + w * 0.5;
    const cy = y + h * 0.56;
    const maxR = Math.min(w * 0.44, h * 0.38);

    // Reference Mercury Orbit ring
    const mercR = auToNormalized(MERCURY_ORBIT_AU, state.logBlend) * maxR;
    if (mercR > 4 && mercR <= maxR * 1.05) {
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = 'rgba(255, 184, 77, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, mercR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 9px "SpaceMono", monospace';
      ctx.fillStyle = '#ffd080';
      ctx.textAlign = 'center';
      ctx.fillText('0.39 AU', cx, cy - mercR - 4);
      ctx.restore();
    }

    // Central Star
    const starGlow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 16);
    starGlow.addColorStop(0, '#ffffff');
    starGlow.addColorStop(0.35, sys.starColor);
    starGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = starGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();

    // Planet orbits + orbiting planets
    for (const p of sys.planets) {
      const norm = auToNormalized(p.distanceAU, state.logBlend);
      if (norm > 1.04) continue;
      const r = Math.max(12, norm * maxR);

      ctx.strokeStyle = 'rgba(115, 180, 235, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      const omega = Math.min(2.6, 0.55 / Math.pow(Math.max(0.02, p.distanceAU), 0.42));
      const ang = p.phase + state.simTime * omega;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      const pr = planetDisplayRadius(p.radiusEarth, true);
      const col = PLANET_COLORS[p.type];

      ctx.fillStyle = col.fill;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      this.planetHits.push({ systemId: sys.id, planet: p, x: px, y: py });
    }

    ctx.restore();
  }

  private drawBuilderView(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
    const availW = this.width - state.leftInset - state.rightInset;
    const availH = this.height - state.topInset - state.bottomInset;
    const cx = state.leftInset + availW * 0.5;
    const cy = state.topInset + availH * 0.5;
    const maxR = Math.max(105, Math.min(availW, availH) * 0.45);
    this.builderCenter = { x: cx, y: cy, maxRadius: maxR };

    // Protoplanetary disk glow scaling with diskMass (40 .. 800 M⊕)
    const diskIntensity = Math.min(1, state.builderDiskMass / 700);
    const diskGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, maxR * 1.06);
    diskGrad.addColorStop(0, `rgba(255, 200, 120, ${(0.08 + diskIntensity * 0.14).toFixed(3)})`);
    diskGrad.addColorStop(0.45, `rgba(77, 225, 255, ${(0.05 + diskIntensity * 0.12).toFixed(3)})`);
    diskGrad.addColorStop(0.85, `rgba(110, 120, 255, ${(0.03 + diskIntensity * 0.08).toFixed(3)})`);
    diskGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = diskGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 1.06, 0, Math.PI * 2);
    ctx.fill();

    // Concentric AU guide rings
    const rings = [
      { au: 0.05, label: '0.05 AU', mercury: false },
      { au: 0.15, label: '0.15 AU', mercury: false },
      { au: MERCURY_ORBIT_AU, label: 'MERCURY 0.39 AU', mercury: true },
      { au: 1.0, label: 'EARTH 1.0 AU', mercury: false },
      { au: 5.2, label: 'JUPITER 5.2 AU', mercury: false },
      { au: 12.0, label: '12 AU', mercury: false },
    ];

    for (const rg of rings) {
      const r = builderAUToNormalized(rg.au) * maxR;
      ctx.save();
      ctx.beginPath();
      if (rg.mercury) {
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = 'rgba(255, 184, 77, 0.7)';
        ctx.lineWidth = 1.6;
      } else {
        ctx.setLineDash([2, 6]);
        ctx.strokeStyle = 'rgba(110, 180, 235, 0.22)';
        ctx.lineWidth = 1;
      }
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = rg.mercury
        ? '700 10px "SpaceMono", monospace'
        : '400 10px "SpaceMono", monospace';
      ctx.fillStyle = rg.mercury ? '#ffd080' : 'rgba(155, 200, 235, 0.65)';
      ctx.textAlign = 'center';
      ctx.fillText(rg.label, cx, cy - r - 4);
      ctx.restore();
    }

    // Hover placement preview ring
    if (state.builderHoverAU !== null && state.builderDraggingId === null) {
      const hr = builderAUToNormalized(state.builderHoverAU) * maxR;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(77, 225, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, hr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 11px "SpaceMono", monospace';
      ctx.fillStyle = '#4de1ff';
      ctx.textAlign = 'center';
      ctx.fillText(`Place at ${state.builderHoverAU.toFixed(2)} AU`, cx, cy + hr + 16);
      ctx.restore();
    }

    // Stability sweep radar wave when running stability test
    if (state.builderSimTestProgress > 0 && state.builderSimTestProgress < 1) {
      const sweepR = state.builderSimTestProgress * maxR;
      ctx.strokeStyle =
        state.builderReport.overall === 'unstable'
          ? 'rgba(255, 92, 114, 0.7)'
          : 'rgba(99, 245, 178, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, sweepR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Central Star
    const starGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
    starGrad.addColorStop(0, '#ffffff');
    starGrad.addColorStop(0.38, '#ffe08a');
    starGrad.addColorStop(1, 'rgba(255, 180, 70, 0)');
    ctx.fillStyle = starGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();

    // Pair stability arcs / bands
    const sorted = [...state.builderPlanets].sort((a, b) => a.distanceAU - b.distanceAU);
    for (const pair of state.builderReport.pairs) {
      const p1 = sorted[pair.innerIndex];
      const p2 = sorted[pair.outerIndex];
      if (!p1 || !p2) continue;
      const r1 = builderAUToNormalized(p1.distanceAU) * maxR;
      const r2 = builderAUToNormalized(p2.distanceAU) * maxR;
      const rMid = (r1 + r2) * 0.5;

      if (pair.status === 'unstable') {
        const pulse = 0.5 + 0.5 * Math.sin(state.simTime * 8);
        ctx.strokeStyle = `rgba(255, 86, 110, ${(0.22 + pulse * 0.28).toFixed(2)})`;
        ctx.lineWidth = Math.max(3, r2 - r1);
        ctx.beginPath();
        ctx.arc(cx, cy, rMid, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pair.resonanceLabel) {
        ctx.strokeStyle = 'rgba(99, 245, 178, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(cx, cy, rMid, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '700 10px "SpaceMono", monospace';
        ctx.fillStyle = '#63f5b2';
        ctx.textAlign = 'left';
        ctx.fillText(`♪ ${pair.resonanceLabel}`, cx + rMid * 0.72, cy - rMid * 0.72);
      }
    }

    // Draw each placed planet
    for (const p of sorted) {
      const rBase = builderAUToNormalized(p.distanceAU) * maxR;
      const wobble = p.perturbation > 0 ? Math.sin(state.simTime * 16 + p.angle) * p.perturbation * 12 : 0;
      const r = Math.max(18, rBase + wobble);

      const isSelected = p.id === state.builderSelectedPlanetId;
      const isDragging = p.id === state.builderDraggingId;

      ctx.strokeStyle = isSelected || isDragging
        ? 'rgba(77, 225, 255, 0.85)'
        : p.collided
        ? 'rgba(255, 86, 110, 0.85)'
        : 'rgba(130, 195, 245, 0.42)';
      ctx.lineWidth = isSelected || isDragging ? 2 : 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, rBase, 0, Math.PI * 2);
      ctx.stroke();

      const px = cx + Math.cos(p.angle) * r;
      const py = cy + Math.sin(p.angle) * r;
      const pr = planetDisplayRadius(p.radiusEarth, false);
      const col = PLANET_COLORS[p.type];

      const glow = ctx.createRadialGradient(px, py, pr * 0.2, px, py, pr * 2.2);
      glow.addColorStop(0, col.glow);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, pr * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.collided ? '#ff566e' : col.fill;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      if (isSelected || isDragging) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, pr + 4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = '700 11px "SpaceMono", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(`${p.distanceAU.toFixed(2)} AU`, px, py - pr - 9);
      }

      this.builderPlanetHits.push({ id: p.id, x: px, y: py, r: Math.max(18, pr + 8) });
    }

    // Sparks from collisions
    for (const sp of state.builderSparks) {
      const a = Math.max(0, sp.life / sp.maxLife);
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.5 + a * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawMiniBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    pct: number,
    color: string
  ): void {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    this.roundRect(ctx, x, y, w, h, 3);
    ctx.fill();
    ctx.fillStyle = color;
    this.roundRect(ctx, x, y, Math.max(3, (w * Math.min(100, pct)) / 100), h, 3);
    ctx.fill();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }
}
