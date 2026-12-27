// Hiệu ứng hạt trên canvas. Mỗi bộ bài có một kiểu hạt riêng khi trùm xuất hiện.
let cv, g, P = [], raf = 0, last = 0, W = 0, H = 0, dpr = 1;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export function mount(canvas) { cv = canvas; g = cv.getContext('2d'); size(); P = []; }
export function size() { if (!cv) return; dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
const R = (a, b) => a + Math.random() * (b - a);
function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(t) {
  const dt = Math.min(0.04, (t - last) / 1000); last = t; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  P = P.filter((p) => (p.l -= dt) > 0);
  for (const p of P) { if (p.l > p.L) continue; p.vy += (p.gr || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += (p.va || 0) * dt; if (p.swirl) { const s = p.swirl * dt, x = p.vx; p.vx = p.vx * Math.cos(s) - p.vy * Math.sin(s); p.vy = x * Math.sin(s) + p.vy * Math.cos(s); } draw(p, Math.min(1, (p.l / p.L) * 1.6)); }
  raf = P.length ? requestAnimationFrame(loop) : 0; if (!P.length) g.clearRect(0, 0, W, H);
}
function draw(p, o) {
  g.save(); g.globalAlpha = o * (p.o || 1); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = g.strokeStyle = p.c; const s = p.s;
  switch (p.k) {
    case 'bolt': g.lineWidth = s; g.shadowColor = p.c; g.shadowBlur = 14; g.beginPath(); p.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); break;
    case 'dot': g.beginPath(); g.arc(0, 0, s, 0, 7); g.fill(); break;
    case 'cloud': g.beginPath(); g.arc(-s, 0, s * 0.8, 0, 7); g.arc(0, -s * 0.4, s, 0, 7); g.arc(s, 0, s * 0.8, 0, 7); g.fill(); break;
    case 'ring': g.lineWidth = 3; g.beginPath(); g.arc(0, 0, s * (2 - o), 0, 7); g.stroke(); break;
    case 'star': g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.45 : s; g.lineTo(r * Math.sin((i * Math.PI) / 5), -r * Math.cos((i * Math.PI) / 5)); } g.fill(); break;
    case 'line': g.lineWidth = Math.max(1, s / 5); g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); break;
    case 'wave': g.lineWidth = 4; g.beginPath(); for (let x = -60; x <= 60; x += 6) g.lineTo(x * s / 10, Math.sin(x / 12) * s); g.stroke(); break;
    default: g.fillRect(-s / 2, -s / 3, s, s * 0.66);
  }
  g.restore();
}
const add = (p) => P.push({ a: 0, va: 0, vx: 0, vy: 0, L: p.l, ...p, l: p.l + (p.w || 0) });
export function burst(x, y, c, n = 22, sp = 260, k) { if (calm.matches || !g) return; for (let i = 0; i < n; i++) { const a = R(0, 6.28), v = R(sp * 0.25, sp); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gr: 340, a: R(0, 6), va: R(-8, 8), s: R(3, 8), l: R(0.35, 0.8), c: Array.isArray(c) ? c[i % c.length] : c, k }); } go(); }
export function ring(x, y, c, s = 40) { if (calm.matches || !g) return; add({ x, y, s, l: 0.45, c, k: 'ring' }); go(); }
function bolt(x, y0, y1, c, w = 0) { const pts = [[0, 0]]; let px = 0; for (let y = 0; y < y1 - y0; y += R(16, 34)) { px += R(-22, 22); pts.push([px, y]); } add({ x, y: y0, pts, s: R(2, 5), l: 0.28, w, c, k: 'bolt' }); }
export function boss(key, hue) {
  if (calm.matches || !g) return; const [a, b] = hue, C = [b, '#fff3c9', a];
  const many = (n, f) => { for (let i = 0; i < n; i++) add({ c: C[i % 3], ...f(i) }); };
  ({
    oly: () => { for (let i = 0; i < 12; i++) bolt(R(0, W), 0, R(H * 0.6, H), i % 2 ? '#fff' : b, R(0, 1.1)); },
    tc: () => many(46, () => ({ x: R(-60, W), y: R(0, H), vx: R(60, 220), s: R(10, 26), o: 0.5, l: R(0.8, 1.6), w: R(0, 0.3), k: 'cloud', c: Math.random() < 0.5 ? '#fff3c9' : b })),
    lh: () => many(120, () => ({ x: R(0, W), y: H + 10, vx: R(-30, 30), vy: R(-H * 1.1, -H * 0.4), s: R(2, 6), l: R(0.7, 1.6), w: R(0, 0.5), k: 'dot', c: ['#ffb03a', '#ff6a2a', '#ffe9a8'][(Math.random() * 3) | 0] })),
    bq: () => many(60, () => ({ x: R(0, W), y: R(H * 0.3, H), vx: R(-40, 40), vy: R(-120, -30), swirl: R(-3, 3), s: R(3, 10), o: 0.7, l: R(0.9, 1.7), w: R(0, 0.4), k: 'dot' })),
    th: () => many(70, () => ({ x: R(-W * 0.4, W * 0.5), y: R(-40, H * 0.4), vx: R(500, 900), vy: R(150, 330), a: 0.35, s: R(16, 34), l: R(0.5, 1), w: R(0, 0.7), k: 'line' })),
    dv: () => many(26, (i) => ({ x: R(0, W), y: H * (0.4 + (i % 6) * 0.11), vx: i % 2 ? 160 : -160, s: R(8, 16), o: 0.7, l: R(1, 1.6), w: R(0, 0.3), k: 'wave' })),
    vm: () => many(130, () => ({ x: R(0, W), y: -10, vx: R(-40, 40), vy: R(100, 340), a: R(0, 6), va: R(-6, 6), s: R(5, 11), l: R(1, 1.8), w: R(0, 0.5) })),
    tt: () => { many(9, (i) => ({ x: W / 2, y: H / 2, s: 30 + i * 30, l: 0.9, w: i * 0.1, k: 'ring' })); many(70, (i) => ({ x: W / 2, y: H / 2, vx: Math.cos(i) * R(100, 420), vy: Math.sin(i) * R(100, 420), swirl: 4, s: R(2, 5), l: R(0.8, 1.5), k: 'dot' })); },
    pm: () => { many(110, () => ({ x: R(0, W), y: R(0, H), vx: (Math.random() < 0.5 ? 1 : -1) * R(200, 500), s: R(6, 22), l: R(0.25, 0.6), w: R(0, 1), k: 'line' })); for (let i = 0; i < 5; i++) bolt(R(W * 0.2, W * 0.8), 0, H, b, R(0.3, 1)); },
    mv: () => many(100, (i) => { const an = (i / 100) * 6.28 * 7, v = R(200, 700); return { x: W / 2, y: H / 2, vx: Math.cos(an) * v, vy: Math.sin(an) * v, va: R(-6, 6), s: R(6, 15), l: R(0.7, 1.4), w: R(0, 0.35), k: 'star', c: ['#ff5a5f', '#7fd0ff', '#fff3c9'][i % 3] }; }),
    rg: () => { many(130, () => ({ x: R(-60, W), y: R(-60, H), vx: R(140, 340), vy: R(60, 190), s: R(1.5, 5), l: R(0.9, 1.7), w: R(0, 0.4), k: 'dot', c: '#fff' })); many(26, () => ({ x: R(0, W), y: -20, vy: R(420, 760), a: 1.57, s: R(18, 40), l: R(0.5, 0.9), w: R(0.2, 1), k: 'line' })); },
    pr: () => many(170, () => ({ x: R(-W * 0.2, W), y: R(H * 0.35, H), vx: R(160, 420), vy: R(-60, 20), s: R(1.5, 4), o: 0.85, l: R(0.8, 1.7), w: R(0, 0.5), k: 'dot', c: ['#f3d58c', '#d9a441', '#86f2e2'][(Math.random() * 3) | 0] })),
    ht: () => { [0.2, 0.5, 0.8].forEach((x, j) => { for (let i = 0; i < 26; i++) { const an = R(0, 6.28), v = R(80, 420); add({ x: W * x, y: H * R(0.35, 0.65), vx: Math.cos(an) * v, vy: Math.sin(an) * v, gr: 260, s: R(3, 9), l: R(0.5, 1), w: j * 0.24, k: 'dot', c: ['#ffa766', '#fff3c9', '#5b6a6c'][i % 3] }); } }); many(12, () => ({ x: R(0, W), y: H * R(0.75, 1), vx: 120, s: 13, o: 0.6, l: 1.5, k: 'wave' })); },
    ct: () => { many(70, () => ({ x: R(0, W), y: R(-20, H * 0.5), vx: R(-50, 50), vy: R(50, 150), va: R(-3, 3), s: R(4, 11), l: R(1, 1.8), w: R(0, 0.5), k: 'star', c: ['#ffc2dc', '#fff', '#b9f3c6'][(Math.random() * 3) | 0] })); many(30, () => ({ x: W / 2, y: H / 2, vx: R(-300, 300), vy: R(-300, 300), swirl: 5, s: R(2, 5), l: R(0.8, 1.6), k: 'dot' })); },
    kl: () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 40; i++) add({ x: R(0, W), y: H + 5, vx: R(-120, 120), vy: R(-620, -200), gr: 900, a: R(0, 6), va: R(-9, 9), s: R(5, 15), l: R(0.7, 1.2), w: j * 0.35, c: ['#6b4a24', '#8d7a2b', '#ffab5e'][i % 3] }); },
    vl: () => { for (let j = 0; j < 3; j++) many(34, (i) => { const an = (i / 34) * 6.28; return { x: W / 2 + Math.cos(an) * W * (0.42 - j * 0.1), y: H / 2 + Math.sin(an) * H * (0.4 - j * 0.1), vx: -Math.cos(an) * 170, vy: -Math.sin(an) * 170, swirl: 3.5, s: R(1.5, 5), l: R(1, 1.6), w: j * 0.2, k: 'dot', c: ['#ffcf7a', '#fff', '#8f86ff'][i % 3] }; }); many(5, (i) => ({ x: W / 2, y: H / 2, s: 40 + i * 40, l: 0.8, w: 0.3 + i * 0.12, k: 'ring' })); },
    vh: () => many(90, () => ({ x: R(0, W), y: -12, vx: R(-60, 60), vy: R(70, 230), a: R(0, 6), va: R(-3, 3), s: R(9, 20), o: 0.85, l: R(1.1, 1.8), w: R(0, 0.5), c: ['#f4dca0', '#fff7df', '#8a5a2c'][(Math.random() * 3) | 0] })),
    tg: () => { for (let j = 0; j < 2; j++) many(50, (i) => ({ x: j ? W : 0, y: R(0, H), vx: (j ? -1 : 1) * R(260, 620), s: R(8, 26), l: R(0.5, 1), w: R(0, 0.6), k: 'line', c: j ? '#ffe9b8' : '#9fc4d6' })); many(40, () => ({ x: W / 2, y: H / 2, vx: R(-260, 260), vy: R(-260, 260), s: R(2, 6), l: R(0.7, 1.3), w: 0.7, k: 'dot' })); },
    bt: () => many(150, (i) => { const an = R(0, 6.28), v = R(60, 460); return { x: W * (0.25 + 0.25 * (i % 3)), y: H * 0.5, vx: Math.cos(an) * v, vy: Math.sin(an) * v, swirl: 5, s: R(3, 11), o: 0.85, l: R(0.8, 1.6), w: (i % 3) * 0.2, k: 'dot', c: ['#ffd24d', '#3f8ad8', '#e8604c', '#fff7df', '#2f9c86'][i % 5] }; }),
    dt: () => { many(120, () => ({ x: R(0, W), y: H + 8, vx: R(-60, 60), vy: R(-H * 1.2, -H * 0.4), s: R(3, 9), l: R(0.7, 1.5), w: R(0, 0.5), k: 'dot', c: ['#ff9d5c', '#c21f3f', '#4d0a26'][(Math.random() * 3) | 0] })); many(7, (i) => ({ x: (W * (i + 0.5)) / 7, y: H * 0.5, s: 26, l: 0.8, w: i * 0.13, k: 'ring', c: '#ff5a4d' })); },
    ta: () => { many(22, (i) => ({ x: W / 2, y: H / 2, vx: Math.cos(i * 0.2856) * 380, vy: Math.sin(i * 0.2856) * 300, va: 5, s: 24, l: 1.3, w: i * 0.02, c: ['#ffe66b', '#fff7df'][i % 2] })); many(60, () => ({ x: R(0, W), y: R(0, H), va: R(-3, 3), s: R(3, 11), l: R(0.6, 1.4), w: R(0, 0.6), k: 'star', c: '#fff3c9' })); },
    nv: () => { many(20, (i) => ({ x: R(-W * 0.2, W), y: H * (0.3 + (i % 5) * 0.1), vx: 240, s: 9, o: 0.6, l: R(1, 1.6), w: R(0, 0.3), k: 'wave', c: '#ffd9a0' })); many(70, () => ({ x: R(-60, W * 0.7), y: R(H * 0.2, H * 0.8), vx: R(160, 420), vy: R(-70, 70), s: R(4, 10), l: R(0.8, 1.6), w: R(0, 0.5), k: 'dot', c: ['#fff', '#ffd9a0', '#c79bff'][(Math.random() * 3) | 0] })); },
    pt: () => { many(70, () => ({ x: R(0, W), y: -14, vx: R(-50, 50), vy: R(110, 300), a: R(0, 6), va: R(-4, 4), s: R(9, 18), o: 0.9, l: R(1, 1.7), w: R(0, 0.5), c: ['#f3d9a0', '#e0b870', '#fff3c9'][(Math.random() * 3) | 0] })); many(90, () => ({ x: R(0, W), y: H + 8, vx: R(-50, 50), vy: R(-H, -H * 0.3), s: R(2, 7), l: R(0.7, 1.4), w: R(0, 0.6), k: 'dot', c: ['#ff8a3a', '#ffd08a', '#8a2a10'][(Math.random() * 3) | 0] })); },
  }[key] || (() => burst(W / 2, H / 2, C, 60, 500)))(); go();
}
