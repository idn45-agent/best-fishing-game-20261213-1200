// The twelve named fish of the Glass Lagoon. Each carries its own silhouette,
// glow, hours, home spot, fight temperament and market worth, so the journal
// fills with fish that look and behave like themselves.
export const PHASES = ['Dawn', 'Day', 'Dusk', 'Night'];

export const SPOTS = [
  { id: 'pier', name: 'Willow Pier', blurb: 'Reeds, herons and easy water', depth: 0.32 },
  { id: 'chapel', name: 'Sunken Chapel', blurb: 'A drowned bell tolls under the surface', depth: 0.58 },
  { id: 'falls', name: 'Ember Falls', blurb: 'Warm upwellings, restless fish', depth: 0.8 },
];

// temperament: how the fish fights — dart (short dashes), leap (jumps, ease off),
// sulk (deep steady pull), surge (long runs), circle (tension swings wide).
export const SPECIES = [
  { id: 'glass-minnow', name: 'Glass Minnow', spot: 'pier', phases: [0, 1], kg: [0.05, 0.2], coins: 3,
    fight: 'dart', strength: 0.25, body: '#bfe8ff', fin: '#7fc4e8', glow: '#dff6ff', shape: 'slim',
    note: 'Transparent until the light catches it.' },
  { id: 'ember-tetra', name: 'Ember Tetra', spot: 'falls', phases: [1, 2], kg: [0.1, 0.35], coins: 6,
    fight: 'dart', strength: 0.35, body: '#ff9a4d', fin: '#ff5f2e', glow: '#ffc46b', shape: 'slim',
    note: 'A coal that learned to swim.' },
  { id: 'willow-perch', name: 'Willow Perch', spot: 'pier', phases: [0, 1, 2], kg: [0.4, 1.4], coins: 10,
    fight: 'circle', strength: 0.5, body: '#8fd07a', fin: '#4d8f3f', glow: '#d8ffb0', shape: 'deep',
    note: 'Striped like light through leaves.' },
  { id: 'mirror-carp', name: 'Mirror Carp', spot: 'pier', phases: [1, 2], kg: [1.2, 4.5], coins: 22,
    fight: 'sulk', strength: 0.75, body: '#f2c14e', fin: '#c98a2d', glow: '#ffe9a8', shape: 'deep',
    note: 'Scales big as coins, and worth about as many.' },
  { id: 'lantern-eel', name: 'Lantern Eel', spot: 'chapel', phases: [2, 3], kg: [0.6, 2.2], coins: 26,
    fight: 'circle', strength: 0.8, body: '#6be8c9', fin: '#2e9e83', glow: '#a8ffe9', shape: 'eel',
    note: 'Carries its own light into the dark.' },
  { id: 'dusk-catfish', name: 'Dusk Catfish', spot: 'chapel', phases: [2, 3], kg: [2, 7], coins: 34,
    fight: 'sulk', strength: 1.0, body: '#7a6fd0', fin: '#4c3f96', glow: '#c9bfff', shape: 'broad',
    note: 'Whiskers that taste the coming night.' },
  { id: 'storm-pike', name: 'Storm Pike', spot: 'falls', phases: [0, 2], kg: [1.5, 5], coins: 40,
    fight: 'surge', strength: 1.1, body: '#9fd8e8', fin: '#3f7f96', glow: '#e0f7ff', shape: 'long',
    note: 'Strikes like weather. Reel like it too.' },
  { id: 'velvet-ray', name: 'Velvet Ray', spot: 'chapel', phases: [3], kg: [3, 9], coins: 55,
    fight: 'sulk', strength: 1.25, body: '#b06fd0', fin: '#6f3f96', glow: '#e3bfff', shape: 'ray',
    note: 'A flying carpet that chose the water.' },
  { id: 'bell-sturgeon', name: 'Bell Sturgeon', spot: 'chapel', phases: [2, 3], kg: [6, 16], coins: 90,
    fight: 'surge', strength: 1.5, body: '#c9d4e8', fin: '#7a8aa8', glow: '#ffffff', shape: 'long',
    note: 'Rings faintly when it turns. Or is that the bell?' },
  { id: 'cinder-koi', name: 'Cinder Koi', spot: 'falls', phases: [2, 3], kg: [2.5, 8], coins: 110,
    fight: 'leap', strength: 1.45, body: '#ff6f4d', fin: '#c93f2d', glow: '#ffb08a', shape: 'deep',
    note: 'Leaps to shake the hook — ease off mid-air.' },
  { id: 'aurora-trout', name: 'Aurora Trout', spot: 'falls', phases: [3], kg: [1, 3.5], coins: 130,
    fight: 'leap', strength: 1.3, body: '#6fe8a8', fin: '#2e96c9', glow: '#b0ffd8', shape: 'slim',
    note: 'Painted by the same hand as the night sky.' },
  { id: 'old-mooncarp', name: 'Old Mooncarp', spot: 'chapel', phases: [3], kg: [14, 22], coins: 400,
    fight: 'leap', strength: 1.9, body: '#f7e8b0', fin: '#d9b45a', glow: '#fff3c4', shape: 'deep',
    note: 'The lagoon legend. Bites only on Moonmoth bait, at night, by the chapel.' },
];

export function speciesAt(spotId, phase, baitId) {
  return SPECIES.filter((s) => {
    if (s.spot !== spotId || !s.phases.includes(phase)) return false;
    if (s.id === 'old-mooncarp') return baitId === 'moonmoth';
    return true;
  });
}

export function rollFish(rng, spotId, phase, bait) {
  const pool = speciesAt(spotId, phase, bait.id);
  const fallback = SPECIES.filter((s) => s.spot === spotId);
  const list = pool.length ? pool : fallback;
  // Rarer fish sit at the heavy end of the catalogue; bait quality tilts the draw.
  const weights = list.map((s, i) => Math.pow(0.72, i) * (1 + bait.luck * i * 0.16));
  let roll = rng.next() * weights.reduce((a, b) => a + b, 0);
  let chosen = list[0];
  for (let i = 0; i < list.length; i += 1) { roll -= weights[i]; if (roll <= 0) { chosen = list[i]; break; } }
  const kg = rng.range(chosen.kg[0], chosen.kg[1]);
  const sizeFrac = (kg - chosen.kg[0]) / (chosen.kg[1] - chosen.kg[0] || 1);
  return {
    species: chosen, kg,
    coins: Math.max(1, Math.round(chosen.coins * (0.6 + sizeFrac * 0.9))),
    trophy: sizeFrac > 0.85,
  };
}
