/* ═══════════════════════════════════════════════════
   graph.js — metabolic half-life SVG line graph
   + sleep readiness panel
   ═══════════════════════════════════════════════════ */
(function attachGraph(global) {
  'use strict';

  const { LIMITS } = global.CAFF_DATA;
  const { getDrink, totalMg } = global.CAFF_STORE;
  const { rollNumber } = global.CAFF_ANIM;

  const $ = (id) => document.getElementById(id);

  const W = 340;
  const H = 170;
  const PAD = { top: 12, right: 10, bottom: 22, left: 34 };

  /** Blood caffeine at time t (hours after consumption), first-order decay. */
  function decay(mg, hours) {
    return mg * Math.pow(0.5, hours / LIMITS.halfLifeHours);
  }

  function xFor(h, maxH) {
    return PAD.left + (h / maxH) * (W - PAD.left - PAD.right);
  }
  function yFor(mg, maxMg) {
    return H - PAD.bottom - (mg / maxMg) * (H - PAD.top - PAD.bottom);
  }

  function buildPath(startMg, maxMg, maxH) {
    const points = [];
    for (let h = 0; h <= maxH; h += 0.5) {
      points.push([xFor(h, maxH), yFor(decay(startMg, h), maxMg)]);
    }
    const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const area = `${line} L${xFor(maxH, maxH).toFixed(1)},${(H - PAD.bottom)} L${PAD.left},${(H - PAD.bottom)} Z`;
    return { line, area };
  }

  function initGraph(store) {
    const els = {
      graph: $('graph'),
      current: $('graph-current'),
      slider: $('graph-slider'),
      sliderValue: $('graph-slider-value'),
      sleepArc: $('sleep-arc'),
      sleepCountdown: $('sleep-countdown'),
      sleepSub: $('sleep-sub'),
      statCurrent: $('stat-current'),
      statCups: $('stat-cups'),
    };

    let sliderHours = 0;

    els.slider.addEventListener('input', () => {
      sliderHours = Number(els.slider.value);
      renderSliderLabel();
      renderSliderMarker();
    });

    function renderSliderLabel() {
      els.sliderValue.textContent = sliderHours === 0
        ? 'just now'
        : sliderHours === 1 ? '1 hour ago' : `${sliderHours} hours ago`;
    }

    /* Redraw graph for current total; keep marker if possible. */
    function render(startMg, { animate = false } = {}) {
      const maxMg = Math.max(LIMITS.sleepThresholdMg * 2, startMg * 1.15);
      const maxH = 24;
      const { line, area } = buildPath(startMg, maxMg, maxH);

      const yTicks = [0, maxMg / 2, maxMg];
      const gridLines = yTicks.map((mg) => {
        const y = yFor(mg, maxMg);
        return `<line class="graph-grid" x1="${PAD.left}" y1="${y}" x2="${W - PAD.right}" y2="${y}"/>
                <text class="graph-label" x="${PAD.left - 6}" y="${y + 3}" text-anchor="end">${Math.round(mg)}</text>`;
      }).join('');

      const xLabels = [0, 6, 12, 18, 24].map((h) =>
        `<text class="graph-label" x="${xFor(h, maxH)}" y="${H - 6}" text-anchor="middle">${h}h</text>`
      ).join('');

      const thresholdY = yFor(LIMITS.sleepThresholdMg, maxMg);
      const threshold = startMg > LIMITS.sleepThresholdMg
        ? `<line class="graph-threshold" x1="${PAD.left}" y1="${thresholdY}" x2="${W - PAD.right}" y2="${thresholdY}"/>
           <text class="graph-label" x="${W - PAD.right}" y="${thresholdY - 4}" text-anchor="end">sleep-safe</text>`
        : '';

      const markerX = xFor(sliderHours, maxH);
      const markerY = yFor(decay(startMg, sliderHours), maxMg);

      els.graph.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="graphFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" class="graph-fill-stop-a"/>
              <stop offset="100%" class="graph-fill-stop-b"/>
            </linearGradient>
          </defs>
          ${gridLines}
          ${xLabels}
          ${threshold}
          <path class="graph-area" d="${area}"/>
          <path class="graph-line" d="${line}" ${animate ? '' : 'style="animation:none;stroke-dashoffset:0"'}/>
          <circle id="graph-marker" class="graph-marker" cx="${markerX}" cy="${markerY}" r="5"
                  fill="var(--accent)" stroke="var(--surface)" stroke-width="2.5"/>
          <text id="graph-marker-label" class="graph-label" x="${Math.min(markerX, W - 60)}"
                y="${Math.max(markerY - 10, 10)}" text-anchor="middle">
            ${Math.round(decay(startMg, sliderHours))} mg
          </text>
        </svg>
      `;

      els.current.textContent = `${Math.round(startMg)} mg`;
    }

    function renderSliderMarker() {
      // Fast path: re-render is cheap enough and keeps logic single-sourced.
      const startMg = Number(els.current.dataset.mg || 0);
      render(startMg);
    }

    /* ── sleep readiness ── */

    const ARC_LEN = 263.9; // 2πr, r = 42

    function updateSleep(state) {
      const total = totalMg(state);
      const now = Date.now();

      // Project current blood level (assume last drink fully absorbed).
      let currentMg = 0;
      state.history.forEach((item) => {
        const hoursAgo = (now - item.timestamp) / 3.6e6;
        currentMg += decay(item.mg, Math.max(0, hoursAgo));
      });

      // Time until level < sleep threshold (from now).
      let hoursToSleep = 0;
      if (currentMg > LIMITS.sleepThresholdMg) {
        hoursToSleep = LIMITS.halfLifeHours * Math.log2(currentMg / LIMITS.sleepThresholdMg);
      }

      const ready = currentMg <= LIMITS.sleepThresholdMg;
      const readinessPct = Math.max(0, Math.min(1,
        1 - (currentMg - LIMITS.sleepThresholdMg) / (LIMITS.dailySafeMg - LIMITS.sleepThresholdMg)
      ));

      // Ring
      els.sleepArc.style.strokeDashoffset = String(ARC_LEN * (1 - (ready ? 1 : readinessPct)));
      els.sleepArc.style.stroke = ready ? 'var(--accent)' : 'var(--danger)';

      // Countdown text
      if (ready) {
        els.sleepCountdown.textContent = 'Ready! 😴';
        els.sleepSub.textContent = 'Caffeine is below the sleep threshold. Sweet dreams.';
      } else {
        const h = Math.floor(hoursToSleep);
        const m = Math.ceil((hoursToSleep - h) * 60);
        els.sleepCountdown.textContent = `${h}h ${String(m).padStart(2, '0')}m`;
        els.sleepSub.textContent = 'Until caffeine drops below 50 mg in your blood.';
      }

      // Stat chips
      rollNumber(els.statCurrent, Math.round(currentMg));
      rollNumber(els.statCups, Math.round((currentMg / 95) * 10) / 10, {
        format: (v) => (Math.round(v * 10) / 10).toFixed(1),
      });

      els.current.dataset.mg = String(total);
      els.current.textContent = `${Math.round(total)} mg`;
    }

    function update(state) {
      updateSleep(state);
      render(totalMg(state), { animate: true });
      renderSliderLabel();
    }

    return { update };
  }

  global.CAFF_GRAPH = { initGraph, decay };
})(window);