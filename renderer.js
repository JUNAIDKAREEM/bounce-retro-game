(() => {
  'use strict';

  const BounceArcade = (window.BounceArcade = window.BounceArcade || {});

  /**
   * HTML5 Canvas 2D vector renderer matching the Bounce Arcade Stitch palette.
   */
  class BounceRenderer {
    /**
     * @param {HTMLCanvasElement} canvas
     */
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
    }

    /**
     * Renders the complete game world, entities, particles, and camera view.
     * @param {object} physics BouncePhysics instance
     */
    render(physics) {
      const { ctx, canvas } = this;
      const { levelState, ball, particles, cameraX } = physics;
      if (!levelState) return;

      // Sky Backdrop (#87CEEB)
      ctx.fillStyle = '#87CEEB';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Parallax flat-shaded clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      for (let i = 0; i < 6; i++) {
        const rawX = i * 260 - cameraX * 0.25;
        const wrapW = canvas.width + 220;
        const cx = (((rawX % wrapW) + wrapW) % wrapW) - 110;
        const cy = 75 + (i % 3) * 48;
        ctx.beginPath();
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.arc(cx + 24, cy - 8, 32, 0, Math.PI * 2);
        ctx.arc(cx + 52, cy, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(-cameraX, 0);

      // Water pools (back layer)
      for (const w of levelState.waters) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillRect(w.x, w.y, w.w, 4);
      }

      this.drawGate(levelState.gate, levelState.gateOpen);

      for (const p of levelState.platforms) {
        this.drawBrickPlatform(p);
      }

      for (const b of levelState.bouncers) {
        this.drawBouncer(b);
      }

      for (const s of levelState.spikes) {
        this.drawSpikes(s);
      }

      for (const r of levelState.rings) {
        this.drawRing(r);
      }

      this.drawBall(ball);

      // Translucent water shimmer overlay (front layer)
      for (const w of levelState.waters) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.fillRect(w.x, w.y, w.w, w.h);
      }

      // Particle bursts
      for (const pt of particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    drawBrickPlatform(p) {
      const { ctx } = this;
      ctx.fillStyle = '#B22222';
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Top highlight strip
      ctx.fillStyle = '#D13B3B';
      ctx.fillRect(p.x, p.y, p.w, 4);

      // Crisp mortar grid
      ctx.strokeStyle = '#7A1515';
      ctx.lineWidth = 2;
      const brickH = 20;
      const brickW = 40;

      for (let row = 0; row * brickH < p.h; row++) {
        const y = p.y + row * brickH;
        if (row > 0) {
          ctx.beginPath();
          ctx.moveTo(p.x, y);
          ctx.lineTo(p.x + p.w, y);
          ctx.stroke();
        }
        const offset = (row % 2) * (brickW / 2);
        for (let colX = p.x + offset; colX < p.x + p.w; colX += brickW) {
          if (colX > p.x) {
            ctx.beginPath();
            ctx.moveTo(colX, y);
            ctx.lineTo(colX, Math.min(p.y + p.h, y + brickH));
            ctx.stroke();
          }
        }
      }
      ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
    }

    drawSpikes(s) {
      const { ctx } = this;
      const toothW = 18;
      const count = Math.floor(s.w / toothW);
      for (let i = 0; i < count; i++) {
        const sx = s.x + i * toothW;
        const sy = s.y + s.h;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + toothW / 2, s.y);
        ctx.lineTo(sx + toothW, sy);
        ctx.closePath();
        ctx.fillStyle = '#475569';
        ctx.fill();
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Left bevel highlight
        ctx.beginPath();
        ctx.moveTo(sx + 2, sy - 1);
        ctx.lineTo(sx + toothW / 2, s.y + 2);
        ctx.lineTo(sx + toothW / 2, sy - 1);
        ctx.closePath();
        ctx.fillStyle = '#64748B';
        ctx.fill();
      }
    }

    drawBouncer(b) {
      const { ctx } = this;
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(b.x, b.y + 6, b.w, b.h - 6);
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(b.x - 2, b.y, b.w + 4, 9);
      ctx.strokeStyle = '#7A1515';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(b.x - 2, b.y, b.w + 4, 9);
    }

    drawRing(r) {
      const { ctx } = this;
      const color = r.collected ? '#94A3B8' : '#FFD700';
      const inner = r.collected ? '#64748B' : '#FFF3B0';
      ctx.save();
      ctx.translate(r.x, r.y);
      if (r.orientation === 'horizontal') {
        ctx.scale(1, 0.45);
      } else {
        ctx.scale(0.45, 1);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.lineWidth = 9;
      ctx.strokeStyle = color;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-2, -2, 24, Math.PI * 1.1, Math.PI * 1.85);
      ctx.lineWidth = 3;
      ctx.strokeStyle = inner;
      ctx.stroke();
      ctx.restore();
    }

    drawGate(g, isOpen) {
      const { ctx } = this;
      ctx.save();
      ctx.fillStyle = isOpen ? '#0F172A' : '#334155';
      ctx.fillRect(g.x, g.y, g.w, g.h);

      ctx.strokeStyle = isOpen ? '#FFD700' : '#94A3B8';
      ctx.lineWidth = 5;
      ctx.strokeRect(g.x, g.y, g.w, g.h);

      ctx.beginPath();
      ctx.rect(g.x + 6, g.y + 6, g.w - 12, g.h - 12);
      ctx.clip();

      if (isOpen) {
        const grad = ctx.createLinearGradient(g.x, g.y, g.x, g.y + g.h);
        grad.addColorStop(0, '#FFD700');
        grad.addColorStop(0.5, '#38BDF8');
        grad.addColorStop(1, '#FF1E1E');
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(g.x + 6, g.y + 6, g.w - 12, g.h - 12);
      } else {
        ctx.fillStyle = '#475569';
        for (let y = g.y - 40; y < g.y + g.h + 40; y += 18) {
          ctx.beginPath();
          ctx.moveTo(g.x, y);
          ctx.lineTo(g.x + g.w, y + 24);
          ctx.lineTo(g.x + g.w, y + 32);
          ctx.lineTo(g.x, y + 8);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawBall(ball) {
      if (ball.invulnTimer > 0 && Math.floor(ball.invulnTimer * 16) % 2 === 0) {
        return;
      }
      const { ctx } = this;
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.scale(ball.scaleX, ball.scaleY);

      // Base glossy crimson circle
      ctx.beginPath();
      ctx.arc(0, 0, ball.r, 0, Math.PI * 2);
      ctx.fillStyle = '#FF1E1E';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#990000';
      ctx.stroke();

      // Rotating meridian line for rolling motion feedback
      ctx.save();
      ctx.rotate(ball.angle);
      ctx.beginPath();
      ctx.arc(0, 0, ball.r - 4, -0.4, 0.7);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Soft white specular highlight
      ctx.save();
      ctx.translate(-ball.r * 0.32, -ball.r * 0.34);
      ctx.rotate(-0.45);
      ctx.beginPath();
      ctx.ellipse(0, 0, ball.r * 0.32, ball.r * 0.18, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }
  }

  BounceArcade.BounceRenderer = BounceRenderer;
})();
