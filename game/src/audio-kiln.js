// Kiln sounds, synthesized with WebAudio: bellows whoosh, ceramic crack,
// glaze chime, deep kiln thump. No audio assets, works offline.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
function noise(dur, gain = 0.1, freq = 800) {
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}
export const sfx = {
  card: () => noise(0.12, 0.06, 1600),
  fire: () => { noise(0.3, 0.12, 500); tone(160, 0.25, 'sawtooth', 0.05, 70); },
  crack: () => { noise(0.08, 0.16, 3200); tone(900, 0.1, 'triangle', 0.08, 300); },
  glaze: () => { tone(1180, 0.35, 'sine', 0.1); tone(1770, 0.3, 'sine', 0.06); },
  shell: () => tone(320, 0.18, 'triangle', 0.1, 240),
  hurt: () => tone(110, 0.3, 'sawtooth', 0.12, 55),
  endTurn: () => noise(0.2, 0.07, 700),
  reward: () => { tone(660, 0.2, 'sine', 0.09); setTimeout(() => tone(990, 0.3, 'sine', 0.09), 120); },
  boss: () => { tone(65, 0.9, 'sawtooth', 0.16, 48); noise(0.7, 0.1, 220); },
};
