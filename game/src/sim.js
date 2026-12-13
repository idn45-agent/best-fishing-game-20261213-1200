// The fishing simulation: cast, wait, read the bite, fight the fish, land it.
// Pure state and rules — rendering and sound only ever read what happens here.
import { makeRng } from './rng.js';
import { SPOTS, SPECIES, rollFish } from './species.js';
import { BAITS, RODS, LINES, GOAL_COINS, DAYS } from './tackle.js';

export const WATER_Y = 468;
export const ANGLER_X = 252;
export const ROD_TIP = { x: 356, y: 300 };

export function phaseOf(hour) {
  if (hour < 8) return 0; // Dawn
  if (hour < 17) return 1; // Day
  if (hour < 20) return 2; // Dusk
  return 3; // Night
}

export function newGame(seed = 1) {
  return {
    rng: makeRng(seed), seed, time: 0,
    mode: 'title', panel: null, muted: false,
    day: 1, hour: 6, coins: 15, casts: 0,
    spot: 0, bait: 0, rod: 0, line: 0,
    owned: { bait: ['crumb'], rod: ['hazel'], line: ['twine'] },
    creel: [], journal: {}, totalCaught: 0, totalEarned: 0, bestKg: 0,
    charge: 0, bobber: null, shadows: [], fish: null, fight: null,
    message: '', messageT: 0, lastCatch: null, dayLog: [], events: [],
    ripples: [], splashes: [], won: false, over: false,
  };
}

export const baitOf = (g) => BAITS[g.bait];
export const rodOf = (g) => RODS[g.rod];
export const lineOf = (g) => LINES[g.line];
export const spotOf = (g) => SPOTS[g.spot];
export const creelValue = (g) => g.creel.reduce((sum, c) => sum + c.coins, 0);

function say(g, text, seconds = 2.6) { g.message = text; g.messageT = seconds; }
function emit(g, name) { g.events.push(name); }

export function startDay(g) {
  g.hour = 6; g.mode = 'idle'; g.panel = null; g.dayLog = [];
  say(g, `Day ${g.day} on the Glass Lagoon — mend the boat: ${GOAL_COINS} coins in ${DAYS} days.`, 4);
}

export function beginCharge(g) {
  if (g.mode !== 'idle' || g.panel) return;
  g.mode = 'charging'; g.charge = 0;
}

export function releaseCast(g) {
  if (g.mode !== 'charging') return;
  const power = Math.max(0.12, g.charge);
  const reach = (430 + power * 640) * rodOf(g).cast;
  const targetX = Math.min(1210, ANGLER_X + reach);
  g.bobber = { x: ROD_TIP.x, y: ROD_TIP.y, tx: targetX, t: 0, landed: false, dip: 0 };
  g.mode = 'casting'; g.casts += 1;
  emit(g, 'cast');
}

function landBobber(g) {
  const b = g.bobber;
  b.landed = true; b.x = b.tx; b.y = WATER_Y;
  g.mode = 'waiting';
  g.waitT = g.rng.range(2.2, 5.2) / baitOf(g).bite;
  g.nibbles = g.rng.int(1, 3);
  g.fish = rollFish(g.rng, spotOf(g).id, phaseOf(g.hour), baitOf(g));
  g.shadows = [];
  const count = g.rng.int(3, 5);
  for (let i = 0; i < count; i += 1) {
    g.shadows.push({
      x: b.x + g.rng.range(-260, 260), y: WATER_Y + g.rng.range(46, 190),
      vx: g.rng.range(-14, 14), size: g.rng.range(16, 34), phase: g.rng.range(0, 6.28),
      species: g.rng.pick(SPECIES),
    });
  }
  g.ripples.push({ x: b.x, y: WATER_Y + 4, r: 4, a: 0.8 });
  emit(g, 'plip');
}

export function strike(g) {
  if (g.mode === 'bite') {
    const f = g.fish;
    g.mode = 'fight';
    g.fight = {
      distance: 0.62 + g.charge * 0.3, tension: 0.42, stamina: 1,
      snapT: 0, slackT: 0, event: null, eventT: g.rng.range(1.6, 3),
      fishX: g.bobber.x, fishY: WATER_Y + 70, leapT: 0, pull: 0,
    };
    say(g, `Hooked! Something ${f.species.strength > 1.2 ? 'heavy' : 'lively'} is on the line…`, 2.2);
    emit(g, 'strike');
  } else if (g.mode === 'waiting') {
    g.mode = 'idle'; g.bobber = null; g.shadows = [];
    say(g, 'Too soon — the shadow veers away.', 1.8);
    advanceHour(g);
  }
}

