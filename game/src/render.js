// render.js — everything the player sees, drawn on one canvas.
// No game rules here: it only reads state and draws it. Palette and shapes
// are original, drawn with canvas paths (no image files, no fonts to load).

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, SEASONS, CROPS, CROP_ORDER, WEATHER,
  LAYOUT, BEDS, PLOTS_PER_BED, COMPOST_PRICE,
} from './config.js';
import { growthStage, growthRatio, isMature, seasonName } from './logic.js';
import { plotAt } from './state.js';

const FONT = 'bold 15px system-ui, -apple-system, "Segoe UI", sans-serif';
const FONT_BIG = 'bold 22px system-ui, -apple-system, "Segoe UI", sans-serif';
const FONT_SMALL = '12px system-ui, -apple-system, "Segoe UI", sans-serif';

export function plotRect(bed, slot) {
  const { garden, plot } = LAYOUT;
  return {
    x: garden.x + slot * (plot.w + plot.gapX),
    y: garden.y + 12 + bed * (plot.h + plot.gapY),
    w: plot.w,
    h: plot.h,
  };
}

function bedLabelY(bed) {
  return LAYOUT.garden.y + bed * (LAYOUT.plot.h + LAYOUT.plot.gapY);
}

// Hit-test rectangles for the side panel, shared with input.js.
export function getHotspots(state) {
  const p = LAYOUT.sidePanel;
  const tools = [];
  const toolIds = ['seed', 'water', 'harvest', 'compost'];
  toolIds.forEach((id, i) => {
    tools.push({
      id,
      rect: {
        x: p.x + 8 + (i % 2) * 178, y: p.y + 34 + Math.floor(i / 2) * 52,
        w: 170, h: 44,
      },
    });
  });
  const seeds = [];
  CROP_ORDER.forEach((id, i) => {
    seeds.push({
      id,
      rect: { x: p.x + 8, y: p.y + 160 + i * 30, w: 348, h: 28 },
    });
  });
  return {
    tools,
    seeds,
    sellAll: { x: p.x + 8, y: p.y + 396, w: 170, h: 36 },
    endDay: { x: p.x + 186, y: p.y + 396, w: 170, h: 36 },
    mute: { x: 1224, y: 18, w: 36, h: 36 },
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function soilColor(fertility) {
  // Rich soil is dark brown; tired soil fades pale.
  const t = fertility / 100;
  const r = Math.round(92 + (1 - t) * 70);
  const g = Math.round(64 + (1 - t) * 52);
  const b = Math.round(38 + (1 - t) * 34);
  return `rgb(${r},${g},${b})`;
}

function drawCrop(ctx, def, stage, cx, cy, size, dry) {
  // cx, cy is the centre of the plot; the plant grows upward from the soil.
  const s = size / 96;
  ctx.save();
  ctx.translate(cx, cy + 26 * s);
  ctx.lineWidth = 3 * s;
  if (stage === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#e8dcc3';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx * s, 0, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const droop = dry ? 0.9 : 0;
  const stemH = stage === 1 ? 14 : stage === 2 ? 26 : 34;
  ctx.strokeStyle = def.leaf;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(4 * s, -stemH * 0.6 * s, 0, -stemH * s);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = def.leaf;
  const leafCount = stage === 1 ? 2 : stage === 2 ? 3 : 4;
  for (let i = 0; i < leafCount; i++) {
    const a = (-0.9 + i * (1.8 / Math.max(1, leafCount - 1))) + (dry ? 0.5 : 0);
    const lx = Math.sin(a) * 16 * s;
    const ly = -stemH * s * (0.45 + 0.25 * (i % 2)) + droop * 6 * s;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 9 * s, 4.5 * s, a, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 3) {
    // Buds, then fruit at maturity.
    ctx.fillStyle = stage === 4 ? def.fruit : '#f5e6c8';
    const fruits = stage === 4 ? (def.id === 'frost' ? 5 : 3) : 2;
    for (let i = 0; i < fruits; i++) {
      const fx = (i - (fruits - 1) / 2) * 13 * s;
      const fy = -stemH * s - 4 * s - (i % 2) * 6 * s;
      ctx.beginPath();
      ctx.arc(fx, fy, (def.id === 'star' ? 10 : 6.5) * s, 0, Math.PI * 2);
      ctx.fill();
      if (def.id === 'star' && stage === 4) {
        ctx.strokeStyle = '#c96a1e';
        ctx.lineWidth = 1.5 * s;
        ctx.beginPath();
        ctx.moveTo(fx, fy - 10 * s);
        ctx.lineTo(fx, fy + 10 * s);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#5b8fa8';
  roundRect(ctx, -14, -10, 28, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#4a7a92';
  ctx.fillRect(10, -6, 16, 5); // spout
  ctx.beginPath();
  ctx.moveTo(26, -4);
  ctx.lineTo(34, 2);
  ctx.lineTo(26, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a7a92';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 0, 8, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  for (const dx of [28, 33, 38]) {
    ctx.beginPath();
    ctx.arc(dx, 8, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSeasonCalendar(ctx, state) {
  const x0 = 430;
  const y0 = 12;
  const chipW = 102;
  const chipH = 48;
  ctx.font = FONT_SMALL;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  SEASONS.forEach((season, i) => {
    const x = x0 + i * (chipW + 6);
    const current = i === state.season;
    ctx.fillStyle = current ? season.color : '#e9e2d2';
    roundRect(ctx, x, y0, chipW, chipH, 8);
    ctx.fill();
    if (current) {
      ctx.strokeStyle = '#3a2f1d';
      ctx.lineWidth = 2;
      roundRect(ctx, x, y0, chipW, chipH, 8);
      ctx.stroke();
    }
    ctx.fillStyle = current ? '#fff' : '#6b5d43';
    ctx.fillText(season.name, x + 8, y0 + 11);
    // Day pips: 8 dots, past days filled dark, today ringed.
    for (let d = 0; d < season.days; d++) {
      const px = x + 12 + d * 11;
      const py = y0 + 34;
      const past = i < state.season || (i === state.season && d < state.day - 1);
      const today = i === state.season && d === state.day - 1;
      ctx.beginPath();
      ctx.arc(px, py, today ? 5 : 4, 0, Math.PI * 2);
      ctx.fillStyle = past ? '#3a2f1d' : '#fff';
      ctx.fill();
      if (today) {
        ctx.strokeStyle = '#3a2f1d';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  });
}

function drawTopBar(ctx, state) {
  const bar = LAYOUT.topBar;
  ctx.fillStyle = '#f7f3e6';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = '#3a2f1d';
  ctx.font = FONT_BIG;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Sprout & Season', 28, 26);
  ctx.font = FONT_SMALL;
  ctx.fillStyle = '#6b5d43';
  ctx.fillText('a four-season garden game', 28, 52);
  drawSeasonCalendar(ctx, state);
  // Day, coins, weather, mute.
  ctx.textAlign = 'right';
  ctx.font = FONT;
  ctx.fillStyle = '#3a2f1d';
  ctx.fillText(`Day ${state.day} / 8`, 1000, 26);
  ctx.fillStyle = '#b98a1d';
  ctx.fillText(`\u25cf ${state.coins} coins`, 1000, 52);
  const w = WEATHER[state.weather];
  ctx.fillStyle = w.color;
  ctx.beginPath();
  ctx.arc(1028, 26, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2f1d';
  ctx.textAlign = 'left';
  ctx.fillText(w.name, 1048, 26);
  ctx.fillStyle = '#6b5d43';
  ctx.font = FONT_SMALL;
  ctx.fillText(`${seasonName(state)} · Year 1`, 1048, 52);
  // Mute button.
  ctx.fillStyle = '#e9e2d2';
  roundRect(ctx, 1224, 18, 36, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2f1d';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'X' : '\u266a', 1242, 37);
  ctx.textAlign = 'left';
}

function drawGarden(ctx, state) {
  const season = SEASONS[state.season];
  ctx.fillStyle = '#f7f3e6';
  ctx.fillRect(0, LAYOUT.topBar.h, CANVAS_WIDTH, CANVAS_HEIGHT - LAYOUT.topBar.h);
  // Soft season wash behind the beds.
  ctx.fillStyle = season.color + '22';
  ctx.fillRect(LAYOUT.garden.x - 8, LAYOUT.garden.y - 8, LAYOUT.garden.w + 16, 424);
  ctx.font = FONT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let bed = 0; bed < BEDS; bed++) {
    const y = bedLabelY(bed);
    ctx.fillStyle = '#6b5d43';
    ctx.fillText(`Bed ${bed + 1}`, LAYOUT.garden.x, y + 2);
    ctx.fillStyle = '#a89a7a';
    ctx.font = FONT_SMALL;
    ctx.fillText('soil · water', LAYOUT.garden.x + 60, y + 2);
    ctx.font = FONT;
    for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
      const plot = plotAt(state, bed, slot);
      const r = plotRect(bed, slot);
      const hovered = state.hover && state.hover.bed === bed && state.hover.slot === slot;
      const cursorHere = state.cursor.bed === bed && state.cursor.slot === slot;
      ctx.fillStyle = soilColor(plot.fertility);
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      for (const fy of [r.y + 32, r.y + 64]) {
        ctx.beginPath();
        ctx.moveTo(r.x + 8, fy);
        ctx.lineTo(r.x + r.w - 8, fy);
        ctx.stroke();
      }
      if (plot.crop) {
        const def = CROPS[plot.crop.id];
        const stage = growthStage(plot);
        drawCrop(ctx, def, stage, r.x + r.w / 2, r.y + r.h / 2 - 6, 96, plot.crop.dryDawns > 0);
        if (isMature(plot)) {
          ctx.fillStyle = '#2f7a1e';
          ctx.font = 'bold 13px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('RIPE!', r.x + r.w / 2, r.y + 14);
          ctx.textAlign = 'left';
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.font = 'bold 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('+', r.x + r.w / 2, r.y + r.h / 2 + 2);
        ctx.textAlign = 'left';
      }
      // Moisture bar under the plot.
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      roundRect(ctx, r.x + 8, r.y + r.h - 12, r.w - 16, 6, 3);
      ctx.fill();
      ctx.fillStyle = plot.moisture >= 30 ? '#5b9bd5' : '#d08a3e';
      roundRect(ctx, r.x + 8, r.y + r.h - 12, (r.w - 16) * (plot.moisture / 100), 6, 3);
      ctx.fill();
      if (hovered || cursorHere) {
        ctx.strokeStyle = state.tool === 'water' ? '#5b9bd5' : '#2f7a1e';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
        ctx.stroke();
      }
    }
  }
  // Watering can follows the mouse when that tool is in hand.
  if (state.tool === 'water' && state.mouse.inside) {
    drawWateringCan(ctx, state.mouse.x + 18, state.mouse.y - 6, 1);
  }
}

function drawSidePanel(ctx, state) {
  const p = LAYOUT.sidePanel;
  ctx.fillStyle = '#efe8d3';
  roundRect(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  ctx.fillStyle = '#3a2f1d';
  ctx.font = FONT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Tools  (keys 1–6, W, H, C)', p.x + 12, p.y + 18);
  const hot = getHotspots(state);
  const toolLabels = {
    seed: 'Plant seed', water: 'Water can', harvest: 'Harvest', compost: `Compost (${COMPOST_PRICE}c)`,
  };
  for (const t of hot.tools) {
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#2f7a1e' : '#fff';
    roundRect(ctx, t.rect.x, t.rect.y, t.rect.w, t.rect.h, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#1d4d12';
      ctx.lineWidth = 2;
      roundRect(ctx, t.rect.x, t.rect.y, t.rect.w, t.rect.h, 8);
      ctx.stroke();
    }
    ctx.fillStyle = active ? '#fff' : '#3a2f1d';
    ctx.fillText(toolLabels[t.id], t.rect.x + 10, t.rect.y + 22);
  }
  ctx.fillStyle = '#3a2f1d';
  ctx.fillText('Seed shop — click to buy & plant', p.x + 12, p.y + 146);
  ctx.font = FONT_SMALL;
  CROP_ORDER.forEach((id, i) => {
    const def = CROPS[id];
    const r = hot.seeds[i].rect;
    const selected = state.tool === 'seed' && state.selectedSeed === id;
    ctx.fillStyle = selected ? '#dcefc9' : '#fff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(r.x + 14, r.y + 15, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2f1d';
    ctx.textAlign = 'left';
    ctx.fillText(`${def.name} — ${def.need / 10} dawns`, r.x + 28, r.y + 15);
    ctx.textAlign = 'right';
    ctx.fillText(`own ${state.seeds[id]} · ${def.seedPrice}c`, r.x + r.w - 8, r.y + 15);
    ctx.textAlign = 'left';
  });
  ctx.font = FONT;
  ctx.fillText('Harvest basket', p.x + 12, p.y + 356);
  ctx.font = FONT_SMALL;
  const parts = CROP_ORDER.filter((id) => state.harvest[id] > 0)
    .map((id) => `${CROPS[id].short} ×${state.harvest[id]}`);
  ctx.fillStyle = '#6b5d43';
  ctx.fillText(parts.length > 0 ? parts.join('   ') : 'Empty — harvest ripe crops!', p.x + 12, p.y + 378);
  // Buttons.
  ctx.fillStyle = '#b98a1d';
  roundRect(ctx, hot.sellAll.x, hot.sellAll.y, hot.sellAll.w, hot.sellAll.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = FONT;
  ctx.textAlign = 'center';
  ctx.fillText('Sell all', hot.sellAll.x + hot.sellAll.w / 2, hot.sellAll.y + 18);
  ctx.fillStyle = '#2f7a1e';
  roundRect(ctx, hot.endDay.x, hot.endDay.y, hot.endDay.w, hot.endDay.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText('End day', hot.endDay.x + hot.endDay.w / 2, hot.endDay.y + 18);
  ctx.textAlign = 'left';
}

function drawBottomBar(ctx, state) {
  const b = LAYOUT.bottomBar;
  ctx.fillStyle = '#f7f3e6';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#3a2f1d';
  ctx.font = FONT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Garden log', b.x, b.y + 16);
  ctx.font = FONT_SMALL;
  ctx.fillStyle = '#6b5d43';
  state.log.slice(-4).forEach((line, i) => {
    ctx.fillText(`• ${line}`, b.x, b.y + 42 + i * 20);
  });
  ctx.font = FONT_SMALL;
  ctx.fillStyle = '#3a2f1d';
  const hints = 'Click a plot to use the tool in hand · 1–6 pick a seed · W water · H harvest · C compost · Space ends the day · R restarts';
  ctx.fillText(hints, b.x, b.y + 132);
  if (state.message && Date.now() < state.messageUntil) {
    ctx.fillStyle = '#a34d1c';
    ctx.font = FONT;
    ctx.fillText(state.message, b.x, b.y + 154 - 18);
  }
  // Season goal line.
  const season = SEASONS[state.season];
  ctx.fillStyle = season.dark;
  ctx.font = FONT;
  ctx.fillText(`${season.name} goal: ${season.id === 'spring' ? 'get beds going' : season.id === 'summer' ? 'chilis love the heat' : season.id === 'autumn' ? 'pumpkins pay big' : 'frost berries only grow now'}`, b.x + 700, b.y + 16);
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(30,25,10,0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#f7f3e6';
  roundRect(ctx, 340, 180, 600, 360, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2f1d';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('The year is done!', 640, 240);
  ctx.font = FONT_BIG;
  ctx.fillText(`${state.finalTier}`, 640, 290);
  ctx.font = FONT;
  ctx.fillText(`Final score: ${state.finalScore}  (${state.coins} coins + ${state.harvestedTotal} harvested × 5)`, 640, 340);
  ctx.fillStyle = '#6b5d43';
  ctx.font = FONT_SMALL;
  ctx.fillText('Press R to plant a new year.', 640, 400);
  ctx.fillText('Sprout & Season — an original garden game.', 640, 430);
  ctx.textAlign = 'left';
}

export function drawGame(ctx, state) {
  drawTopBar(ctx, state);
  drawGarden(ctx, state);
  drawSidePanel(ctx, state);
  drawBottomBar(ctx, state);
  if (state.over) drawGameOver(ctx, state);
}
