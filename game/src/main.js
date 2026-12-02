// main.js — boot for Sprout & Season: build the state, wire input and sound,
// run the draw loop. The game starts at once: no title screen, no loading.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createInitialState } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { makeSoundPlayer, unlockAudio } from './audio.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createInitialState();
const play = makeSoundPlayer(state);

attachInput(canvas, state, play);
window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });

// Screenshot staging: ?shot=cover|planting|harvest|seasons applies a preset.
const shot = shotFromUrl();
if (shot) applyShot(state, shot);

function frame() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handy for debugging in the browser console; the game never reads it.
window.__sproutSeason = { state };
