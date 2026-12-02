// logic.js — the rules of Sprout & Season: planting, watering, growth,
// harvest, soil, weather, seasons and the economy. Pure functions over the
// state object; no DOM, no rendering, no sound here.

import {
  CROPS, CROP_ORDER, SEASONS, WEATHER, WEATHER_TABLE,
  GROWTH_PER_DAWN, SEASON_BONUS, WATER_NEEDED, WATER_PER_CAN,
  DRY_WILT_DAWNS, COMPOST_PRICE, COMPOST_FERTILITY,
  PLANT_FERTILITY_COST, HARVEST_FERTILITY_COST, FALLOW_FERTILITY_GAIN,
  LOW_FERTILITY, SCORE_TIERS,
} from './config.js';
import { plotAt } from './state.js';

export function cropDef(id) {
  return CROPS[id];
}

export function isMature(plot) {
  return plot.crop !== null && plot.crop.points >= CROPS[plot.crop.id].need;
}

export function growthRatio(plot) {
  if (!plot.crop) return 0;
  return Math.min(1, plot.crop.points / CROPS[plot.crop.id].need);
}

export function growthStage(plot) {
  // 0 seed, 1 sprout, 2 growing, 3 maturing, 4 mature.
  if (!plot.crop) return 0;
  const r = growthRatio(plot);
  if (r >= 1) return 4;
  if (r >= 0.66) return 3;
  if (r >= 0.33) return 2;
  return 1;
}

export function seasonName(state) {
  return SEASONS[state.season].name;
}

function pushLog(state, text) {
  state.log.push(text);
  if (state.log.length > 4) state.log.shift();
}

export function setMessage(state, text) {
  state.message = text;
  state.messageUntil = Date.now() + 2600;
}

export function plantSeed(state, bed, slot) {
  const plot = plotAt(state, bed, slot);
  const id = state.selectedSeed;
  const def = CROPS[id];
  if (plot.crop) { setMessage(state, 'That plot is already planted.'); return 'error'; }
  if (state.seeds[id] <= 0) { setMessage(state, `No ${def.name} seeds left — buy more in the shop.`); return 'error'; }
  state.seeds[id] -= 1;
  plot.crop = { id, points: 0, dryDawns: 0, regrown: false };
  plot.fertility = Math.max(0, plot.fertility - PLANT_FERTILITY_COST);
  pushLog(state, `Planted ${def.name} (bed ${bed + 1}, plot ${slot + 1}).`);
  return 'plant';
}

export function waterPlot(state, bed, slot) {
  const plot = plotAt(state, bed, slot);
  if (plot.moisture >= 100) { setMessage(state, 'That soil is already soaked.'); return 'error'; }
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_CAN);
  if (plot.crop) plot.crop.dryDawns = 0;
  pushLog(state, `Watered bed ${bed + 1}, plot ${slot + 1}.`);
  return 'water';
}

export function harvestPlot(state, bed, slot) {
  const plot = plotAt(state, bed, slot);
  if (!plot.crop) { setMessage(state, 'Nothing to harvest here.'); return 'error'; }
  if (!isMature(plot)) { setMessage(state, `${CROPS[plot.crop.id].name} is not ripe yet.`); return 'error'; }
  const def = CROPS[plot.crop.id];
  let amount = def.yield;
  if (plot.fertility < LOW_FERTILITY) {
    amount = Math.max(1, Math.floor(amount / 2));
    pushLog(state, `Poor soil! ${def.name} gave only ${amount}.`);
  }
  state.harvest[def.id] += amount;
  state.harvestedTotal += amount;
  plot.fertility = Math.max(0, plot.fertility - HARVEST_FERTILITY_COST);
  if (def.regrows && !plot.crop.regrown) {
    plot.crop.regrown = true;
    plot.crop.points = Math.floor(def.need / 2);
    pushLog(state, `Harvested ${amount} ${def.name}. It grows back!`);
  } else {
    plot.crop = null;
    pushLog(state, `Harvested ${amount} ${def.name}.`);
  }
  return 'harvest';
}

export function compostPlot(state, bed, slot) {
  const plot = plotAt(state, bed, slot);
  if (state.coins < COMPOST_PRICE) { setMessage(state, `Compost costs ${COMPOST_PRICE} coins.`); return 'error'; }
  if (plot.fertility >= 100) { setMessage(state, 'That soil is already rich.'); return 'error'; }
  state.coins -= COMPOST_PRICE;
  plot.fertility = Math.min(100, plot.fertility + COMPOST_FERTILITY);
  pushLog(state, `Composted bed ${bed + 1}, plot ${slot + 1} (+${COMPOST_FERTILITY} soil).`);
  return 'coin';
}

