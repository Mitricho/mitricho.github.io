/* ═══════════════════════════════════════════════════
   tank.js — caffeine tank + progress bar + status
   ═══════════════════════════════════════════════════ */
(function attachTank(global) {
  'use strict';

  const { LIMITS } = global.CAFF_DATA;
  const { totalMg } = global.CAFF_STORE;
  const { rollNumber, spawnBubbles } = global.CAFF_ANIM;

  const $ = (id) => document.getElementById(id);

  function initTank(store) {
    const els = {
      wrap: $('tank-wrap'),
      liquid: $('tank-liquid'),
      bubbles: $('tank-bubbles'),
      mg: $('tank-mg'),
      status: $('tank-status'),
      progressBar: $('progress-bar'),
      progressLabel: $('progress-label'),
      addBtn: $('tank-add-btn'),
      clearBtn: $('tank-clear-btn'),
    };

    spawnBubbles(els.bubbles);

    if (els.addBtn) {
      els.addBtn.addEventListener('click', () => store.addToIntake());
    }
    if (els.clearBtn) {
      els.clearBtn.addEventListener('click', () => store.clearIntake());
    }

    function statusFor(pct) {
      if (pct > 1.0) return { text: '☠️ Over the limit! Hydrate & wait it out.', danger: true };
      if (pct > 0.75) return { text: '😅 Living dangerously… slow down.', danger: false };
      if (pct > 0.4) return { text: '🚀 Cruising altitude reached.', danger: false };
      if (pct > 0) return { text: '☕ Feeling fine.', danger: false };
      return { text: '🫖 Tank empty. Sober… for now.', danger: false };
    }

    function update(state) {
      const total = totalMg(state);
      const pct = total / LIMITS.dailySafeMg;
      const fillPct = Math.min(100, Math.round((total / LIMITS.trackMaxMg) * 100));
      const danger = total > LIMITS.dailySafeMg;

      // Tank liquid level & danger state
      els.liquid.style.height = `${fillPct}%`;
      els.wrap.classList.toggle('danger', danger);

      // Numbers
      rollNumber(els.mg, Math.round(total));

      // Progress bar
      els.progressBar.style.width = `${Math.min(100, (total / LIMITS.trackMaxMg) * 100)}%`;
      els.progressBar.classList.toggle('over', danger);
      els.progressLabel.textContent = `${Math.round(total)} / ${LIMITS.dailySafeMg} mg`;

      // Status message
      const s = statusFor(pct);
      els.status.textContent = s.text;
      els.status.style.color = danger ? 'var(--danger)' : '';
    }

    return { update };
  }

  global.CAFF_TANK = { initTank };
})(window);