function landFish(g) {
  const f = g.fish;
  g.creel.push(f); g.totalCaught += 1;
  g.bestKg = Math.max(g.bestKg, f.kg);
  const entry = g.journal[f.species.id] || { caught: 0, bestKg: 0 };
  entry.caught += 1; entry.bestKg = Math.max(entry.bestKg, f.kg);
  g.journal[f.species.id] = entry;
  g.dayLog.push(f);
  g.lastCatch = f; g.mode = 'caught'; g.fight = null; g.bobber = null; g.shadows = [];
  emit(g, 'catch');
}

function loseFish(g, why) {
  g.mode = 'idle'; g.fight = null; g.bobber = null; g.shadows = []; g.fish = null;
  say(g, why, 2.6); emit(g, 'escape');
  advanceHour(g);
}

export function advanceHour(g) {
  g.hour += 1;
  if (g.hour >= 23) endDay(g);
}

export function sellCreel(g) {
  const value = creelValue(g);
  g.coins += value; g.totalEarned += value; g.creel = [];
  return value;
}

export function endDay(g) {
  const sold = sellCreel(g);
  g.mode = 'dayend'; g.panel = null; g.bobber = null; g.shadows = []; g.fight = null;
  g.daySold = sold;
  if (g.coins >= GOAL_COINS) { g.won = true; }
  emit(g, 'dayend');
}

export function nextDay(g) {
  if (g.won || g.day >= DAYS) { g.mode = 'gameover'; g.over = true; return; }
  g.day += 1; startDay(g);
}

export function buy(g, kind, index) {
  const catalogue = { bait: BAITS, rod: RODS, line: LINES }[kind];
  const item = catalogue[index];
  if (!item) return false;
  if (!g.owned[kind].includes(item.id)) {
    if (g.coins < item.price) { say(g, `Not enough coins for ${item.name}.`, 2); return false; }
    g.coins -= item.price; g.owned[kind].push(item.id);
    say(g, `${item.name} is yours.`, 2.2); emit(g, 'buy');
  }
  g[kind] = index;
  return true;
}

const FIGHT_EVENTS = {
  dart: { label: 'It darts sideways!', pull: 0.5, seconds: 0.8 },
  leap: { label: 'It leaps — ease off!', pull: 0.95, seconds: 0.9 },
  sulk: { label: 'It sulks deep and heavy…', pull: 0.62, seconds: 1.6 },
  surge: { label: 'It surges for open water!', pull: 0.8, seconds: 1.3 },
  circle: { label: 'It circles under the pier…', pull: 0.55, seconds: 1.4 },
};

function stepFight(g, dt, holding) {
  const f = g.fight; const fish = g.fish; const s = fish.species;
  f.eventT -= dt;
  if (!f.event && f.eventT <= 0) {
    f.event = s.fight; f.eventLeft = FIGHT_EVENTS[s.fight].seconds;
    say(g, FIGHT_EVENTS[s.fight].label, 1.5);
    if (s.fight === 'leap') { f.leapT = 0.9; emit(g, 'leap'); }
  }
  if (f.event) { f.eventLeft -= dt; if (f.eventLeft <= 0) { f.event = null; f.eventT = g.rng.range(1.4, 2.8) / s.strength; } }
  const eventPull = f.event ? FIGHT_EVENTS[f.event].pull : 0.22;
  f.pull = eventPull * s.strength * (0.35 + f.stamina * 0.65);
  const control = rodOf(g).control;
  if (holding) {
    // Reeling through a leap is how lines snap: the fish's whole weight
    // hangs on the hook mid-air, so the tension spike punishes mashing.
    const leapSpike = f.leapT > 0 ? 0.85 : 0;
    f.tension += (0.36 + f.pull * 0.62 + leapSpike) * dt / control;
    f.distance -= (0.155 * control - f.pull * 0.062) * dt * (f.tension > 0.85 ? 0.35 : 1);
    f.stamina -= dt * 0.05 * (0.6 + f.tension);
  } else {
    f.tension -= 0.85 * dt;
    f.distance += f.pull * 0.075 * dt;
    f.stamina += dt * 0.012;
  }
  f.tension = Math.max(0, Math.min(1.15, f.tension));
  f.stamina = Math.max(0.12, Math.min(1, f.stamina));
  f.distance = Math.max(0, Math.min(1.2, f.distance));
  f.fishX = ANGLER_X + 130 + f.distance * 760;
  f.fishY = WATER_Y + 46 + f.distance * 130 + Math.sin(g.time * 3.1) * 12;
  if (f.leapT > 0) f.leapT -= dt;
  if (f.tension >= 1) { f.snapT += dt * (2 - lineOf(g).strength * 0.5); } else f.snapT = Math.max(0, f.snapT - dt * 2);
  if (f.tension < 0.06 && !holding) f.slackT += dt; else f.slackT = Math.max(0, f.slackT - dt * 2);
  if (g.rng.chance(dt * 6)) g.splashes.push({ x: f.fishX, y: WATER_Y + 6, r: 3, a: 0.7, vx: g.rng.range(-30, 30) });
  if (f.snapT > 0.4) return loseFish(g, 'The line snaps! The lagoon keeps that one.');
  if (f.slackT > 1.6) return loseFish(g, 'Slack line — the hook slips free.');
  if (f.distance >= 1.18) return loseFish(g, 'It reaches open water and is gone.');
  if (f.distance <= 0.04) return landFish(g);
  return undefined;
}

