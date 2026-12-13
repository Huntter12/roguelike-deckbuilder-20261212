// The kiln-city scenery and its clay inhabitants, drawn in code: brick
// arches with glowing kiln mouths, hanging shard mobiles, the cobalt-coated
// kiln-keeper with her bellows, and golems with painted glaze patterns.
import { roundRect } from './card-hand.js';

export function drawBackdrop(ctx, W, H, t, warm = 0) {
  // Layered kiln-city at firing hour: warm sky glow, rooftop silhouettes,
  // brick arches with lit kiln mouths, lantern strings and pennant
  // banners overhead, a clay floor that reflects the firelight.
  // Deep indigo firing-night: the backdrop goes dark and cold so the
  // warm clay subjects and cobalt glaze pop at first glance.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0e1226'); sky.addColorStop(0.45, '#1d2440');
  sky.addColorStop(0.75, '#33243a'); sky.addColorStop(1, '#241820');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // Great kiln glow low on the horizon, behind everything
  const glow = ctx.createRadialGradient(W * 0.62, H * 0.72, 40, W * 0.62, H * 0.72, W * 0.55);
  glow.addColorStop(0, 'rgba(255,190,90,.50)');
  glow.addColorStop(0.5, 'rgba(240,120,50,.22)');
  glow.addColorStop(1, 'rgba(240,120,50,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  // Distant rooftops + chimneys with lit windows
  ctx.fillStyle = 'rgba(16,18,36,.92)';
  const roofs = [[0, 150, 190], [170, 118, 230], [385, 158, 200], [570, 108, 250], [805, 146, 210], [1000, 116, 280]];
  for (const [rx, ry, rw] of roofs) {
    ctx.beginPath();
    ctx.moveTo(rx, H * 0.72); ctx.lineTo(rx, ry + 34);
    ctx.lineTo(rx + rw * 0.5, ry); ctx.lineTo(rx + rw, ry + 34);
    ctx.lineTo(rx + rw, H * 0.72); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,205,110,.9)';
  for (let i = 0; i < 26; i++) {
    const wx = (i * 173 + 41) % W, wy = 150 + ((i * 97) % 150);
    if (Math.sin(i * 12.9898) > -0.2) ctx.fillRect(wx, wy, 7, 10);
  }
  for (const cx of [180, 620, 1080]) {
    ctx.fillStyle = '#33201a';
    ctx.fillRect(cx - 16, 0, 32, 74);
    ctx.fillRect(cx - 22, 0, 44, 12);
    for (let p = 0; p < 3; p++) {
      const py = -((t / 40 + p * 33 + cx) % 90);
      ctx.fillStyle = `rgba(230,215,200,${0.16 - p * 0.04})`;
      ctx.beginPath(); ctx.arc(cx + Math.sin(t / 900 + p) * 8, 70 + py, 13 + p * 7, 0, 7); ctx.fill();
    }
  }
  // Brick courses over the nearer wall
  ctx.strokeStyle = 'rgba(0,0,0,.07)'; ctx.lineWidth = 1;
  for (let y = 18; y < H * 0.72; y += 22) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = (y % 44 === 18 ? 30 : 70); x < W; x += 84) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 22); ctx.stroke();
    }
  }
  // Arched kiln mouths, glowing, with clay pots silhouetted inside
  for (let i = 0; i < 5; i++) {
    const ax = 90 + i * 265, aw = 150, ah = 215, ay = H * 0.72 - ah;
    ctx.fillStyle = '#1c1626';
    ctx.beginPath();
    ctx.moveTo(ax - aw / 2, ay + ah); ctx.lineTo(ax - aw / 2, ay + ah * 0.35);
    ctx.quadraticCurveTo(ax, ay - ah * 0.25, ax + aw / 2, ay + ah * 0.35);
    ctx.lineTo(ax + aw / 2, ay + ah); ctx.closePath(); ctx.fill();
    const flicker = 0.75 + 0.25 * Math.sin(t / 300 + i * 1.7);
    const g = ctx.createRadialGradient(ax, ay + ah * 0.85, 8, ax, ay + ah * 0.8, aw * 0.62);
    g.addColorStop(0, `rgba(255,224,140,${0.98 * flicker})`);
    g.addColorStop(0.45, `rgba(245,125,45,${0.85 * flicker})`);
    g.addColorStop(1, 'rgba(120,40,20,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ax - aw * 0.36, ay + ah); ctx.lineTo(ax - aw * 0.36, ay + ah * 0.45);
    ctx.quadraticCurveTo(ax, ay + ah * 0.02, ax + aw * 0.36, ay + ah * 0.45);
    ctx.lineTo(ax + aw * 0.36, ay + ah); ctx.closePath(); ctx.fill();
    // Pots firing inside the mouth
    ctx.fillStyle = 'rgba(58,30,20,.88)';
    for (const [dx, pw, ph] of [[-26, 17, 30], [2, 21, 40], [28, 15, 25]]) {
      ctx.beginPath();
      ctx.ellipse(ax + dx, ay + ah - ph * 0.42, pw * 0.62, ph * 0.5, 0, 0, 7);
      ctx.fill();
      ctx.fillRect(ax + dx - pw * 0.3, ay + ah - ph, pw * 0.6, 7);
    }
    ctx.strokeStyle = '#a8734a'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ax - aw / 2, ay + ah); ctx.lineTo(ax - aw / 2, ay + ah * 0.35);
    ctx.quadraticCurveTo(ax, ay - ah * 0.25, ax + aw / 2, ay + ah * 0.35);
    ctx.lineTo(ax + aw / 2, ay + ah); ctx.stroke();
    // Keystone
    ctx.fillStyle = '#c99a5a';
    ctx.save(); ctx.translate(ax, ay - ah * 0.1); ctx.rotate(0.0);
    ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(11, -8); ctx.lineTo(7, 12); ctx.lineTo(-7, 12); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // THE LEDGER MOON — the signature of the kiln-city: one enormous open
  // ledger page hung over the rooftops, ruled lines and red margin and
  // all, its cobalt-and-gold rings framing whoever stands before it.
  {
    const mx = W * 0.70, my = H * 0.44, mr = 196;
    const mg = ctx.createRadialGradient(mx - 50, my - 60, 30, mx, my, mr);
    mg.addColorStop(0, 'rgba(240,226,190,.96)');
    mg.addColorStop(0.62, 'rgba(216,196,152,.92)');
    mg.addColorStop(0.88, 'rgba(70,110,160,.88)');
    mg.addColorStop(1, 'rgba(38,70,120,.9)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(mx, my, mr - 4, 0, 7); ctx.clip();
    ctx.strokeStyle = 'rgba(70,90,140,.5)'; ctx.lineWidth = 2;
    for (let ly = my - mr + 34; ly < my + mr; ly += 27) {
      ctx.beginPath(); ctx.moveTo(mx - mr, ly); ctx.lineTo(mx + mr, ly); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(190,60,40,.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mx - mr * 0.62, my - mr); ctx.lineTo(mx - mr * 0.62, my + mr); ctx.stroke();
    // Ink entries: short dark strokes in the ruled rows, a page mid-use.
    ctx.strokeStyle = 'rgba(36,44,80,.42)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const ly = my - mr + 52 + (i % 13) * 27;
      const lx = mx - mr * 0.5 + ((i * 137) % 210);
      ctx.beginPath(); ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(lx + 22, ly - 5, lx + 44 + (i % 4) * 12, ly);
      ctx.stroke();
    }
    // A cobalt glaze seal stamped on the page.
    ctx.fillStyle = 'rgba(37,99,201,.88)';
    ctx.beginPath(); ctx.arc(mx + mr * 0.52, my + mr * 0.48, 30, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(240,226,190,.95)';
    ctx.beginPath(); ctx.arc(mx + mr * 0.52, my + mr * 0.48, 17, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(37,99,201,.95)';
    ctx.beginPath(); ctx.arc(mx + mr * 0.52, my + mr * 0.48, 9, 0, 7); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = '#d99a26';
    ctx.beginPath(); ctx.arc(mx, my, mr + 3, 0, 7); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(127,196,232,.85)';
    ctx.beginPath(); ctx.arc(mx, my, mr + 13, 0, 7); ctx.stroke();
  }
  // Pennant banners strung across the street
  for (const [y0, sag] of [[64, 22]]) {
    ctx.strokeStyle = 'rgba(243,226,194,.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-10, y0);
    ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 10, y0 - 8); ctx.stroke();
    for (let i = 0; i < 16; i++) {
      const u = (i + 0.5) / 16;
      const px = -10 + u * (W + 20);
      const py = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * (y0 + sag * 2) + u * u * (y0 - 8);
      const sway = Math.sin(t / 700 + i * 1.3) * 2.5;
      ctx.fillStyle = ['rgba(46,95,163,.55)', 'rgba(193,68,36,.55)', 'rgba(217,154,38,.55)', 'rgba(63,125,90,.55)', 'rgba(232,220,195,.5)'][i % 5];
      ctx.beginPath();
      ctx.moveTo(px - 13, py); ctx.lineTo(px + 13, py);
      ctx.lineTo(px + sway, py + 24); ctx.closePath(); ctx.fill();
    }
  }
  // Hanging lanterns, warm orbs on strings
  for (let i = 0; i < 5; i++) {
    const mx = 140 + i * 250, sway = Math.sin(t / 1100 + i * 2.1) * 6;
    const ly = 92 + (i % 3) * 22;
    ctx.strokeStyle = 'rgba(243,226,194,.5)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx + sway, ly - 16); ctx.stroke();
    const lg = ctx.createRadialGradient(mx + sway, ly, 2, mx + sway, ly, 34);
    lg.addColorStop(0, 'rgba(255,230,160,.95)');
    lg.addColorStop(0.35, 'rgba(255,176,58,.55)');
    lg.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(mx + sway, ly, 34, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb03a';
    ctx.beginPath(); ctx.ellipse(mx + sway, ly, 11, 14, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a4a2d'; ctx.lineWidth = 1.6;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath(); ctx.ellipse(mx + sway + dx * 0.4, ly, 4, 14, 0, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = '#5a3420';
    ctx.fillRect(mx + sway - 6, ly - 18, 12, 5);
    ctx.fillRect(mx + sway - 6, ly + 13, 12, 5);
  }
  // Clay floor with painted ring and firelight reflections
  const floor = ctx.createLinearGradient(0, H * 0.72, 0, H);
  floor.addColorStop(0, '#3d4a4a'); floor.addColorStop(0.4, '#2c383c'); floor.addColorStop(1, '#171e24');
  ctx.fillStyle = floor; ctx.fillRect(0, H * 0.72, W, H * 0.28);
  // A diagonal river of wet cobalt glaze cuts the floor, still shining.
  ctx.save();
  ctx.beginPath(); ctx.rect(0, H * 0.72, W, H * 0.28); ctx.clip();
  const river = ctx.createLinearGradient(0, H * 0.72, W, H);
  river.addColorStop(0, 'rgba(37,99,201,.55)');
  river.addColorStop(0.5, 'rgba(32,150,170,.5)');
  river.addColorStop(1, 'rgba(37,99,201,.55)');
  ctx.fillStyle = river;
  ctx.beginPath();
  ctx.moveTo(-40, H * 0.98); ctx.quadraticCurveTo(W * 0.45, H * 0.74, W + 40, H * 0.88);
  ctx.lineTo(W + 40, H * 1.02); ctx.quadraticCurveTo(W * 0.45, H * 0.9, -40, H * 1.12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(190,230,250,.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-40, H * 0.98); ctx.quadraticCurveTo(W * 0.45, H * 0.74, W + 40, H * 0.88);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const ax = 90 + i * 265;
    const rg = ctx.createLinearGradient(0, H * 0.72, 0, H);
    rg.addColorStop(0, 'rgba(255,180,80,.34)');
    rg.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(ax - 46, H * 0.72); ctx.lineTo(ax + 46, H * 0.72);
    ctx.lineTo(ax + 74, H); ctx.lineTo(ax - 74, H); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(46,95,163,.6)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(W / 2, H * 0.86, W * 0.42, H * 0.13, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,217,138,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(W / 2, H * 0.86, W * 0.36, H * 0.105, 0, 0, 7); ctx.stroke();
  // Foreground props: stacked pots and a shard pile at the edges
  for (const [px, flip] of [[36, 1], [1244, -1]]) {
    ctx.fillStyle = '#8a5138';
    ctx.beginPath(); ctx.ellipse(px, H - 26, 30, 34, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a86440';
    ctx.beginPath(); ctx.ellipse(px - 8 * flip, H - 40, 16, 20, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2e5fa3';
    ctx.beginPath(); ctx.ellipse(px, H - 52, 20, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c96f4a';
    ctx.beginPath(); ctx.ellipse(px + 26 * flip, H - 14, 18, 15, 0, 0, 7); ctx.fill();
  }
  // Rising embers
  ctx.fillStyle = 'rgba(255,190,90,.55)';
  for (let i = 0; i < 12; i++) {
    const ex = (i * 211 + ((t / 28 + i * 37) % 60)) % W;
    const ey = H * 0.72 - ((t / 22 + i * 53) % 190);
    ctx.beginPath(); ctx.arc(ex, ey, 1.6 + (i % 3) * 0.7, 0, 7); ctx.fill();
  }
  if (warm > 0) { ctx.fillStyle = `rgba(255,120,40,${warm})`; ctx.fillRect(0, 0, W, H); }
}

export function drawHero(ctx, x, y, s, t, opts = {}) {
  // y = feet. Cobalt coat, cream apron, bellows in hand, kiln-keeper's hat.
  const bob = Math.sin(t / 420) * 2.2;
  // Cobalt rim halo: Mira is the brightest cold shape in the frame.
  const halo = ctx.createRadialGradient(x, y - 105 * s, 10, x, y - 105 * s, 125 * s);
  halo.addColorStop(0, 'rgba(90,160,240,.34)');
  halo.addColorStop(1, 'rgba(90,160,240,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(x, y - 105 * s, 125 * s, 0, 7); ctx.fill();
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
  // Coat shading, gold trim and a flowing ember scarf: she reads as the
  // hero at thumbnail size, not as one more clay pot.
  ctx.fillStyle = 'rgba(16,32,64,.35)';
  ctx.beginPath();
  ctx.moveTo(8, -132); ctx.lineTo(20, -132);
  ctx.quadraticCurveTo(34, -105, 27, -42);
  ctx.quadraticCurveTo(16, -36, 8, -40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-27, -42); ctx.quadraticCurveTo(0, -32, 27, -42); ctx.stroke();
  const scarfWave = Math.sin(t / 380) * 5;
  ctx.fillStyle = '#c14424';
  ctx.beginPath();
  ctx.moveTo(-14, -128);
  ctx.quadraticCurveTo(-52, -118 + scarfWave, -66, -92 + scarfWave * 1.6);
  ctx.quadraticCurveTo(-44, -96, -30, -106);
  ctx.quadraticCurveTo(-20, -114, -8, -118);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e86a2a';
  ctx.beginPath(); ctx.ellipse(0, -126, 17, 8, 0, 0, 7); ctx.fill();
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
  if (opts.pumping) { // flame puff from the bellows nozzle
    ctx.fillStyle = 'rgba(255,150,50,.92)';
    ctx.beginPath();
    ctx.moveTo(52, 0); ctx.quadraticCurveTo(68, -7, 82, 0);
    ctx.quadraticCurveTo(68, 7, 52, 0); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.ellipse(62, 0, 8, 3.4, 0, 0, 7); ctx.fill();
  }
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
  // Kiln goggles pushed up on the hat, strap and brass rims
  ctx.strokeStyle = '#4a3428'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-18, -176); ctx.quadraticCurveTo(0, -184, 18, -176); ctx.stroke();
  for (const dx of [-9, 9]) {
    ctx.fillStyle = 'rgba(127,196,232,.85)';
    ctx.beginPath(); ctx.arc(dx, -178, 7.5, 0, 7); ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#d99a26';
    ctx.beginPath(); ctx.arc(dx, -178, 7.5, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath(); ctx.arc(dx - 2.5, -181, 2.2, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return `rgb(${r},${g},${b})`;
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
  // Phase-2 / elite aura: a breathing ring of fire behind the body
  if (e.phase2 || e.elite) {
    const auraR = (shape === 'kiln' ? 128 : 92) + Math.sin(t / 260) * 6;
    const ag = ctx.createRadialGradient(0, -70, 10, 0, -70, auraR);
    ag.addColorStop(0, e.phase2 ? 'rgba(255,120,40,.42)' : 'rgba(217,79,120,.30)');
    ag.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(0, -70, auraR, 0, 7); ctx.fill();
  }
  const bw = shape === 'kiln' ? 86 : shape === 'matron' ? 66 : shape === 'shard' ? 34 : shape === 'jar' ? 40 : shape === 'amphora' ? 47 : shape === 'imp' ? 44 : 52;
  const bh = shape === 'kiln' ? 150 : shape === 'matron' ? 118 : shape === 'shard' ? 62 : shape === 'hound' ? 74 : 104;
  // Stubby arms
  ctx.strokeStyle = body; ctx.lineWidth = 15; ctx.lineCap = 'round';
  const wave = Math.sin(t / 380 + x * 0.1) * 7;
  ctx.beginPath(); ctx.moveTo(-bw * 0.8, -bh * 0.62); ctx.quadraticCurveTo(-bw * 1.15, -bh * 0.4, -bw * 1.05, -bh * 0.2 + wave); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bw * 0.8, -bh * 0.62); ctx.quadraticCurveTo(bw * 1.15, -bh * 0.42, bw * 1.05, -bh * 0.24 - wave); ctx.stroke();
  // Body by vessel shape, lit from the kiln mouths: bright shoulder,
  // deep clay shadow at the base, a dark fired outline.
  const bodyGrad = ctx.createLinearGradient(-bw, -bh, bw * 0.6, 0);
  bodyGrad.addColorStop(0, flash ? '#fff8e0' : shade(e.body, 1.28));
  bodyGrad.addColorStop(0.55, body);
  bodyGrad.addColorStop(1, flash ? '#ffe9b0' : shade(e.body, 0.62));
  ctx.fillStyle = bodyGrad;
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
  ctx.shadowColor = e.glazeColor; ctx.shadowBlur = 16;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3.6; ctx.strokeStyle = 'rgba(20,14,10,.7)';
  ctx.stroke();
  // Gold rim light along the lit shoulder, teal bounce on the shade side.
  ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(255,205,110,.9)';
  ctx.beginPath(); ctx.ellipse(0, -bh * 0.48, bw * 0.99, bh * 0.51, 0, -2.5, -0.7); ctx.stroke();
  ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(90,200,210,.65)';
  ctx.beginPath(); ctx.ellipse(0, -bh * 0.48, bw * 0.99, bh * 0.51, 0, 0.5, 1.7); ctx.stroke();
  // Specular shoulder highlight
  ctx.fillStyle = 'rgba(255,240,210,.18)';
  ctx.beginPath(); ctx.ellipse(-bw * 0.42, -bh * 0.78, bw * 0.2, bh * 0.13, 0.6, 0, 7); ctx.fill();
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
    ctx.moveTo(-bw * 0.55, -4); ctx.lineTo(-bw * 0.55, -bh * 0.4);
    ctx.quadraticCurveTo(0, -bh * 0.78, bw * 0.55, -bh * 0.4);
    ctx.lineTo(bw * 0.55, -4); ctx.closePath(); ctx.fill();
    // White-hot throat core, and clay teeth around the mouth: the First
    // Kiln does not have a door, it has a maw.
    ctx.fillStyle = 'rgba(255,248,220,.95)';
    ctx.beginPath(); ctx.ellipse(0, -bh * 0.2, bw * 0.3, bh * 0.17, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#241610';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * bw * 0.2 - 8, -bh * 0.52 + Math.abs(i) * bh * 0.035);
      ctx.lineTo(i * bw * 0.2 + 8, -bh * 0.52 + Math.abs(i) * bh * 0.035);
      ctx.lineTo(i * bw * 0.2, -bh * 0.4 + Math.abs(i) * bh * 0.035);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(i * bw * 0.2 - 8, -4);
      ctx.lineTo(i * bw * 0.2 + 8, -4);
      ctx.lineTo(i * bw * 0.2, -bh * 0.11);
      ctx.closePath(); ctx.fill();
    }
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
  // Affix tells, readable before a card is committed
  if (e.affix === 'armored') { // riveted iron bands
    for (const fy of [0.3, 0.55]) {
      ctx.strokeStyle = '#5a6b7a'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.ellipse(0, -bh * fy, bw * 0.94, bh * 0.16, 0, 0.12, Math.PI - 0.12); ctx.stroke();
      ctx.fillStyle = '#d8e2ea';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.arc(i * bw * 0.36, -bh * fy + bh * 0.13, 3, 0, 7); ctx.fill();
      }
    }
  } else if (e.affix === 'spiky') { // shard spikes around the rim
    ctx.fillStyle = '#e8dcc3';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      const sx = Math.cos(a) * bw * 0.92, sy = -bh * 0.48 - Math.sin(a) * bh * 0.48;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(-a + Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(7, 4); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  } else if (e.affix === 'volatile') { // glowing core about to burst
    const pulse = 0.75 + 0.25 * Math.sin(t / 180);
    const cg = ctx.createRadialGradient(0, -bh * 0.42, 2, 0, -bh * 0.42, bw * 0.62);
    cg.addColorStop(0, `rgba(255,240,180,${pulse})`);
    cg.addColorStop(0.4, `rgba(255,110,40,${0.75 * pulse})`);
    cg.addColorStop(1, 'rgba(200,50,20,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(0, -bh * 0.42, bw * 0.62, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,176,58,.95)'; ctx.lineWidth = 2.6;
    for (const a of [0.4, 1.5, 2.6, 3.8, 5.1]) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * bw * 0.18, -bh * 0.42 + Math.sin(a) * bh * 0.14);
      ctx.lineTo(Math.cos(a) * bw * 0.55, -bh * 0.42 + Math.sin(a) * bh * 0.3);
      ctx.stroke();
    }
  }
  // Elite / boss crown
  if (e.elite || shape === 'kiln') {
    const cy = shape === 'kiln' ? -bh * 1.16 : -bh * 1.1;
    ctx.fillStyle = '#d99a26';
    ctx.beginPath();
    ctx.moveTo(-24, cy + 12); ctx.lineTo(-24, cy - 8); ctx.lineTo(-12, cy + 3);
    ctx.lineTo(0, cy - 15); ctx.lineTo(12, cy + 3); ctx.lineTo(24, cy - 8);
    ctx.lineTo(24, cy + 12); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = '#8a5a14'; ctx.stroke();
    ctx.fillStyle = '#c14424';
    ctx.beginPath(); ctx.arc(0, cy + 5, 4.5, 0, 7); ctx.fill();
  }
  // Eyes + mouth (angry kiln folk)
  const ey = shape === 'kiln' ? -bh * 0.78 : -bh * 0.66;
  const eyeR = Math.max(10, bw * 0.2);
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath(); ctx.ellipse(-bw * 0.3, ey, eyeR, eyeR * 1.2, 0, 0, 7); ctx.ellipse(bw * 0.3, ey, eyeR, eyeR * 1.2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = shape === 'kiln' ? '#e02a1a' : '#241610';
  ctx.beginPath(); ctx.arc(-bw * 0.34, ey + 1, eyeR * 0.46, 0, 7); ctx.arc(bw * 0.26, ey + 1, eyeR * 0.46, 0, 7); ctx.fill();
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
    ctx.fillStyle = 'rgba(127,196,232,.16)';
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
