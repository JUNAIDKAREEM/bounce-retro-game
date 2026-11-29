(() => {
  'use strict';

  const { SoundEngine, LEVELS, BouncePhysics, BounceRenderer, ArcadeUI } = window.BounceArcade;

  const canvas = document.getElementById('game-canvas');
  const sound = new SoundEngine();
  const renderer = new BounceRenderer(canvas);

  let ui = null;

  const physics = new BouncePhysics({
    levels: LEVELS,
    viewportWidth: canvas.width,
    viewportHeight: canvas.height,
    sound,
    callbacks: {
      onHudSync: (snapshot) => ui?.syncHUD(snapshot),
      onLevelComplete: (summary) => ui?.showLevelComplete(summary),
      onGameOver: (summary) => ui?.showGameOver(summary)
    }
  });

  ui = new ArcadeUI({ physics, sound });
  ui.bindEvents();
  physics.loadLevel(0, true);

  let lastTime = performance.now();

  /**
   * Main 60fps animation loop with clamped delta time.
   * @param {number} now
   */
  function gameLoop(now) {
    const dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    physics.update(dt);
    renderer.render(physics);
    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
})();
