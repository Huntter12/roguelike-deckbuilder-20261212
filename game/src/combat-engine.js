// Combat engine: draw 5, spend Heat (energy) on cards, telegraphed enemy
// intents resolve, glaze sets, kiln overheats. Pure logic, no DOM, so the
// headless auto-player can simulate whole runs for balance checks.
import { CARDS, cardDef, REWARD_POOL, CHARMS, VIALS, activeSynergies } from './cards-catalog.js';
import { ENEMIES, encounterFor, AFFIXES } from './enemy-intents.js';
import { nodeById } from './room-map.js';
import { stokeKiln, isFired, spendFired, GLAZE_SET_DMG } from './kiln-heat.js';
import { clamp } from './seeded-random.js';

export function makeEnemy(run, type, floor, affix = null) {
  const base = ENEMIES[type];
  // Deeper chambers fire harder clay: with Ledger Stances in Mira's
  // hands, golem HP and attack scale up faster than they used to.
  const hp = Math.round(base.hp * (1 + floor * 0.055));
  const e = {
    type, name: base.name, shape: base.shape, body: base.body, glazeColor: base.glaze,
    hp, maxHp: hp, shell: 0, cracked: 0, soot: 0, ember: 0, glaze: 0, temper: 0,
    intentIdx: run.rng.int(0, base.intents.length - 1), intent: null,
    atkBonus: Math.floor((floor + 1) / 3), phase2: false, flashAt: 0, dead: false,
    affix, elite: !!base.elite, boss: !!base.boss,
  };
  if (affix === 'armored') e.shell = 5 + Math.floor(floor / 3);
  return e;
}
export { AFFIXES };
function rollIntent(run, e) {
  const base = ENEMIES[e.type];
  const table = e.phase2 && base.phase2Intents ? base.phase2Intents : base.intents;
  e.intent = { ...table[e.intentIdx % table.length] };
  e.intentIdx++;
  if (e.intent.n && (e.intent.t === 'atk' || e.intent.t === 'multi' || e.intent.t === 'charge'))
    e.intent.n += e.atkBonus + e.temper;
}
export function startCombat(run, kind, floor) {
  const types = encounterFor(run.rng, floor, kind);
  // Deeper chambers fire affixed golems; elites usually carry one.
  // The boss never does — its second phase is affix enough.
  const enemies = types.map((t) => {
    let affix = null;
    if (t !== 'firstKiln' && floor >= 2 && run.rng.chance(ENEMIES[t].elite ? 0.65 : 0.22))
      affix = run.rng.pick(Object.keys(AFFIXES));
    return makeEnemy(run, t, floor, affix);
  });
  const padded = activeSynergies(run).some((s) => s.name === 'Padded Bellows');
  const combat = {
    kind, floor, turn: 1, energy: 3, maxEnergy: 3, kiln: 2,
    stance: 'glaze', stanceUsed: false, contract: null,
    enemies,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    player: { shell: (run.charms.includes('warmBricks') ? 6 : 0) + (padded ? 5 : 0),
      temper: 0, soot: 0, cracked: 0, ember: 0, glaze: 0 },
    powers: {}, over: false,
  };
  run.combat = combat;
  combat.contract = makeContract(floor, 1);
  run.screen = 'battle';
  for (const e of combat.enemies) rollIntent(run, e);
  drawCards(run, 5 + (run.charms.includes('spareBellows') ? 1 : 0));
  run.banner = kind === 'boss' ? 'THE FIRST KILN AWAKENS' : kind === 'elite' ? 'ELITE — ' + combat.enemies[0].name : 'Chamber ' + (floor + 1);
  return combat;
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 8) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}
// ---- Kiln Contracts ---------------------------------------------------
// Every turn the open ledger offers ONE priced contract: deal N damage,
// apply N Glaze, or play N cards before the turn ends. Signing is
// optional (click the contract / press C) and progress only counts
// while signed, so the signature is the decision: keep it and the
// ledger pays draw 1 + 6 Shell + 8 shards on the spot; break it and
// the ledger collects 5 HP when the turn ends. Unsigned, it costs
// nothing. Clearing the room waives an open contract.
export const CONTRACT_REWARD = 'draw 1 · +6 Shell · +8◆';
export const CONTRACT_PRICE = 5;
export function makeContract(floor, turn) {
  const kind = ['dmg', 'glaze', 'cards'][(floor + turn) % 3];
  const target = kind === 'dmg' ? 17 + floor * 2 : kind === 'glaze' ? 6 : 3;
  return { kind, target, progress: 0, signed: false, kept: false, broken: false, waived: false };
}
export function contractLabel(ct) {
  if (!ct) return '';
  return ct.kind === 'dmg' ? `Deal ${ct.target} damage this turn`
    : ct.kind === 'glaze' ? `Apply ${ct.target} Glaze this turn`
    : `Play ${ct.target} cards this turn`;
}
export function signContract(run) {
  const c = run.combat;
  const events = [];
  if (!c || c.over || run.screen !== 'battle' || !c.contract || c.contract.signed) {
    events.push({ t: 'denied' });
    return events;
  }
  c.contract.signed = true;
  run.contractStats.signed++;
  events.push({ t: 'banner', text: 'CONTRACT SIGNED — ' + contractLabel(c.contract) });
  events.push({ t: 'contract', state: 'signed' });
  return events;
}
function addContractProgress(run, kind, n, events) {
  const c = run.combat;
  if (!c || !c.contract) return;
  const ct = c.contract;
  if (!ct.signed || ct.kept || ct.broken || ct.waived || ct.kind !== kind || n <= 0) return;
  ct.progress += n;
  if (ct.progress >= ct.target) {
    ct.kept = true;
    run.contractStats.kept++;
    c.player.shell += 6;
    run.shards += 8;
    drawCards(run, 1);
    events.push({ t: 'banner', text: 'CONTRACT KEPT! Draw 1, +6 Shell, +8◆' });
    events.push({ t: 'contract', state: 'kept' });
  }
}

