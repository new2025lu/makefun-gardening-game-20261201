// audio.js — tiny synthesized sound effects for Sprout & Season.
// Every sound is made with WebAudio oscillators and filtered noise: no audio
// files, no network, all original. Silent until the first user gesture.

let context = null;
let unlocked = false;

function ensureContext() {
  if (!context) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      context = new AC();
    } catch {
      return null;
    }
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

export function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  ensureContext();
}

function tone(freq, dur, type, gainValue, when = 0) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + when);
  gain.gain.linearRampToValueAtTime(gainValue, ctx.currentTime + when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + when);
  osc.stop(ctx.currentTime + when + dur + 0.05);
}

function noiseBurst(dur, cutoff) {
  const ctx = ensureContext();
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const gain = ctx.createGain();
  gain.gain.value = 0.25;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}

// Returns a sound player bound to the game state (reads state.muted).
export function makeSoundPlayer(state) {
  return function play(name) {
    if (state.muted || !unlocked) return;
    try {
      if (name === 'plant') tone(320, 0.12, 'sine', 0.2);
      else if (name === 'water') noiseBurst(0.35, 1200);
      else if (name === 'harvest') { tone(660, 0.12, 'triangle', 0.2); tone(880, 0.18, 'triangle', 0.2, 0.09); }
      else if (name === 'coin') { tone(990, 0.1, 'square', 0.08); tone(1320, 0.16, 'square', 0.08, 0.08); }
      else if (name === 'day') { tone(523, 0.12, 'sine', 0.15); tone(659, 0.12, 'sine', 0.15, 0.1); tone(784, 0.2, 'sine', 0.15, 0.2); }
      else if (name === 'error') tone(140, 0.15, 'sawtooth', 0.1);
      else if (name === 'click') tone(440, 0.05, 'sine', 0.1);
    } catch {
      // Sound is garnish: a failure here never breaks the game.
    }
  };
}
