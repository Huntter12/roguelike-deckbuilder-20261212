// Battle rendering: hero and golems large, intent bubbles readable at a
// glance, a fanned hand of legible cards, the Heat orb and Kiln Meter,
// deck/discard piles — the whole decision drawn on one frame.
import { drawBackdrop, drawHero, drawEnemy } from './kiln-scenery.js';
import { drawCard, roundRect } from './card-hand.js';
import { INTENT_LABEL } from './enemy-intents.js';
import { CHARMS, VIALS } from './cards-catalog.js';
import { isFired, KILN_MAX, FIRED_AT } from './kiln-heat.js';
import { AFFIXES } from './enemy-intents.js';
import { predictDamage, contractLabel, CONTRACT_PRICE } from './combat-engine.js';

export const W = 1280, H = 480;
export function enemySlots(combat) {
  // Subjects first: golems ~1.35x their old size, the First Kiln fills
  // the right third of the frame. Headers sit in the space this frees.
  const alive = combat.enemies.filter((e) => !e.dead);
  const boss = alive.some((e) => e.type === 'firstKiln');
  return alive.map((e, i) => {
    if (e.type === 'firstKiln') return { e, x: 962, y: 330, s: 1.45 };
    if (boss) return { e, x: 515, y: 318, s: 1.14 };
    const xs = alive.length === 1 ? [900] : alive.length === 2 ? [725, 1030] : [640, 862, 1084];
    const base = alive.length === 1 ? 1.52 : alive.length === 2 ? 1.44 : 1.34;
    return { e, x: xs[i], y: 318, s: e.type === 'bisqueMatron' ? base * 1.08 : e.type === 'shardling' ? base * 0.82 : base };
  });
}
function statusChips(ctx, x, y, list) {
  let cx = x;
  ctx.font = 'bold 12.5px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (const [label, n, color] of list) {
    if (!n && n !== '') continue;
    const text = n === '' ? label : `${label} ${n}`;
    const w = ctx.measureText(text).width + 14;
    ctx.fillStyle = color;
    roundRect(ctx, cx, y, w, 21, 10); ctx.fill();
    ctx.fillStyle = '#fff8ea';
    ctx.fillText(text, cx + 7, y + 11);
    cx += w + 5;
  }
  return cx;
}
export function drawHud(ctx, run, ui) {
  ctx.fillStyle = 'rgba(30,18,14,.88)';
  ctx.fillRect(0, 0, W, 46);
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(W, 46); ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb03a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('EMBER & INK', 16, 24);
  ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#e8dcc3';
  ctx.fillText('The Furnace Ledger', 168, 25);
  // HP bar
  const hx = 330;
  ctx.fillStyle = '#4a2a1e'; roundRect(ctx, hx, 12, 190, 22, 6); ctx.fill();
  ctx.fillStyle = run.hp / run.maxHp > 0.35 ? '#c14424' : '#e02a1a';
  roundRect(ctx, hx + 2, 14, 186 * Math.max(0, run.hp / run.maxHp), 18, 5); ctx.fill();
  ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(`♥ ${run.hp} / ${run.maxHp}`, hx + 95, 24);
  ctx.textAlign = 'left'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`◆ ${run.shards} shards`, 540, 24);
  ctx.fillStyle = '#e8dcc3';
  ctx.fillText(`Chamber ${Math.min(9, run.floor + 1)} / 9`, 672, 24);
  ctx.fillText(`Deck ${run.deck.length}`, 812, 24);
  // Charms row
  let cx = 900;
  ctx.font = '11px Georgia, serif';
  for (const id of run.charms.slice(0, 4)) {
    ctx.fillStyle = '#2e5fa3'; roundRect(ctx, cx, 11, 24, 24, 6); ctx.fill();
    ctx.fillStyle = '#fff8ea'; ctx.textAlign = 'center'; ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(CHARMS[id].name[0], cx + 12, 24);
    cx += 29;
  }
  // Map + deck buttons
  for (const [label, x, action] of [['MAP [M]', 1046, 'mapView'], ['DECK [D]', 1150, 'deckView']]) {
    ctx.fillStyle = '#5a3a26'; roundRect(ctx, x, 9, 96, 28, 7); ctx.fill();
    ctx.strokeStyle = '#c99a5a'; ctx.lineWidth = 1.6; roundRect(ctx, x, 9, 96, 28, 7); ctx.stroke();
    ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 13.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(label, x + 48, 24);
    ui.regions.push({ x, y: 9, w: 96, h: 28, action });
  }
}
// One header pill per foe: NAME + intent side by side, big enough to
// read across the room. No stacked name/intent/HP tower to collide.
function drawEnemyHeader(ctx, e, x, y, t) {
  const i = e.intent;
  const label = i.t === 'smash' ? `SMASH ${i.n}!` : INTENT_LABEL[i.t](i);
  const danger = i.t === 'charge' || i.t === 'smash';
  const icon = { atk: '⚔', multi: '⚔', smash: '💥', charge: '⚠', shell: '🛡', soot: '☁', crack: '✦', ember: '♨', summon: '✚' }[i.t] || '?';
  const name = e.name.toUpperCase();
  ctx.font = 'bold 15px Georgia, serif';
  const nameW = ctx.measureText(name).width;
  ctx.font = 'bold 17px Georgia, serif';
  const intentW = ctx.measureText(`${icon} ${label}`).width;
  const w = nameW + intentW + 44, h = 34;
  const bx = Math.max(8, Math.min(W - w - 8, x - w / 2));
  ctx.fillStyle = 'rgba(18,16,30,.94)';
  roundRect(ctx, bx, y, w, h, 17); ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(255,217,138,.8)';
  roundRect(ctx, bx, y, w, h, 17); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#fff8ea';
  ctx.fillText(name, bx + 14, y + h / 2 + 1);
  const ix = bx + nameW + 26;
  ctx.fillStyle = danger && Math.sin(t / 160) > 0 ? '#a81f12' : '#fff3c4';
  roundRect(ctx, ix - 8, y + 4, intentW + 16, h - 8, 13); ctx.fill();
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillStyle = danger && Math.sin(t / 160) > 0 ? '#fff8ea' : '#33241a';
  ctx.fillText(`${icon} ${label}`, ix, y + h / 2 + 1);
  return { x: bx, y, w, h };
}
// Enemy HP numbers on a dark pill: readable over the red bar, over the
// clay body, and — redrawn last — over any damage floater crossing it.
function drawHpPill(ctx, x, y, text) {
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = 'rgba(24,14,10,.92)';
  roundRect(ctx, x - w / 2, y - 10, w, 20, 10); ctx.fill();
  ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,243,196,.75)';
  roundRect(ctx, x - w / 2, y - 10, w, 20, 10); ctx.stroke();
  ctx.fillStyle = '#fff8ea'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}
