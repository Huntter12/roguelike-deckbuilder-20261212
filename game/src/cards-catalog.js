// The card catalog: 26 kiln-keeper cards. Fire cards stoke the Kiln Meter;
// glaze cards coat clay so the next fire card SETS the glaze for bonus
// damage and Shell. Rarity frames: common cream, uncommon cobalt, rare gold.
export const CARDS = {
  strike:      { name: 'Kiln Strike',   cost: 1, kind: 'fire',  rarity: 'common',   art: 'flame',  dmg: 7,  kiln: 1, text: 'Deal 7. Stoke Kiln +1.' },
  guard:       { name: 'Clay Guard',    cost: 1, kind: 'shell', rarity: 'common',   art: 'shield', shell: 6, text: 'Gain 6 Shell.' },
  glazeWash:   { name: 'Glaze Wash',    cost: 1, kind: 'glaze', rarity: 'common',   art: 'drop',   glaze: 2, draw: 1, text: 'Apply 2 Glaze. Draw 1.' },
  bellowsPuff: { name: 'Bellows Puff',  cost: 0, kind: 'skill', rarity: 'common',   art: 'wind',   draw: 1, kiln: 2, text: 'Draw 1. Stoke Kiln +2.' },
  emberJab:    { name: 'Ember Jab',     cost: 0, kind: 'fire',  rarity: 'common',   art: 'flame',  dmg: 3, kiln: 2, text: 'Deal 3. Stoke Kiln +2.' },
  twinTongs:   { name: 'Twin Tongs',    cost: 1, kind: 'fire',  rarity: 'common',   art: 'tongs',  dmg: 4, hits: 2, kiln: 1, text: 'Deal 4 twice. Stoke +1.' },
  cobaltSlip:  { name: 'Cobalt Slip',   cost: 1, kind: 'glaze', rarity: 'common',   art: 'drop',   dmg: 4, glaze: 3, text: 'Deal 4. Apply 3 Glaze.' },
  shardVolley: { name: 'Shard Volley',  cost: 1, kind: 'fire',  rarity: 'common',   art: 'shards', dmg: 3, aoe: true, kiln: 1, text: 'Deal 3 to ALL. Stoke +1.' },
  ashStep:     { name: 'Ash Step',      cost: 0, kind: 'shell', rarity: 'common',   art: 'wind',   shell: 3, draw: 1, text: 'Gain 3 Shell. Draw 1.' },
  wetClay:     { name: 'Wet Clay',      cost: 1, kind: 'shell', rarity: 'common',   art: 'shield', shell: 7, glazeSelf: 1, text: 'Gain 7 Shell. Glaze self 1.' },
  crackleSpear:{ name: 'Crackle Spear', cost: 1, kind: 'fire',  rarity: 'uncommon', art: 'spear',  dmg: 8, cracked: 1, kiln: 1, text: 'Deal 8. Apply 1 Cracked.' },
  firingLine:  { name: 'Firing Line',   cost: 2, kind: 'fire',  rarity: 'uncommon', art: 'flame',  dmg: 13, kiln: 3, text: 'Deal 13. Stoke Kiln +3.' },
  kilnWall:    { name: 'Kiln Wall',     cost: 2, kind: 'shell', rarity: 'uncommon', art: 'wall',   shell: 12, text: 'Gain 12 Shell.' },
  emberBrand:  { name: 'Ember Brand',   cost: 1, kind: 'fire',  rarity: 'uncommon', art: 'brand',  dmg: 5, ember: 3, kiln: 1, text: 'Deal 5. Apply 3 Ember.' },
  sootBomb:    { name: 'Soot Bomb',     cost: 1, kind: 'skill', rarity: 'uncommon', art: 'bomb',   soot: 2, aoe: true, ember: 1, text: 'ALL foes: 2 Soot, 1 Ember.' },
  glazeTorrent:{ name: 'Glaze Torrent', cost: 2, kind: 'glaze', rarity: 'uncommon', art: 'drop',   glaze: 2, aoe: true, draw: 1, text: '2 Glaze to ALL. Draw 1.' },
  glazeMirror: { name: 'Glaze Mirror',  cost: 1, kind: 'shell', rarity: 'uncommon', art: 'mirror', shell: 5, mirror: true, text: '5 Shell, +3 per Glazed foe.' },
  deepBreath:  { name: 'Deep Breath',   cost: 0, kind: 'skill', rarity: 'uncommon', art: 'wind',   draw: 2, exhaust: true, text: 'Draw 2. Exhaust.' },
  secondBellows:{ name: 'Second Bellows', cost: 0, kind: 'skill', rarity: 'uncommon', art: 'wind', energy: 1, exhaust: true, text: 'Gain 1 Heat. Exhaust.' },
  coolingRack: { name: 'Cooling Rack',  cost: 1, kind: 'skill', rarity: 'uncommon', art: 'rack',   heal: 5, cool: 4, exhaust: true, text: 'Heal 5. Cool Kiln -4. Exhaust.' },
  crackThePot: { name: 'Crack the Pot', cost: 2, kind: 'fire',  rarity: 'uncommon', art: 'spear',  dmg: 7, cracked: 3, kiln: 1, text: 'Deal 7. Apply 3 Cracked.' },
  temperedEdge:{ name: 'Tempered Edge', cost: 1, kind: 'power', rarity: 'uncommon', art: 'brand',  temper: 1, exhaust: true, text: 'POWER: +1 Temper. Exhaust.' },
  standingKiln:{ name: 'Standing Kiln', cost: 2, kind: 'power', rarity: 'rare',     art: 'kiln',   power: 'standing', exhaust: true, text: 'POWER: turn start +2 Shell, +1 Kiln.' },
  bellowsHeart:{ name: 'Bellows Heart', cost: 2, kind: 'power', rarity: 'rare',     art: 'heart',  power: 'heart', exhaust: true, text: 'POWER: +1 Heat every turn.' },
  whiteHeat:   { name: 'White Heat',    cost: 2, kind: 'fire',  rarity: 'rare',     art: 'flame',  dmg: 17, kiln: 4, selfDmg: 2, text: 'Deal 17. Stoke +4. Singe self 2.' },
  overfire:    { name: 'OVERFIRE',      cost: 'X', kind: 'fire', rarity: 'rare',    art: 'kiln',   dmgPerX: 6, exhaust: true, text: 'Spend all Heat: 6 dmg per Heat. Exhaust.' },
  mastersMark: { name: "Master's Mark", cost: 2, kind: 'power', rarity: 'rare',     art: 'brand',  temper: 2, draw: 1, exhaust: true, text: 'POWER: +2 Temper. Draw 1.' },
};
export const STARTER_DECK = ['strike','strike','strike','strike','guard','guard','guard','guard','glazeWash','bellowsPuff'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => !STARTER_DECK.includes(id));
// A card instance is {id, up}: up 0 = plain, 1 = tempered (+), 2 =
// MASTERWORK (++) — the rest-forge's second firing. Numbers grow here,
// one place only, and the printed text is rebuilt from the grown numbers
// so a card can never promise less than it does.
export function cardDef(inst) {
  const base = CARDS[inst.id];
  const up = Math.min(2, Number(inst.up) || 0);
  if (!up) return { ...base, id: inst.id, up: 0 };
  const d = { ...base, id: inst.id, up, name: base.name + '+'.repeat(up) };
  if (d.dmg) d.dmg += 3 * up + (up === 2 ? 2 : 0);
  if (d.dmgPerX) d.dmgPerX += 2 * up;
  if (d.shell) d.shell += 3 * up + (up === 2 ? 2 : 0);
  if (d.glaze) d.glaze += up;
  if (d.heal) d.heal += 3 * up;
  if (d.temper) d.temper += up;
  if (up === 2 && d.draw === undefined && (base.kind === 'fire' || base.kind === 'glaze')) d.draw = 1;
  const main = d.dmg || d.shell || d.glaze || d.heal || d.temper || d.dmgPerX;
  let seen = 0;
  d.text = base.text.replace(/\d+/g, (m) => {
    seen++;
    if (seen === 1) return String(main);
    if (seen === 2 && base.dmg && base.glaze) return String(d.glaze);
    return m;
  });
  if (up === 2 && d.draw && !/Draw/.test(d.text)) d.text += ' Draw 1.';
  if (up === 2) d.text = 'MASTERWORK. ' + d.text;
  return d;
}
// Charm pairs that wake up together. Each synergy is a real rule the
// engine checks (see combat-engine), and the reward/map screens name
// them so the player can draft toward a pair on purpose.
export const SYNERGIES = [
  { pair: ['glazeSpoon', 'warmBricks'], name: 'Kiln Breakfast',
    text: 'Glaze Set also draws 1 card.' },
  { pair: ['shardMagnet', 'kilnKey'], name: "Merchant's Cousin",
    text: 'Shop prices -25%.' },
  { pair: ['thickApron', 'spareBellows'], name: 'Padded Bellows',
    text: 'Start each combat with +5 Shell.' },
];
export function activeSynergies(run) {
  return SYNERGIES.filter((s) => s.pair.every((id) => run.charms.includes(id)));
}
export function synergyWith(run, charmId) {
  return SYNERGIES.find((s) => s.pair.includes(charmId)
    && s.pair.some((id) => id !== charmId && run.charms.includes(id))) || null;
}
export const CHARMS = {
  thickApron:  { name: 'Thick Apron',   text: '+10 Max HP, heal 10.' },
  warmBricks:  { name: 'Warm Bricks',   text: 'Start combat with 6 Shell.' },
  shardMagnet: { name: 'Shard Magnet',  text: '+40% shards from fights.' },
  glazeSpoon:  { name: 'Glaze Spoon',   text: 'Glaze Set grants +4 extra Shell.' },
  spareBellows:{ name: 'Spare Bellows', text: 'Draw +1 card on turn 1.' },
  kilnKey:     { name: 'Kiln Key',      text: 'Rest-forge heals +50%.' },
};
export const VIALS = {
  fluxHeal:   { name: 'Flux Vial',   text: 'Heal 14 HP.' },
  fluxHeat:   { name: 'Heat Vial',   text: 'Gain 2 Heat, draw 1.' },
  fluxBlast:  { name: 'Blast Vial',  text: 'Deal 10 to ALL foes.' },
};
