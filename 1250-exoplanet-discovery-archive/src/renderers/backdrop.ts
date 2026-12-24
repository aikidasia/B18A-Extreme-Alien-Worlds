interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  hue: string;
}

export class BackdropRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private bgImage: HTMLImageElement;
  private bgReady = false;
  private stars: Star[] = [];
  private time = 0;
  private width = 1280;
  private height = 720;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for backdrop');
    this.ctx = ctx;

    this.bgImage = new Image();
    this.bgImage.onload = () => {
      this.bgReady = true;
    };
    this.bgImage.src = 'assets/backgrounds/observatory_backdrop.png';

    // Deterministic starfield
    let seed = 4219;
    const rand = (): number => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const hues = ['#e0f2fe', '#fef3c7', '#bae6fd', '#c4b5fd', '#ffffff'];
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: rand(),
        y: rand(),
        r: 0.6 + rand() * 1.6,
        phase: rand() * Math.PI * 2,
        speed: 0.6 + rand() * 1.8,
        hue: hues[Math.floor(rand() * hues.length)],
      });
    }

    this.resize();
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth || 1280;
    this.height = window.innerHeight || 720;
    this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  update(dt: number): void {
    this.time += dt;
  }

  render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.fillStyle = '#050914';
    ctx.fillRect(0, 0, w, h);

    if (this.bgReady) {
      const imgRatio = this.bgImage.naturalWidth / Math.max(1, this.bgImage.naturalHeight);
      const viewRatio = w / Math.max(1, h);
      let drawW = w * 1.04;
      let drawH = h * 1.04;
      if (viewRatio > imgRatio) {
        drawH = drawW / imgRatio;
      } else {
        drawW = drawH * imgRatio;
      }
      const ox = (w - drawW) * 0.5 + Math.sin(this.time * 0.08) * 10;
      const oy = (h - drawH) * 0.5 + Math.cos(this.time * 0.06) * 8;
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.drawImage(this.bgImage, ox, oy, drawW, drawH);
      ctx.restore();
    }

    // Subtle cosmic vignette
    const vignette = ctx.createRadialGradient(
      w * 0.5,
      h * 0.45,
      Math.min(w, h) * 0.15,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.75,
    );
    vignette.addColorStop(0, 'rgba(8, 22, 48, 0.05)');
    vignette.addColorStop(1, 'rgba(3, 7, 16, 0.68)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Subtle celestial observatory astrolabe rings in background
    ctx.save();
    ctx.translate(w * 0.5, h * 0.52);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
    ctx.lineWidth = 1;
    const baseR = Math.min(w, h) * 0.36;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, baseR + i * 70, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.rotate(this.time * 0.025);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.06)';
    ctx.setLineDash([6, 16]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR + 35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Twinkling stars
    for (const s of this.stars) {
      const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
      ctx.fillStyle = s.hue;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
