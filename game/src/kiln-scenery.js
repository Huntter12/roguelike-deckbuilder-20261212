// The kiln-city scenery and its clay inhabitants, drawn in code: brick
// arches with glowing kiln mouths, hanging shard mobiles, the cobalt-coated
// kiln-keeper with her bellows, and golems with painted glaze patterns.
import { roundRect } from './card-hand.js';

export function drawBackdrop(ctx, W, H, t, warm = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2b1a20'); sky.addColorStop(0.55, '#4a2620'); sky.addColorStop(1, '#6b3524');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // Brick courses
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1;
  for (let y = 18; y < H * 0.72; y += 22) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (y % 44 === 18 ? 30 : 70); x < W; x += 84) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 22); ctx.stroke();
    }
  }
  // Arched kiln mouths, glowing
  for (let i = 0; i < 5; i++) {
    const ax = 90 + i * 265, aw = 150, ah = 215, ay = H * 0.72 - ah;
    ctx.fillStyle = '#3a2119';
    ctx.beginPath();
    ctx.moveTo(ax - aw / 2, ay + ah); ctx.lineTo(ax - aw / 2, ay + ah * 0.35);
    ctx.quadraticCurveTo(ax, ay - ah * 0.25, ax + aw / 2, ay + ah * 0.35);
    ctx.lineTo(ax + aw / 2, ay + ah); ctx.closePath(); ctx.fill();
    const flicker = 0.75 + 0.25 * Math.sin(t / 300 + i * 1.7);
    const g = ctx.createRadialGradient(ax, ay + ah * 0.85, 8, ax, ay + ah * 0.8, aw * 0.62);
    g.addColorStop(0, `rgba(255,214,120,${0.95 * flicker})`);
    g.addColorStop(0.45, `rgba(240,110,40,${0.8 * flicker})`);
    g.addColorStop(1, 'rgba(120,40,20,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ax - aw * 0.36, ay + ah); ctx.lineTo(ax - aw * 0.36, ay + ah * 0.45);
    ctx.quadraticCurveTo(ax, ay + ah * 0.02, ax + aw * 0.36, ay + ah * 0.45);
    ctx.lineTo(ax + aw * 0.36, ay + ah); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ax - aw / 2, ay + ah); ctx.lineTo(ax - aw / 2, ay + ah * 0.35);
    ctx.quadraticCurveTo(ax, ay - ah * 0.25, ax + aw / 2, ay + ah * 0.35);
    ctx.lineTo(ax + aw / 2, ay + ah); ctx.stroke();
  }
  // Chimneys with smoke puffs
  ctx.fillStyle = '#33201a';
  for (const cx of [180, 620, 1080]) {
    ctx.fillRect(cx - 16, 0, 32, 74);
    ctx.fillRect(cx - 22, 0, 44, 12);
    for (let p = 0; p < 3; p++) {
      const py = -((t / 40 + p * 33 + cx) % 90);
      ctx.fillStyle = `rgba(230,215,200,${0.16 - p * 0.04})`;
      ctx.beginPath(); ctx.arc(cx + Math.sin(t / 900 + p) * 8, 70 + py, 13 + p * 7, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#33201a';
  }
  // Hanging shard mobiles
  for (let i = 0; i < 9; i++) {
    const mx = 60 + i * 145, sway = Math.sin(t / 1100 + i * 2.1) * 7;
    ctx.strokeStyle = 'rgba(243,226,194,.4)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx + sway, 52 + (i % 3) * 16); ctx.stroke();
    ctx.fillStyle = ['#2e5fa3', '#e8dcc3', '#c96f4a', '#3f7d5a'][i % 4];
    ctx.save(); ctx.translate(mx + sway, 60 + (i % 3) * 16); ctx.rotate(sway * 0.03);
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(9, 9); ctx.lineTo(-9, 9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Clay floor with painted ring
  const floor = ctx.createLinearGradient(0, H * 0.72, 0, H);
  floor.addColorStop(0, '#7a4630'); floor.addColorStop(1, '#4a2a1e');
  ctx.fillStyle = floor; ctx.fillRect(0, H * 0.72, W, H * 0.28);
  ctx.strokeStyle = 'rgba(46,95,163,.55)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(W / 2, H * 0.86, W * 0.42, H * 0.13, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,220,195,.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(W / 2, H * 0.86, W * 0.36, H * 0.105, 0, 0, 7); ctx.stroke();
  if (warm > 0) { ctx.fillStyle = `rgba(255,120,40,${warm})`; ctx.fillRect(0, 0, W, H); }
}

export function drawHero(ctx, x, y, s, t, opts = {}) {
  // y = feet. Cobalt coat, cream apron, bellows in hand, kiln-keeper's hat.
  const bob = Math.sin(t / 420) * 2.2;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(0, 4 - bob, 44, 9, 0, 0, 7); ctx.fill();
  // Legs + boots
  ctx.fillStyle = '#4a3428';
  ctx.fillRect(-19, -46, 14, 42); ctx.fillRect(7, -46, 14, 42);
  ctx.fillStyle = '#2b1c14';
  roundRect(ctx, -24, -8, 22, 9, 3); ctx.fill();
  roundRect(ctx, 4, -8, 22, 9, 3); ctx.fill();
  // Cobalt coat (the eye finds her first)
  const coat = ctx.createLinearGradient(0, -140, 0, -40);
  coat.addColorStop(0, '#3a74c4'); coat.addColorStop(1, '#23497e');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-27, -42); ctx.quadraticCurveTo(-34, -105, -20, -132);
  ctx.lineTo(20, -132); ctx.quadraticCurveTo(34, -105, 27, -42);
  ctx.quadraticCurveTo(0, -32, -27, -42); ctx.fill();
  // Cream apron with glaze splatters
  ctx.fillStyle = '#f0e2c4';
  ctx.beginPath();
  ctx.moveTo(-16, -118); ctx.lineTo(16, -118); ctx.lineTo(20, -48);
  ctx.quadraticCurveTo(0, -40, -20, -48); ctx.closePath(); ctx.fill();
  for (const [dx, dy, col] of [[-8, -92, '#2e5fa3'], [7, -74, '#c14424'], [-3, -58, '#3f7d5a'], [10, -102, '#d99a26']]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(dx, dy, 4.2, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#b89a6a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-16, -118); ctx.lineTo(16, -118); ctx.stroke();
  // Belt + shard pouch
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-24, -112, 48, 8);
  ctx.fillStyle = '#c96f4a'; roundRect(ctx, 12, -106, 15, 17, 4); ctx.fill();
  // Left arm holding a glaze pot
  ctx.strokeStyle = '#2e5fa3'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-22, -124); ctx.quadraticCurveTo(-42, -100, -40, -78); ctx.stroke();
  ctx.fillStyle = '#e8dcc3';
  ctx.beginPath(); ctx.ellipse(-40, -70, 13, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2e5fa3';
  ctx.beginPath(); ctx.ellipse(-40, -80, 11, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7fc4e8';
  ctx.beginPath(); ctx.ellipse(-40, -81, 8, 4, 0, 0, 7); ctx.fill();
  // Right arm + bellows, angled toward the foes
  const pump = opts.pumping ? Math.sin(t / 90) * 5 : 0;
  ctx.strokeStyle = '#2e5fa3'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(22, -124); ctx.quadraticCurveTo(44, -108, 52 + pump, -92); ctx.stroke();
  ctx.save(); ctx.translate(58 + pump, -88); ctx.rotate(-0.5);
  ctx.fillStyle = '#8a5a3a';
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(38, -4); ctx.lineTo(38, 5); ctx.lineTo(0, 15); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c14424';
  ctx.beginPath(); ctx.moveTo(3, -10); ctx.lineTo(35, -2); ctx.lineTo(35, 3); ctx.lineTo(3, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3428'; ctx.fillRect(38, -3, 14, 6);
  ctx.restore();
  // Head, hair, hat
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(0, -148, 19, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3420';
  ctx.beginPath(); ctx.arc(-17, -136, 7, 0, 7); ctx.arc(17, -136, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.arc(-6, -149, 2.4, 0, 7); ctx.arc(7, -149, 2.4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a4a2d'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(1, -141, 6, 0.15, Math.PI - 0.4); ctx.stroke();
  ctx.fillStyle = 'rgba(217,79,48,.5)';
  ctx.beginPath(); ctx.arc(-12, -142, 4.5, 0, 7); ctx.arc(14, -142, 4.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#c14424';
  ctx.beginPath(); ctx.ellipse(0, -163, 27, 7, 0, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-17, -163); ctx.quadraticCurveTo(-14, -190, 0, -192);
  ctx.quadraticCurveTo(15, -190, 17, -163); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb03a'; ctx.fillRect(-17, -168, 34, 5);
  ctx.restore();
}

function glazePattern(ctx, color, w, h) {
  ctx.strokeStyle = color; ctx.lineWidth = 3.4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    for (let x = -w; x <= w; x += 8) {
      const yy = i * h * 0.42 + Math.sin(x / 13) * 5;
      x === -w ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-w + i * w / 2, -h * 0.72, 3.6, 0, 7); ctx.fill(); }
}
export function drawEnemy(ctx, e, x, y, s, t) {
  // y = feet. Big clay bodies, painted glaze, cracks as HP falls.
  const bob = Math.sin(t / 520 + x) * 2.4;
  const flash = t - (e.flashAt || 0) < 160;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.38)';
  ctx.beginPath(); ctx.ellipse(0, 5 - bob, 52, 10, 0, 0, 7); ctx.fill();
  const body = flash ? '#fff3c4' : e.body;
  const shape = e.shape;
  const bw = shape === 'kiln' ? 86 : shape === 'matron' ? 66 : shape === 'shard' ? 34 : shape === 'jar' ? 40 : shape === 'amphora' ? 47 : shape === 'imp' ? 44 : 52;
  const bh = shape === 'kiln' ? 150 : shape === 'matron' ? 118 : shape === 'shard' ? 62 : shape === 'hound' ? 74 : 104;
  // Stubby arms
  ctx.strokeStyle = body; ctx.lineWidth = 15; ctx.lineCap = 'round';
  const wave = Math.sin(t / 380 + x * 0.1) * 7;
  ctx.beginPath(); ctx.moveTo(-bw * 0.8, -bh * 0.62); ctx.quadraticCurveTo(-bw * 1.15, -bh * 0.4, -bw * 1.05, -bh * 0.2 + wave); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bw * 0.8, -bh * 0.62); ctx.quadraticCurveTo(bw * 1.15, -bh * 0.42, bw * 1.05, -bh * 0.24 - wave); ctx.stroke();
  // Body by vessel shape
  ctx.fillStyle = body;
  ctx.beginPath();
  if (shape === 'kiln') {
    ctx.moveTo(-bw, 0); ctx.lineTo(-bw, -bh * 0.45);
    ctx.quadraticCurveTo(0, -bh * 1.18, bw, -bh * 0.45);
    ctx.lineTo(bw, 0); ctx.closePath();
  } else if (shape === 'shard') {
    ctx.moveTo(0, -bh); ctx.lineTo(bw, -bh * 0.25); ctx.lineTo(bw * 0.55, 0);
    ctx.lineTo(-bw * 0.55, 0); ctx.lineTo(-bw, -bh * 0.3); ctx.closePath();
  } else if (shape === 'hound') {
    ctx.ellipse(0, -bh * 0.45, bw, bh * 0.48, 0, 0, 7);
  } else if (shape === 'coil') {
    for (let i = 0; i < 3; i++) { ctx.moveTo(bw * (0.95 - i * 0.2), -i * bh * 0.3 - bh * 0.18); ctx.ellipse(0, -i * bh * 0.3 - bh * 0.18, bw * (0.95 - i * 0.2), bh * 0.2, 0, 0, 7); }
  } else if (shape === 'jar' || shape === 'amphora') {
    ctx.moveTo(-bw * 0.42, -bh); ctx.lineTo(bw * 0.42, -bh);
    ctx.quadraticCurveTo(bw, -bh * 0.72, bw * 0.92, -bh * 0.38);
    ctx.quadraticCurveTo(bw * 0.8, 0, 0, 0);
    ctx.quadraticCurveTo(-bw * 0.8, 0, -bw * 0.92, -bh * 0.38);
    ctx.quadraticCurveTo(-bw, -bh * 0.72, -bw * 0.42, -bh);
  } else { // mug, plate, imp, matron: round pot bellies
    ctx.ellipse(0, -bh * 0.48, bw, bh * 0.52, 0, 0, 7);
  }
  ctx.fill();
  // Glaze pattern band
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, -bh * 0.48, bw * 0.96, bh * 0.5, 0, 0, 7); ctx.clip();
  ctx.translate(0, -bh * 0.48);
  glazePattern(ctx, e.glazeColor, bw * 0.9, bh * 0.34);
  ctx.restore();
  if (shape === 'coil') { // stacked clay rings
    ctx.strokeStyle = 'rgba(36,22,16,.45)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(0, -i * bh * 0.3 - bh * 0.18, bw * (0.95 - i * 0.2), bh * 0.2, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    }
  }
  if (shape === 'matron') { // lid knob
    ctx.fillStyle = e.glazeColor;
    ctx.beginPath(); ctx.arc(0, -bh * 1.02, 13, 0, 7); ctx.fill();
    ctx.fillRect(-bw * 0.5, -bh * 0.98, bw, 9);
  }
  if (shape === 'mug') { // handle
    ctx.strokeStyle = body; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(bw * 1.02, -bh * 0.55, bh * 0.26, -1.2, 1.2); ctx.stroke();
  }
  if (shape === 'plate') { // rim ring
    ctx.strokeStyle = e.glazeColor; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, -bh * 0.48, bw * 0.78, bh * 0.4, 0, 0, 7); ctx.stroke();
  }
  if (shape === 'kiln') { // fire mouth + chimney crown
    const flicker = 0.8 + 0.2 * Math.sin(t / 240);
    const g = ctx.createRadialGradient(0, -bh * 0.3, 6, 0, -bh * 0.32, bw * 0.75);
    g.addColorStop(0, `rgba(255,230,150,${flicker})`);
    g.addColorStop(0.5, 'rgba(240,110,40,.9)');
    g.addColorStop(1, 'rgba(120,40,20,.15)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-bw * 0.42, -6); ctx.lineTo(-bw * 0.42, -bh * 0.34);
    ctx.quadraticCurveTo(0, -bh * 0.62, bw * 0.42, -bh * 0.34);
    ctx.lineTo(bw * 0.42, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33201a';
    ctx.fillRect(-bw * 0.34, -bh * 1.22, bw * 0.24, bh * 0.3);
    ctx.fillRect(bw * 0.1, -bh * 1.3, bw * 0.24, bh * 0.38);
    ctx.fillStyle = 'rgba(230,215,200,.35)';
    ctx.beginPath(); ctx.arc(-bw * 0.22, -bh * 1.32 - Math.sin(t / 500) * 4, 13, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(bw * 0.22, -bh * 1.42 - Math.cos(t / 600) * 4, 16, 0, 7); ctx.fill();
  }
  if (shape === 'imp') { // horns
    ctx.fillStyle = '#33241a';
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(d * bw * 0.4, -bh * 0.92); ctx.lineTo(d * bw * 0.72, -bh * 1.18); ctx.lineTo(d * bw * 0.18, -bh * 0.98);
      ctx.closePath(); ctx.fill();
    }
  }
  if (shape === 'hound') { // snout + ears
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(-bw * 0.95, -bh * 0.52, bw * 0.42, bh * 0.26, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-bw * 0.5, -bh * 0.85); ctx.lineTo(-bw * 0.28, -bh * 1.12); ctx.lineTo(-bw * 0.08, -bh * 0.82); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33241a';
    ctx.beginPath(); ctx.arc(-bw * 1.28, -bh * 0.56, 6, 0, 7); ctx.fill();
  }
  // Eyes + mouth (angry kiln folk)
  const ey = shape === 'kiln' ? -bh * 0.78 : -bh * 0.66;
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath(); ctx.ellipse(-bw * 0.3, ey, 10, 12, 0, 0, 7); ctx.ellipse(bw * 0.3, ey, 10, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#241610';
  ctx.beginPath(); ctx.arc(-bw * 0.34, ey + 1, 4.6, 0, 7); ctx.arc(bw * 0.26, ey + 1, 4.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-bw * 0.44, ey - 16); ctx.lineTo(-bw * 0.18, ey - 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bw * 0.44, ey - 16); ctx.lineTo(bw * 0.18, ey - 10); ctx.stroke();
  if (shape !== 'kiln') {
    ctx.beginPath(); ctx.arc(0, ey + bh * 0.2, bw * 0.2, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  // Cracks deepen as HP falls
  const frac = e.hp / e.maxHp;
  if (frac < 0.72) {
    ctx.strokeStyle = 'rgba(36,22,16,.75)'; ctx.lineWidth = 2.2;
    const cracks = frac < 0.35 ? 4 : 2;
    for (let i = 0; i < cracks; i++) {
      let cx = -bw * 0.5 + i * bw * 0.34, cy = -bh * 0.85;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let j = 0; j < 4; j++) { cx += (i % 2 ? -7 : 9); cy += bh * 0.13; ctx.lineTo(cx, cy); }
      ctx.stroke();
    }
  }
  // Wet glaze sheen
  if (e.glaze > 0) {
    ctx.fillStyle = 'rgba(127,196,232,.26)';
    ctx.beginPath(); ctx.ellipse(0, -bh * 0.48, bw * 0.9, bh * 0.48, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.65)';
    ctx.beginPath(); ctx.ellipse(-bw * 0.42, -bh * 0.72, bw * 0.16, bh * 0.2, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(127,196,232,.85)';
    for (const dx of [-0.5, 0.1, 0.55]) {
      ctx.beginPath(); ctx.ellipse(bw * dx, -bh * 0.06, 4.5, 9 + Math.sin(t / 300 + dx * 9) * 2.5, 0, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
  return { w: bw * 2 * s, h: bh * s, top: y - bh * s };
}
