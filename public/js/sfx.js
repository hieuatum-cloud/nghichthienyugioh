// Âm thanh tổng hợp bằng WebAudio, không dùng file nhạc.
let ctx = null, out = null, on = localStorage.getItem('nt.mute') !== '1';
export const soundOn = () => on;
export function toggleSound() { on = !on; localStorage.setItem('nt.mute', on ? '0' : '1'); if (on) { unlock(); sfx.click(); } return on; }
export function unlock() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); const k = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(k); k.connect(ctx.destination); }
  if (ctx.state === 'suspended') ctx.resume();
}
const ok = () => on && ctx && ctx.state === 'running';
function tone(f, t = 0, d = 0.2, { type = 'sine', v = 0.3, to, a = 0.005 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + a); g.gain.exponentialRampToValueAtTime(0.0008, s + d);
  o.connect(g); g.connect(out); o.start(s); o.stop(s + d + 0.02);
}
let nb = null;
function noise(t = 0, d = 0.2, { v = 0.3, f = 1200, to, q = 0.8, type = 'bandpass' } = {}) {
  if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), s = ctx.currentTime + t;
  n.buffer = nb; n.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, s); if (to) b.frequency.exponentialRampToValueAtTime(to, s + d);
  g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(0.0008, s + d); n.connect(b); b.connect(g); g.connect(out); n.start(s, Math.random()); n.stop(s + d + 0.02);
}
const pluck = (f, t, v = 0.2) => { tone(f, t, 0.7, { type: 'triangle', v }); tone(f * 2, t, 0.35, { v: v * 0.35 }); };
const gong = (f, t = 0, v = 0.35, d = 2.4) => { for (const [m, k] of [[1, 1], [1.48, 0.5], [2.09, 0.4], [2.74, 0.25], [3.9, 0.12]]) tone(f * m, t, d / Math.sqrt(m), { v: v * k }); noise(t, 0.12, { v: v * 0.5, f: f * 8 }); };
const drum = (t = 0, v = 0.6, f = 110) => { tone(f, t, 0.35, { to: f * 0.42, v }); noise(t, 0.05, { v: v * 0.35, f: 900 }); };
// giọng triệu hồi riêng của 10 trùm
const BOSS = {
  oly: () => { noise(0, 0.09, { v: 0.9, f: 5000, q: 0.3 }); noise(0.05, 1.6, { v: 0.6, f: 900, to: 60, q: 0.4 }); [196, 247, 294, 392].forEach((f, i) => tone(f, 0.35 + i * 0.05, 1.4, { type: 'sawtooth', v: 0.09 })); },
  tc: () => { [0, 0.1, 0.2, 0.28, 0.35, 0.41].forEach((t) => noise(t, 0.05, { v: 0.4, f: 2400, q: 3 })); gong(330, 0.5, 0.35); [523, 587, 659, 784, 880].forEach((f, i) => pluck(f, 0.55 + i * 0.07, 0.16)); },
  lh: () => { [0, 0.28, 0.56, 0.7, 0.84].forEach((t, i) => drum(t, 0.6, i > 2 ? 150 : 100)); gong(147, 0.98, 0.4, 2.8); },
  bq: () => { [311, 293, 233, 196].forEach((f, i) => tone(f, i * 0.22, 0.9, { type: 'triangle', v: 0.2, to: f * 0.97 })); noise(0, 1.6, { v: 0.16, f: 400, to: 1800, q: 6 }); },
  th: () => { gong(98, 0, 0.5, 3); [294, 330, 392, 440, 587].forEach((f, i) => pluck(f, 0.5 + i * 0.09, 0.2)); },
  dv: () => { [0, 0.16, 0.32, 0.4, 0.48, 0.64].forEach((t) => drum(t, 0.7, 90)); [220, 262, 330].forEach((f) => tone(f, 0.75, 1.3, { type: 'sawtooth', v: 0.1 })); },
  vm: () => { [392, 392, 392, 523, 659, 784].forEach((f, i) => tone(f, [0, 0.13, 0.26, 0.39, 0.62, 0.85][i], i > 2 ? 0.55 : 0.13, { type: 'sawtooth', v: 0.13 })); drum(1.1, 0.5); },
  tt: () => { [0, 0.5, 1].forEach((t) => { tone(880, t, 0.06, { type: 'square', v: 0.07 }); tone(660, t + 0.25, 0.06, { type: 'square', v: 0.07 }); }); tone(110, 0, 1.7, { to: 220, v: 0.22 }); tone(113, 0, 1.7, { to: 233, v: 0.22 }); },
  pm: () => { [0, 0.08, 0.15, 0.21, 0.26, 0.3, 0.34].forEach((t) => noise(t, 0.04, { v: 0.4, f: 3500, q: 2 })); tone(60, 0.3, 1.3, { type: 'sawtooth', v: 0.2, to: 480 }); noise(0.9, 0.7, { v: 0.4, f: 6000, to: 1500, q: 1 }); },
  mv: () => { noise(0, 0.6, { v: 0.4, f: 300, to: 4000 }); drum(0.55, 0.9, 80); [262, 392, 523, 659].forEach((f, i) => tone(f, 0.6 + i * 0.08, 1.2, { type: 'sawtooth', v: 0.09 })); },
  rg: () => { [147, 147, 220].forEach((f, i) => { tone(f, i * 0.42, 0.7, { type: 'sawtooth', v: 0.17, a: 0.09, to: f * 1.02 }); tone(f * 1.5, i * 0.42, 0.7, { type: 'sawtooth', v: 0.07, a: 0.09 }); }); drum(1.2, 0.9, 75); noise(1.2, 0.8, { v: 0.4, f: 3000, to: 200, q: 0.4 }); },
  pr: () => { gong(123, 0, 0.4, 2.6); [247, 262, 311, 330, 311, 262, 247].forEach((f, i) => tone(f, 0.3 + i * 0.14, 0.3, { type: 'triangle', v: 0.2 })); noise(0.1, 1.7, { v: 0.12, f: 5000, to: 2500, q: 0.6 }); },
  ht: () => { [0, 0.22, 0.5].forEach((t) => { drum(t, 1, 70); noise(t, 0.35, { v: 0.55, f: 900, to: 90, q: 0.4 }); }); [294, 330, 349, 294, 440].forEach((f, i) => tone(f, 0.8 + i * 0.13, 0.22, { type: 'square', v: 0.09 })); },
  ct: () => { [1047, 988, 1047, 1319, 1175, 988, 831].forEach((f, i) => { tone(f, i * 0.15, 0.6, { v: 0.14 }); tone(f * 2.76, i * 0.15, 0.2, { v: 0.03 }); }); tone(208, 1.05, 1, { type: 'triangle', v: 0.25, to: 196 }); tone(294, 1.05, 1, { type: 'triangle', v: 0.16 }); },
  kl: () => { [0, 0.38].forEach((t) => drum(t, 1, 55)); tone(190, 0.65, 1.1, { type: 'sawtooth', v: 0.3, to: 48 }); tone(143, 0.65, 1.1, { type: 'square', v: 0.14, to: 41 }); noise(0.65, 1.1, { v: 0.5, f: 900, to: 180, q: 1.2 }); },
  vl: () => { [0, 0.25, 0.5, 0.75].forEach((t) => tone(1600, t, 0.03, { type: 'square', v: 0.08 })); tone(80, 0, 1.8, { type: 'sine', v: 0.4, to: 320 }); [523, 659, 988].forEach((f, i) => tone(f, 0.9 + i * 0.06, 1.2, { v: 0.12 })); },
  vh: () => { [294, 330, 392, 330, 294, 247].forEach((f, i) => pluck(f, i * 0.2, 0.24)); noise(0, 0.3, { v: 0.2, f: 3000, to: 900 }); drum(1.25, 0.8, 80); },
  tg: () => { gong(110, 0, 0.4, 3); [220, 277, 330, 440].forEach((f, i) => tone(f, 0.5 + i * 0.16, 1.3, { type: 'triangle', v: 0.13, a: 0.08 })); },
  bt: () => { [659, 784, 988, 1319, 1568].forEach((f, i) => { tone(f, i * 0.11, 0.9, { v: 0.13 }); }); noise(0, 0.9, { v: 0.2, f: 1200, to: 5200, q: 2 }); gong(220, 0.7, 0.28); },
  dt: () => { tone(55, 0, 1.8, { type: 'sawtooth', v: 0.28, to: 41 }); [233, 220, 185, 175].forEach((f, i) => tone(f, 0.2 + i * 0.25, 0.9, { type: 'sawtooth', v: 0.1 })); noise(0.2, 1.5, { v: 0.35, f: 500, to: 90, q: 0.5 }); gong(65, 1, 0.45, 3); },
  ta: () => { [0, 0.07, 0.14, 0.21, 0.28].forEach((t) => noise(t, 0.05, { v: 0.35, f: 3200 })); [440, 554, 659, 831, 1109].forEach((f, i) => tone(f, 0.45 + i * 0.1, 1.2, { v: 0.14 })); },
  nv: () => { [392, 392, 392, 311].forEach((f, i) => { const t = [0, 0.16, 0.32, 0.48][i], d = i === 3 ? 1.5 : 0.15; for (const k of [0.5, 1, 1.5]) tone(f * k, t, d, { type: 'sawtooth', v: 0.1, a: 0.02 }); }); drum(0.48, 0.7, 90); },
  cv: () => { [0, 0.22, 0.44].forEach((t) => { tone(330, t, 0.07, { type: 'square', v: 0.22, to: 180 }); noise(t, 0.05, { v: 0.6, f: 1500 }); }); [147, 220, 294, 440].forEach((f, i) => tone(f, 0.75 + i * 0.03, 1.4, { type: 'triangle', v: 0.17, a: 0.02 })); gong(98, 0.75, 0.4, 2.6); },
  pt: () => { [0, 0.32, 0.64].forEach((t) => { tone(150, t, 0.16, { type: 'square', v: 0.3, to: 70 }); noise(t, 0.07, { v: 0.6, f: 900 }); }); [165, 196, 233, 330].forEach((f) => tone(f, 0.95, 1.4, { type: 'sawtooth', v: 0.1, a: 0.03 })); gong(82, 0.95, 0.4, 3); },
  c: () => gong(196),
};
// tiếng của đòn kết liễu, khớp với hình trong fx.js
const thunder = (t = 0, v = 0.8) => { noise(t, 0.1, { v, f: 5000, q: 0.3 }); noise(t + 0.05, 1.1, { v: v * 0.6, f: 800, to: 60, q: 0.4 }); };
const cannon = (t) => { drum(t, 1, 65); noise(t, 0.5, { v: 0.6, f: 900, to: 80, q: 0.4 }); };
const slam = (t, f = 60) => { drum(t, 1, f); noise(t, 0.35, { v: 0.6, f: 1400, to: 100, q: 0.5 }); };
const FIN = {
  oly: () => { [0, 0.26, 0.62, 0.9].forEach((t, i) => thunder(t, 0.55 + i * 0.12)); }, tc: () => { tone(200, 0.1, 0.75, { type: 'sawtooth', v: 0.12, to: 900 }); slam(0.85, 50); gong(110, 0.86, 0.5, 2.4); },
  lh: () => { for (let i = 0; i < 9; i++) drum(0.1 + i * 0.15, 0.5, 120 + (i % 2) * 30); noise(0.1, 1.8, { v: 0.45, f: 500, to: 2600, q: 0.7 }); }, bq: () => { gong(73, 0, 0.4, 3); [311, 293, 277, 233].forEach((f, i) => tone(f, 0.5 + i * 0.26, 0.8, { type: 'triangle', v: 0.15, to: f * 0.8 })); noise(0.6, 1.6, { v: 0.2, f: 500, to: 2400, q: 6 }); },
  th: () => { for (let i = 0; i < 16; i++) noise(0.08 + i * 0.065, 0.09, { v: 0.28, f: 3800, to: 1500, q: 2 }); slam(1.7, 70); gong(147, 1.72, 0.35); }, dv: () => { noise(0.1, 1.6, { v: 0.45, f: 260, to: 1300, q: 0.6 }); [0.74, 0.86, 0.98, 1.08].forEach((t) => slam(t, 80)); [220, 330, 440].forEach((f) => tone(f, 1.3, 1.1, { type: 'sawtooth', v: 0.08 })); },
  vm: () => { noise(0.34, 0.24, { v: 0.6, f: 1500, to: 7000, q: 1.4 }); tone(2100, 0.55, 0.9, { type: 'triangle', v: 0.18 }); slam(1.6, 60); }, tt: () => { tone(90, 0, 2.3, { v: 0.3, to: 520 }); tone(94, 0, 2.3, { v: 0.3, to: 545 }); [0, 0.5, 1, 1.35, 1.6, 1.8, 1.95].forEach((t) => tone(880, t, 0.05, { type: 'square', v: 0.07 })); },
  pm: () => { tone(60, 0, 1.25, { type: 'sawtooth', v: 0.25, to: 900 }); for (let i = 0; i < 9; i++) noise(i * 0.13, 0.05, { v: 0.4, f: 4200, q: 2 }); noise(1.25, 0.3, { v: 0.7, f: 6000, to: 700, q: 0.5 }); tone(50, 1.4, 0.9, { type: 'square', v: 0.03 }); }, mv: () => { noise(0.1, 0.9, { v: 0.35, f: 300, to: 4000 }); slam(1.02, 50); [262, 392, 523].forEach((f) => tone(f, 1.05, 0.9, { type: 'sawtooth', v: 0.1 })); },
  rg: () => { tone(110, 0.2, 1.3, { type: 'sawtooth', v: 0.2, to: 330 }); tone(330, 1.0, 0.9, { type: 'sawtooth', v: 0.14, to: 220 }); slam(1.5, 45); noise(1.2, 1.3, { v: 0.3, f: 1800, to: 700, q: 0.8 }); }, pr: () => { noise(0, 1.7, { v: 0.4, f: 700, to: 3200, q: 0.6 }); gong(98, 1.6, 0.45, 2.6); [311, 330, 311].forEach((f, i) => tone(f, 1.7 + i * 0.18, 0.4, { type: 'triangle', v: 0.14 })); },
  ht: () => { [0.1, 0.42, 0.7, 0.9].forEach(cannon); noise(1.15, 0.8, { v: 0.35, f: 500, to: 1700, q: 0.8 }); }, ct: () => { [1319, 1175, 988, 784].forEach((f, i) => tone(f, 0.1 + i * 0.16, 0.6, { v: 0.13 })); slam(1.15, 90); [523, 494].forEach((f, i) => tone(f, 1.8 + i * 0.22, 0.6, { type: 'triangle', v: 0.16 })); },
  kl: () => { tone(200, 0.1, 1.3, { type: 'sawtooth', v: 0.3, to: 46 }); noise(0.1, 1.3, { v: 0.45, f: 900, to: 160, q: 1.2 }); slam(1.64, 40); }, vl: () => { tone(440, 0, 2.3, { type: 'sine', v: 0.25, to: 34 }); noise(0, 2.2, { v: 0.25, f: 4000, to: 120, q: 1.5 }); },
  vh: () => { noise(0.1, 0.6, { v: 0.2, f: 2600, to: 900 }); for (let i = 0; i < 4; i++) noise(0.8 + i * 0.22, 0.17, { v: 0.28, f: 2200, to: 4300, q: 2 }); pluck(196, 1.75, 0.3); }, tg: () => { slam(0.8, 60); noise(0.82, 1, { v: 0.35, f: 1500, to: 200, q: 0.7 }); [220, 262, 330].forEach((f) => tone(f, 1.5, 1.2, { type: 'triangle', v: 0.13, a: 0.1 })); },
  bt: () => { for (let i = 0; i < 7; i++) noise(0.12 + i * 0.17, 0.26, { v: 0.3, f: 1200, to: 3800, q: 1.6 }); slam(1.86, 110); [523, 659, 988].forEach((f, i) => tone(f, 1.9 + i * 0.05, 0.9, { v: 0.12 })); }, dt: () => { for (let i = 0; i < 7; i++) { noise(0.08 + i * 0.19, 0.4, { v: 0.35, f: 500, to: 1800, q: 0.6 }); tone(175 - i * 11, 0.08 + i * 0.19, 0.4, { type: 'sawtooth', v: 0.1 }); } slam(1.5, 40); },
  ta: () => { noise(0.1, 0.5, { v: 0.25, f: 1800, to: 4600 }); tone(110, 0.7, 1, { v: 0.2, to: 220 }); gong(65, 1.74, 0.6, 3); }, nv: () => { for (const k of [0.5, 1, 1.25, 1.5, 2]) tone(262 * k, 0.12, 1.1, { type: 'sawtooth', v: 0.11, a: 0.01 }); drum(0.12, 1, 80); }, cv: () => { slam(0.67, 95); noise(1.3, 0.4, { v: 0.15, f: 700, to: 1800 }); slam(1.72, 60); tone(420, 1.74, 0.08, { type: 'square', v: 0.2, to: 200 }); [147, 175, 220].forEach((f) => tone(f, 1.85, 0.9, { type: 'triangle', v: 0.16 })); }, pt: () => { [0.27, 0.72, 1.17].forEach((t) => { tone(170, t, 0.16, { type: 'square', v: 0.35, to: 70 }); noise(t, 0.07, { v: 0.7, f: 950 }); }); slam(1.8, 70); },
};
const S = {
  click: () => tone(720, 0, 0.05, { type: 'triangle', v: 0.12 }), pick: () => tone(980, 0, 0.07, { type: 'triangle', v: 0.14 }),
  draw: () => noise(0, 0.13, { v: 0.28, f: 2600, to: 5200, q: 1.2 }), place: () => { noise(0, 0.06, { v: 0.35, f: 700 }); tone(170, 0, 0.09, { v: 0.3 }); },
  summon: () => { drum(0, 0.5, 130); [440, 660].forEach((f, i) => pluck(f, 0.05 + i * 0.07, 0.15)); }, boss: (k) => (BOSS[k] || BOSS.c)(),
  act: () => { [587, 784, 988].forEach((f, i) => pluck(f, i * 0.05, 0.13)); }, trap: () => { tone(300, 0, 0.35, { type: 'sawtooth', v: 0.13, to: 120 }); noise(0, 0.18, { v: 0.22, f: 1800 }); }, chain: () => { noise(0, 0.05, { v: 0.35, f: 4200, q: 5 }); tone(520, 0.03, 0.16, { type: 'square', v: 0.06 }); },
  neg: () => { tone(420, 0, 0.4, { type: 'sawtooth', v: 0.16, to: 70 }); noise(0.02, 0.3, { v: 0.35, f: 3000, to: 300 }); },
  atk: () => noise(0, 0.26, { v: 0.45, f: 600, to: 3600, q: 1.4 }), hit: () => { drum(0, 0.9, 120); noise(0, 0.2, { v: 0.5, f: 1500, to: 200 }); }, big: () => { drum(0, 1, 90); noise(0, 0.55, { v: 0.6, f: 1100, to: 90, q: 0.4 }); },
  die: () => { noise(0, 0.32, { v: 0.35, f: 3800, to: 500, q: 0.7 }); }, dmg: () => { tone(200, 0, 0.28, { type: 'square', v: 0.13, to: 70 }); }, heal: () => { [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.4, { v: 0.14 })); }, lp: () => tone(1100, 0, 0.03, { type: 'square', v: 0.03 }),
  up: () => { tone(400, 0, 0.25, { type: 'triangle', v: 0.17, to: 850 }); }, down: () => { tone(500, 0, 0.28, { type: 'triangle', v: 0.17, to: 210 }); }, flip: () => noise(0, 0.09, { v: 0.3, f: 1500, to: 3200 }), guard: () => { tone(1250, 0, 0.35, { type: 'triangle', v: 0.2 }); tone(1875, 0, 0.25, { v: 0.1 }); }, coin: () => { [1568, 2093].forEach((f, i) => tone(f, i * 0.09, 0.4, { v: 0.14 })); },
  turn: () => { gong(262, 0, 0.22, 1.3); }, ask: () => { [784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.22, { type: 'triangle', v: 0.15 })); }, emote: () => { tone(660, 0, 0.12, { v: 0.2, to: 990 }); },
  face: () => { tone(620, 0, 0.35, { type: 'triangle', v: 0.17, to: 180 }); noise(0, 0.2, { v: 0.15, f: 2600 }); }, evo: () => { drum(0, 0.8, 70); tone(110, 0.05, 0.6, { type: 'sawtooth', v: 0.16, to: 330 }); }, horn: () => { [147, 220].forEach((f, i) => tone(f, i * 0.05, 1.1, { type: 'sawtooth', v: 0.16, a: 0.12 })); }, curse: () => { tone(311, 0, 0.6, { type: 'triangle', v: 0.17, to: 147 }); tone(330, 0, 0.6, { v: 0.1, to: 155 }); }, loot: () => { [1319, 1760, 1480].forEach((f, i) => tone(f, i * 0.06, 0.25, { v: 0.13 })); },
  finish: (k) => (FIN[k] || FIN.vm)(), heart: (v) => { tone(62, 0, 0.17, { v: 0.55 * v, to: 40 }); tone(54, 0.2, 0.2, { v: 0.4 * v, to: 36 }); }, crack: () => { [0, 0.05, 0.12].forEach((t) => noise(t, 0.07, { v: 0.35, f: 2600 - t * 9000, q: 1.4 })); drum(0.02, 0.45, 80); }, feud: () => { noise(0, 0.5, { v: 0.35, f: 300, to: 3500, q: 1.2 }); drum(0.42, 1, 75); [1250, 1875, 2600].forEach((f) => tone(f, 0.42, 0.7, { type: 'triangle', v: 0.13 })); gong(98, 0.42, 0.35, 2.6); }, cash: () => { [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.06, 0.35, { v: 0.13 })); noise(0, 0.12, { v: 0.2, f: 6000 }); }, page: () => { noise(0, 0.22, { v: 0.3, f: 1800, to: 5200, q: 0.9 }); pluck(392, 0.12, 0.16); }, tick: () => { [0, 0.14].forEach((t, i) => tone(i ? 1300 : 1700, t, 0.04, { type: 'square', v: 0.09 })); }, alarm: () => { [0, 0.1, 0.2].forEach((t) => tone(1480, t, 0.07, { type: 'square', v: 0.09 })); drum(0.3, 0.7, 90); },
  rewind: () => { tone(900, 0, 0.8, { type: 'sawtooth', v: 0.1, to: 120 }); noise(0, 0.8, { v: 0.25, f: 5000, to: 400, q: 2 }); }, brush: () => { noise(0, 0.35, { v: 0.32, f: 1400, to: 4200, q: 1.6 }); pluck(784, 0.2, 0.16); },
  note: (n, l) => { const f = [262, 294, 330, 349, 392, 440, 494][n - 1] || 262; pluck(f, 0, 0.26); if (l > 2) { tone(f * 1.25, 0.03, 0.6, { v: 0.1 }); tone(f * 1.5, 0.05, 0.6, { v: 0.1 }); } },
  win: () => { [392, 494, 587, 784, 988, 1175].forEach((f, i) => pluck(f, i * 0.12, 0.24)); gong(196, 0.72, 0.4, 3); }, lose: () => { [392, 349, 311, 233].forEach((f, i) => tone(f, i * 0.28, 0.8, { type: 'triangle', v: 0.22 })); gong(82, 1.1, 0.4, 3); }, join: () => { [523, 784].forEach((f, i) => pluck(f, i * 0.12, 0.2)); }, pause: () => { [440, 330].forEach((f, i) => tone(f, i * 0.18, 0.4, { type: 'triangle', v: 0.18 })); },
};
export const sfx = new Proxy({}, { get: (_, k) => (...a) => { if (ok() && S[k]) try { S[k](...a); } catch { /* bỏ qua */ } } });
