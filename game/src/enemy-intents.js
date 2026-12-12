// Clay golems of the kiln-city and their telegraphed intents. Every intent
// is shown above the enemy before it lands: attack, multi-hit, shell-up,
// debuff, summon, or a two-turn charged smash you must plan around.
export const ENEMIES = {
  shardling: { name: 'Shardling',      hp: 18, shape: 'shard',  body: '#c96f4a', glaze: '#2e5fa3',
    intents: [{ t: 'atk', n: 5 }, { t: 'atk', n: 6 }, { t: 'shell', n: 6 }] },
  mugBrute:  { name: 'Mug Brute',      hp: 36, shape: 'mug',    body: '#b85c38', glaze: '#e8dcc3',
    intents: [{ t: 'atk', n: 8 }, { t: 'multi', n: 3, hits: 3 }, { t: 'atk', n: 9 }] },
  jarSprite: { name: 'Jar Sprite',     hp: 24, shape: 'jar',    body: '#d9a05b', glaze: '#7a3b8f',
    intents: [{ t: 'soot', n: 1 }, { t: 'atk', n: 6 }, { t: 'crack', n: 1 }, { t: 'atk', n: 7 }] },
  tileHound: { name: 'Tile Hound',     hp: 28, shape: 'hound',  body: '#a8502f', glaze: '#3f7d5a',
    intents: [{ t: 'multi', n: 2, hits: 3 }, { t: 'atk', n: 7 }, { t: 'multi', n: 3, hits: 2 }] },
  coilSnake: { name: 'Coil Snake',     hp: 31, shape: 'coil',   body: '#c47b4a', glaze: '#2e5fa3',
    intents: [{ t: 'crack', n: 1 }, { t: 'atk', n: 9 }, { t: 'shell', n: 8 }, { t: 'atk', n: 10 }] },
  ashImp:    { name: 'Ash Imp',        hp: 22, shape: 'imp',    body: '#8a5a44', glaze: '#d94f30',
    intents: [{ t: 'ember', n: 2 }, { t: 'atk', n: 5 }, { t: 'atk', n: 6 }, { t: 'ember', n: 2 }] },
  plateKnight:{ name: 'Plate Knight',  hp: 46, shape: 'plate',  body: '#e0cfa8', glaze: '#2e5fa3',
    intents: [{ t: 'shell', n: 10 }, { t: 'atk', n: 10 }, { t: 'atk', n: 11 }, { t: 'shell', n: 8 }] },
  amphora:   { name: 'Amphora Elder',  hp: 54, shape: 'amphora', body: '#b85c38', glaze: '#e8dcc3',
    intents: [{ t: 'charge', n: 18 }, { t: 'atk', n: 8 }, { t: 'shell', n: 10 }, { t: 'atk', n: 9 }] },
  bisqueMatron:{ name: 'Bisque Matron', hp: 74, shape: 'matron', body: '#e8dcc3', glaze: '#b03a5b', elite: true,
    intents: [{ t: 'summon' }, { t: 'atk', n: 11 }, { t: 'multi', n: 4, hits: 3 }, { t: 'soot', n: 1 }, { t: 'atk', n: 13 }] },
  firstKiln: { name: 'THE FIRST KILN', hp: 130, shape: 'kiln',   body: '#9c4a2d', glaze: '#ffb03a', boss: true,
    intents: [{ t: 'atk', n: 12 }, { t: 'summon' }, { t: 'multi', n: 5, hits: 3 }, { t: 'charge', n: 24 }, { t: 'crack', n: 1 }, { t: 'atk', n: 14 }],
    // Below half HP the kiln cracks open: hotter, faster, no more
    // breathing room — charges and multi-hits back to back.
    phase2Intents: [{ t: 'charge', n: 20 }, { t: 'multi', n: 5, hits: 3 }, { t: 'atk', n: 14 }, { t: 'summon' }, { t: 'charge', n: 20 }, { t: 'atk', n: 15 }] },
};
// Affixes: one golem in a deeper chamber may come out of the kiln wrong.
// The badge is shown before you commit a card, so each is a decision:
// crack the armored shell first, poke the spiky one with cheap hits,
// and let the volatile one die next to its friends.
export const AFFIXES = {
  armored:  { label: 'ARMORED',  color: '#5a6b7a', text: 'Starts with Shell.' },
  spiky:    { label: 'SPIKY',    color: '#7a3b8f', text: 'Reflects 2 when a card hits it.' },
  volatile: { label: 'VOLATILE', color: '#a81f12', text: 'Explodes for 7 to other foes on death.' },
};
export const INTENT_LABEL = {
  atk: (i) => `ATK ${i.n}`, multi: (i) => `ATK ${i.n}x${i.hits}`,
  shell: (i) => `SHELL +${i.n}`, soot: (i) => `SOOT ${i.n}`,
  crack: (i) => `CRACK ${i.n}`, ember: (i) => `EMBER ${i.n}`,
  summon: () => 'SUMMON', charge: (i) => `CHARGE ${i.n}!`,
};
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['firstKiln'];
  if (kind === 'elite') return floor >= 6 ? ['bisqueMatron', 'shardling'] : ['bisqueMatron'];
  const early = [['shardling', 'shardling'], ['mugBrute'], ['jarSprite', 'shardling'], ['tileHound']];
  const mid = [['mugBrute', 'jarSprite'], ['coilSnake', 'shardling'], ['tileHound', 'ashImp'], ['plateKnight'], ['jarSprite', 'tileHound']];
  const late = [['plateKnight', 'ashImp'], ['amphora', 'shardling'], ['coilSnake', 'mugBrute'], ['amphora'], ['plateKnight', 'jarSprite', 'shardling']];
  const table = floor <= 1 ? early : floor <= 4 ? mid : late;
  return rng.pick(table).slice();
}