export function clearPlot(state, bed, slot) {
  const plot = plotAt(state, bed, slot);
  if (!plot.crop) return 'error';
  pushLog(state, `Cleared a wilted ${CROPS[plot.crop.id].name}.`);
  plot.crop = null;
  return 'plant';
}

export function buySeed(state, id) {
  const def = CROPS[id];
  if (state.coins < def.seedPrice) { setMessage(state, `A ${def.name} seed costs ${def.seedPrice} coins.`); return 'error'; }
  state.coins -= def.seedPrice;
  state.seeds[id] += 1;
  state.selectedSeed = id;
  state.tool = 'seed';
  pushLog(state, `Bought a ${def.name} seed (${def.seedPrice} coins).`);
  return 'coin';
}

export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id];
    if (n > 0) {
      total += n * CROPS[id].sellPrice;
      count += n;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) { setMessage(state, 'Nothing in the harvest basket to sell.'); return 'error'; }
  state.coins += total;
  pushLog(state, `Sold ${count} crops for ${total} coins.`);
  return 'coin';
}

function rollWeather(seasonId, random) {
  const table = WEATHER_TABLE[seasonId];
  const roll = random();
  let acc = 0;
  for (const key of ['sunny', 'cloudy', 'rainy']) {
    acc += table[key];
    if (roll < acc) return key;
  }
  return 'sunny';
}

// One dawn passes: crops grow where the soil is wet, water drains or rain
// falls, empty soil rests, and the calendar moves on.
export function endDay(state, random = Math.random) {
  if (state.over) return 'error';
  const season = SEASONS[state.season];
  for (const plot of state.plots) {
    if (plot.crop) {
      const def = CROPS[plot.crop.id];
      if (plot.moisture >= WATER_NEEDED) {
        let gain = GROWTH_PER_DAWN;
        if (def.seasons.includes(season.id)) gain += SEASON_BONUS;
        else if (def.seasons.length === 1) gain = 0; // wrong season: stalls
        plot.crop.points = Math.min(def.need, plot.crop.points + gain);
        plot.crop.dryDawns = 0;
      } else {
        plot.crop.dryDawns += 1;
        if (plot.crop.dryDawns >= DRY_WILT_DAWNS) {
          pushLog(state, `A ${def.name} wilted from thirst.`);
          plot.crop = null;
          continue;
        }
      }
    } else {
      plot.fertility = Math.min(100, plot.fertility + FALLOW_FERTILITY_GAIN);
    }
    // Yesterday's weather drains or fills the soil.
    const w = WEATHER[state.weather];
    plot.moisture = Math.max(0, Math.min(100, plot.moisture + w.moisture));
  }
  state.totalDay += 1;
  if (state.day >= season.days) {
    if (state.season >= SEASONS.length - 1) {
      // The year ends on the last day of winter; leave the calendar there.
      finishGame(state);
      return 'day';
    }
    state.day = 1;
    state.season += 1;
    pushLog(state, `${SEASONS[state.season].name} arrives. New crops wake up.`);
  } else {
    state.day += 1;
  }
  state.weather = rollWeather(SEASONS[state.season].id, random);
  if (state.weather === 'rainy') {
    for (const plot of state.plots) plot.moisture = Math.min(100, plot.moisture + 15);
    pushLog(state, 'Rain overnight — every bed drank a little.');
  }
  return 'day';
}

function finishGame(state) {
  state.over = true;
  state.finalScore = state.coins + 5 * state.harvestedTotal;
  for (const tier of SCORE_TIERS) {
    if (state.finalScore >= tier.min) { state.finalTier = tier.title; break; }
  }
  pushLog(state, `The year ends. Final score ${state.finalScore} — ${state.finalTier}.`);
}

export function applyTool(state, bed, slot) {
  if (state.over) return 'error';
  const plot = plotAt(state, bed, slot);
  if (plot.crop && growthStage(plot) === 0) {
    // A wilted crop is cleared with any tool click.
  }
  if (state.tool === 'seed') return plantSeed(state, bed, slot);
  if (state.tool === 'water') return waterPlot(state, bed, slot);
  if (state.tool === 'harvest') return harvestPlot(state, bed, slot);
  if (state.tool === 'compost') return compostPlot(state, bed, slot);
  return 'error';
}