export function step(g, dt, input) {
  g.time += dt;
  if (g.messageT > 0) g.messageT -= dt;
  g.ripples = g.ripples.filter((r) => (r.r += dt * 46) < 90 && (r.a -= dt * 0.55) > 0);
  g.splashes = g.splashes.filter((s) => (s.r += dt * 60) < 70 && (s.a -= dt * 1.1) > 0);
  for (const sh of g.shadows) {
    sh.x += sh.vx * dt + Math.sin(g.time * 0.9 + sh.phase) * 9 * dt;
    if (g.bobber && g.mode === 'waiting') sh.x += Math.sign(g.bobber.x - sh.x) * 11 * dt;
    sh.x = Math.max(330, Math.min(1240, sh.x));
  }
  switch (g.mode) {
    case 'charging':
      g.charge = Math.min(1, g.charge + dt * 0.85);
      break;
    case 'casting': {
      const b = g.bobber; b.t += dt * 1.5;
      const t = Math.min(1, b.t);
      b.x = ROD_TIP.x + (b.tx - ROD_TIP.x) * t;
      b.y = ROD_TIP.y + (WATER_Y - ROD_TIP.y) * t - Math.sin(t * Math.PI) * 190;
      if (t >= 1) landBobber(g);
      break;
    }
    case 'waiting': {
      g.waitT -= dt;
      g.bobber.dip = Math.max(0, Math.sin(g.time * 2.4)) * 3;
      if (g.waitT < 1.1 && g.nibbles > 0 && g.rng.chance(dt * 2.2)) {
        g.nibbles -= 1; g.bobber.dip = 9;
        g.ripples.push({ x: g.bobber.x, y: WATER_Y + 4, r: 3, a: 0.75 });
        emit(g, 'nibble');
      }
      if (g.waitT <= 0) {
        g.mode = 'bite'; g.biteT = 0.85; g.bobber.dip = 16;
        g.ripples.push({ x: g.bobber.x, y: WATER_Y + 4, r: 5, a: 0.95 });
        say(g, 'It bites — strike!', 0.9); emit(g, 'bite');
      }
      break;
    }
    case 'bite':
      g.biteT -= dt; g.bobber.dip = 16 + Math.sin(g.time * 26) * 4;
      if (g.biteT <= 0) loseFish(g, 'It spits the bait and drifts away.');
      break;
    case 'fight':
      stepFight(g, dt, input.holding);
      break;
    default:
      break;
  }
}

export function dismissCatch(g) {
  if (g.mode !== 'caught') return;
  if (g.lastCatch?.species?.id === 'old-mooncarp') g.won = true;
  g.mode = 'idle'; g.lastCatch = null; g.fish = null;
  advanceHour(g);
  if (g.won && g.mode === 'idle') { g.mode = 'gameover'; g.over = true; }
}

export function changeSpot(g, index) {
  if (g.mode !== 'idle' || index === g.spot || !SPOTS[index]) return;
  g.spot = index; g.shadows = [];
  say(g, `${SPOTS[index].name} — ${SPOTS[index].blurb}.`, 2.6);
  emit(g, 'spot');
}
