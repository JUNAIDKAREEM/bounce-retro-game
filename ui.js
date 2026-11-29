(() => {
  'use strict';

  const BounceArcade = (window.BounceArcade = window.BounceArcade || {});

  /**
   * Manages HUD badges, modal overlays, level picker, and keyboard/touch controls.
   */
  class ArcadeUI {
    /**
     * @param {object} options
     * @param {object} options.physics BouncePhysics instance
     * @param {object} options.sound SoundEngine instance
     */
    constructor({ physics, sound }) {
      this.physics = physics;
      this.sound = sound;
      this.modeBeforeHelp = 'menu';

      // HUD elements
      this.hudLives = document.getElementById('hud-lives');
      this.hudRings = document.getElementById('hud-rings');
      this.hudLevelText = document.querySelector('#hud-level span');
      this.hudScore = document.getElementById('hud-score');

      // Overlays
      this.overlayStart = document.getElementById('overlay-start');
      this.overlayComplete = document.getElementById('overlay-complete');
      this.overlayGameover = document.getElementById('overlay-gameover');
      this.overlayHelp = document.getElementById('overlay-help');

      // Summary card fields
      this.completeEyebrow = document.getElementById('complete-eyebrow');
      this.completeTitle = document.getElementById('complete-title');
      this.statRings = document.getElementById('stat-rings');
      this.statBonus = document.getElementById('stat-bonus');
      this.statTotal = document.getElementById('stat-total');
      this.btnNextLabel = document.getElementById('btn-next-label');

      this.goRings = document.getElementById('go-rings');
      this.goScore = document.getElementById('go-score');

      // Controls
      this.btnSound = document.getElementById('btn-sound');
      this.iconSound = document.getElementById('icon-sound');
      this.btnRestart = document.getElementById('btn-restart');
      this.btnHelp = document.getElementById('btn-help');
      this.btnCloseHelp = document.getElementById('btn-close-help');
      this.btnResumeHelp = document.getElementById('btn-resume-help');
      this.btnPlay = document.getElementById('btn-play');
      this.btnNextLevel = document.getElementById('btn-next-level');
      this.btnTryAgain = document.getElementById('btn-try-again');
      this.btnMenuComplete = document.getElementById('btn-menu-complete');
      this.btnMenuGameover = document.getElementById('btn-menu-gameover');
      this.levelPickBtns = document.querySelectorAll('.level-pick-btn');
    }

    /**
     * Binds all DOM button, keyboard, and touch/pointer listeners.
     */
    bindEvents() {
      this.levelPickBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.level);
          this.physics.selectedLevelIdx = idx;
          this.levelPickBtns.forEach((item) => {
            item.classList.toggle('is-active', Number(item.dataset.level) === idx);
          });
          this.physics.loadLevel(idx, true);
        });
      });

      this.btnPlay.addEventListener('click', () => {
        this.startGame(this.physics.selectedLevelIdx);
      });

      this.btnNextLevel.addEventListener('click', () => {
        if (this.physics.currentLevelIdx >= this.physics.levels.length - 1) {
          this.startGame(0);
        } else {
          this.overlayComplete.classList.add('hidden');
          this.physics.loadLevel(this.physics.currentLevelIdx + 1, false);
          this.physics.gameMode = 'playing';
        }
      });

      this.btnTryAgain.addEventListener('click', () => {
        this.startGame(this.physics.currentLevelIdx);
      });

      this.btnMenuComplete.addEventListener('click', () => this.showStartMenu());
      this.btnMenuGameover.addEventListener('click', () => this.showStartMenu());

      this.btnRestart.addEventListener('click', () => {
        if (this.physics.gameMode === 'menu') return;
        this.startGame(this.physics.currentLevelIdx);
      });

      this.btnSound.addEventListener('click', () => {
        const muted = this.sound.toggleMute();
        this.iconSound.textContent = muted ? 'volume_off' : 'volume_up';
      });

      this.btnHelp.addEventListener('click', () => this.openHelp());
      this.btnCloseHelp.addEventListener('click', () => this.closeHelp());
      this.btnResumeHelp.addEventListener('click', () => this.closeHelp());

      this.bindKeyboard();
      this.bindTouchButton(document.getElementById('touch-left'), 'left');
      this.bindTouchButton(document.getElementById('touch-right'), 'right');
      this.bindTouchButton(document.getElementById('touch-jump'), 'jump');
    }

    bindKeyboard() {
      window.addEventListener('keydown', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', ' '].includes(e.key)) {
          if (this.physics.gameMode === 'playing') {
            e.preventDefault();
          }
        }
        if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
          this.physics.keys.left = true;
        }
        if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
          this.physics.keys.right = true;
        }
        if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp' || e.key === ' ') {
          this.physics.keys.jump = true;
        }
        if ((e.key === 'r' || e.key === 'R') && this.physics.gameMode === 'playing') {
          this.startGame(this.physics.currentLevelIdx);
        }
        if (e.key === 'Escape' && !this.overlayHelp.classList.contains('hidden')) {
          this.closeHelp();
        }
      });

      window.addEventListener('keyup', (e) => {
        if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
          this.physics.keys.left = false;
        }
        if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
          this.physics.keys.right = false;
        }
        if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp' || e.key === ' ') {
          this.physics.keys.jump = false;
        }
      });

      // Clear stuck keys when window loses focus
      window.addEventListener('blur', () => {
        this.physics.keys.left = false;
        this.physics.keys.right = false;
        this.physics.keys.jump = false;
      });
    }

    bindTouchButton(el, keyName) {
      if (!el) return;
      const press = (e) => {
        e.preventDefault();
        this.physics.keys[keyName] = true;
        el.classList.add('is-pressed');
        this.sound.ensureContext();
      };
      const release = (e) => {
        e.preventDefault();
        this.physics.keys[keyName] = false;
        el.classList.remove('is-pressed');
      };
      el.addEventListener('pointerdown', press);
      el.addEventListener('pointerup', release);
      el.addEventListener('pointerleave', release);
      el.addEventListener('pointercancel', release);
    }

    /**
     * Updates the frosted-glass HUD pills with current game metrics.
     */
    syncHUD(snapshot) {
      this.hudRings.textContent = `${String(snapshot.collectedRings).padStart(2, '0')} / ${String(snapshot.totalRings).padStart(2, '0')}`;
      this.hudLevelText.textContent = snapshot.levelName;
      this.hudScore.textContent = String(snapshot.score).padStart(4, '0');

      this.hudLives.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const dot = document.createElement('span');
        dot.className = i < snapshot.lives ? 'life-dot' : 'life-dot is-lost';
        this.hudLives.appendChild(dot);
      }
    }

    showStartMenu() {
      this.physics.gameMode = 'menu';
      this.overlayComplete.classList.add('hidden');
      this.overlayGameover.classList.add('hidden');
      this.overlayStart.classList.remove('hidden');
      this.physics.loadLevel(this.physics.selectedLevelIdx, true);
    }

    startGame(levelIdx) {
      this.physics.score = 0;
      this.physics.loadLevel(levelIdx, true);
      this.overlayStart.classList.add('hidden');
      this.overlayComplete.classList.add('hidden');
      this.overlayGameover.classList.add('hidden');
      this.physics.gameMode = 'playing';
      this.sound.ensureContext();
    }

    showLevelComplete(summary) {
      this.statRings.textContent = `${String(summary.collectedRings).padStart(2, '0')} / ${String(summary.totalRings).padStart(2, '0')}`;
      this.statBonus.textContent = `+${summary.timeBonus}`;
      this.statTotal.textContent = String(summary.score);

      if (summary.isFinalLevel) {
        this.completeEyebrow.textContent = 'All Stages Clear';
        this.completeTitle.textContent = 'Victory!';
        this.btnNextLabel.textContent = 'Play Again';
      } else {
        this.completeEyebrow.textContent = 'Stage Clear';
        this.completeTitle.textContent = `${summary.levelName} Complete`;
        this.btnNextLabel.textContent = 'Next Level';
      }
      this.overlayComplete.classList.remove('hidden');
    }

    showGameOver(summary) {
      this.goRings.textContent = `${String(summary.collectedRings).padStart(2, '0')} / ${String(summary.totalRings).padStart(2, '0')}`;
      this.goScore.textContent = String(summary.score);
      this.overlayGameover.classList.remove('hidden');
    }

    openHelp() {
      if (!this.overlayHelp.classList.contains('hidden')) return;
      this.modeBeforeHelp = this.physics.gameMode;
      if (this.physics.gameMode === 'playing') {
        this.physics.gameMode = 'paused';
      }
      this.overlayHelp.classList.remove('hidden');
    }

    closeHelp() {
      this.overlayHelp.classList.add('hidden');
      if (this.modeBeforeHelp === 'playing') {
        this.physics.gameMode = 'playing';
      }
    }
  }

  BounceArcade.ArcadeUI = ArcadeUI;
})();
