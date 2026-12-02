// state.js — the whole game state and how a fresh game starts.
// State is plain data: nothing here touches the DOM, the network or storage.

import {
  BEDS, PLOTS_PER_BED, START_COINS, START_SEEDS, CROP_ORDER,
} from './config.js';

export function createInitialState() {
  const plots = [];
  for (let bed = 0; bed < BEDS; bed++) {
    for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
      plots.push({
        bed, slot,
        crop: null, // { id, points, dryDawns, regrown }
        moisture: 60,
        fertility: 100,
      });
    }
  }
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = START_SEEDS[id] || 0;
    harvest[id] = 0;
  }
  return {
    season: 0, // index into SEASONS
    day: 1, // 1..8 inside the season
    totalDay: 1,
    coins: START_COINS,
    weather: 'sunny',
    plots,
    seeds,
    harvest,
    harvestedTotal: 0,
    tool: 'seed', // 'seed' | 'water' | 'harvest' | 'compost'
    selectedSeed: 'sun',
    cursor: { bed: 0, slot: 0 }, // keyboard cursor
    hover: null, // { bed, slot } under the mouse
    mouse: { x: 0, y: 0, inside: false },
    log: ['Welcome to Sprout & Season. Plant something!'],
    over: false,
    finalScore: 0,
    finalTier: '',
    muted: false,
    message: '', // one-line hint shown under the garden
    messageUntil: 0,
  };
}

export function plotAt(state, bed, slot) {
  return state.plots[bed * PLOTS_PER_BED + slot];
}

export function seasonOf(state) {
  return state.season;
}

export function isGameOver(state) {
  return state.over;
}
