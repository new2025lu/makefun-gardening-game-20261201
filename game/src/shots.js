// shots.js — deterministic staged states for screenshots only.
// ?shot=cover|planting|harvest|seasons in the page URL applies one preset
// after boot, so each screenshot shows a real render of the game's own code
// in a chosen moment. Nothing here runs during normal play.

import { CROPS } from './config.js';
import { plotAt } from './state.js';

function setPlot(state, bed, slot, cropId, ratio, moisture, fertility) {
  const plot = plotAt(state, bed, slot);
  const def = CROPS[cropId];
  plot.crop = { id: cropId, points: Math.round(def.need * ratio), dryDawns: 0, regrown: false };
  plot.moisture = moisture;
  plot.fertility = fertility;
}

function clearPlots(state) {
  for (const plot of state.plots) {
    plot.crop = null;
    plot.moisture = 45;
    plot.fertility = 100;
  }
}

function setSeeds(state, seeds) {
  for (const id of Object.keys(state.seeds)) state.seeds[id] = seeds[id] || 0;
}

function setHarvest(state, harvest) {
  for (const id of Object.keys(state.harvest)) state.harvest[id] = harvest[id] || 0;
}

export function applyShot(state, name) {
  clearPlots(state);
  state.over = false;
  state.log = [];
  if (name === 'cover') {
    // Mid-summer, beds full of crops at every stage, watering can in hand.
    state.season = 1; state.day = 4; state.totalDay = 12;
    state.coins = 132; state.weather = 'sunny';
    state.tool = 'water'; state.selectedSeed = 'moon';
    state.mouse = { x: 430, y: 300, inside: true };
    state.hover = { bed: 1, slot: 3 };
    state.cursor = { bed: 1, slot: 3 };
    setPlot(state, 0, 0, 'sun', 1, 70, 90);
    setPlot(state, 0, 1, 'moon', 0.6, 55, 80);
    setPlot(state, 0, 2, 'ember', 0.25, 80, 95);
    setPlot(state, 0, 3, 'cloud', 1, 40, 70);
    setPlot(state, 0, 4, 'star', 0.55, 65, 85);
    setPlot(state, 0, 5, 'frost', 0, 50, 90);
    setPlot(state, 0, 6, 'sun', 0.4, 75, 100);
    setPlot(state, 0, 7, 'moon', 1, 35, 60);
    setPlot(state, 1, 0, 'ember', 0.8, 60, 75);
    setPlot(state, 1, 1, 'cloud', 0.45, 85, 90);
    setPlot(state, 1, 2, 'sun', 1, 55, 80);
    setPlot(state, 1, 3, 'moon', 0.2, 90, 100);
    setPlot(state, 1, 4, 'star', 1, 45, 65);
    setPlot(state, 1, 5, 'frost', 0, 40, 70);
    setPlot(state, 1, 6, 'ember', 0.35, 70, 85);
    setPlot(state, 1, 7, 'cloud', 0.9, 50, 75);
    setPlot(state, 2, 0, 'moon', 0.7, 65, 80);
    setPlot(state, 2, 1, 'sun', 0.3, 80, 95);
    setPlot(state, 2, 2, 'star', 0.7, 55, 70);
    setPlot(state, 2, 3, 'cloud', 1, 60, 60);
    setPlot(state, 2, 4, 'ember', 1, 45, 55);
    setPlot(state, 2, 5, 'sun', 0.85, 70, 90);
    setPlot(state, 2, 6, 'moon', 0.1, 95, 100);
    setPlot(state, 2, 7, 'frost', 0, 50, 85);
    setSeeds(state, { sun: 4, moon: 3, ember: 2, cloud: 2, star: 1, frost: 1 });
    setHarvest(state, { sun: 4, moon: 2, ember: 0, cloud: 3, star: 0, frost: 0 });
    state.log = [
      'Planted Star Pumpkin (bed 1, plot 5).',
      'Watered bed 2, plot 4.',
      'Harvested 2 Moon Carrot.',
      'Summer arrives. Chilis love the heat.',
    ];
    state.message = '';
  } else if (name === 'planting') {
    // Spring day 1: first seeds going in.
    state.season = 0; state.day = 1; state.totalDay = 1;
    state.coins = 50; state.weather = 'sunny';
    state.tool = 'seed'; state.selectedSeed = 'moon';
    state.mouse = { x: 300, y: 200, inside: true };
    state.hover = { bed: 0, slot: 2 };
    state.cursor = { bed: 0, slot: 2 };
    setPlot(state, 0, 0, 'sun', 0.15, 60, 100);
    setPlot(state, 0, 1, 'sun', 0.1, 55, 100);
    setPlot(state, 0, 2, 'moon', 0, 70, 100);
    setPlot(state, 1, 0, 'moon', 0.2, 65, 95);
    setPlot(state, 1, 1, 'sun', 0.05, 60, 100);
    setSeeds(state, { sun: 3, moon: 2, ember: 0, cloud: 0, star: 0, frost: 0 });
    setHarvest(state, {});
    state.log = [
      'Welcome to Sprout & Season. Plant something!',
      'Planted Sun Sprout (bed 1, plot 1).',
      'Planted Moon Carrot (bed 2, plot 1).',
    ];
    state.message = '';
  } else if (name === 'harvest') {
    // Autumn day 6: ripe beds, full basket, harvest tool in hand.
    state.season = 2; state.day = 6; state.totalDay = 22;
    state.coins = 218; state.weather = 'cloudy';
    state.tool = 'harvest'; state.selectedSeed = 'star';
    state.mouse = { x: 560, y: 300, inside: true };
    state.hover = { bed: 1, slot: 4 };
    state.cursor = { bed: 1, slot: 4 };
    setPlot(state, 0, 0, 'star', 1, 40, 60);
    setPlot(state, 0, 1, 'moon', 1, 35, 55);
    setPlot(state, 0, 2, 'cloud', 1, 50, 70);
    setPlot(state, 0, 3, 'sun', 1, 45, 65);
    setPlot(state, 0, 4, 'star', 0.9, 60, 75);
    setPlot(state, 0, 5, 'moon', 0.8, 55, 80);
    setPlot(state, 0, 6, 'cloud', 1, 40, 50);
    setPlot(state, 0, 7, 'sun', 0.6, 70, 90);
    setPlot(state, 1, 0, 'moon', 1, 30, 45);
    setPlot(state, 1, 1, 'cloud', 1, 55, 65);
    setPlot(state, 1, 2, 'star', 1, 35, 50);
    setPlot(state, 1, 3, 'sun', 1, 60, 70);
    setPlot(state, 1, 4, 'moon', 1, 45, 60);
    setPlot(state, 1, 5, 'cloud', 0.75, 65, 80);
    setPlot(state, 1, 6, 'sun', 0.9, 50, 85);
    setPlot(state, 1, 7, 'star', 0.85, 55, 70);
    setPlot(state, 2, 0, 'cloud', 1, 40, 55);
    setPlot(state, 2, 1, 'moon', 1, 50, 60);
    setPlot(state, 2, 2, 'sun', 1, 65, 75);
    setPlot(state, 2, 3, 'star', 1, 45, 45);
    setPlot(state, 2, 4, 'ember', 0.4, 70, 80);
    setPlot(state, 2, 5, 'cloud', 0.9, 60, 70);
    setPlot(state, 2, 6, 'moon', 0.7, 55, 85);
    setPlot(state, 2, 7, 'sun', 1, 40, 60);
    setSeeds(state, { sun: 2, moon: 1, ember: 1, cloud: 0, star: 2, frost: 0 });
    setHarvest(state, { sun: 6, moon: 4, ember: 2, cloud: 6, star: 1, frost: 0 });
    state.harvestedTotal = 19;
    state.log = [
      'Harvested 1 Star Pumpkin.',
      'Harvested 2 Moon Carrot.',
      'Sold 12 crops for 148 coins.',
      'Autumn arrives. Pumpkins pay big.',
    ];
    state.message = '';
  } else if (name === 'seasons') {
    // Winter day 2: frost berries up, everything else asleep, calendar on winter.
    state.season = 3; state.day = 2; state.totalDay = 26;
    state.coins = 96; state.weather = 'cloudy';
    state.tool = 'water'; state.selectedSeed = 'frost';
    state.mouse = { x: 350, y: 430, inside: true };
    state.hover = { bed: 2, slot: 1 };
    state.cursor = { bed: 2, slot: 1 };
    setPlot(state, 0, 0, 'frost', 0.5, 70, 85);
    setPlot(state, 0, 1, 'frost', 1, 45, 70);
    setPlot(state, 0, 2, 'frost', 0.25, 80, 90);
    setPlot(state, 0, 3, 'frost', 0.75, 60, 75);
    setPlot(state, 1, 0, 'frost', 0.9, 55, 65);
    setPlot(state, 1, 1, 'frost', 0.35, 85, 95);
    setPlot(state, 1, 2, 'sun', 0.6, 40, 50);
    setPlot(state, 1, 3, 'frost', 1, 50, 60);
    setPlot(state, 2, 0, 'frost', 0.15, 75, 100);
    setPlot(state, 2, 1, 'frost', 0.65, 65, 80);
    setPlot(state, 2, 2, 'moon', 0.3, 45, 55);
    setPlot(state, 2, 3, 'frost', 0.8, 60, 70);
    setSeeds(state, { sun: 1, moon: 0, ember: 0, cloud: 1, star: 0, frost: 3 });
    setHarvest(state, { sun: 2, moon: 2, ember: 0, cloud: 0, star: 1, frost: 4 });
    state.harvestedTotal = 24;
    state.log = [
      'Winter arrives. Frost berries only grow now.',
      'Planted Frost Berry (bed 1, plot 1).',
      'Harvested 2 Frost Berry.',
      'Rain overnight — every bed drank a little.',
    ];
    state.message = '';
  }
  return true;
}

export function shotFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('shot');
  } catch {
    return null;
  }
}