// Ledger Stances: Mira fights from one page of the ledger at a time.
// GLAZE stance coats deeper (+1 Glaze on glaze cards, +3 Shell on shell
// cards); FIRE stance hits harder (+2 damage per fire hit) but every fire
// card stokes the Kiln +1 extra. Flipping the page is free, once per
// turn — so the flip is a real decision: coat now, or set now, never
// both at full strength.
export const STANCES = {
  glaze: { name: 'GLAZE STANCE', text: '+1 Glaze · +2 Shell' },
  fire: { name: 'FIRE STANCE', text: '+2 fire dmg · stoke +1' },
};
export function toggleStance(run) {
  const c = run.combat;
  const events = [];
  if (!c || c.over || run.screen !== 'battle' || c.stanceUsed) {
    events.push({ t: 'denied' });
    return events;
  }
  c.stance = c.stance === 'glaze' ? 'fire' : 'glaze';
  c.stanceUsed = true;
  events.push({ t: 'banner', text: STANCES[c.stance].name + ' — ' + STANCES[c.stance].text });
  events.push({ t: 'stance', stance: c.stance });
  return events;
}
export function needsTarget(def) {
  return !def.aoe && (def.dmg || def.dmgPerX || def.glaze || def.cracked || def.ember || def.soot);
}
function hurtEnemy(run, e, raw, events, opts = {}) {
  let dmg = raw;
  if (e.cracked > 0) dmg = Math.ceil(dmg * 1.5);
  const blocked = Math.min(e.shell, dmg);
  e.shell -= blocked;
  dmg -= blocked;
  e.hp -= dmg;
  e.flashAt = performanceNow();
  events.push({ t: 'dmg', enemy: e, n: dmg + blocked, blocked });
  addContractProgress(run, 'dmg', dmg + blocked, events);
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; e.hp = 0; run.kills++;
    events.push({ t: 'kill', enemy: e });
    if (e.affix === 'volatile' && !opts.chain) {
      events.push({ t: 'banner', text: e.name + ' BURSTS — 7 to the other golems!' });
      for (const other of run.combat.enemies)
        if (other !== e && !other.dead) hurtEnemy(run, other, 7, events, { chain: true });
    }
  }
  if (e.affix === 'spiky' && opts.fromCard && dmg + blocked > 0 && run.hp > 0)
    hurtPlayer(run, 2, events);
  if (e.type === 'firstKiln' && !e.phase2 && e.hp > 0 && e.hp <= e.maxHp / 2) {
    e.phase2 = true; e.temper += 2; e.shell += 10;
    events.push({ t: 'banner', text: 'THE KILN CRACKS OPEN — PHASE 2!' });
    if (run.combat.enemies.filter((x) => !x.dead).length < 3) {
      const s = makeEnemy(run, 'shardling', run.combat.floor, 'volatile');
      s.hp = Math.ceil(s.maxHp / 2);
      rollIntent(run, s);
      run.combat.enemies.push(s);
    }
    e.intentIdx = 0;
    rollIntent(run, e);
  }
  return dmg;
}
function hurtPlayer(run, raw, events) {
  const c = run.combat;
  let dmg = raw;
  if (c.player.cracked > 0) dmg = Math.ceil(dmg * 1.5);
  const blocked = Math.min(c.player.shell, dmg);
  c.player.shell -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  if (dmg > 0) run.shake = Math.min(10, 3 + dmg * 0.4);
  events.push({ t: 'hurtPlayer', n: dmg, blocked });
  if (run.hp <= 0) { run.hp = 0; run.screen = 'death'; c.over = true; }
}
const performanceNow = () => (typeof performance !== 'undefined' ? performance.now() : 0);

