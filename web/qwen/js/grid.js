/* ═══════════════════════════════════════════════════
   grid.js — drink selector grid component
   ═══════════════════════════════════════════════════ */
(function attachGrid(global) {
  'use strict';

  const { DRINKS } = global.CAFF_DATA;
  const { getDrink, servingMg } = global.CAFF_STORE;
  const { pourInto, attachTilt } = global.CAFF_ANIM;

  function buildCard(drink) {
    const per = drink.mgPer100ml == null
      ? `${drink.fixedMg} mg`
      : `≈ ${Math.round(servingMg(drink, drink.referenceMl))} mg`;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'drink-card';
    card.dataset.drinkId = drink.id;
    card.setAttribute('role', 'option');
    card.setAttribute('aria-selected', 'false');
    card.setAttribute('aria-label', `${drink.name}, ${per} per serving`);

    card.innerHTML = `
      <div class="drink-icon-wrap">
        <i class="bi ${drink.icon}"></i>
        <div class="pour-fill"></div>
      </div>
      <p class="drink-name">${drink.name}</p>
      <p class="drink-mg">${per}</p>
    `;

    attachTilt(card);

    card.addEventListener('click', () => {
      pourInto(card.querySelector('.pour-fill'));
    });

    return card;
  }

  function initGrid(store) {
    const grid = document.getElementById('drink-grid');
    if (!grid) return { update() {} };

    const cards = DRINKS.map((drink) => {
      const card = buildCard(drink);
      card.addEventListener('click', () => store.selectDrink(drink.id));
      grid.appendChild(card);
      return card;
    });

    function update(state) {
      const { drinkId } = state.config;
      cards.forEach((card) => {
        const selected = card.dataset.drinkId === drinkId;
        card.classList.toggle('selected', selected);
        card.setAttribute('aria-selected', String(selected));
      });
    }

    return { update };
  }

  global.CAFF_GRID = { initGrid, getDrink };
})(window);