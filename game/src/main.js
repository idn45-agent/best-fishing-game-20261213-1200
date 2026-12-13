// Boot, input and the frame loop: keyboard and mouse drive the simulation,
// events become sound, and ?shot= stages a deterministic screenshot scene.
import {
  newGame, step, startDay, beginCharge, releaseCast, strike, dismissCatch,
  nextDay, changeSpot, buy, sellCreel,
} from './sim.js';
import { draw } from './render.js';
import { drawPanel, shopRegions } from './hud.js';
import { ensureAudio, playEvents } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('lagoon');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
let game = newGame(seed);
const shot = params.get('shot');
if (shot) stageShot(shot, game);

const input = { holding: false };
let pressedAt = 0;

function press(x, y) {
  ensureAudio();
  pressedAt = performance.now();
  if (game.mode === 'title') { startDay(game); return; }
  if (game.panel === 'shop') {
    for (const region of shopRegions(game)) {
      if (x >= region.x && x <= region.x + region.w && y >= region.y && y <= region.y + region.h) {
        if (region.kind === 'sell') {
          const sold = sellCreel(game);
          game.message = sold ? `Creel sold for ${sold} coins.` : 'The creel is empty.';
          game.messageT = 2.4;
        } else buy(game, region.kind, region.index);
        return;
      }
    }
    game.panel = null; return;
  }
  if (game.panel === 'journal') { game.panel = null; return; }
  if (game.mode === 'caught') { dismissCatch(game); return; }
  if (game.mode === 'dayend') { nextDay(game); return; }
  if (game.mode === 'gameover') { game = newGame(seed + Math.floor(Math.random() * 9999)); startDay(game); return; }
  if (game.mode === 'bite' || game.mode === 'waiting') { strike(game); return; }
  input.holding = true;
  beginCharge(game);
}

function release() {
  const wasHolding = input.holding;
  input.holding = false;
  if (game.mode === 'charging') releaseCast(game);
  void wasHolding; void pressedAt;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('pointerdown', (event) => {
  const p = canvasPoint(event); press(p.x, p.y);
});
window.addEventListener('pointerup', release);
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') { event.preventDefault(); press(0, 0); }
  else if (key === '1' || key === '2' || key === '3') changeSpot(game, Number(key) - 1);
  else if (key === 'j') game.panel = game.panel === 'journal' ? null : 'journal';
  else if (key === 'b') game.panel = game.panel === 'shop' ? null : 'shop';
  else if (key === 'm') game.muted = !game.muted;
  else if (key === 'escape') game.panel = null;
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') release();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) step(game, dt, input);
  else game.time += dt * 0.25; // staged scenes breathe slowly, state stays put
  if (game.events.length) { playEvents(game.events, game.muted); game.events = []; }
  draw(ctx, game, drawPanel);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