export function playCard(run, handIdx, targetIdx = 0) {
  const c = run.combat;
  const events = [];
  if (!c || c.over || run.screen !== 'battle') return events;
  const inst = c.hand[handIdx];
  if (!inst) return events;
  const def = cardDef(inst);
  const cost = def.cost === 'X' ? c.energy : def.cost;
  if (cost > c.energy || (def.cost === 'X' && c.energy === 0)) { events.push({ t: 'denied' }); return events; }
  const alive = c.enemies.filter((e) => !e.dead);
  let target = c.enemies[targetIdx];
  if (needsTarget(def) && (!target || target.dead)) target = alive[0];
  const fired = spendFired(c);
  c.energy -= cost;
  c.hand.splice(handIdx, 1);
  run.cardsPlayed++;
  const mult = fired ? 1.5 : 1;
  if (fired) events.push({ t: 'banner', text: 'FIRED! ' + def.name });
  const targets = def.aoe ? alive : (needsTarget(def) ? [target] : []);
  for (const e of targets) {
    if (!e || e.dead) continue;
    // Glaze Set: fire damage on a glazed foe sets the glaze.
    if (def.kind === 'fire' && (def.dmg || def.dmgPerX) && e.glaze > 0) {
      const bonus = GLAZE_SET_DMG + e.glaze * 2;
      e.glaze = 0;
      run.glazeSets++;
      const shellGain = 7 + (run.charms.includes('glazeSpoon') ? 4 : 0);
      c.player.shell += shellGain;
      events.push({ t: 'banner', text: `GLAZE SET! +${bonus} dmg, +${shellGain} Shell` });
      events.push({ t: 'glazeSet', enemy: e });
      hurtEnemy(run, e, bonus, events, { fromCard: true });
      if (activeSynergies(run).some((s) => s.name === 'Kiln Breakfast')) drawCards(run, 1);
    }
    const hits = def.hits || 1;
    for (let h = 0; h < hits && !e.dead; h++) {
      let dmg = def.dmgPerX ? def.dmgPerX * cost : (def.dmg || 0);
      if (dmg) {
        dmg += c.player.temper;
        if (c.stance === 'fire' && def.kind === 'fire') dmg += 2;
        if (c.player.soot > 0) dmg = Math.ceil(dmg * 0.75);
        dmg = Math.ceil(dmg * mult);
        hurtEnemy(run, e, dmg, events, { fromCard: true });
      }
    }
    if (def.glaze) { const g = def.glaze + (c.stance === 'glaze' ? 1 : 0); e.glaze += g; addContractProgress(run, 'glaze', g, events); }
    if (def.cracked) e.cracked += def.cracked;
    if (def.ember) e.ember += def.ember;
    if (def.soot) e.soot += def.soot;
  }
  if (def.shell) c.player.shell += Math.ceil(def.shell * mult) + (c.stance === 'glaze' ? 2 : 0);
  if (def.mirror) c.player.shell += 3 * c.enemies.filter((e) => !e.dead && e.glaze > 0).length;
  if (def.glazeSelf) c.player.glaze += def.glazeSelf;
  if (def.temper) c.player.temper += def.temper;
  if (def.power) c.powers[def.power] = true;
  if (def.energy) c.energy += def.energy;
  if (def.heal) run.hp = clamp(run.hp + def.heal, 0, run.maxHp);
  if (def.selfDmg) hurtPlayer(run, def.selfDmg, events);
  if (def.cool) c.kiln = Math.max(0, c.kiln - def.cool);
  const stanceStoke = c.stance === 'fire' && def.kind === 'fire' ? 1 : 0;
  if ((def.kiln || stanceStoke) && stokeKiln(c, (def.kiln || 0) + stanceStoke, events)) hurtPlayer(run, 3, events);
  if (def.cost === 'X' && stokeKiln(c, cost, events)) hurtPlayer(run, 3, events);
  if (def.draw) drawCards(run, def.draw);
  addContractProgress(run, 'cards', 1, events);
  (def.exhaust ? c.exhaustPile : c.discard).push(inst);
  events.push({ t: 'played', def });
  checkCombatEnd(run, events);
  return events;
}

