/* ═══════════════════════════════════════════════════
   data.js — static reference data (drinks, themes, physiology)
   ═══════════════════════════════════════════════════ */
(function attachData(global) {
  'use strict';

  /**
   * Caffeine sources.
   * mgPer100ml — caffeine density (mg per 100 ml of beverage).
   * referenceMl — typical serving size used to compute referenceMg.
   * sizeRange   — [minMl, maxMl, stepMl] allowed by the configurator.
   */
  const DRINKS = [
    {
      id: 'espresso',
      name: 'Espresso',
      icon: 'bi-cup-hot-fill',
      mgPer100ml: 213, // ~64 mg per 30 ml shot
      referenceMl: 30,
      sizeRange: [15, 90, 5],
      notes: { small: 'A classic single shot.', large: 'A lungo — more water, slightly less punch per ml.' },
    },
    {
      id: 'drip',
      name: 'Drip Coffee',
      icon: 'bi-mug-hot',
      mgPer100ml: 40, // ~95 mg per 240 ml cup
      referenceMl: 240,
      sizeRange: [120, 600, 20],
      notes: { small: 'A short, strong brew.', large: 'A "venti" — the classic commute fuel.' },
    },
    {
      id: 'coldbrew',
      name: 'Cold Brew',
      icon: 'bi-droplet-half',
      mgPer100ml: 51, // ~155 mg per 300 ml
      referenceMl: 300,
      sizeRange: [150, 600, 25],
      notes: { small: 'Smooth and slow-steeped.', large: 'A whole bottle of jitter fuel.' },
    },
    {
      id: 'energy',
      name: 'Energy Drink',
      icon: 'bi-lightning-charge-fill',
      mgPer100ml: 32, // ~160 mg per 500 ml can
      referenceMl: 500,
      sizeRange: [250, 750, 50],
      notes: { small: 'A slim can.', large: 'A big-can — synthetic energy vibes.' },
    },
    {
      id: 'blacktea',
      name: 'Black Tea',
      icon: 'bi-cup-straw',
      mgPer100ml: 19, // ~47 mg per 250 ml
      referenceMl: 250,
      sizeRange: [150, 600, 25],
      notes: { small: 'A gentle morning cup.', large: 'A teapot for one. Bold.' },
    },
    {
      id: 'matcha',
      name: 'Matcha',
      icon: 'bi-flower1',
      mgPer100ml: 28, // ~70 mg per 250 ml whisked bowl
      referenceMl: 250,
      sizeRange: [120, 500, 20],
      notes: { small: 'A ceremonial bowl.', large: 'L-theanine will smooth the ride.' },
    },
    {
      id: 'pill',
      name: 'Caffeine Pill',
      icon: 'bi-capsule',
      mgPer100ml: null, // not volume-based
      fixedMg: 200,
      referenceMl: 0,
      sizeRange: [1, 4, 1],
      notes: { small: 'One 200 mg tablet. Precision dosing.', large: 'Please… just eat something and drink water.' },
    },
  ];

  const THEMES = [
    { id: 'espresso', name: 'Espresso', icon: 'bi-mug-hot' },
    { id: 'latte', name: 'Latte', icon: 'bi-cup-straw' },
    { id: 'cyber', name: 'Cyber Punk', icon: 'bi-lightning-charge-fill' },
    { id: 'matcha', name: 'Matcha', icon: 'bi-flower1' },
  ];

  const LIMITS = {
    dailySafeMg: 400,        // recommended daily maximum
    sleepThresholdMg: 50,    // blood level considered sleep-friendly
    halfLifeHours: 5,        // average adult caffeine half-life
    absorptionHours: 0.5,    // rough time to peak blood concentration
    trackMaxMg: 500,         // progress-bar scale max
  };

  const CONSTANTS = { ML_PER_OZ: 29.5735 };

  global.CAFF_DATA = { DRINKS, THEMES, LIMITS, CONSTANTS };
})(window);