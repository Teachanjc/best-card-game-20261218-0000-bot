export const ELEMENTS = {
  flame: { label: 'Flame', color: '#e8442e', dark: '#8f1d10', shape: 'teardrop' },
  tide: { label: 'Tide', color: '#2e86e8', dark: '#144a86', shape: 'wave' },
  leaf: { label: 'Leaf', color: '#3da33d', dark: '#1d5c1d', shape: 'leaf' },
  stone: { label: 'Stone', color: '#8d97a3', dark: '#4c545e', shape: 'diamond' },
};

export const EFFECTS = {
  strike: { label: 'Strike', verb: 'deals damage' },
  guard: { label: 'Guard', verb: 'blocks damage' },
  draw: { label: 'Draw', verb: 'draws cards' },
  kindle: { label: 'Kindle', verb: 'adds ember' },
};

export const DECK = [
  { id: 1, name: 'Lantern Flare', element: 'flame', effect: 'strike', value: 2, cost: 1 },
  { id: 2, name: 'Ember Spark', element: 'flame', effect: 'strike', value: 3, cost: 2 },
  { id: 3, name: 'Cinder Fang', element: 'flame', effect: 'strike', value: 4, cost: 3 },
  { id: 4, name: 'Bonfire', element: 'flame', effect: 'strike', value: 5, cost: 4 },
  { id: 5, name: 'Wildfire', element: 'flame', effect: 'strike', value: 6, cost: 5 },
  { id: 6, name: 'Ash Guard', element: 'flame', effect: 'guard', value: 4, cost: 2 },
  { id: 7, name: 'Phoenix Feather', element: 'flame', effect: 'draw', value: 2, cost: 2 },
  { id: 8, name: 'Coal Heart', element: 'flame', effect: 'kindle', value: 2, cost: 2 },
  { id: 9, name: 'Still Water', element: 'tide', effect: 'guard', value: 3, cost: 1 },
  { id: 10, name: 'Moon Tide', element: 'tide', effect: 'strike', value: 3, cost: 2 },
  { id: 11, name: 'Flood Gate', element: 'tide', effect: 'strike', value: 4, cost: 3 },
  { id: 12, name: 'Deep Current', element: 'tide', effect: 'strike', value: 5, cost: 4 },
  { id: 13, name: 'Rain Veil', element: 'tide', effect: 'guard', value: 5, cost: 3 },
  { id: 14, name: 'River Song', element: 'tide', effect: 'draw', value: 2, cost: 2 },
  { id: 15, name: 'Pearl Dive', element: 'tide', effect: 'draw', value: 3, cost: 3 },
  { id: 16, name: 'Spring Rain', element: 'tide', effect: 'kindle', value: 2, cost: 2 },
  { id: 17, name: 'Root Snare', element: 'leaf', effect: 'strike', value: 2, cost: 1 },
  { id: 18, name: 'Vine Whip', element: 'leaf', effect: 'strike', value: 3, cost: 2 },
  { id: 19, name: 'Thorn Burst', element: 'leaf', effect: 'strike', value: 5, cost: 4 },
  { id: 20, name: 'Grove Shield', element: 'leaf', effect: 'guard', value: 4, cost: 2 },
  { id: 21, name: 'Canopy', element: 'leaf', effect: 'guard', value: 6, cost: 4 },
  { id: 22, name: 'Seedling', element: 'leaf', effect: 'draw', value: 2, cost: 2 },
  { id: 23, name: 'Bloom', element: 'leaf', effect: 'kindle', value: 3, cost: 3 },
  { id: 24, name: 'Pebble Shot', element: 'stone', effect: 'strike', value: 2, cost: 1 },
  { id: 25, name: 'Flint Spark', element: 'stone', effect: 'strike', value: 4, cost: 3 },
  { id: 26, name: 'Boulder', element: 'stone', effect: 'strike', value: 6, cost: 5 },
  { id: 27, name: 'Granite Wall', element: 'stone', effect: 'guard', value: 5, cost: 3 },
  { id: 28, name: 'Bedrock', element: 'stone', effect: 'guard', value: 6, cost: 4 },
  { id: 29, name: 'Quarry', element: 'stone', effect: 'draw', value: 2, cost: 2 },
  { id: 30, name: 'Ore Vein', element: 'stone', effect: 'kindle', value: 2, cost: 2 },
];

export function elementOf(card) {
  return ELEMENTS[card.element];
}

export function effectText(card) {
  if (card.effect === 'strike') return `Deal ${card.value} damage`;
  if (card.effect === 'guard') return `Block ${card.value} next hit`;
  if (card.effect === 'draw') return `Draw ${card.value} cards`;
  return `Gain ${card.value} ember next turn`;
}

export const CHAIN_BONUS = 2;

export function chainBonus(card, lastElement) {
  return lastElement !== null && card.element === lastElement;
}

export function shuffledDeck(seed) {
  const cards = DECK.map((c) => ({ ...c }));
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    const tmp = cards[i];
    cards[i] = cards[j];
    cards[j] = tmp;
  }
  return cards;
}
