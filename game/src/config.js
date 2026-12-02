// config.js — every tuning number for Sprout & Season lives here.
// Crops, seasons, weather, prices. No code in this file reads the network,
// the clock, or the environment: it is plain data.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7fb069', dark: '#4c7a3f', days: 8 },
  { id: 'summer', name: 'Summer', color: '#f2c14e', dark: '#b98a1d', days: 8 },
  { id: 'autumn', name: 'Autumn', color: '#e07a3f', dark: '#a34d1c', days: 8 },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', dark: '#3f6d8e', days: 8 },
];

// A crop grows by points: each dawn with enough water adds GROWTH_PER_DAWN
// points, plus SEASON_BONUS when the season is one the crop loves. A crop is
// mature when points reach need. Different crops need different points, so
// they pay off on different schedules — the core choice of the game.
export const GROWTH_PER_DAWN = 10;
export const SEASON_BONUS = 5;
export const WATER_NEEDED = 30; // moisture a plot needs at dawn to grow
export const WATER_PER_CAN = 60;
export const DRY_WILT_DAWNS = 2; // dawns in a row with no water before a crop wilts

export const CROPS = {
  sun: {
    id: 'sun', name: 'Sun Sprout', short: 'Sun',
    color: '#f2c14e', leaf: '#7fb069', fruit: '#ffd94d',
    need: 20, seedPrice: 5, sellPrice: 9, yield: 2,
    seasons: ['spring', 'summer', 'autumn', 'winter'],
    blurb: 'Quick and cheerful. Ready in 2 watered dawns.',
  },
  moon: {
    id: 'moon', name: 'Moon Carrot', short: 'Moon',
    color: '#e8e3d3', leaf: '#5d9b4a', fruit: '#ff9d5c',
    need: 30, seedPrice: 8, sellPrice: 16, yield: 2,
    seasons: ['spring', 'autumn'],
    blurb: 'Sweetest in cool soil. Loves spring and autumn.',
  },
  ember: {
    id: 'ember', name: 'Ember Chili', short: 'Ember',
    color: '#d94f30', leaf: '#3f7a37', fruit: '#e2482a',
    need: 40, seedPrice: 12, sellPrice: 28, yield: 2,
    seasons: ['summer'],
    blurb: 'Hot summer crop. Slow, but worth the wait.',
  },
  cloud: {
    id: 'cloud', name: 'Cloud Cabbage', short: 'Cloud',
    color: '#b8d8a8', leaf: '#6fae5e', fruit: '#dcefc9',
    need: 50, seedPrice: 10, sellPrice: 22, yield: 3,
    seasons: ['autumn', 'spring'],
    regrows: true,
    blurb: 'Cut it once and it grows back, one more harvest.',
  },
  star: {
    id: 'star', name: 'Star Pumpkin', short: 'Star',
    color: '#e07a3f', leaf: '#4c7a3f', fruit: '#f2994a',
    need: 70, seedPrice: 20, sellPrice: 60, yield: 1,
    seasons: ['spring', 'autumn'],
    blurb: 'The big one. Plant early, guard it all season.',
  },
  frost: {
    id: 'frost', name: 'Frost Berry', short: 'Frost',
    color: '#9fc6e8', leaf: '#5e8f6a', fruit: '#cfe8ff',
    need: 40, seedPrice: 14, sellPrice: 30, yield: 2,
    seasons: ['winter'],
    blurb: 'The only crop that wakes up in winter.',
  },
};

export const CROP_ORDER = ['sun', 'moon', 'ember', 'cloud', 'star', 'frost'];

export const WEATHER = {
  sunny: { name: 'Sunny', moisture: -25, color: '#f2c14e' },
  cloudy: { name: 'Cloudy', moisture: -10, color: '#9aa5a0' },
  rainy: { name: 'Rainy', moisture: 25, color: '#7fb3d5' },
};

// Chance of each weather on a new dawn, per season.
export const WEATHER_TABLE = {
  spring: { sunny: 0.45, cloudy: 0.3, rainy: 0.25 },
  summer: { sunny: 0.65, cloudy: 0.25, rainy: 0.1 },
  autumn: { sunny: 0.4, cloudy: 0.35, rainy: 0.25 },
  winter: { sunny: 0.35, cloudy: 0.4, rainy: 0.25 },
};

export const COMPOST_PRICE = 15;
export const COMPOST_FERTILITY = 50;
export const PLANT_FERTILITY_COST = 10;
export const HARVEST_FERTILITY_COST = 15;
export const FALLOW_FERTILITY_GAIN = 8;
export const LOW_FERTILITY = 30; // below this, harvest yield is halved

export const START_COINS = 50;
export const START_SEEDS = { sun: 3, moon: 2, ember: 0, cloud: 0, star: 0, frost: 0 };

export const BEDS = 3;
export const PLOTS_PER_BED = 8;
export const PLOT_COUNT = BEDS * PLOTS_PER_BED;

// Layout of the 1280x720 canvas.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 72 },
  garden: { x: 28, y: 92, w: 838, h: 420 },
  plot: { w: 96, h: 96, gapX: 10, gapY: 50 },
  sidePanel: { x: 892, y: 92, w: 364, h: 432 },
  bottomBar: { x: 28, y: 528, w: 1228, h: 164 },
};

export const SCORE_TIERS = [
  { min: 500, title: 'Legend of the Loam' },
  { min: 300, title: 'Master of the Four Seasons' },
  { min: 150, title: 'Seasoned Grower' },
  { min: 0, title: 'Sprouting Gardener' },
];
