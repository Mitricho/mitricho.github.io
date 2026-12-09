/* ═══════════════════════════════════════════════════
   app.js — bootstrap & wiring
   ═══════════════════════════════════════════════════ */
(function boot(global) {
  'use strict';

  const { THEMES } = global.CAFF_DATA;

  function applyTheme(themeId) {
    const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
    document.documentElement.dataset.theme = theme.id;

    const icon = document.getElementById('theme-icon');
    const name = document.getElementById('theme-name');
    if (icon) icon.className = `bi ${theme.icon} text-base`;
    if (name) name.textContent = theme.name;
  }

  function init() {
    const store = global.CAFF_STORE.createStore();

    // Components
    const grid = global.CAFF_GRID.initGrid(store);
    const configurator = global.CAFF_CONFIGURATOR.initConfigurator(store);
    const tank = global.CAFF_TANK.initTank(store);
    const graph = global.CAFF_GRAPH.initGraph(store);

    // Theme cycling
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        store.cycleTheme();
        // little pop animation on the button icon
        const icon = document.getElementById('theme-icon');
        if (icon && !global.CAFF_ANIM.prefersReducedMotion()) {
          icon.animate(
            [{ transform: 'scale(1) rotate(0deg)' },
             { transform: 'scale(1.35) rotate(-14deg)' },
             { transform: 'scale(1) rotate(0deg)' }],
            { duration: 380, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
          );
        }
      });
    }

    // Single render pipeline: state → every component
    function render(state) {
      applyTheme(state.themeId);
      grid.update(state);
      configurator.update(state);
      tank.update(state);
      graph.update(state);
    }

    store.subscribe(render);
    render(store.getState());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);