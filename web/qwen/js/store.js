/* ═══════════════════════════════════════════════════
   store.js — central state + pub/sub
   State shape:
   {
     themeId, drinks[],
     config: { drinkId, sizeMl, servings, unit },
     history: [{ id, drinkId, mg, timestamp }]
   }
   ═══════════════════════════════════════════════════ */
(function attachStore(global) {
  'use strict';

  const { DRINKS, THEMES, CONSTANTS } = global.CAFF_DATA;
  const STORAGE_KEY = 'caffeine-calculator-v1';

  /* ───────── helpers ───────── */

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function getDrink(id) {
    return DRINKS.find((d) => d.id === id) || DRINKS[0];
  }

  /** Caffeine (mg) for one serving of a drink at a given size. */
  function servingMg(drink, sizeMl) {
    if (drink.mgPer100ml == null) return drink.fixedMg || 0;
    return (drink.mgPer100ml * sizeMl) / 100;
  }

  /** Total caffeine (mg) currently represented by the configurator. */
  function configuredMg(state) {
    const drink = getDrink(state.config.drinkId);
    const size = drink.mgPer100ml == null ? state.config.servings : state.config.sizeMl;
    return servingMg(drink, size) * state.config.servings;
  }

  /** Total caffeine (mg) logged today. */
  function totalMg(state) {
    return state.history.reduce((sum, item) => sum + item.mg, 0);
  }

  /** Persisted subset of state (theme + today's history + config). */
  function serialize(state) {
    return JSON.stringify({
      themeId: state.themeId,
      history: state.history,
      config: state.config,
    });
  }

  function persist(state) {
    try {
      localStorage.setItem(STORAGE_KEY, serialize(state));
    } catch (_) {
      /* storage unavailable (private mode etc.) — degrade silently */
    }
  }

  function hydrate() {
    const base = {
      themeId: 'espresso',
      drinks: DRINKS,
      config: { drinkId: 'espresso', sizeMl: 30, servings: 1, unit: 'ml' },
      history: [],
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      return {
        ...base,
        themeId: THEMES.some((t) => t.id === saved.themeId) ? saved.themeId : base.themeId,
        config: saved.config && getDrink(saved.config.drinkId) ? { ...base.config, ...saved.config } : base.config,
        history: Array.isArray(saved.history) ? saved.history : [],
      };
    } catch (_) {
      return base;
    }
  }

  /* ───────── store factory ───────── */

  function createStore() {
    let state = hydrate();
    const listeners = new Set();

    function emit() {
      persist(state);
      listeners.forEach((fn) => fn(state));
    }

    function set(patch) {
      state = { ...state, ...patch };
      emit();
    }

    return {
      getState: () => state,
      subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },

      /* theme */
      cycleTheme() {
        const idx = THEMES.findIndex((t) => t.id === state.themeId);
        set({ themeId: THEMES[(idx + 1) % THEMES.length].id });
      },

      /* configurator */
      selectDrink(drinkId) {
        const drink = getDrink(drinkId);
        const sizeMl = drink.mgPer100ml == null
          ? 1
          : clamp(drink.referenceMl, drink.sizeRange[0], drink.sizeRange[1]);
        set({ config: { ...state.config, drinkId, sizeMl, servings: 1 } });
      },

      setSize(ml) {
        const drink = getDrink(state.config.drinkId);
        const [min, max] = drink.sizeRange;
        const sizeMl = clamp(ml, min, max);
        if (sizeMl === state.config.sizeMl) return;
        set({ config: { ...state.config, sizeMl } });
      },

      setServings(n) {
        const drink = getDrink(state.config.drinkId);
        const servings = clamp(n, 1, drink.sizeRange[1]);
        if (servings === state.config.servings) return;
        set({ config: { ...state.config, servings } });
      },

      setUnit(unit) {
        set({ config: { ...state.config, unit } });
      },

      /* intake */
      addToIntake() {
        const mg = Math.round(configuredMg(state));
        if (mg <= 0) return;
        const entry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          drinkId: state.config.drinkId,
          mg,
          timestamp: Date.now(),
        };
        set({ history: [...state.history, entry] });
      },

      clearIntake() {
        set({ history: [] });
      },
    };
  }

  global.CAFF_STORE = { createStore, getDrink, servingMg, configuredMg, totalMg, clamp, CONSTANTS };
})(window);