// What the targeting ribbon promises: the same arithmetic playCard will
// run — Glaze Set bonus, Temper, Soot, FIRED multiplier, Cracked, Shell —
// so the number on screen is the number that lands.
export function predictDamage(run, inst, target) {
  const c = run.combat;
  if (!c || !inst || !target) return null;
  const def = cardDef(inst);
  if (!def.dmg && !def.dmgPerX) return null;
  const cost = def.cost === 'X' ? c.energy : def.cost;
  let total = 0;
  let shell = target.shell;
  const land = (raw) => {
    let dmg = raw;
    if (target.cracked > 0) dmg = Math.ceil(dmg * 1.5);
    const blocked = Math.min(shell, dmg);
    shell -= blocked;
    total += dmg;
    return dmg - blocked;
  };
  let glazeSet = 0;
  if (def.kind === 'fire' && target.glaze > 0) {
    glazeSet = GLAZE_SET_DMG + target.glaze * 2;
    land(glazeSet);
  }
  const mult = isFired(c) ? 1.5 : 1;
  const hits = def.hits || 1;
  for (let h = 0; h < hits; h++) {
    let dmg = def.dmgPerX ? def.dmgPerX * cost : def.dmg;
    dmg += c.player.temper;
    if (c.stance === 'fire' && def.kind === 'fire') dmg += 2;
    if (c.player.soot > 0) dmg = Math.ceil(dmg * 0.75);
    land(Math.ceil(dmg * mult));
  }
  const hpDamage = Math.max(0, total - target.shell);
  return { total, hpDamage, glazeSet, lethal: hpDamage >= target.hp, fired: isFired(c) };
}

export function useVial(run, idx) {
  const c = run.combat;
  const events = [];
  const id = run.vials[idx];
  if (!id || !c || run.screen !== 'battle') return events;
  run.vials.splice(idx, 1);
  if (id === 'fluxHeal') run.hp = clamp(run.hp + 14, 0, run.maxHp);
  if (id === 'fluxHeat') { c.energy += 2; drawCards(run, 1); }
  if (id === 'fluxBlast') for (const e of c.enemies.filter((x) => !x.dead)) hurtEnemy(run, e, 10, events);
  events.push({ t: 'banner', text: VIALS[id].name + ' used' });
  checkCombatEnd(run, events);
  return events;
}

