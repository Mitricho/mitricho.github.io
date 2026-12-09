/* ═══════════════════════════════════════════════════
   anim.js — shared animation helpers
   (rolling number counters, staggered pours, bubbles)
   ═══════════════════════════════════════════════════ */
(function attachAnim(global) {
  'use strict';

  const prefersReducedMotion = () =>
    global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Tween a number on an element (rolling counter effect).
   * Adds a CSS "tick" class matching the direction of change.
   */
  function rollNumber(el, toValue, { duration = 450, format = (v) => Math.round(v) } = {}) {
    const fromValue = Number(el.dataset.value ?? 0);
    if (fromValue === toValue) return;
    el.dataset.value = String(toValue);

    el.classList.remove('tick-up', 'tick-down');
    // Force reflow so re-adding the class restarts the animation.
    void el.offsetWidth;
    el.classList.add(toValue > fromValue ? 'tick-up' : 'tick-down');

    if (prefersReducedMotion()) {
      el.textContent = format(toValue);
      return;
    }

    const start = performance.now();
    const easeOutBack = (t) => {
      const c1 = 1.70158, c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    function frame(now) {
      const t = clamp01((now - start) / duration);
      const eased = easeOutBack(t);
      el.textContent = format(fromValue + (toValue - fromValue) * eased);
      if (t < 1) requestAnimationFrame(frame);
      else el.textContent = format(toValue);
    }
    requestAnimationFrame(frame);
  }

  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  /**
   * "Pouring" fill animation inside a drink card icon.
   * Fills to 100%, holds, then drains.
   */
  function pourInto(fillEl) {
    if (!fillEl || prefersReducedMotion()) return;
    fillEl.animate(
      [
        { height: '0%' },
        { height: '100%', offset: 0.55 },
        { height: '100%', offset: 0.75 },
        { height: '0%' },
      ],
      { duration: 1400, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }
    );
  }

  /**
   * 3D tilt effect following the pointer inside an element.
   * Returns a cleanup function removing listeners.
   */
  function attachTilt(el, { maxDeg = 9 } = {}) {
    if (prefersReducedMotion() || !global.matchMedia('(hover: hover)').matches) {
      return () => {};
    }

    function onMove(e) {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform =
        `perspective(600px) rotateX(${(-py * maxDeg).toFixed(2)}deg) ` +
        `rotateY(${(px * maxDeg).toFixed(2)}deg) scale(1.04)`;
    }

    function onLeave() {
      el.style.transform = '';
    }

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }

  /** Spawn randomized boiling bubbles inside the tank. */
  function spawnBubbles(container, count = 14) {
    if (!container || container.childElementCount > 0) return;
    for (let i = 0; i < count; i += 1) {
      const b = document.createElement('span');
      const size = 4 + Math.random() * 7;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${8 + Math.random() * 84}%`;
      b.style.animationDelay = `${(Math.random() * 1.6).toFixed(2)}s`;
      b.style.animationDuration = `${(1.1 + Math.random() * 1.2).toFixed(2)}s`;
      container.appendChild(b);
    }
  }

  global.CAFF_ANIM = { rollNumber, pourInto, attachTilt, spawnBubbles, prefersReducedMotion };
})(window);