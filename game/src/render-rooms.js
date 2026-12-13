// Room screens: title, the branching chamber map, card rewards, rest-forge,
// shard shop, strange events, deck view, victory and death. The road taken
// is inked cobalt; reachable rooms pulse gold.
import { drawBackdrop, drawHero, drawEnemy } from './kiln-scenery.js';
import { drawCard, roundRect } from './card-hand.js';
import { drawHud, drawBannerAndFloaters, W, H } from './render-battle.js';
import { ROOM_ICON, ROOM_NAME, reachableIds, nodeById } from './room-map.js';
import { CARDS, CHARMS, VIALS, cardDef, activeSynergies, synergyWith } from './cards-catalog.js';
import { deckCounts } from './run-state.js';

function panel(ctx, x, y, w, h, fill = 'rgba(38,24,18,.92)') {
  ctx.fillStyle = fill; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = '#c99a5a'; roundRect(ctx, x, y, w, h, 14); ctx.stroke();
}
function button(ctx, ui, x, y, w, h, label, action, data = {}, opts = {}) {
  ctx.fillStyle = opts.disabled ? '#5a4a3a' : ui.hoverAction === action + (data.idx ?? '') ? '#d94f30' : '#b03a1e';
  roundRect(ctx, x, y, w, h, 11); ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = '#ffb03a'; roundRect(ctx, x, y, w, h, 11); ctx.stroke();
  ctx.fillStyle = '#fff8ea'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${opts.font || 17}px Georgia, serif`;
  ctx.fillText(label, x + w / 2, y + h / 2 + 1, w - 14);
  if (!opts.disabled) ui.regions.push({ x, y, w, h, action, ...data });
}
function titleText(ctx, text, y, size = 34, color = '#fff3c4') {
  ctx.fillStyle = color; ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(36,22,16,.85)';
  ctx.strokeText(text, 640, y);
  ctx.fillText(text, 640, y);
}
export function drawTitle(ctx, run, ui) {
  drawBackdrop(ctx, W, H, ui.t);
  drawHero(ctx, 235, 412, 1.85, ui.t, { pumping: true });
  const kiln = { type: 'firstKiln', shape: 'kiln', body: '#9c4a2d', glazeColor: '#ffb03a', hp: 155, maxHp: 155, glaze: 0, flashAt: 0, phase2: true };
  drawEnemy(ctx, kiln, 1055, 414, 1.62, ui.t);
  const mug = { type: 'mugBrute', shape: 'mug', body: '#b85c38', glazeColor: '#e8dcc3', hp: 36, maxHp: 36, glaze: 2, flashAt: 0, affix: 'armored' };
  drawEnemy(ctx, mug, 825, 405, 1.05, ui.t);
  titleText(ctx, 'EMBER & INK', 84, 62);
  titleText(ctx, '— The Furnace Ledger —', 132, 26, '#ffd98a');
  panel(ctx, 400, 162, 480, 168);
  ctx.fillStyle = '#f3e2c2'; ctx.font = '16.5px Georgia, serif'; ctx.textAlign = 'center';
  const lines = [
    'You are Mira, kiln-keeper. The First Kiln has gone',
    'rogue and its clay golems march the kiln-city.',
    'Climb 9 chambers, build your deck card by card,',
    'coat foes in Glaze, then SET it with fire.',
    'Flip your Ledger Stance (Q): Glaze page coats',
    'deeper, Fire page hits harder — shut the Kiln',
    'the whole city solid.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 640, 192 + i * 23));
  button(ctx, ui, 520, 352, 240, 58, '▶  START THE CLIMB', 'start', {}, { font: 20 });
  ctx.fillStyle = 'rgba(243,226,194,.9)'; ctx.font = '13.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Mouse: click a card, click a foe · Keys 1-8 pick · Q flips stance · C signs contract · Enter ends turn · M map · D deck', 640, 438);
  ctx.fillText('Every run is seeded — same seed, same city. Death ends the run.', 640, 460);
}
export function mapNodePos(node) {
  const x = 84 + node.col * 100;
  const y = node.rows === 1 ? 252 : 112 + (node.row / (node.rows - 1)) * 268;
  return { x, y };
}
export function drawMap(ctx, run, ui, viewOnly = false) {
  drawBackdrop(ctx, W, H, ui.t);
  drawHud(ctx, run, ui);
  titleText(ctx, 'THE KILN-CITY — CHOOSE YOUR CHAMBER', 74, 25);
  const reach = new Set(viewOnly ? [] : reachableIds(run));
  const pathSet = new Set(run.path);
  const curve = (a, b) => {
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 14, b.x, b.y);
    ctx.stroke();
  };
  // Faint possible roads first, so the two roads that matter — the cobalt
  // road already taken and the gold fork on offer — sit on top of them.
  for (const col of run.map) for (const node of col) {
    const a = mapNodePos(node);
    for (const nid of node.next) {
      const b = mapNodePos(nodeById(run.map, nid));
      ctx.strokeStyle = 'rgba(243,226,194,.30)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 6]);
      curve(a, b);
    }
  }
  ctx.setLineDash([]);
  // Gold dashed preview: every chamber reachable from here, drawn thick
  // over a dark underlay so the fork reads even at thumbnail size.
  if (!viewOnly) {
    const from = run.nodeId ? mapNodePos(nodeById(run.map, run.nodeId)) : null;
    for (const nid of reach) {
      const b = mapNodePos(nodeById(run.map, nid));
      const a = from || { x: b.x - 92, y: b.y };
      ctx.strokeStyle = 'rgba(36,22,16,.85)';
      ctx.lineWidth = 8;
      ctx.setLineDash([11, 7]);
      ctx.lineDashOffset = -ui.t / 30;
      curve(a, b);
      ctx.strokeStyle = '#ffb03a';
      ctx.lineWidth = 4.6;
      curve(a, b);
    }
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  }
  // The inked road: consecutive visited chambers joined by a pale halo,
  // a thick cobalt stroke and a white stitch down its centre.
  for (let i = 0; i + 1 < run.path.length; i++) {
    const a = mapNodePos(nodeById(run.map, run.path[i]));
    const b = mapNodePos(nodeById(run.map, run.path[i + 1]));
    ctx.strokeStyle = 'rgba(220,238,255,.92)';
    ctx.lineWidth = 12;
    curve(a, b);
    ctx.strokeStyle = '#2563c9';
    ctx.lineWidth = 7;
    curve(a, b);
    ctx.strokeStyle = 'rgba(255,248,234,.95)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 6]);
    curve(a, b);
    ctx.setLineDash([]);
  }
  // Route key on one line, top-left, clear of title and top-row nodes.
  ctx.fillStyle = 'rgba(30,18,14,.88)';
  roundRect(ctx, 14, 52, 344, 28, 9); ctx.fill();
  ctx.lineWidth = 1.8; ctx.strokeStyle = '#8a5a3a';
  roundRect(ctx, 14, 52, 344, 28, 9); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.strokeStyle = '#2563c9'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(26, 66); ctx.lineTo(54, 66); ctx.stroke();
  ctx.fillStyle = '#dceeff';
  ctx.fillText('inked road = cleared ✓', 60, 66);
  ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 4;
  ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.moveTo(212, 66); ctx.lineTo(240, 66); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('gold = next room', 246, 66);
  const colors = { combat: '#c14424', elite: '#b03a5b', rest: '#3f7d5a', shop: '#d99a26', event: '#7a3b8f', boss: '#a81f12' };
  for (const col of run.map) for (const node of col) {
    const { x, y } = mapNodePos(node);
    const isReach = reach.has(node.id);
    const isHere = run.nodeId === node.id;
    const r = node.type === 'boss' ? 36 : 27;
    if (isReach) {
      // Strong gold halo + ring: reachable rooms must glow, not whisper.
      const pulse = 0.5 + 0.5 * Math.sin(ui.t / 220);
      ctx.fillStyle = `rgba(255,176,58,${0.42 + 0.28 * pulse})`;
      ctx.beginPath(); ctx.arc(x, y, r + 13 + pulse * 4, 0, 7); ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(x, y, r + 6, 0, 7); ctx.stroke();
    }
    // Cleared chambers are filled cobalt to match the inked road.
    ctx.fillStyle = node.done && !isHere ? '#2e5fa3' : colors[node.type];
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.lineWidth = isHere ? 5 : isReach ? 3.6 : 2.6;
    ctx.strokeStyle = isHere ? '#fff3c4' : isReach ? '#ffb03a' : '#e8dcc3';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.fillStyle = '#fff8ea'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${node.type === 'boss' ? 30 : 23}px Georgia, serif`;
    ctx.fillText(node.done && !isHere ? '✓' : ROOM_ICON[node.type], x, y + 1);
    if (node.done && !isHere) {
      // Cobalt check badge on the rim, legible when the frame shrinks.
      ctx.fillStyle = '#dceeff';
      ctx.beginPath(); ctx.arc(x + r - 3, y - r + 3, 10, 0, 7); ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#2563c9';
      ctx.beginPath(); ctx.arc(x + r - 3, y - r + 3, 10, 0, 7); ctx.stroke();
      ctx.fillStyle = '#1d4e9e'; ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText('✓', x + r - 3, y - r + 4);
    }
    // Room name on a dark pill so labels survive over the kiln arches.
    const label = (isReach ? 'NEXT ▸ ' : '') + (node.type === 'boss' ? 'FIRST KILN' : ROOM_NAME[node.type]);
    ctx.font = 'bold 11.5px Georgia, serif';
    const lw = ctx.measureText(label).width + 14;
    ctx.fillStyle = isReach ? 'rgba(90,52,10,.92)' : 'rgba(30,18,14,.82)';
    roundRect(ctx, x - lw / 2, y + r + 4, lw, 18, 9); ctx.fill();
    if (isReach) {
      ctx.lineWidth = 1.8; ctx.strokeStyle = '#ffb03a';
      roundRect(ctx, x - lw / 2, y + r + 4, lw, 18, 9); ctx.stroke();
    }
    ctx.fillStyle = isReach ? '#ffd98a' : 'rgba(243,226,194,.92)';
    ctx.fillText(label, x, y + r + 13);
    // Tags sit above the node, except on the top row where they would
    // collide with the title — there they drop below the name pill.
    const tagY = y < 150 ? y + r + 26 : y - r - 26;
    if (isHere) {
      ctx.font = 'bold 11px Georgia, serif';
      const yw = ctx.measureText('YOU ARE HERE').width + 16;
      ctx.fillStyle = '#2563c9';
      roundRect(ctx, x - yw / 2, tagY, yw, 19, 9); ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = '#dceeff';
      roundRect(ctx, x - yw / 2, tagY, yw, 19, 9); ctx.stroke();
      ctx.fillStyle = '#fff8ea';
      ctx.fillText('YOU ARE HERE', x, tagY + 10);
    }
    if (isReach) ui.regions.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, action: 'node', idx: node.id });
  }
  // Boss callout: the map must say, in words, that the run ends there.
  {
    const boss = nodeById(run.map, 'boss');
    const bp = mapNodePos(boss);
    // Shifted right of the boss axis so it clears the last column's labels.
    const cx = bp.x + 10;
    ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(bp.x, bp.y + 52); ctx.lineTo(cx, bp.y + 60); ctx.stroke();
    ctx.fillStyle = 'rgba(120,24,14,.96)';
    roundRect(ctx, cx - 84, bp.y + 60, 168, 44, 10); ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#ffb03a';
    roundRect(ctx, cx - 84, bp.y + 60, 168, 44, 10); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff3c4'; ctx.font = 'bold 13.5px Georgia, serif';
    ctx.fillText('♛ BOSS: THE FIRST KILN', cx, bp.y + 75, 160);
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('the run ends here — win or death', cx, bp.y + 93, 160);
  }
  // Legend + side panel
  panel(ctx, 982, 96, 282, 330);
  drawHero(ctx, 1046, 242, 0.8, ui.t);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff3c4'; ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('MIRA', 1108, 128);
  ctx.font = '14.5px Georgia, serif'; ctx.fillStyle = '#f3e2c2';
  ctx.fillText(`♥ HP ${run.hp}/${run.maxHp}`, 1108, 154);
  ctx.fillText(`◆ ${run.shards} shards`, 1108, 178);
  ctx.fillText(`Deck ${run.deck.length} cards`, 1108, 202);
  ctx.fillText(`Vials ${run.vials.length}/3`, 1108, 226);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('CHARMS', 1002, 262);
  ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#f3e2c2';
  if (!run.charms.length) ctx.fillText('none yet — elites carry them', 1002, 284);
  run.charms.slice(0, 3).forEach((id, i) => ctx.fillText('✦ ' + CHARMS[id].name, 1002, 284 + i * 20));
  const syn = activeSynergies(run);
  ctx.fillStyle = '#a8d8b8'; ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillText(syn.length ? '✦ SYNERGY: ' + syn.map((s) => s.name).join(' · ') : 'charm pairs wake synergies', 1002, 348, 248);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('LEGEND', 1002, 362);
  ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#f3e2c2';
  ctx.fillText('⚔ combat   ★ elite   ♨ rest-forge', 1002, 378);
  ctx.fillText('◆ shop   ? event   ♛ boss — run ends', 1002, 395);
  ctx.fillStyle = '#7fc4e8'; ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillText('💧/♨ Q flips Ledger Stance in battle', 1002, 408, 248);
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('✎ C signs the Kiln Contract — priced, optional', 1002, 424, 248);
  if (run.message) {
    ctx.font = 'italic 14.5px Georgia, serif';
    const mw2 = ctx.measureText(run.message).width + 30;
    ctx.fillStyle = 'rgba(30,18,14,.88)'; roundRect(ctx, 492 - mw2 / 2, 444, mw2, 26, 8); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center';
    ctx.fillText(run.message, 492, 458);
  }
  if (viewOnly) button(ctx, ui, 1086, 432, 160, 40, 'BACK [Esc]', 'closeOverlay');
}
function deckPanel(ctx, run, x, y, w, h) {
  panel(ctx, x, y, w, h);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`YOUR DECK (${run.deck.length})`, x + 16, y + 22);
  const counts = deckCounts(run);
  const baseId = (id) => id.replace(/\+/g, '');
  const entries = Object.entries(counts).sort((a, b) => CARDS[baseId(a[0])].name.localeCompare(CARDS[baseId(b[0])].name));
  ctx.font = '13.5px Georgia, serif'; ctx.fillStyle = '#f3e2c2';
  const kinds = {};
  for (const c of run.deck) kinds[CARDS[c.id].kind] = (kinds[CARDS[c.id].kind] || 0) + 1;
  entries.slice(0, 14).forEach(([id, n], i) => {
    const col = i >= 7 ? 1 : 0, row = i % 7;
    const plus = (id.match(/\+*$/) || [''])[0];
    ctx.fillStyle = plus === '++' ? '#ffd98a' : '#f3e2c2';
    ctx.fillText(`${n}× ${CARDS[baseId(id)].name}${plus}`, x + 16 + col * (w / 2), y + 50 + row * 21);
  });
  const masterworks = run.deck.filter((c) => c.up === 2).length;
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join('  ·  ')
    + (masterworks ? `  ·  ★ ${masterworks} MASTERWORK` : ''), x + 16, y + h - 62, w - 28);
  const syn = activeSynergies(run);
  const pending = !syn.length && run.reward && run.reward.charm
    ? synergyWith(run, run.reward.charm) : null;
  ctx.fillStyle = '#a8d8b8'; ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillText(syn.length ? '✦ ' + syn.map((s) => `${s.name}: ${s.text}`).join('  ')
    : pending ? `✦ ${pending.name} wakes with ${CHARMS[run.reward.charm].name}: ${pending.text}`
    : 'Charm pairs wake synergies — draft toward a pair.',
    x + 16, y + h - 40, w - 28);
  ctx.fillStyle = 'rgba(243,226,194,.8)'; ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillText('Glaze first, then fire: set the glaze.', x + 16, y + h - 18);
}
export function drawReward(ctx, run, ui) {
  drawBackdrop(ctx, W, H, ui.t);
  drawHud(ctx, run, ui);
  drawHero(ctx, 128, 400, 1.22, ui.t, { pumping: true });
  titleText(ctx, 'CHOOSE A GLAZE', 82, 36);
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  const charmSyn = run.reward.charm ? synergyWith(run, run.reward.charm) : null;
  const sub = `Victory!  +${run.reward.shards} shards${run.reward.charm ? '  ·  charm: ' + CHARMS[run.reward.charm].name : ''}${charmSyn ? `  ·  ✦ wakes ${charmSyn.name}!` : ''}  ·  add one card`;
  const subW = ctx.measureText(sub).width + 36;
  ctx.fillStyle = 'rgba(30,18,14,.9)';
  roundRect(ctx, 640 - subW / 2, 102, subW, 28, 14); ctx.fill();
  ctx.lineWidth = 1.8; ctx.strokeStyle = '#c99a5a';
  roundRect(ctx, 640 - subW / 2, 102, subW, 28, 14); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(sub, 640, 117);
  const kindCount = (kind) => run.deck.filter((c) => CARDS[c.id].kind === kind).length;
  run.reward.choices.forEach((id, i) => {
    const x = 300 + i * 225, y = 138;
    const hover = ui.hoverAction === 'reward' + i;
    drawCard(ctx, x, y - (hover ? 12 : 0), 196, 248, { id, up: false }, { selected: hover });
    ui.regions.push({ x, y: y - 12, w: 196, h: 260, action: 'reward', idx: i });
    // Why this card, in this deck: the synergy, named under the card.
    const def = CARDS[id];
    const note = def.kind === 'fire' ? `sets Glaze · ${kindCount('glaze')} glaze cards feed it`
      : def.kind === 'glaze' ? `coats for ${kindCount('fire')} fire cards to set`
      : def.kind === 'power' ? 'a power: pays every turn after'
      : def.kind === 'shell' ? `Shell now, ${kindCount('shell')} shell cards deep`
      : 'keeps the hand moving';
    ctx.font = 'bold 12.5px Georgia, serif'; ctx.textAlign = 'center';
    const nw = ctx.measureText(note).width + 20;
    ctx.fillStyle = hover ? 'rgba(90,52,10,.95)' : 'rgba(30,18,14,.88)';
    roundRect(ctx, x + 98 - nw / 2, y + 254, nw, 22, 11); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(note, x + 98, y + 266);
  });
  deckPanel(ctx, run, 972, 142, 292, 256);
  button(ctx, ui, 520, 416, 240, 44, 'SKIP  (+12 shards)', 'skipReward');
}
export function drawRest(ctx, run, ui) {
  drawBackdrop(ctx, W, H, ui.t);
  drawHud(ctx, run, ui);
  drawHero(ctx, 190, 398, 1.2, ui.t);
  titleText(ctx, 'REST-FORGE', 82, 36);
  ctx.fillStyle = 'rgba(30,18,14,.88)';
  roundRect(ctx, 330, 102, 620, 28, 14); ctx.fill();
  ctx.fillStyle = '#f3e2c2'; ctx.font = '16.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('A quiet forge. Sleep by the coals, or temper one card in the fire.', 640, 117);
  const heal = Math.round(run.maxHp * 0.3 * (run.charms.includes('kilnKey') ? 1.5 : 1));
  button(ctx, ui, 330, 150, 250, 64, `♨ REST — heal ${heal} HP`, 'restHeal', {}, { font: 18 });
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('— or temper a card: + once, MASTERWORK ++ on the second firing —', 640, 240);
  (run.restChoices || []).forEach((deckIdx, i) => {
    const x = 380 + i * 200, y = 254;
    const inst = run.deck[deckIdx];
    const next = { id: inst.id, up: Math.min(2, (Number(inst.up) || 0) + 1) };
    drawCard(ctx, x, y, 158, 188, next, { selected: next.up === 2 });
    ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = next.up === 2 ? '#ffd98a' : '#f3e2c2';
    ctx.fillText(next.up === 2 ? '★ becomes MASTERWORK ++' : 'becomes tempered +', x + 79, y + 204);
    ui.regions.push({ x, y, w: 158, h: 196, action: 'restTemper', idx: deckIdx });
  });
  if (!(run.restChoices || []).length) {
    ctx.fillStyle = '#f3e2c2'; ctx.font = '15px Georgia, serif';
    ctx.fillText('Every card is already tempered.', 640, 330);
  }
}
export function drawShop(ctx, run, ui) {
  drawBackdrop(ctx, W, H, ui.t);
  drawHud(ctx, run, ui);
  drawHero(ctx, 118, 398, 0.95, ui.t);
  titleText(ctx, 'THE SHARD SHOP', 80, 34);
  ctx.fillStyle = 'rgba(30,18,14,.88)';
  roundRect(ctx, 340, 98, 600, 28, 14); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(`“Shards for glaze, keeper.”   You carry ◆ ${run.shards}${run.shop.discount && run.shop.discount < 1 ? '   ·   ✦ Merchant\'s Cousin: -25%' : ''}`, 640, 112);
  run.shop.cards.forEach((item, i) => {
    const x = 232 + i * 205, y = 132;
    drawCard(ctx, x, y, 172, 224, { id: item.id, up: false }, { dim: item.sold || run.shards < item.price });
    button(ctx, ui, x + 16, y + 234, 140, 40, item.sold ? 'SOLD' : `BUY ◆ ${item.price}`, 'shopCard', { idx: i },
      { disabled: item.sold || run.shards < item.price, font: 16 });
  });
  const sx = 880;
  panel(ctx, sx, 132, 368, 278);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('ALSO ON THE SHELF', sx + 18, 158);
  ctx.font = '14.5px Georgia, serif'; ctx.fillStyle = '#f3e2c2';
  let yy = 190;
  if (run.shop.charm) {
    ctx.fillText(`✦ ${CHARMS[run.shop.charm.id].name} — ${CHARMS[run.shop.charm.id].text}`, sx + 18, yy, 250);
    button(ctx, ui, sx + 262, yy - 17, 88, 36, run.shop.charm.sold ? 'SOLD' : `◆ ${run.shop.charm.price}`, 'shopCharm', {},
      { disabled: run.shop.charm.sold || run.shards < run.shop.charm.price, font: 15 });
    yy += 52;
  }
  ctx.fillText(`⚗ ${VIALS[run.shop.vial.id].name} — ${VIALS[run.shop.vial.id].text}`, sx + 18, yy, 250);
  button(ctx, ui, sx + 262, yy - 17, 88, 36, run.shop.vial.sold ? 'SOLD' : `◆ ${run.shop.vial.price}`, 'shopVial', {},
    { disabled: run.shop.vial.sold || run.shards < run.shop.vial.price || run.vials.length >= 3, font: 15 });
  yy += 52;
  ctx.fillText('✂ Thin the deck — remove a starter card', sx + 18, yy, 250);
  button(ctx, ui, sx + 262, yy - 17, 88, 36, run.shop.removed ? 'DONE' : `◆ ${run.shop.removePrice}`, 'shopRemove', {},
    { disabled: run.shop.removed || run.shards < run.shop.removePrice, font: 15 });
  button(ctx, ui, 540, 424, 200, 44, 'LEAVE SHOP →', 'leaveRoom');
}
export function drawEvent(ctx, run, ui) {
  drawBackdrop(ctx, W, H, ui.t);
  drawHud(ctx, run, ui);
  drawHero(ctx, 210, 398, 1.15, ui.t);
  panel(ctx, 400, 96, 640, 300);
  titleText(ctx, run.event.title.toUpperCase(), 140, 29);
  ctx.fillStyle = '#f3e2c2'; ctx.font = '17px Georgia, serif'; ctx.textAlign = 'center';
  const words = run.event.text.split(' ');
  let line = '', ly = 186;
  for (const word of words) {
    if (ctx.measureText(line + ' ' + word).width > 560 && line) { ctx.fillText(line, 720, ly); ly += 25; line = word; }
    else line = line ? line + ' ' + word : word;
  }
  if (line) ctx.fillText(line, 720, ly);
  run.event.choices.forEach((choice, i) => {
    button(ctx, ui, 480, 268 + i * 62, 480, 50, choice.label, 'eventChoice', { idx: i }, { font: 16.5 });
  });
}
export function drawDeckOverlay(ctx, run, ui) {
  ctx.fillStyle = 'rgba(20,12,10,.72)'; ctx.fillRect(0, 0, W, H);
  deckPanel(ctx, run, 340, 70, 600, 300);
  ctx.fillStyle = '#f3e2c2'; ctx.font = '14px Georgia, serif'; ctx.textAlign = 'center';
  const kinds = {};
  for (const c of run.deck) kinds[cardDef(c).kind] = (kinds[cardDef(c).kind] || 0) + 1;
  ctx.fillText(Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join('  ·  '), 640, 398);
  button(ctx, ui, 560, 416, 160, 42, 'BACK [Esc]', 'closeOverlay');
}
export function drawEnd(ctx, run, ui, won) {
  drawBackdrop(ctx, W, H, ui.t, won ? 0.04 : 0);
  drawHero(ctx, 300, 402, 1.4, ui.t, { pumping: won });
  if (won) {
    const kiln = { type: 'firstKiln', shape: 'kiln', body: '#7a4630', glazeColor: '#2e5fa3', hp: 0, maxHp: 155, glaze: 3, flashAt: 0 };
    drawEnemy(ctx, kiln, 980, 405, 1.25, ui.t);
  }
  titleText(ctx, won ? 'THE CITY COOLS — YOU WIN!' : 'FIRED SOLID…', 96, 44, won ? '#ffd98a' : '#ff8a7a');
  panel(ctx, 430, 140, 420, 196);
  ctx.fillStyle = '#f3e2c2'; ctx.font = '17px Georgia, serif'; ctx.textAlign = 'center';
  const lines = won
    ? ['The First Kiln sighs, cracks, and goes dark.', 'Glaze sets on the rooftops like morning frost.', '']
    : ['The kiln-city keeps another statue.', 'Mira’s ledger closes at chamber ' + (run.floor + 1) + '.', ''];
  lines.forEach((l, i) => ctx.fillText(l, 640, 178 + i * 25));
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 16.5px Georgia, serif';
  ctx.fillText(`Chambers ${run.path.length}/9 · Golems felled ${run.kills} · Cards played ${run.cardsPlayed}`, 640, 268);
  ctx.fillText(`Glaze Sets ${run.glazeSets} · Deck ${run.deck.length} cards · ◆ ${run.shards}`, 640, 296);
  button(ctx, ui, 520, 366, 240, 56, '↻  NEW RUN', 'restart', {}, { font: 19 });
}
export { drawBannerAndFloaters };