function checkCombatEnd(run, events) {
  const c = run.combat;
  if (!c || c.over) return;
  if (run.hp <= 0) { run.screen = 'death'; c.over = true; return; }
  if (c.enemies.every((e) => e.dead)) {
    if (c.contract && c.contract.signed && !c.contract.kept) c.contract.waived = true;
    c.over = true;
    if (c.kind === 'boss') { run.screen = 'victory'; events.push({ t: 'banner', text: 'THE CITY COOLS. YOU WIN!' }); return; }
    let shards = run.rng.int(18, 30) + c.floor * 3 + (c.kind === 'elite' ? 45 : 0);
    if (run.charms.includes('shardMagnet')) shards = Math.round(shards * 1.4);
    run.shards += shards;
    const choices = [];
    while (choices.length < 3) {
      const roll = run.rng.next();
      const pool = REWARD_POOL.filter((id) => roll < 0.12 ? CARDS[id].rarity === 'rare' : roll < 0.45 ? CARDS[id].rarity === 'uncommon' : CARDS[id].rarity === 'common');
      const id = run.rng.pick(pool.length ? pool : REWARD_POOL);
      if (!choices.includes(id)) choices.push(id);
    }
    let charm = null;
    if (c.kind === 'elite') {
      const owned = new Set(run.charms);
      const avail = Object.keys(CHARMS).filter((id) => !owned.has(id));
      if (avail.length) { charm = run.rng.pick(avail); gainCharm(run, charm); }
      run.hp = clamp(run.hp + 8, 0, run.maxHp);
    }
    if (run.rng.chance(0.35) && run.vials.length < 3) run.vials.push(run.rng.pick(Object.keys(VIALS)));
    run.reward = { choices, shards, charm };
    run.screen = 'reward';
  }
}
export function gainCharm(run, id) {
  if (run.charms.includes(id)) return;
  run.charms.push(id);
  if (id === 'thickApron') { run.maxHp += 10; run.hp += 10; }
}
export function chooseReward(run, idx) {
  if (idx >= 0 && run.reward) run.deck.push({ id: run.reward.choices[idx], up: false });
  else run.shards += 12;
  run.reward = null;
  run.screen = 'map';
}

