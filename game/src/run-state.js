// Run state: one climb up the kiln-city. HP, deck, shards, charms and
// vials persist between rooms; the map remembers the road taken in ink.
import { makeRng } from './seeded-random.js';
import { STARTER_DECK } from './cards-catalog.js';
import { generateMap } from './room-map.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    map: generateMap(rng),
    nodeId: null, path: [], floor: 0,
    hp: 72, maxHp: 72, shards: 60,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    charms: [], vials: ['fluxHeal'],
    screen: 'title', combat: null, reward: null, shop: null,
    event: null, restChoices: null, banner: '', bannerAt: 0,
    floaters: [], shake: 0, kills: 0, cardsPlayed: 0, glazeSets: 0,
    contractStats: { signed: 0, kept: 0, broken: 0 },
    message: '',
  };
}
export function deckCounts(run) {
  const counts = {};
  for (const c of run.deck) {
    const key = c.id + '+'.repeat(Math.min(2, Number(c.up) || 0));
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}