export function drawBattle(ctx, run, ui) {
  const c = run.combat, t = ui.t;
  drawBackdrop(ctx, W, H, t, isFired(c) ? 0.05 : 0);
  drawHud(ctx, run, ui);
  // THE OPEN LEDGER: this turn's Kiln Contract as a parchment page
  // pinned over the street — the priced decision, readable at thumbnail
  // size. Sign it (click / C) or leave it unsigned for free.
  if (c.contract) {
    const ct = c.contract;
    const px = 352, py = 52, pw = 492, ph = 62;
    ctx.fillStyle = ct.kept ? '#e9f2d8' : ct.broken ? '#f2d8d0' : '#f6ead2';
    roundRect(ctx, px, py, pw, ph, 9); ctx.fill();
    ctx.save(); roundRect(ctx, px, py, pw, ph, 9); ctx.clip();
    ctx.strokeStyle = 'rgba(70,90,140,.35)'; ctx.lineWidth = 1.6;
    for (let ly = py + 22; ly < py + ph; ly += 16) {
      ctx.beginPath(); ctx.moveTo(px, ly); ctx.lineTo(px + pw, ly); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(190,60,40,.6)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(px + 26, py); ctx.lineTo(px + 26, py + ph); ctx.stroke();
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = ct.signed ? '#d99a26' : '#8a5a3a';
    roundRect(ctx, px, py, pw, ph, 9); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7a2a14'; ctx.font = 'bold 15px Georgia, serif';
    const state = ct.kept ? 'KEPT ✓' : ct.broken ? 'BROKEN ✗' : ct.waived ? 'WAIVED'
      : ct.signed ? 'SIGNED ✎' : 'UNSIGNED — sign or skip, free';
    ctx.fillText('✎ KILN CONTRACT · ' + state, px + 36, py + 15);
    ctx.fillStyle = '#33241a'; ctx.font = 'bold 18.5px Georgia, serif';
    ctx.fillText(contractLabel(ct), px + 36, py + 37);
    // Progress bar with the count on it
    const bx = px + 36, bw2 = 208;
    ctx.fillStyle = '#d8c8a8'; roundRect(ctx, bx, py + 48, bw2, 10, 5); ctx.fill();
    ctx.fillStyle = ct.kept ? '#3f7d5a' : '#c14424';
    if (ct.progress > 0) { roundRect(ctx, bx, py + 48, bw2 * Math.min(1, ct.progress / ct.target), 10, 5); ctx.fill(); }
    ctx.fillStyle = '#33241a'; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`${Math.min(ct.progress, ct.target)}/${ct.target}`, bx + bw2 + 7, py + 54);
    // The price, both ways, in the right column
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillStyle = '#2e6b45';
    ctx.fillText('KEPT: draw 1 · +6 Shell · +8◆', px + 292, py + 20);
    ctx.fillStyle = '#a81f12';
    ctx.fillText(`BROKEN: −${CONTRACT_PRICE} HP when turn ends`, px + 292, py + 39);
    if (!ct.signed && !ct.kept && !ct.broken) {
      ctx.fillStyle = '#a83a14'; roundRect(ctx, px + 292, py + 46, 164, 13, 6); ctx.fill();
      ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 11.5px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('SIGN IT  [C]  — or skip free', px + 374, py + 53);
      ui.regions.push({ x: px, y: py, w: pw, h: ph, action: 'contract' });
    }
  }
  // Kiln Meter: one slim bar under the contract page, clear of every
  // intent pill (v3's meter collided with them).
  const mx = 396, mw = 448;
  ctx.fillStyle = 'rgba(30,18,14,.85)'; roundRect(ctx, mx, 118, mw, 17, 8); ctx.fill();
  ctx.fillStyle = '#f3e2c2'; ctx.font = 'bold 11.5px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('KILN', mx + 10, 127);
  ctx.fillStyle = '#3a2418'; roundRect(ctx, mx + 52, 122, mw - 210, 9, 4); ctx.fill();
  const grad = ctx.createLinearGradient(mx + 52, 0, mx + mw - 158, 0);
  grad.addColorStop(0, '#e86a2a'); grad.addColorStop(0.6, '#ffb03a'); grad.addColorStop(0.92, '#e02a1a');
  ctx.fillStyle = grad;
  if (c.kiln > 0) { roundRect(ctx, mx + 52, 122, (mw - 210) * Math.min(1, c.kiln / KILN_MAX), 9, 4); ctx.fill(); }
  ctx.fillStyle = '#fff8ea';
  ctx.fillRect(mx + 52 + (mw - 210) * FIRED_AT / KILN_MAX - 1, 120, 2.5, 13);
  ctx.fillStyle = isFired(c) ? '#ffb03a' : '#cbb894'; ctx.textAlign = 'right'; ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(isFired(c) ? 'FIRED! next card boosted' : `FIRED at ${FIRED_AT}`, mx + mw - 10, 127);

  // Hero, large in frame: the eye lands on Mira first, every frame.
  drawHero(ctx, 202, 318, 1.52, t, { pumping: ui.selected >= 0 });
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(30,18,14,.85)';
  roundRect(ctx, 115, 306, 186, 22, 11); ctx.fill();
  ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('MIRA, KILN-KEEPER', 208, 318);
  // Player HP + shell bar
  ctx.fillStyle = 'rgba(30,18,14,.85)'; roundRect(ctx, 118, 330, 180, 24, 7); ctx.fill();
  ctx.fillStyle = '#c14424'; roundRect(ctx, 121, 333, 174 * Math.max(0, run.hp / run.maxHp), 18, 5); ctx.fill();
  ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 14.5px Georgia, serif';
  ctx.fillText(`♥ ${run.hp}/${run.maxHp}${c.player.shell ? `   🛡 Shell ${c.player.shell}` : ''}`, 208, 343);
  statusChips(ctx, 121, 356, [
    ['Temper', c.player.temper, '#b03a5b'], ['Glaze', c.player.glaze, '#2e5fa3'],
    ['Cracked', c.player.cracked, '#7a3b8f'], ['Soot', c.player.soot, '#4a4a4a'], ['Ember', c.player.ember, '#c14424'],
  ]);

  // Ledger Stance medallion: which page Mira fights from, and the flip.
  {
    const fire = c.stance === 'fire';
    const sx = 121, sy = 380, sw = 182, sh = 24;
    ctx.fillStyle = fire ? '#a83a14' : '#1d4e9e';
    roundRect(ctx, sx, sy, sw, sh, 12); ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = fire ? '#ffb03a' : '#7fc4e8';
    roundRect(ctx, sx, sy, sw, sh, 12); ctx.stroke();
    ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 13.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(`${fire ? '♨ FIRE' : '💧 GLAZE'} STANCE${c.stanceUsed ? ' · flip used' : '  [Q] flip'}`, sx + sw / 2, sy + 13);
    if (!c.stanceUsed) ui.regions.push({ x: sx, y: sy, w: sw, h: sh, action: 'stance' });
  }

  // Enemies with intents, HP bars, status chips
  const slots = enemySlots(c);
  ui.enemyRects = [];
  ui.hpPills = [];
  for (const { e, x, y, s } of slots) {
    const dim = drawEnemy(ctx, e, x, y, s, t);
    const topY = dim.top;
    const headerY = Math.max(140, topY - 56);
    drawEnemyHeader(ctx, e, x, headerY, t);
    const bw = e.type === 'firstKiln' ? 300 : 196;
    const hpY = headerY + 40;
    ctx.fillStyle = 'rgba(18,16,30,.92)'; roundRect(ctx, x - bw / 2, hpY, bw, 23, 7); ctx.fill();
    ctx.fillStyle = e.hp / e.maxHp > 0.35 ? '#c14424' : '#e02a1a';
    roundRect(ctx, x - bw / 2 + 2, hpY + 2, (bw - 4) * Math.max(0, e.hp / e.maxHp), 19, 6); ctx.fill();
    const hpText = `♥ ${e.hp}/${e.maxHp}${e.shell ? `   🛡 ${e.shell}` : ''}`;
    ui.hpPills.push({ x, y: hpY + 12, text: hpText });
    drawHpPill(ctx, x, hpY + 12, hpText);
    statusChips(ctx, x - bw / 2, hpY + 27, [
      ...(e.affix ? [[AFFIXES[e.affix].label, '', AFFIXES[e.affix].color]] : []),
      ...(e.phase2 ? [['PHASE 2', '', '#a81f12']] : []),
      ['Glaze', e.glaze, '#2e5fa3'], ['Cracked', e.cracked, '#7a3b8f'],
      ['Soot', e.soot, '#4a4a4a'], ['Ember', e.ember, '#c14424'], ['Temper', e.temper, '#b03a5b'],
    ]);
    const idx = c.enemies.indexOf(e);
    ui.enemyRects.push({ x: x - 95 * s, y: dim.top, w: 190 * s, h: y - dim.top + 30, idx });
    ui.regions.push({ x: x - 95 * s, y: dim.top, w: 190 * s, h: y - dim.top + 30, action: 'enemy', idx });
    if (ui.hoverEnemy === idx && ui.selected >= 0) {
      ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 3.5; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.ellipse(x, y - 70 * s, 102 * s, 88 * s, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Heat orb (energy)
  const ox = 76, oy = 418;
  const og = ctx.createRadialGradient(ox - 12, oy - 14, 6, ox, oy, 46);
  og.addColorStop(0, '#ffd98a'); og.addColorStop(0.55, '#e86a2a'); og.addColorStop(1, '#9c2f16');
  ctx.fillStyle = og;
  ctx.beginPath(); ctx.arc(ox, oy, 44, 0, 7); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffb03a'; ctx.stroke();
  ctx.fillStyle = '#fff8ea'; ctx.textAlign = 'center';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('HEAT', ox, oy - 14);
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(`${c.energy}/${c.maxEnergy}`, ox, oy + 13);
  // Deck + discard piles
  for (const [label, n, px] of [['DECK', c.drawPile.length, 140], ['DISCARD', c.discard.length, 1006]]) {
    ctx.fillStyle = '#2e5fa3'; roundRect(ctx, px, 404, 52, 66, 7); ctx.fill();
    ctx.strokeStyle = '#e8dcc3'; ctx.lineWidth = 2.4; roundRect(ctx, px + 4, 408, 44, 58, 6); ctx.stroke();
    ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(n), px + 26, 434);
    ctx.font = 'bold 10.5px Georgia, serif';
    ctx.fillText(label, px + 26, 459);
  }
  // Vials
  run.vials.forEach((id, i) => {
    const vx = 1188, vy = 150 + i * 42;
    ctx.fillStyle = '#3f7d5a'; roundRect(ctx, vx, vy, 82, 36, 8); ctx.fill();
    ctx.strokeStyle = '#a8d8b8'; ctx.lineWidth = 1.8; roundRect(ctx, vx, vy, 82, 36, 8); ctx.stroke();
    ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('⚗ ' + VIALS[id].name.replace(' Vial', ''), vx + 41, vy + 19);
    ui.regions.push({ x: vx, y: vy, w: 82, h: 36, action: 'vial', idx: i });
  });
  // End turn + incoming
  const incoming = c.enemies.filter((e) => !e.dead).reduce((sum, e) => {
    const i = e.intent;
    const raw = i.t === 'atk' || i.t === 'smash' ? i.n : i.t === 'multi' ? i.n * i.hits : 0;
    return sum + Math.ceil(e.soot > 0 ? raw * 0.75 : raw);
  }, 0);
  const ex = 1086, ey = 392;
  ctx.fillStyle = ui.hoverAction === 'endTurn' ? '#d94f30' : '#b03a1e';
  roundRect(ctx, ex, ey, 176, 56, 12); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffb03a'; roundRect(ctx, ex, ey, 176, 56, 12); ctx.stroke();
  ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('END TURN ⏎', ex + 88, ey + 24);
  ctx.font = 'bold 13px Georgia, serif'; ctx.fillStyle = '#ffd98a';
  ctx.fillText(incoming ? `incoming ⚔ ${incoming}` : 'no attack incoming', ex + 88, ey + 44);
  ui.regions.push({ x: ex, y: ey, w: 176, h: 56, action: 'endTurn' });
  ctx.fillStyle = 'rgba(243,226,194,.9)'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(`TURN ${c.turn}`, 76, 362);

  // Hand of cards, fanned and FULLY on screen: every card's text and
  // key badge inside the frame, nothing clipped at the bottom edge.
  const n = c.hand.length;
  const cw = 136, ch = 164;
  const spread = Math.min(133, 700 / Math.max(1, n));
  const startX = 648 - spread * (n - 1) / 2 - cw / 2;
  ui.cardRects = [];
  c.hand.forEach((inst, i) => {
    const lifted = ui.selected === i || ui.hoverCard === i;
    const x = startX + i * spread;
    const y = 302 - (lifted ? 42 : 0) + Math.abs(i - (n - 1) / 2) * 2;
    const rot = (i - (n - 1) / 2) * 0.022 * (lifted ? 0.2 : 1);
    const cost = inst.id === 'overfire' ? c.energy : undefined;
    drawCard(ctx, x, y, cw, ch, inst, {
      rot, selected: ui.selected === i, fired: isFired(c),
      dim: false, keyLabel: String(i + 1), stance: c.stance,
    });
    ui.cardRects.push({ x, y, w: cw, h: ch, idx: i });
    ui.regions.push({ x, y, w: cw, h: ch, action: 'card', idx: i });
  });
  // Target arrow from selected card to hovered/first foe
  if (ui.selected >= 0 && ui.cardRects[ui.selected] && slots.length) {
    const from = ui.cardRects[ui.selected];
    const targetSlot = slots.find((s2) => c.enemies.indexOf(s2.e) === ui.hoverEnemy) || slots[0];
    const fx = from.x + from.w / 2, fy = from.y - 6;
    const tx = targetSlot.x, ty = targetSlot.y - 86 * targetSlot.s;
    // Thick gold targeting arrow over a dark underlay, dashes marching
    // toward the foe so the chosen target reads at a glance.
    const arc = () => {
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo((fx + tx) / 2, Math.min(fy, ty) - 90, tx, ty);
      ctx.stroke();
    };
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -t / 24;
    ctx.strokeStyle = 'rgba(36,22,16,.85)'; ctx.lineWidth = 11;
    arc();
    ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 6.5;
    arc();
    ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2.2;
    arc();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    ctx.fillStyle = '#ffb03a';
    ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(36,22,16,.9)';
    ctx.beginPath(); ctx.moveTo(tx, ty - 2); ctx.lineTo(tx - 15, ty - 28); ctx.lineTo(tx + 15, ty - 28); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(fx, fy, 6, 0, 7); ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = '#b03a1e';
    ctx.beginPath(); ctx.arc(fx, fy, 6, 0, 7); ctx.stroke();
    // Predicted damage ribbon on the arc: the decision, priced, before
    // the click — Glaze Set and LETHAL spelled out.
    const inst = c.hand[ui.selected];
    const pred = predictDamage(run, inst, targetSlot.e);
    if (pred) {
      const ct2 = c.contract;
      const keeps = ct2 && ct2.signed && !ct2.kept && ct2.kind === 'dmg'
        && ct2.progress + pred.total >= ct2.target;
      const label = `≈${pred.hpDamage} dmg`
        + (pred.glazeSet && !keeps ? ' · Glaze Set!' : '')
        + (pred.lethal ? ' · LETHAL!' : '')
        + (keeps ? ' · CONTRACT ✓' : '');
      ctx.font = 'bold 18px Georgia, serif';
      const pw = ctx.measureText(label).width + 34;
      const px = Math.max(pw / 2 + 8, Math.min(W - pw / 2 - 8, (fx + tx) / 2 - 170));
      const py = Math.min(fy, ty) + 34;
      ctx.fillStyle = pred.lethal ? 'rgba(140,24,12,.96)' : 'rgba(30,18,14,.94)';
      roundRect(ctx, px - pw / 2, py - 18, pw, 36, 18); ctx.fill();
      ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffb03a';
      roundRect(ctx, px - pw / 2, py - 18, pw, 36, 18); ctx.stroke();
      ctx.fillStyle = '#fff3c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, px, py + 1);
    }
  }
  drawBannerAndFloaters(ctx, run, ui);
}
export function drawBannerAndFloaters(ctx, run, ui) {
  const t = ui.t;
  if (run.banner && t - run.bannerAt < 2600) {
    const a = Math.min(1, (2600 - (t - run.bannerAt)) / 500);
    ctx.save(); ctx.globalAlpha = a;
    // Left of the enemy intents, under the Kiln Meter: the announcement
    // never covers the numbers the player is planning around.
    ctx.font = 'bold 20px Georgia, serif';
    const w = ctx.measureText(run.banner).width + 44;
    const cx = Math.max(w / 2 + 10, Math.min(470, 610 - w / 2));
    ctx.fillStyle = 'rgba(90,36,24,.94)';
    roundRect(ctx, cx - w / 2, 252, w, 38, 12); ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#ffb03a';
    roundRect(ctx, cx - w / 2, 252, w, 38, 12); ctx.stroke();
    ctx.fillStyle = '#fff3c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(run.banner, cx, 272);
    ctx.restore();
  }
  run.floaters = run.floaters.filter((f) => t - f.at < 1500);
  for (const f of run.floaters) {
    const age = (t - f.at) / 1500;
    ctx.save(); ctx.globalAlpha = 1 - age * age;
    ctx.font = `bold ${f.big ? 54 : 32}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(36,22,16,.9)';
    const fy = f.y - age * 56;
    ctx.strokeText(f.text, f.x, fy);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, fy);
    ctx.restore();
  }
  // HP pills go back on top: damage pops may cross the bar, but the
  // numbers a player plans around are never the thing that gets hidden.
  if (run.screen === 'battle' && ui.hpPills) {
    for (const pill of ui.hpPills) drawHpPill(ctx, pill.x, pill.y, pill.text);
  }
}