export function endTurn(run) {
  const c = run.combat;
  const events = [];
  if (!c || c.over || run.screen !== 'battle') return events;
  // The ledger collects first: a signed, unkept contract breaks now.
  if (c.contract && c.contract.signed && !c.contract.kept && !c.contract.waived) {
    c.contract.broken = true;
    run.contractStats.broken++;
    events.push({ t: 'banner', text: 'CONTRACT BROKEN — the ledger collects 5 HP' });
    events.push({ t: 'contract', state: 'broken' });
    hurtPlayer(run, CONTRACT_PRICE, events);
    if (run.hp <= 0) return events;
  }
  c.discard.push(...c.hand);
  c.hand = [];
  // Ember burns the foes, then intents resolve.
  for (const e of c.enemies) {
    if (e.dead) continue;
    if (e.ember > 0) { hurtEnemy(run, e, e.ember, events); e.ember = Math.max(0, e.ember - 1); }
  }
  if (c.enemies.every((e) => e.dead)) { checkCombatEnd(run, events); return events; }
  for (const e of c.enemies) {
    if (e.dead || run.hp <= 0) continue;
    const i = e.intent;
    const atk = (n) => Math.ceil((e.soot > 0 ? n * 0.75 : n));
    if (i.t === 'atk') hurtPlayer(run, atk(i.n), events);
    else if (i.t === 'multi') for (let h = 0; h < i.hits; h++) hurtPlayer(run, atk(i.n), events);
    else if (i.t === 'smash') { hurtPlayer(run, atk(i.n), events); events.push({ t: 'banner', text: e.name + ' SMASHES for ' + i.n + '!' }); }
    else if (i.t === 'charge') events.push({ t: 'banner', text: e.name + ' is CHARGING ' + i.n + ' — brace!' });
    else if (i.t === 'shell') e.shell += i.n;
    else if (i.t === 'soot') c.player.soot += i.n;
    else if (i.t === 'crack') c.player.cracked += i.n;
    else if (i.t === 'ember') c.player.ember += i.n;
    else if (i.t === 'summon' && c.enemies.filter((x) => !x.dead).length < 3) {
      const s = makeEnemy(run, 'shardling', c.floor);
      rollIntent(run, s);
      c.enemies.push(s);
      events.push({ t: 'banner', text: e.name + ' summons a Shardling!' });
    }
    if (i.t === 'charge') e.intent = { t: 'smash', n: i.n };
    else rollIntent(run, e);
    e.cracked = Math.max(0, e.cracked - 1);
    e.soot = Math.max(0, e.soot - 1);
  }
  if (run.hp <= 0) { run.screen = 'death'; c.over = true; return events; }
  // New turn.
  c.turn++;
  c.stanceUsed = false;
  c.player.shell = 0;
  if (c.player.ember > 0) { run.hp -= c.player.ember; events.push({ t: 'hurtPlayer', n: c.player.ember }); c.player.ember--; }
  c.player.cracked = Math.max(0, c.player.cracked - 1);
  c.player.soot = Math.max(0, c.player.soot - 1);
  c.maxEnergy = 3 + (c.powers.heart ? 1 : 0);
  c.energy = c.maxEnergy;
  if (c.powers.standing) { c.player.shell += 2; if (stokeKiln(c, 1, events)) hurtPlayer(run, 3, events); }
  if (run.hp <= 0) { run.hp = 0; run.screen = 'death'; c.over = true; return events; }
  drawCards(run, 5);
  c.contract = makeContract(c.floor, c.turn);
  return events;
}

