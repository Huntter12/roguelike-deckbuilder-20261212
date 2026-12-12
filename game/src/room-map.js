// The branching chamber map: 8 columns of rooms climbing the kiln-city,
// then The First Kiln. Combat, elite, rest-forge, shop and event rooms;
// the run ends at the boss, win or death.
export const ROOM_ICON = { combat: '⚔', elite: '★', rest: '♨', shop: '◆', event: '?', boss: '♛' };
export const ROOM_NAME = { combat: 'Combat', elite: 'Elite', rest: 'Rest-Forge', shop: 'Shard Shop', event: 'Strange Event', boss: 'THE FIRST KILN' };
export function generateMap(rng) {
  const cols = [];
  for (let c = 0; c < 8; c++) {
    const rows = c === 0 ? 3 : rng.int(3, 4);
    const col = [];
    for (let r = 0; r < rows; r++) {
      let type = 'combat';
      if (c > 0) {
        const roll = rng.next();
        if (c >= 3 && roll < 0.16) type = 'elite';
        else if (roll < 0.30) type = 'event';
        else if (roll < 0.42) type = 'rest';
        else if (roll < 0.52) type = 'shop';
      }
      col.push({ id: `${c}-${r}`, col: c, row: r, rows, type, next: [], done: false });
    }
    // Guarantee the road offers choices: a rest and a shop somewhere mid-run.
    if (c === 4 && !col.some((n) => n.type === 'rest')) col[0].type = 'rest';
    if (c === 5 && !col.some((n) => n.type === 'shop')) col[col.length - 1].type = 'shop';
    if (c === 6 && !col.some((n) => n.type === 'elite')) col[1].type = 'elite';
    if (c === 7) { col[0].type = 'rest'; if (col[1]) col[1].type = 'shop'; }
    cols.push(col);
  }
  const boss = { id: 'boss', col: 8, row: 0, rows: 1, type: 'boss', next: [], done: false };
  cols.push([boss]);
  for (let c = 0; c < 8; c++) {
    for (const node of cols[c]) {
      const frac = node.rows === 1 ? 0.5 : node.row / (node.rows - 1);
      const targets = cols[c + 1]
        .map((t) => ({ t, d: Math.abs((t.rows === 1 ? 0.5 : t.row / (t.rows - 1)) - frac) }))
        .sort((a, b) => a.d - b.d);
      node.next = targets.slice(0, rng.chance(0.55) ? 2 : 1).map((x) => x.t.id);
    }
    // Every node in the next column must be reachable from somewhere.
    for (const t of cols[c + 1]) {
      if (!cols[c].some((n) => n.next.includes(t.id))) {
        const frac = t.rows === 1 ? 0.5 : t.row / (t.rows - 1);
        const src = cols[c].slice().sort((a, b) =>
          Math.abs(a.row / Math.max(1, a.rows - 1) - frac) - Math.abs(b.row / Math.max(1, b.rows - 1) - frac))[0];
        src.next.push(t.id);
      }
    }
  }
  return cols;
}
export function nodeById(map, id) {
  for (const col of map) for (const n of col) if (n.id === id) return n;
  return null;
}
export function reachableIds(run) {
  if (!run.nodeId) return run.map[0].map((n) => n.id);
  const cur = nodeById(run.map, run.nodeId);
  return cur ? cur.next.slice() : [];
}
