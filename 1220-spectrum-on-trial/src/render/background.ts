interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  hue: string;
  phase: number;
}

export class CourtroomBackground {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly bgImage = new Image();
  private bgReady = false;
  private width = 1280;
  private height = 720;
  private time = 0;
  private readonly particles: Particle[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for background');
    this.ctx = ctx;

    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/bg/courtroom_observatory.png';

    const colors = ['#38bdf8', '#34d399', '#fbbf24', '#818cf8'];
    for (let i = 0; i < 42; i++) {
      this.particles.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.006,
        vy: -0.004 - Math.random() * 0.008,
        alpha: 0.16 + Math.random() * 0.35,
        hue: colors[i % colors.length],
        phase: Math.random() * Math.PI * 2,
      });
    }
    this.resize();
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public update(dt: number): void {
    this.time += dt;
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -0.04) {
        p.y = 1.04;
        p.x = Math.random();
      }
      if (p.x < -0.04) p.x = 1.04;
      if (p.x > 1.04) p.x = -0.04;
    }
  }

  public render(isTitleScreen: boolean): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.fillStyle = '#070c17';
    ctx.fillRect(0, 0, w, h);

    if (this.bgReady && this.bgImage.naturalWidth > 0) {
      // Cover-fit with very subtle breathing drift
      const scale = Math.max(w / this.bgImage.naturalWidth, h / this.bgImage.naturalHeight) * 1.03;
      const drawW = this.bgImage.naturalWidth * scale;
      const drawH = this.bgImage.naturalHeight * scale;
      const dx = (w - drawW) * 0.5 + Math.sin(this.time * 0.18) * 6;
      const dy = (h - drawH) * 0.5 + Math.cos(this.time * 0.14) * 4;
      ctx.globalAlpha = isTitleScreen ? 0.72 : 0.34;
      ctx.drawImage(this.bgImage, dx, dy, drawW, drawH);
      ctx.globalAlpha = 1;
    }

    // Vignette and courtroom slate tint for high UI contrast
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, Math.min(w, h) * 0.12, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    if (isTitleScreen) {
      grad.addColorStop(0, 'rgba(7, 14, 28, 0.25)');
      grad.addColorStop(1, 'rgba(4, 8, 18, 0.84)');
    } else {
      grad.addColorStop(0, 'rgba(8, 15, 30, 0.62)');
      grad.addColorStop(1, 'rgba(4, 8, 16, 0.92)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // On title screen, draw a live glowing animated spectral wave across the chamber
    if (isTitleScreen) {
      this.renderTitleSpectrumRibbon(ctx, w, h);
    }

    // Subtle floating observatory motes
    for (const p of this.particles) {
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 1.8 + p.phase);
      ctx.beginPath();
      ctx.fillStyle = p.hue;
      ctx.globalAlpha = p.alpha * pulse * (isTitleScreen ? 1 : 0.65);
      ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private renderTitleSpectrumRibbon(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const baseY = h * 0.64;
    ctx.save();
    ctx.beginPath();
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * w;
      const peak1 = Math.exp(-Math.pow((t - 0.22) / 0.032, 2)) * 52;
      const peak2 = Math.exp(-Math.pow((t - 0.46) / 0.04, 2)) * 68;
      const peak3 = Math.exp(-Math.pow((t - 0.71) / 0.036, 2)) * 58;
      const peak4 = Math.exp(-Math.pow((t - 0.84) / 0.028, 2)) * 42;
      const wave = Math.sin(t * 16 + this.time * 1.4) * 5 + Math.cos(t * 28 - this.time * 0.9) * 3;
      const y = baseY - (peak1 + peak2 + peak3 + peak4) * (0.85 + 0.15 * Math.sin(this.time * 1.1 + t * 5)) + wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.restore();
  }
}
