/* ═══════════════════════════════════════════════════
   configurator.js — dose configurator component
   (cup size slider, servings stepper, unit toggle)
   ═══════════════════════════════════════════════════ */
(function attachConfigurator(global) {
  'use strict';

  const { getDrink, servingMg, configuredMg, CONSTANTS } = global.CAFF_STORE;
  const { rollNumber } = global.CAFF_ANIM;
  const { ML_PER_OZ } = CONSTANTS;

  const $ = (id) => document.getElementById(id);

  function initConfigurator(store) {
    const els = {
      icon: $('cfg-drink-icon'),
      name: $('cfg-drink-name'),
      perServing: $('cfg-per-serving'),
      slider: $('cfg-size-slider'),
      sizeValue: $('cfg-size-value'),
      sizeMinus: $('cfg-size-minus'),
      sizePlus: $('cfg-size-plus'),
      servingValue: $('cfg-serving-value'),
      servingMinus: $('cfg-serving-minus'),
      servingPlus: $('cfg-serving-plus'),
      note: $('cfg-note'),
      unitBtns: Array.from(document.querySelectorAll('.unit-btn')),
    };

    /* ── events ── */
    els.slider.addEventListener('input', () => store.setSize(Number(els.slider.value)));
    els.sizeMinus.addEventListener('click', () => store.setSize(Number(els.slider.value) - Number(els.slider.step)));
    els.sizePlus.addEventListener('click', () => store.setSize(Number(els.slider.value) + Number(els.slider.step)));
    els.servingMinus.addEventListener('click', () => store.setServings(Number(els.servingValue.dataset.value || 1) - 1));
    els.servingPlus.addEventListener('click', () => store.setServings(Number(els.servingValue.dataset.value || 1) + 1));
    els.unitBtns.forEach((btn) =>
      btn.addEventListener('click', () => store.setUnit(btn.dataset.unit))
    );

    /* ── render helpers ── */

    function formatSize(ml, unit, isPill) {
      if (isPill) return `${ml} pill${ml > 1 ? 's' : ''}`;
      return unit === 'oz' ? `${Math.round((ml / ML_PER_OZ) * 10) / 10} oz` : `${ml} ml`;
    }

    function update(state) {
      const drink = getDrink(state.config.drinkId);
      const { sizeMl, servings, unit } = state.config;
      const isPill = drink.mgPer100ml == null;

      // Header info
      els.icon.innerHTML = `<i class="bi ${drink.icon}"></i>`;
      els.name.textContent = drink.name;
      const per = isPill
        ? `${drink.fixedMg} mg per pill`
        : `≈ ${Math.round(servingMg(drink, drink.referenceMl))} mg per ${formatSize(drink.referenceMl, unit, false)}`;
      els.perServing.textContent = per;

      // Slider range depends on drink type
      const [min, max, step] = drink.sizeRange;
      els.slider.min = String(min);
      els.slider.max = String(max);
      els.slider.step = String(step);
      els.slider.value = String(sizeMl);
      els.slider.disabled = false;

      rollNumber(els.sizeValue, sizeMl, { format: (v) => formatSize(Math.round(v), unit, isPill) });
      rollNumber(els.servingValue, servings);

      // Contextual note
      const span = max - min;
      els.note.textContent = sizeMl <= min + span * 0.25
        ? drink.notes.small
        : sizeMl >= max - span * 0.25
          ? drink.notes.large
          : `≈ ${Math.round(servingMg(drink, sizeMl))} mg in this cup.`;

      // Unit toggle visual state
      els.unitBtns.forEach((btn) =>
        btn.classList.toggle('active', btn.dataset.unit === unit)
      );

      // Live configured total in the per-serving hint line
      const total = Math.round(configuredMg(state));
      els.perServing.textContent = `${per}  ·  ${servings > 1 ? `${servings}× = ` : ''}${total} mg`;
    }

    return { update };
  }

  global.CAFF_CONFIGURATOR = { initConfigurator };
})(window);