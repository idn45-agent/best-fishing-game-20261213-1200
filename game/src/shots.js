// Staged screenshot scenes behind ?shot=cover|bite|catch|shop. Each one sets
// the real game state to a true moment of play — a leaping legend on the line,
// a bite at dawn, a trophy in hand, the shop at night — so the frame is what
// the game really looks like, and the same seed always gives the same frame.
import { WATER_Y, startDay } from './sim.js';
import { SPECIES } from './species.js';

const byId = (id) => SPECIES.find((s) => s.id === id);

function stockJournal(g, ids) {
  for (const id of ids) {
    const s = byId(id);
    g.journal[id] = { caught: 2, bestKg: (s.kg[0] + s.kg[1]) / 2 };
  }
}

function stockCreel(g, ids) {
  g.creel = ids.map((id) => {
    const s = byId(id); const kg = (s.kg[0] + s.kg[1]) / 2;
    return { species: s, kg, coins: s.coins, trophy: false };
  });
}

export function stageShot(name, g) {
  startDay(g);
  g.message = ''; g.messageT = 0;
  if (name === 'bite') {
    g.day = 1; g.hour = 7; g.spot = 0; g.coins = 42; g.totalCaught = 3;
    stockCreel(g, ['willow-perch', 'glass-minnow']);
    stockJournal(g, ['glass-minnow', 'willow-perch']);
    g.mode = 'bite'; g.biteT = 0.8;
    g.bobber = { x: 880, y: WATER_Y, tx: 880, t: 1, landed: true, dip: 17 };
    g.fish = { species: byId('mirror-carp'), kg: 3.1, coins: 26, trophy: false };
    g.shadows = [
      { x: 800, y: WATER_Y + 92, vx: 10, size: 30, phase: 1, species: byId('mirror-carp') },
      { x: 960, y: WATER_Y + 140, vx: -8, size: 22, phase: 3, species: byId('willow-perch') },
      { x: 690, y: WATER_Y + 170, vx: 6, size: 17, phase: 5, species: byId('glass-minnow') },
    ];
    g.ripples = [
      { x: 880, y: WATER_Y + 5, r: 34, a: 0.8 }, { x: 880, y: WATER_Y + 5, r: 62, a: 0.45 },
    ];
    g.message = 'It bites — strike!'; g.messageT = 9;
  } else if (name === 'catch') {
    g.day = 2; g.hour = 18; g.spot = 2; g.coins = 186; g.totalCaught = 11;
    stockCreel(g, ['ember-tetra', 'storm-pike', 'cinder-koi']);
    stockJournal(g, ['glass-minnow', 'ember-tetra', 'willow-perch', 'mirror-carp', 'storm-pike', 'cinder-koi']);
    const s = byId('cinder-koi');
    g.lastCatch = { species: s, kg: 7.4, coins: 128, trophy: true };
    g.dayLog = [...g.creel, g.lastCatch];
    g.mode = 'caught';
  } else if (name === 'shop') {
    g.day = 2; g.hour = 21; g.spot = 1; g.coins = 264; g.totalCaught = 14;
    g.bait = 1; g.rod = 1;
    g.owned = { bait: ['crumb', 'glowworm'], rod: ['hazel', 'glass'], line: ['twine'] };
    stockCreel(g, ['lantern-eel', 'dusk-catfish', 'bell-sturgeon']);
    stockJournal(g, ['glass-minnow', 'ember-tetra', 'willow-perch', 'mirror-carp', 'lantern-eel', 'dusk-catfish', 'storm-pike', 'bell-sturgeon']);
    g.mode = 'idle'; g.panel = 'shop';
  } else {
    // cover: night at the Sunken Chapel, Old Mooncarp leaping on the line
    g.day = 3; g.hour = 21; g.spot = 1; g.coins = 412; g.totalCaught = 19;
    g.bait = 3; g.rod = 2; g.line = 1;
    g.owned = { bait: ['crumb', 'glowworm', 'emberfly', 'moonmoth'], rod: ['hazel', 'glass', 'moonwood'], line: ['twine', 'silk'] };
    stockCreel(g, ['lantern-eel', 'velvet-ray', 'bell-sturgeon']);
    stockJournal(g, ['glass-minnow', 'ember-tetra', 'willow-perch', 'mirror-carp', 'lantern-eel', 'dusk-catfish', 'storm-pike', 'velvet-ray', 'bell-sturgeon', 'cinder-koi', 'aurora-trout']);
    g.mode = 'fight';
    g.fish = { species: byId('old-mooncarp'), kg: 18.6, coins: 400, trophy: true };
    g.fight = {
      distance: 0.52, tension: 0.74, stamina: 0.58, snapT: 0, slackT: 0,
      event: 'leap', eventT: 2, eventLeft: 0.5, fishX: 880, fishY: WATER_Y + 90, leapT: 0.45, pull: 0.9,
    };
    g.shadows = [
      { x: 700, y: WATER_Y + 150, vx: 8, size: 26, phase: 2, species: byId('velvet-ray') },
      { x: 1060, y: WATER_Y + 190, vx: -7, size: 20, phase: 4, species: byId('lantern-eel') },
    ];
    g.splashes = [{ x: 880, y: WATER_Y + 6, r: 44, a: 0.8 }, { x: 880, y: WATER_Y + 6, r: 72, a: 0.45 }];
    g.message = 'It leaps — ease off!'; g.messageT = 9;
  }
  return g;
}
