(() => {
  'use strict';

  const BounceArcade = (window.BounceArcade = window.BounceArcade || {});

  /**
   * 60fps Nokia Bounce-inspired 2D physics & game state engine.
   */
  class BouncePhysics {
    /**
     * @param {object} options
     * @param {Array} options.levels
     * @param {number} options.viewportWidth
     * @param {number} options.viewportHeight
     * @param {object} options.sound
     * @param {object} options.callbacks
     */
    constructor({ levels, viewportWidth, viewportHeight, sound, callbacks }) {
      this.levels = levels;
      this.viewportWidth = viewportWidth;
      this.viewportHeight = viewportHeight;
      this.sound = sound;
      this.callbacks = callbacks;

      this.keys = { left: false, right: false, jump: false };
      this.selectedLevelIdx = 0;
      this.currentLevelIdx = 0;
      this.gameMode = 'menu'; // 'menu' | 'playing' | 'paused' | 'complete' | 'gameover'

      this.lives = 3;
      this.score = 0;
      this.levelTime = 0;
      this.cameraX = 0;
      this.particles = [];
      this.levelState = null;

      this.ball = {
        x: 90,
        y: 420,
        vx: 0,
        vy: 0,
        r: 18,
        angle: 0,
        grounded: false,
        inWater: false,
        scaleX: 1,
        scaleY: 1,
        invulnTimer: 0
      };
    }

    /**
     * Loads a stage by index and optionally resets player lives.
     * @param {number} idx
     * @param {boolean} [resetLives=false]
     */
    loadLevel(idx, resetLives = false) {
      this.currentLevelIdx = idx;
      const def = this.levels[idx];
      this.levelState = {
        ...def,
        rings: def.rings.map((ring) => ({ ...ring, collected: false })),
        gateOpen: false
      };
      if (resetLives) {
        this.lives = 3;
      }
      this.levelTime = 0;
      this.particles = [];
      this.resetBallToSpawn();
      this.callbacks.onHudSync?.(this.getHudSnapshot());
    }

    /**
     * Resets the red ball to the current level's spawn point with brief invulnerability.
     */
    resetBallToSpawn() {
      const def = this.levels[this.currentLevelIdx];
      this.ball.x = def.spawn.x;
      this.ball.y = def.spawn.y;
      this.ball.vx = 0;
      this.ball.vy = 0;
      this.ball.angle = 0;
      this.ball.grounded = false;
      this.ball.inWater = false;
      this.ball.scaleX = 1;
      this.ball.scaleY = 1;
      this.ball.invulnTimer = 0.8;
      this.cameraX = Math.max(
        0,
        Math.min(def.width - this.viewportWidth, this.ball.x - this.viewportWidth * 0.35)
      );
    }

    /**
     * Returns current HUD metrics.
     */
    getHudSnapshot() {
      const rings = this.levelState ? this.levelState.rings : [];
      return {
        lives: this.lives,
        collectedRings: rings.filter((r) => r.collected).length,
        totalRings: rings.length,
        levelName: this.levelState ? this.levelState.name : 'Level 1',
        score: this.score
      };
    }

    /**
     * Spawns radial burst particles for rings, bouncers, and hazards.
     */
    spawnParticles(x, y, color, count = 14) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 70 + Math.random() * 170;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          r: 3 + Math.random() * 4,
          color,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7
        });
      }
    }

    /**
     * Circle-vs-AABB collision test returning normal and penetration depth.
     */
    circleRectCollision(cx, cy, cr, rx, ry, rw, rh) {
      const closestX = Math.max(rx, Math.min(cx, rx + rw));
      const closestY = Math.max(ry, Math.min(cy, ry + rh));
      const dx = cx - closestX;
      const dy = cy - closestY;
      const distSq = dx * dx + dy * dy;
      if (distSq >= cr * cr) return null;
      const dist = Math.sqrt(distSq) || 0.0001;
      return {
        nx: dx / dist,
        ny: dy / dist,
        penetration: cr - dist
      };
    }

    /**
     * Advances physics simulation by dt seconds (clamped for 60fps stability).
     * @param {number} dt
     */
    update(dt) {
      const ball = this.ball;

      if (this.gameMode === 'menu') {
        // Gentle live demo bounce behind the start screen
        this.levelTime += dt;
        ball.vy += 980 * dt;
        ball.y += ball.vy * dt;
        ball.x = 120 + Math.sin(this.levelTime * 1.4) * 55;
        ball.angle += Math.cos(this.levelTime * 1.4) * 2.2 * dt;
        if (ball.y + ball.r >= 480) {
          ball.y = 480 - ball.r;
          ball.vy = -440;
          ball.scaleX = 1.28;
          ball.scaleY = 0.74;
        }
        ball.scaleX += (1 - ball.scaleX) * Math.min(1, dt * 14);
        ball.scaleY += (1 - ball.scaleY) * Math.min(1, dt * 14);
        return;
      }

      if (this.gameMode !== 'playing') return;

      this.levelTime += dt;
      if (ball.invulnTimer > 0) {
        ball.invulnTimer -= dt;
      }

      // Check water overlap for buoyancy
      let activeWater = null;
      for (const w of this.levelState.waters) {
        if (
          ball.x + ball.r > w.x &&
          ball.x - ball.r < w.x + w.w &&
          ball.y + ball.r > w.y &&
          ball.y - ball.r < w.y + w.h
        ) {
          activeWater = w;
          break;
        }
      }
      ball.inWater = Boolean(activeWater);

      // Horizontal rolling momentum
      const accel = ball.inWater ? 760 : 1250;
      const maxVx = ball.inWater ? 230 : 340;
      if (this.keys.left) ball.vx -= accel * dt;
      if (this.keys.right) ball.vx += accel * dt;

      if (!this.keys.left && !this.keys.right) {
        const drag = ball.grounded ? 0.86 : ball.inWater ? 0.92 : 0.96;
        ball.vx *= Math.pow(drag, dt * 60);
        if (Math.abs(ball.vx) < 4) ball.vx = 0;
      }
      ball.vx = Math.max(-maxVx, Math.min(maxVx, ball.vx));

      // Gravity & Water Buoyancy
      if (ball.inWater) {
        ball.vy -= 420 * dt;
        ball.vy *= Math.pow(0.95, dt * 60);
        const nearSurface = ball.y <= activeWater.y + ball.r * 1.35;
        if (this.keys.jump && nearSurface) {
          ball.vy = -490;
          ball.scaleX = 0.8;
          ball.scaleY = 1.22;
          this.sound.playBounce(0.95);
        } else if (this.keys.jump) {
          ball.vy -= 260 * dt;
        }
        ball.vy = Math.max(-490, Math.min(260, ball.vy));
      } else {
        ball.vy += 1220 * dt;
        ball.vy = Math.min(820, ball.vy);
      }

      // Jump when grounded
      if (this.keys.jump && ball.grounded && !ball.inWater) {
        ball.vy = -560;
        ball.grounded = false;
        ball.scaleX = 0.78;
        ball.scaleY = 1.26;
        this.sound.playBounce(1.05);
      }

      // Integrate position & angular roll
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.angle += (ball.vx / ball.r) * dt;
      ball.grounded = false;

      // Resolve brick platform collisions with elastic restitution
      for (const p of this.levelState.platforms) {
        const hit = this.circleRectCollision(ball.x, ball.y, ball.r, p.x, p.y, p.w, p.h);
        if (!hit) continue;

        ball.x += hit.nx * hit.penetration;
        ball.y += hit.ny * hit.penetration;

        const vn = ball.vx * hit.nx + ball.vy * hit.ny;
        if (vn < 0) {
          const restitution = hit.ny < -0.5 ? 0.42 : 0.6;
          ball.vx -= (1 + restitution) * vn * hit.nx;
          ball.vy -= (1 + restitution) * vn * hit.ny;

          if (Math.abs(vn) > 130) {
            if (Math.abs(hit.ny) > 0.5) {
              ball.scaleX = 1.24;
              ball.scaleY = 0.76;
            } else {
              ball.scaleX = 0.78;
              ball.scaleY = 1.22;
            }
            if (Math.abs(vn) > 190) {
              this.sound.playBounce(0.9);
            }
          }
        }

        if (hit.ny < -0.55) {
          ball.grounded = true;
          if (Math.abs(ball.vy) < 45) ball.vy = 0;
        }
      }

      // Resolve bouncy rubber blocks
      for (const b of this.levelState.bouncers) {
        const hit = this.circleRectCollision(ball.x, ball.y, ball.r, b.x, b.y, b.w, b.h);
        if (!hit) continue;

        ball.x += hit.nx * hit.penetration;
        ball.y += hit.ny * hit.penetration;
        if (hit.ny < -0.3) {
          ball.vy = -760;
          ball.grounded = false;
          ball.scaleX = 0.72;
          ball.scaleY = 1.35;
          this.spawnParticles(ball.x, b.y, '#FFD700', 8);
          this.sound.playSpring();
        } else {
          ball.vx = hit.nx * 360;
        }
      }

      // Resolve spike hazards and bottomless pit falls
      let hazardTriggered = ball.y - ball.r > this.viewportHeight + 24;
      if (!hazardTriggered && ball.invulnTimer <= 0) {
        for (const s of this.levelState.spikes) {
          const hit = this.circleRectCollision(
            ball.x,
            ball.y,
            ball.r - 2,
            s.x + 4,
            s.y + 4,
            s.w - 8,
            s.h - 4
          );
          if (hit) {
            hazardTriggered = true;
            break;
          }
        }
      }

      if (hazardTriggered) {
        this.handleHazardHit();
        return;
      }

      // Collect golden rings
      for (const ring of this.levelState.rings) {
        if (ring.collected) continue;
        const dx = ball.x - ring.x;
        const dy = ball.y - ring.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < ball.r + 22) {
          ring.collected = true;
          this.score += 100;
          this.sound.playRing();
          this.spawnParticles(ring.x, ring.y, '#FFD700', 14);
          if (this.levelState.rings.every((item) => item.collected)) {
            this.levelState.gateOpen = true;
            this.spawnParticles(
              this.levelState.gate.x + 28,
              this.levelState.gate.y + 54,
              '#FFD700',
              22
            );
          }
          this.callbacks.onHudSync?.(this.getHudSnapshot());
        }
      }

      // Check unlocked exit gate
      if (this.levelState.gateOpen) {
        const g = this.levelState.gate;
        if (
          ball.x + ball.r > g.x &&
          ball.x - ball.r < g.x + g.w &&
          ball.y + ball.r > g.y &&
          ball.y - ball.r < g.y + g.h
        ) {
          this.completeCurrentLevel();
          return;
        }
      }

      // Spring-recover squash and stretch
      ball.scaleX += (1 - ball.scaleX) * Math.min(1, dt * 14);
      ball.scaleY += (1 - ball.scaleY) * Math.min(1, dt * 14);

      // Update particle bursts
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 320 * dt;
        if (pt.life <= 0) {
          this.particles.splice(i, 1);
        }
      }

      // Smooth horizontal camera follow
      const targetCam = Math.max(
        0,
        Math.min(this.levelState.width - this.viewportWidth, ball.x - this.viewportWidth * 0.38)
      );
      this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 8);
    }

    /**
     * Handles life loss, respawn, or game over transition.
     */
    handleHazardHit() {
      this.sound.playBuzz();
      this.spawnParticles(this.ball.x, Math.min(this.ball.y, this.viewportHeight - 10), '#FF1E1E', 18);
      this.lives -= 1;
      this.callbacks.onHudSync?.(this.getHudSnapshot());

      if (this.lives <= 0) {
        this.gameMode = 'gameover';
        this.callbacks.onGameOver?.(this.getHudSnapshot());
      } else {
        this.resetBallToSpawn();
      }
    }

    /**
     * Finalizes score bonus and triggers level complete / victory callback.
     */
    completeCurrentLevel() {
      this.gameMode = 'complete';
      this.sound.playFanfare();
      const timeBonus = Math.max(0, Math.round((90 - this.levelTime) * 10));
      this.score += timeBonus;
      const hud = this.getHudSnapshot();
      this.callbacks.onHudSync?.(hud);
      this.callbacks.onLevelComplete?.({
        ...hud,
        timeBonus,
        isFinalLevel: this.currentLevelIdx >= this.levels.length - 1
      });
    }
  }

  BounceArcade.BouncePhysics = BouncePhysics;
})();
