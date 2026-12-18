// Real-Time Kinetic FX Particle Stream Visualizer
// Renders luminous currency flow particles splitting into Rewards (volt-emerald)
// vs. 2.5% Foreign Exchange Fee Loss (crimson shear) at 60fps.

export class FXStreamCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.isForeign = true;
    this.amount = 1200;
    this.particles = [];
    this.isVisible = true;
    this.w = 0;
    this.h = 0;

    this.resize();
    this.seedParticles();

    window.addEventListener('resize', () => this.resize(), { passive: true });
    const obs = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.05 }
    );
    obs.observe(canvas);

    this.tick();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.w = rect.width || 600;
    this.h = rect.height || 180;
    this.canvas.width = Math.floor(this.w * this.dpr);
    this.canvas.height = Math.floor(this.h * this.dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setState(amount, isForeign) {
    this.amount = amount;
    this.isForeign = isForeign;
  }

  seedParticles() {
    this.particles = [];
    for (let i = 0; i < 95; i++) {
      this.particles.push(this.spawnParticle(Math.random()));
    }
  }

  spawnParticle(initialProgress = 0) {
    const isFeeShear = this.isForeign && Math.random() < 0.62;
    return {
      p: initialProgress,
      speed: 0.0045 + Math.random() * 0.0055,
      jitter: (Math.random() - 0.5) * 18,
      size: 1.4 + Math.random() * 2.2,
      isFeeShear,
      alpha: 0.45 + Math.random() * 0.55,
    };
  }

  tick() {
    requestAnimationFrame(() => this.tick());
    if (!this.isVisible) return;

    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    ctx.clearRect(0, 0, w, h);

    const midY = h * 0.5;
    const splitX = w * 0.42;

    // Draw hairline architectural guide conduits
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    // Main trunk
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(splitX, midY);
    ctx.stroke();

    // Upper reward conduit (refined platinum-emerald)
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.26)';
    ctx.beginPath();
    ctx.moveTo(splitX, midY);
    ctx.bezierCurveTo(splitX + w * 0.16, midY, w * 0.68, h * 0.24, w, h * 0.24);
    ctx.stroke();

    // Lower FX shear conduit (refined vermilion)
    ctx.strokeStyle = this.isForeign ? 'rgba(244, 63, 94, 0.34)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.moveTo(splitX, midY);
    ctx.bezierCurveTo(splitX + w * 0.16, midY, w * 0.68, h * 0.78, w, h * 0.78);
    ctx.stroke();
    ctx.restore();

    // Speed scales smoothly with purchase volume
    const speedBoost = 0.85 + (this.amount / 5000) * 1.1;

    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      pt.p += pt.speed * speedBoost;
      if (pt.p >= 1) {
        this.particles[i] = this.spawnParticle(0);
        continue;
      }

      const x = pt.p * w;
      let y = midY + pt.jitter * 0.35;
      let color = '#EAE6DF';

      if (x > splitX) {
        const t = (x - splitX) / (w - splitX);
        const eased = t * t * (3 - 2 * t);
        if (pt.isFeeShear && this.isForeign) {
          y = midY + (h * 0.78 - midY) * eased + pt.jitter * 0.45;
          color = '#F87171';
        } else {
          y = midY + (h * 0.24 - midY) * eased + pt.jitter * 0.45;
          color = '#6EE7B7';
        }
      }

      // Luminous particle + soft optical halo
      ctx.save();
      ctx.globalAlpha = pt.alpha * Math.sin(pt.p * Math.PI);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.arc(x, y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Crisp conduit terminal labels
    ctx.save();
    ctx.font = '500 11px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = 'rgba(110, 231, 183, 0.9)';
    ctx.textAlign = 'right';
    ctx.fillText('Reward yield preserved →', w - 12, h * 0.24 - 12);

    ctx.fillStyle = this.isForeign ? 'rgba(248, 113, 113, 0.92)' : 'rgba(255,255,255,0.34)';
    ctx.fillText(this.isForeign ? '2.5% FX fee lost at settlement ↘' : 'Domestic CAD · 0% FX loss', w - 12, h * 0.78 + 18);
    ctx.restore();
  }
}
