// Card rendering: cream clay faces, rarity frames, big cost gems, painted
// art panels and short legible text. A FIRED card glows gold.
import { cardDef } from './cards-catalog.js';

export const RARITY_COLOR = { common: '#8a6a4a', uncommon: '#2e5fa3', rare: '#d99a26' };
export const KIND_COLOR = { fire: '#c14424', glaze: '#2e5fa3', shell: '#3f7d5a', skill: '#7a5a8f', power: '#b03a5b' };

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function wrapText(ctx, text, x, y, maxW, lineH, maxLines = 4) {
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH);
      line = word; lines++;
      if (lines >= maxLines) return;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineH);
}
function drawArt(ctx, art, x, y, w, h, kind) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, kind === 'fire' ? '#5a2418' : kind === 'glaze' ? '#1d3557' : '#3a2c20');
  g.addColorStop(1, kind === 'fire' ? '#c14424' : kind === 'glaze' ? '#2e5fa3' : '#6b4a2f');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  // Painted backdrop inside the art panel: sun rays for fire, rain
  // streaks for glaze, brick courses for shell — never a flat void.
  ctx.save();
  roundRect(ctx, x, y, w, h, 6); ctx.clip();
  if (kind === 'fire' || kind === 'power') {
    ctx.strokeStyle = 'rgba(255,190,90,.35)'; ctx.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + w / 2 + Math.cos(a) * w * 0.16, y + h / 2 + Math.sin(a) * h * 0.16);
      ctx.lineTo(x + w / 2 + Math.cos(a) * w * 0.62, y + h / 2 + Math.sin(a) * h * 0.62);
      ctx.stroke();
    }
  } else if (kind === 'glaze') {
    ctx.strokeStyle = 'rgba(160,215,245,.4)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const rx = x + 8 + (i * 37) % Math.max(10, w - 14);
      const ry = y + 6 + (i * 23) % Math.max(10, h - 24);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 13); ctx.stroke();
    }
  } else {
    ctx.strokeStyle = 'rgba(243,226,194,.22)'; ctx.lineWidth = 2;
    for (let ry = y + 10; ry < y + h; ry += 13) {
      ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + w, ry); ctx.stroke();
    }
  }
  // Ground shadow ellipse under the subject
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * 0.88, w * 0.3, h * 0.07, 0, 0, 7); ctx.fill();
  ctx.restore();
  const cx = x + w / 2, cy = y + h / 2, s = Math.min(w, h);
  ctx.save();
  ctx.translate(cx, cy);
  if (art === 'flame' || art === 'brand') {
    for (const [dx, sc, col] of [[-s*0.16, 0.8, '#e86a2a'], [s*0.14, 0.65, '#f59a3a'], [0, 1, '#ffb03a']]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(dx, -s * 0.34 * sc);
      ctx.quadraticCurveTo(dx + s * 0.24 * sc, -s * 0.05, dx + s * 0.13 * sc, s * 0.26 * sc);
      ctx.quadraticCurveTo(dx, s * 0.38 * sc, dx - s * 0.13 * sc, s * 0.26 * sc);
      ctx.quadraticCurveTo(dx - s * 0.24 * sc, -s * 0.05, dx, -s * 0.34 * sc);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(0, s * 0.16, s * 0.09, s * 0.16, 0, 0, 7); ctx.fill();
  } else if (art === 'drop') {
    ctx.fillStyle = '#7fc4e8';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.36);
    ctx.quadraticCurveTo(s * 0.28, s * 0.02, s * 0.2, s * 0.2);
    ctx.quadraticCurveTo(s * 0.1, s * 0.38, 0, s * 0.38);
    ctx.quadraticCurveTo(-s * 0.1, s * 0.38, -s * 0.2, s * 0.2);
    ctx.quadraticCurveTo(-s * 0.28, s * 0.02, 0, -s * 0.36);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.ellipse(-s * 0.08, s * 0.1, s * 0.05, s * 0.12, 0.4, 0, 7); ctx.fill();
    // Satellite droplets + ripple rings
    ctx.fillStyle = '#a8d8f2';
    for (const [dx, dy, r] of [[-0.3, -0.16, 0.07], [0.31, -0.05, 0.055], [0.24, 0.24, 0.045]]) {
      ctx.beginPath();
      ctx.moveTo(s * dx, s * (dy - r * 1.8));
      ctx.quadraticCurveTo(s * (dx + r), s * dy, s * dx, s * (dy + r));
      ctx.quadraticCurveTo(s * (dx - r), s * dy, s * dx, s * (dy - r * 1.8));
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(168,216,242,.8)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.3, s * 0.07, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.18, s * 0.045, 0, 0, 7); ctx.stroke();
  } else if (art === 'shield' || art === 'wall' || art === 'mirror') {
    ctx.fillStyle = art === 'mirror' ? '#a8d4ea' : '#c96f4a';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.36); ctx.lineTo(s * 0.3, -s * 0.24); ctx.lineTo(s * 0.3, s * 0.08);
    ctx.quadraticCurveTo(s * 0.3, s * 0.32, 0, s * 0.4);
    ctx.quadraticCurveTo(-s * 0.3, s * 0.32, -s * 0.3, s * 0.08);
    ctx.lineTo(-s * 0.3, -s * 0.24); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f3e2c2'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#2e5fa3';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.11, 0, 7); ctx.fill();
  } else if (art === 'wind') {
    ctx.strokeStyle = '#f3e2c2'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dy of [-0.18, 0, 0.18]) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.32, s * dy);
      ctx.quadraticCurveTo(0, s * (dy - 0.12), s * 0.24, s * dy);
      ctx.quadraticCurveTo(s * 0.36, s * (dy + 0.1), s * 0.26, s * (dy + 0.16));
      ctx.stroke();
    }
  } else if (art === 'kiln') {
    ctx.fillStyle = '#9c4a2d';
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, s * 0.38); ctx.lineTo(-s * 0.32, -s * 0.05);
    ctx.quadraticCurveTo(0, -s * 0.45, s * 0.32, -s * 0.05);
    ctx.lineTo(s * 0.32, s * 0.38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb03a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, s * 0.38); ctx.lineTo(-s * 0.16, s * 0.08);
    ctx.quadraticCurveTo(0, -s * 0.14, s * 0.16, s * 0.08);
    ctx.lineTo(s * 0.16, s * 0.38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.ellipse(0, s * 0.24, s * 0.07, s * 0.12, 0, 0, 7); ctx.fill();
  } else if (art === 'heart') {
    ctx.fillStyle = '#d94f30';
    ctx.beginPath();
    ctx.moveTo(0, s * 0.36);
    ctx.bezierCurveTo(-s * 0.45, s * 0.02, -s * 0.3, -s * 0.36, 0, -s * 0.14);
    ctx.bezierCurveTo(s * 0.3, -s * 0.36, s * 0.45, s * 0.02, 0, s * 0.36);
    ctx.fill();
  } else if (art === 'spear' || art === 'tongs') {
    ctx.strokeStyle = '#e8dcc3'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.28, s * 0.36); ctx.lineTo(s * 0.2, -s * 0.2); ctx.stroke();
    if (art === 'tongs') { ctx.beginPath(); ctx.moveTo(s * 0.28, s * 0.36); ctx.lineTo(-s * 0.2, -s * 0.2); ctx.stroke(); }
    ctx.fillStyle = '#ffb03a';
    ctx.beginPath(); ctx.moveTo(s * 0.2, -s * 0.38); ctx.lineTo(s * 0.34, -s * 0.12); ctx.lineTo(s * 0.08, -s * 0.12); ctx.closePath(); ctx.fill();
  } else { // shards, bomb, rack
    ctx.fillStyle = '#e8dcc3';
    for (const [dx, dy, r] of [[-0.18, -0.1, 0.5], [0.05, -0.22, -0.4], [0.2, 0.08, 0.9], [-0.05, 0.16, 0.2]]) {
      ctx.save(); ctx.translate(s * dx, s * dy); ctx.rotate(r);
      ctx.beginPath(); ctx.moveTo(0, -s * 0.18); ctx.lineTo(s * 0.11, s * 0.14); ctx.lineTo(-s * 0.11, s * 0.14); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}
export function drawCard(ctx, x, y, w, h, inst, opts = {}) {
  const def = cardDef(inst);
  const fired = opts.fired;
  ctx.save();
  if (opts.rot) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.rot); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  if (fired) { ctx.shadowColor = '#ffb03a'; ctx.shadowBlur = 22; }
  if (opts.selected) { ctx.shadowColor = '#fff3c4'; ctx.shadowBlur = 18; }
  ctx.fillStyle = '#f6ead2';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.shadowBlur = 0;
  if (opts.stance && ((opts.stance === 'fire' && def.kind === 'fire')
    || (opts.stance === 'glaze' && (def.kind === 'glaze' || def.kind === 'shell')))) {
    ctx.shadowColor = opts.stance === 'fire' ? '#e86a2a' : '#3a8fd4';
    ctx.shadowBlur = 14;
    roundRect(ctx, x, y, w, h, 10); ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.lineWidth = opts.selected ? 5 : 3.5;
  ctx.strokeStyle = fired ? '#ffb03a' : RARITY_COLOR[def.rarity];
  roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 9); ctx.stroke();
  if (def.up === 2) { // MASTERWORK: double gold frame + corner studs
    ctx.lineWidth = 2.2; ctx.strokeStyle = '#d99a26';
    roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 7); ctx.stroke();
    ctx.fillStyle = '#d99a26';
    for (const [sx, sy] of [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, 7); ctx.fill();
    }
  }
  // Name band
  ctx.fillStyle = KIND_COLOR[def.kind];
  roundRect(ctx, x + 5, y + 5, w - 10, h * 0.15, 6); ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.font = `bold ${Math.max(11, w * 0.105)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.name, x + w / 2 + w * 0.05, y + 5 + h * 0.075, w * 0.8);
  // Cost gem
  ctx.fillStyle = '#c14424';
  ctx.beginPath(); ctx.arc(x + w * 0.14, y + h * 0.075 + 5, w * 0.115, 0, 7); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffb03a'; ctx.stroke();
  ctx.fillStyle = '#fff8ea';
  ctx.font = `bold ${w * 0.14}px Georgia, serif`;
  ctx.fillText(String(def.cost), x + w * 0.14, y + h * 0.075 + 6);
  // Art
  drawArt(ctx, def.art, x + 7, y + h * 0.19, w - 14, h * 0.36, def.kind);
  // Type line: kind and rarity always legible; FIRED and MASTERWORK
  // ride along instead of replacing them.
  // Stance boost rides the type line: the card says what the page adds.
  const stanceBoost = opts.stance === 'fire' && def.kind === 'fire' ? '♨ +2 STANCE'
    : opts.stance === 'glaze' && def.kind === 'glaze' ? '💧 +1 GLAZE'
    : opts.stance === 'glaze' && def.kind === 'shell' ? '💧 +2 SHELL' : '';
  ctx.fillStyle = stanceBoost ? (opts.stance === 'fire' ? '#a83a14' : '#1d4e9e')
    : def.up === 2 ? '#a86f0e' : RARITY_COLOR[def.rarity];
  ctx.font = `bold ${Math.max(9.5, w * 0.078)}px Georgia, serif`;
  const typeLine = stanceBoost
    ? stanceBoost + (def.up === 2 ? ' · ★' : '')
    : def.up === 2 ? '★ MASTERWORK'
    : fired ? '★ FIRED · ' + def.kind.toUpperCase()
    : def.kind.toUpperCase() + ' · ' + def.rarity.toUpperCase()
      + (def.up === 1 ? ' +' : '');
  ctx.fillText(typeLine, x + w / 2, y + h * 0.6, w - 12);
  // Text
  ctx.fillStyle = '#33241a';
  ctx.font = `bold ${Math.max(11.5, w * 0.103)}px Georgia, serif`;
  // MASTERWORK already rides the type line; the face keeps few, big words.
  wrapText(ctx, def.text.replace(/^MASTERWORK\. /, ''), x + w / 2, y + h * 0.69, w - 14, h * 0.11, 3);
  if (opts.dim) { ctx.fillStyle = 'rgba(40,25,18,.45)'; roundRect(ctx, x, y, w, h, 10); ctx.fill(); }
  if (opts.keyLabel) {
    ctx.fillStyle = 'rgba(51,36,26,.85)';
    ctx.beginPath(); ctx.arc(x + w - 13, y + h - 13, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(opts.keyLabel, x + w - 13, y + h - 12);
  }
  ctx.restore();
  return def;
}
