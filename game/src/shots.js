// Deterministic staged states for screenshots (?shot=cover|map|reward|boss).
// Each is a real game state built with the real engine, arranged so one
// frame proves deck, hand, Heat, intents and the road ahead.
import { startCombat, makeEnemy, gainCharm } from './combat-engine.js';
import { reachableIds, nodeById } from './room-map.js';

function growDeck(run) {
  run.deck.push(
    { id: 'cobaltSlip', up: false }, { id: 'firingLine', up: 2 },
    { id: 'kilnWall', up: false }, { id: 'twinTongs', up: false },
    { id: 'glazeTorrent', up: false }, { id: 'emberBrand', up: false },
  );
}
function walkTo(run, cols) {
  // Walk a real forked route through the middle chambers, not the top
  // row: the staged map must show an inked road that actually turns.
  const picks = [1, 0, 1, 1, 0, 1, 0, 1];
  for (let i = 0; i < cols; i++) {
    const reach = reachableIds(run);
    const id = reach[Math.min(picks[i], reach.length - 1)];
    const node = nodeById(run.map, id);
    node.done = true;
    run.path.push(id);
    run.nodeId = id;
    run.floor = node.col;
  }
}
export function stageShot(run, shot, ui) {
  if (shot === 'cover') {
    growDeck(run);
    walkTo(run, 4);
    run.hp = 54; run.shards = 137;
    gainCharm(run, 'glazeSpoon'); gainCharm(run, 'warmBricks');
    run.vials = ['fluxHeal', 'fluxBlast'];
    startCombat(run, 'combat', 3);
    const c = run.combat;
    c.enemies = ['mugBrute', 'jarSprite', 'coilSnake'].map((t) => makeEnemy(run, t, 3));
    c.enemies[0].hp = 22; c.enemies[0].glaze = 3; c.enemies[0].affix = 'armored'; c.enemies[0].shell = 6;
    c.enemies[0].intent = { t: 'atk', n: 9 };
    c.enemies[1].hp = 18; c.enemies[1].ember = 2; c.enemies[1].affix = 'spiky';
    c.enemies[1].intent = { t: 'soot', n: 1 };
    c.enemies[2].hp = 27; c.enemies[2].shell = 8; c.enemies[2].cracked = 1; c.enemies[2].affix = 'volatile';
    c.enemies[2].intent = { t: 'shell', n: 8 };
    c.hand = [
      { id: 'cobaltSlip', up: false }, { id: 'firingLine', up: 2 },
      { id: 'kilnWall', up: false }, { id: 'twinTongs', up: false },
      { id: 'glazeTorrent', up: false },
    ];
    c.drawPile = run.deck.slice(0, 8);
    c.discard = run.deck.slice(0, 6);
    c.energy = 2; c.kiln = 7; c.turn = 3;
    c.stance = 'fire'; c.stanceUsed = true;
    c.contract = { kind: 'dmg', target: 24, progress: 9, signed: true, kept: false, broken: false, waived: false };
    c.player.shell = 9; c.player.temper = 1;
    run.banner = ''; run.bannerAt = 0;
    run.floaters = [
      { x: 648, y: 262, text: '-28', color: '#ffd98a', at: ui.t - 350, big: true },
    ];
    ui.selected = 1; ui.hoverEnemy = 0;
  } else if (shot === 'map') {
    growDeck(run);
    walkTo(run, 4);
    run.hp = 54; run.shards = 142;
    gainCharm(run, 'glazeSpoon'); gainCharm(run, 'warmBricks');
    run.screen = 'map';
    run.message = 'The road forks in gold: a Strange Event above, Combat below — choose.';
  } else if (shot === 'reward') {
    growDeck(run);
    walkTo(run, 3);
    run.hp = 47; run.shards = 168;
    gainCharm(run, 'glazeSpoon');
    run.reward = { choices: ['bellowsHeart', 'glazeTorrent', 'whiteHeat'], shards: 38, charm: 'warmBricks' };
    run.screen = 'reward';
    ui.hoverAction = 'reward0';
  } else if (shot === 'boss') {
    growDeck(run);
    run.deck.push({ id: 'overfire', up: false }, { id: 'whiteHeat', up: false }, { id: 'deepBreath', up: false });
    walkTo(run, 8);
    run.floor = 8;
    run.hp = 31; run.shards = 96;
    gainCharm(run, 'glazeSpoon'); gainCharm(run, 'warmBricks'); gainCharm(run, 'thickApron');
    run.hp = 31;
    run.vials = ['fluxHeal'];
    startCombat(run, 'boss', 8);
    const c = run.combat;
    const boss = c.enemies[0];
    boss.hp = 82; boss.glaze = 3; boss.cracked = 2; boss.ember = 2; boss.phase2 = true; boss.temper = 3;
    boss.intent = { t: 'charge', n: 27 };
    const shard = makeEnemy(run, 'shardling', 8, 'volatile');
    shard.hp = 11; shard.intent = { t: 'atk', n: 7 };
    c.enemies.push(shard);
    c.hand = [
      { id: 'overfire', up: false }, { id: 'cobaltSlip', up: false },
      { id: 'kilnWall', up: true }, { id: 'whiteHeat', up: false },
      { id: 'deepBreath', up: false },
    ];
    c.drawPile = run.deck.slice(0, 9);
    c.discard = run.deck.slice(0, 7);
    c.energy = 3; c.kiln = 8; c.turn = 6;
    c.stance = 'fire'; c.stanceUsed = true;
    c.contract = { kind: 'dmg', target: 36, progress: 17, signed: true, kept: false, broken: false, waived: false };
    c.player.shell = 12; c.player.temper = 2; c.player.cracked = 1;
    run.banner = '';
    run.bannerAt = 0;
    run.floaters = [{ x: 1118, y: 288, text: '-34', color: '#ffd98a', at: ui.t - 300, big: true }];
    ui.selected = 3; ui.hoverEnemy = 0;
  }
  return run;
}
