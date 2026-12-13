// EMBER & INK — The Furnace Ledger. Main loop and input: mouse clicks on
// cards, foes, rooms and the stance medallion; keys 1-8 pick a card,
// Q flips the Ledger Stance, Enter ends the turn, M map, D deck,
// Esc cancels. No network, no assets.
import { newRun } from './run-state.js';
import {
  enterNode, playCard, endTurn, useVial, chooseReward, toggleStance, signContract,
  restHeal, restTemper, shopBuy, eventChoose,
} from './combat-engine.js';
import { cardDef } from './cards-catalog.js';
import { needsTarget } from './combat-engine.js';
import { drawBattle, enemySlots, W, H } from './render-battle.js';
import {
  drawTitle, drawMap, drawReward, drawRest, drawShop, drawEvent,
  drawDeckOverlay, drawEnd,
} from './render-rooms.js';
import { stageShot } from './shots.js';
import { sfx } from './audio-kiln.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let run = newRun(Number(params.get('seed')) || 20261212);
const ui = {
  t: 5000, regions: [], cardRects: [], enemyRects: [],
  mouse: { x: -99, y: -99 }, selected: -1, hoverCard: -1,
  hoverEnemy: -1, hoverAction: '', overlay: null,
};
if (shot) stageShot(run, shot, ui);

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.style.width = W * scale + 'px';
  canvas.style.height = H * scale + 'px';
  canvas.style.left = (innerWidth - W * scale) / 2 + 'px';
  canvas.style.top = (innerHeight - H * scale) / 2 + 'px';
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas);
fitCanvas();
function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
}
function regionAt(x, y) {
  for (let i = ui.regions.length - 1; i >= 0; i--) {
    const r = ui.regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}
function applyEvents(events) {
  for (const ev of events) {
    if (ev.t === 'banner') { run.banner = ev.text; run.bannerAt = ui.t; }
    else if (ev.t === 'dmg' && run.combat) {
      const slot = enemySlots(run.combat).find((s) => s.e === ev.enemy);
      run.floaters.push({
        x: slot ? slot.x + (Math.random() * 40 - 20) : 880, y: slot ? slot.y - 120 * slot.s : 180,
        text: '-' + ev.n, color: ev.n >= 12 ? '#ffd98a' : '#fff8ea', at: ui.t, big: ev.n >= 14,
      });
      sfx.crack();
    } else if (ev.t === 'hurtPlayer' && ev.n > 0) {
      run.floaters.push({ x: 215, y: 190, text: '-' + ev.n, color: '#ff8a7a', at: ui.t, big: ev.n >= 12 });
      sfx.hurt();
    } else if (ev.t === 'glazeSet') sfx.glaze();
    else if (ev.t === 'played') {
      if (ev.def.kind === 'fire') sfx.fire();
      else if (ev.def.kind === 'glaze') sfx.glaze();
      else if (ev.def.kind === 'shell') sfx.shell();
      else sfx.card();
    } else if (ev.t === 'kill') sfx.crack();
  }
  if (run.screen === 'reward') sfx.reward();
  if (run.screen === 'battle' && run.combat && run.combat.kind === 'boss' && run.combat.turn === 1) sfx.boss();
  statusEl.textContent = `${run.screen}, HP ${run.hp} of ${run.maxHp}, chamber ${run.floor + 1} of 9, deck ${run.deck.length} cards.`;
}
function tryPlayCard(handIdx, targetIdx = 0) {
  const inst = run.combat && run.combat.hand[handIdx];
  if (!inst) return;
  const def = cardDef(inst);
  if (needsTarget(def) && targetIdx === undefined) { ui.selected = handIdx; return; }
  const events = playCard(run, handIdx, targetIdx ?? 0);
  if (events.some((e) => e.t === 'denied')) {
    run.banner = 'Not enough Heat!';
    run.bannerAt = ui.t;
    return;
  }
  ui.selected = -1;
  applyEvents(events);
}
function act(action, data = {}) {
  if (action === 'start' || action === 'restart') {
    const seed = action === 'restart' ? (Math.random() * 1e9) | 0 : run.seed;
    run = newRun(seed);
    run.screen = 'map';
    ui.selected = -1; ui.overlay = null;
    run.message = 'Nine chambers up. The First Kiln waits at the top.';
  } else if (action === 'node') {
    run.message = '';
    enterNode(run, data.idx);
    ui.selected = -1;
    if (run.combat) { run.bannerAt = ui.t; if (run.combat.kind === 'boss') sfx.boss(); }
  } else if (action === 'card') {
    const inst = run.combat.hand[data.idx];
    if (!inst) return;
    if (needsTarget(cardDef(inst))) ui.selected = ui.selected === data.idx ? -1 : data.idx;
    else tryPlayCard(data.idx, 0);
  } else if (action === 'enemy') {
    if (ui.selected >= 0) tryPlayCard(ui.selected, data.idx);
  } else if (action === 'endTurn') {
    ui.selected = -1;
    sfx.endTurn();
    applyEvents(endTurn(run));
  } else if (action === 'vial') applyEvents(useVial(run, data.idx));
  else if (action === 'stance') applyEvents(toggleStance(run));
  else if (action === 'contract') applyEvents(signContract(run));
  else if (action === 'reward') { chooseReward(run, data.idx); sfx.reward(); }
  else if (action === 'skipReward') chooseReward(run, -1);
  else if (action === 'restHeal') restHeal(run);
  else if (action === 'restTemper') restTemper(run, data.idx);
  else if (action === 'shopCard') shopBuy(run, 'card', data.idx);
  else if (action === 'shopCharm') shopBuy(run, 'charm');
  else if (action === 'shopVial') shopBuy(run, 'vial');
  else if (action === 'shopRemove') shopBuy(run, 'remove');
  else if (action === 'leaveRoom') run.screen = 'map';
  else if (action === 'eventChoice') { eventChoose(run, data.idx); }
  else if (action === 'mapView') ui.overlay = ui.overlay === 'map' ? null : 'map';
  else if (action === 'deckView') ui.overlay = ui.overlay === 'deck' ? null : 'deck';
  else if (action === 'closeOverlay') ui.overlay = null;
}
canvas.addEventListener('pointermove', (ev) => {
  ui.mouse = toGame(ev);
  const r = regionAt(ui.mouse.x, ui.mouse.y);
  ui.hoverCard = r && r.action === 'card' ? r.idx : -1;
  ui.hoverEnemy = r && r.action === 'enemy' ? r.idx : -1;
  ui.hoverAction = r ? r.action + (r.idx ?? '') : '';
});
canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  const r = regionAt(p.x, p.y);
  if (r) act(r.action, r);
  else if (ui.selected >= 0) ui.selected = -1;
});
addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'escape') { ui.selected = -1; ui.overlay = null; }
  else if (k === 'q' && run.screen === 'battle' && !ui.overlay) act('stance');
  else if (k === 'c' && run.screen === 'battle' && !ui.overlay) act('contract');
  else if (k === 'm') act('mapView');
  else if (k === 'd') act('deckView');
  else if ((k === 'enter' || k === ' ') && run.screen === 'title') { ev.preventDefault(); act('start'); }
  else if ((k === 'enter' || k === ' ') && run.screen === 'battle' && !ui.overlay) { ev.preventDefault(); act('endTurn'); }
  else if (/^[1-8]$/.test(k) && run.screen === 'battle') {
    const idx = Number(k) - 1;
    const inst = run.combat.hand[idx];
    if (inst) {
      if (needsTarget(cardDef(inst))) ui.selected = idx;
      else tryPlayCard(idx, 0);
    }
  }
});
function draw(now) {
  ui.t = shot ? 5000 : now;
  ui.regions = [];
  ctx.save();
  if (run.shake > 0.2 && !shot) {
    ctx.translate((Math.random() - 0.5) * run.shake, (Math.random() - 0.5) * run.shake * 0.6);
    run.shake *= 0.86;
  }
  if (run.screen === 'title') drawTitle(ctx, run, ui);
  else if (run.screen === 'map') drawMap(ctx, run, ui);
  else if (run.screen === 'battle') drawBattle(ctx, run, ui);
  else if (run.screen === 'reward') drawReward(ctx, run, ui);
  else if (run.screen === 'rest') drawRest(ctx, run, ui);
  else if (run.screen === 'shop') drawShop(ctx, run, ui);
  else if (run.screen === 'event') drawEvent(ctx, run, ui);
  else if (run.screen === 'victory') drawEnd(ctx, run, ui, true);
  else if (run.screen === 'death') drawEnd(ctx, run, ui, false);
  if (ui.overlay === 'map' && run.screen !== 'map') drawMap(ctx, run, ui, true);
  if (ui.overlay === 'deck') drawDeckOverlay(ctx, run, ui);
  ctx.restore();
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
// Headless play-test handle: the real state and the real actions.
window.__game = {
  get run() { return run; },
  ui, act,
  newRun(seed) { run = newRun(seed); run.screen = 'map'; return run; },
};