// ---- Rooms ---------------------------------------------------------------
export function enterNode(run, id) {
  const node = nodeById(run.map, id);
  if (!node) return;
  run.nodeId = id;
  run.path.push(id);
  run.floor = node.col;
  node.done = true;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type, node.col);
  } else if (node.type === 'rest') {
    // Tempered cards are offered first: the forge's second firing makes
    // a MASTERWORK, and that choice should be on the table when it exists.
    const cand = run.deck.map((c, i) => ({ c, i })).filter((x) => (Number(x.c.up) || 0) < 2);
    const master = run.rng.shuffle(cand.filter((x) => x.c.up === 1));
    const plain = run.rng.shuffle(cand.filter((x) => !x.c.up));
    run.restChoices = [...master, ...plain].slice(0, 3).map((x) => x.i);
    run.screen = 'rest';
  } else if (node.type === 'shop') {
    const discount = activeSynergies(run).some((s) => s.name === "Merchant's Cousin") ? 0.75 : 1;
    const price = (n) => Math.round(n * discount);
    const cards = [];
    while (cards.length < 3) {
      const id2 = run.rng.pick(REWARD_POOL);
      if (!cards.some((x) => x.id === id2))
        cards.push({ id: id2, price: price(CARDS[id2].rarity === 'rare' ? 110 : CARDS[id2].rarity === 'uncommon' ? 70 : 45), sold: false });
    }
    const avail = Object.keys(CHARMS).filter((x) => !run.charms.includes(x));
    run.shop = { cards, charm: avail.length ? { id: run.rng.pick(avail), price: price(120), sold: false } : null,
      vial: { id: run.rng.pick(Object.keys(VIALS)), price: price(35), sold: false }, removePrice: price(60), removed: false, discount };
    run.screen = 'shop';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS);
    run.screen = 'event';
  }
}
export const EVENTS = [
  { title: 'The Cracked Fountain', text: 'Glaze water still runs in a broken fountain. It smells of cobalt and rain.',
    choices: [
      { label: 'Drink deep — heal 16', apply: (run) => { run.hp = clamp(run.hp + 16, 0, run.maxHp); return 'Cool and sweet. +16 HP.'; } },
      { label: 'Bottle it — gain a vial', apply: (run) => { if (run.vials.length < 3) run.vials.push('fluxHeal'); return 'A Flux Vial, stoppered with clay.'; } },
    ] },
  { title: 'A Sleeping Golem', text: 'A plate golem dozes over a hoard of kiln shards, snoring puffs of ash.',
    choices: [
      { label: 'Sneak shards — +70, risk 8 dmg', apply: (run) => { run.shards += 70; if (run.rng.chance(0.5)) { run.hp -= 8; return 'It swats you! +70 shards, -8 HP.'; } return 'Clean getaway. +70 shards.'; } },
      { label: 'Leave it be — heal 6', apply: (run) => { run.hp = clamp(run.hp + 6, 0, run.maxHp); return 'You rest in its warm shadow. +6 HP.'; } },
    ] },
  { title: 'The Tempering Shrine', text: 'An old kiln shrine. Offer blood, or offer shards, and a card comes out harder.',
    choices: [
      { label: 'Offer 10 HP — temper a random card', apply: (run) => { run.hp -= 10; temperRandom(run); return 'The shrine accepts. A card is tempered.'; } },
      { label: 'Offer 60 shards — temper a random card', apply: (run) => { if (run.shards < 60) return 'Not enough shards.'; run.shards -= 60; temperRandom(run); return 'Coins melt. A card is tempered.'; } },
    ] },
  { title: 'Shard Rain', text: 'A chimney bursts overhead, raining hot shards on the street.',
    choices: [
      { label: 'Catch them — +50 shards, -6 HP', apply: (run) => { run.shards += 50; run.hp -= 6; return 'Hot! +50 shards, -6 HP.'; } },
      { label: 'Take cover — nothing happens', apply: () => 'You wait under an arch until it passes.' },
    ] },
];
function temperRandom(run) {
  const cand = run.deck.filter((c) => (Number(c.up) || 0) < 2);
  if (cand.length) { const c = run.rng.pick(cand); c.up = (Number(c.up) || 0) + 1; }
}
export function eventChoose(run, idx) {
  const msg = run.event.choices[idx].apply(run);
  run.message = msg;
  if (run.hp <= 0) { run.hp = 0; run.screen = 'death'; return msg; }
  run.screen = 'map';
  return msg;
}
export function restHeal(run) {
  let heal = Math.round(run.maxHp * 0.3);
  if (run.charms.includes('kilnKey')) heal = Math.round(heal * 1.5);
  run.hp = clamp(run.hp + heal, 0, run.maxHp);
  run.screen = 'map';
  return heal;
}
export function restTemper(run, deckIdx) {
  const c = run.deck[deckIdx];
  if (c) c.up = Math.min(2, (Number(c.up) || 0) + 1);
  run.screen = 'map';
  return c ? c.up : 0;
}
export function shopBuy(run, what, idx = 0) {
  const s = run.shop;
  if (!s) return false;
  if (what === 'card') {
    const item = s.cards[idx];
    if (item.sold || run.shards < item.price) return false;
    run.shards -= item.price; item.sold = true;
    run.deck.push({ id: item.id, up: false });
  } else if (what === 'charm' && s.charm && !s.charm.sold && run.shards >= s.charm.price) {
    run.shards -= s.charm.price; s.charm.sold = true; gainCharm(run, s.charm.id);
  } else if (what === 'vial' && !s.vial.sold && run.shards >= s.vial.price && run.vials.length < 3) {
    run.shards -= s.vial.price; s.vial.sold = true; run.vials.push(s.vial.id);
  } else if (what === 'remove' && !s.removed && run.shards >= s.removePrice && run.deck.length > 5) {
    run.shards -= s.removePrice; s.removed = true;
    let i = run.deck.findIndex((c) => c.id === 'strike' || c.id === 'guard');
    if (i < 0) i = 0;
    run.deck.splice(i, 1);
  } else return false;
  return true;
}
export { isFired };
