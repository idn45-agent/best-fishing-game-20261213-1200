// Tackle the shop sells, and what each piece changes about the cast, the bite
// and the fight — gear you can feel, not numbers that sit in a menu.
export const BAITS = [
  { id: 'crumb', name: 'Bread Crumb', price: 0, bite: 1.0, luck: 0, note: 'Honest, free, unremarkable.' },
  { id: 'glowworm', name: 'Glowworms', price: 25, bite: 1.45, luck: 0.4, note: 'Bites come sooner after dark.' },
  { id: 'emberfly', name: 'Emberflies', price: 60, bite: 1.7, luck: 0.8, note: 'Falls fish cannot resist the sparks.' },
  { id: 'moonmoth', name: 'Moonmoth', price: 120, bite: 1.25, luck: 1.4, note: 'The only bait Old Mooncarp has ever taken.' },
];

export const RODS = [
  { id: 'hazel', name: 'Hazel Switch', price: 0, cast: 1.0, control: 1.0, note: 'Cut from the bank. It bends; so should you.' },
  { id: 'glass', name: 'Glass Rod', price: 80, cast: 1.18, control: 1.25, note: 'Farther casts, kinder tension.' },
  { id: 'moonwood', name: 'Moonwood Rod', price: 220, cast: 1.35, control: 1.55, note: 'Sings a low note when a legend pulls.' },
];

export const LINES = [
  { id: 'twine', name: 'Hemp Twine', price: 0, strength: 1.0, note: 'Snaps if you bully it.' },
  { id: 'silk', name: 'Spider Silk', price: 70, strength: 1.45, note: 'Forgives a heavy hand.' },
  { id: 'starwire', name: 'Starwire', price: 190, strength: 2.0, note: 'Nearly unbreakable. Nearly.' },
];

export const GOAL_COINS = 600; // mend the boat before the third night ends
export const DAYS = 3;
