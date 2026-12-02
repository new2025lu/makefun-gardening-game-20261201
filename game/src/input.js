// input.js — keyboard and mouse for Sprout & Season.
// Converts clicks and keys into tool calls on the state. No drawing here.

import { CROP_ORDER } from './config.js';
import { plotRect, getHotspots } from './render.js';
import { applyTool, buySeed, sellAll, endDay } from './logic.js';
import { createInitialState } from './state.js';

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function plotFromPoint(state, x, y) {
  for (let bed = 0; bed < 3; bed++) {
    for (let slot = 0; slot < 8; slot++) {
      if (pointInRect(x, y, plotRect(bed, slot))) return { bed, slot };
    }
  }
  return null;
}

export function attachInput(canvas, state, sound) {
  const hot = () => getHotspots(state);

  function useToolAt(bed, slot) {
    const result = applyTool(state, bed, slot);
    sound(result);
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
    state.hover = plotFromPoint(state, p.x, p.y);
    if (state.hover) state.cursor = state.hover;
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    state.hover = null;
  });
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    if (state.over) return;
    const h = hot();
    if (pointInRect(p.x, p.y, h.mute)) {
      state.muted = !state.muted;
      return;
    }
    for (const t of h.tools) {
      if (pointInRect(p.x, p.y, t.rect)) {
        state.tool = t.id;
        sound('click');
        return;
      }
    }
    for (const s of h.seeds) {
      if (pointInRect(p.x, p.y, s.rect)) {
        sound(buySeed(state, s.id));
        return;
      }
    }
    if (pointInRect(p.x, p.y, h.sellAll)) { sound(sellAll(state)); return; }
    if (pointInRect(p.x, p.y, h.endDay)) { sound(endDay(state)); return; }
    const plot = plotFromPoint(state, p.x, p.y);
    if (plot) useToolAt(plot.bed, plot.slot);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'm') { state.muted = !state.muted; return; }
    if (state.over) {
      if (key === 'r') {
        const fresh = createInitialState();
        Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
        sound('day');
      }
      return;
    }
    if (key >= '1' && key <= '6') {
      const id = CROP_ORDER[Number(key) - 1];
      state.selectedSeed = id;
      state.tool = 'seed';
      sound('click');
      return;
    }
    if (key === 'w') { state.tool = 'water'; sound('click'); return; }
    if (key === 'h') { state.tool = 'harvest'; sound('click'); return; }
    if (key === 'c') { state.tool = 'compost'; sound('click'); return; }
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      if (key === 'enter' && state.hover) { useToolAt(state.hover.bed, state.hover.slot); return; }
      sound(endDay(state));
      return;
    }
    const c = state.cursor;
    if (key === 'arrowleft') { c.slot = Math.max(0, c.slot - 1); }
    else if (key === 'arrowright') { c.slot = Math.min(7, c.slot + 1); }
    else if (key === 'arrowup') { c.bed = Math.max(0, c.bed - 1); }
    else if (key === 'arrowdown') { c.bed = Math.min(2, c.bed + 1); }
  });
}
