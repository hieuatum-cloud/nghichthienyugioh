// Cho máy tự đấu giữa 10 bộ để xem tỉ lệ thắng, chạy song song trên các nhân CPU.
// npm run balance -- [số trận mỗi cặp]   (MU=1: bảng từng cặp, CARDS=1: lá chưa từng dùng, TOP=oly,tc: tỉ lệ thắng theo lá)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import { Duel } from '../game/engine.js';
import { CARDS, SETS } from '../game/index.js';
import { botAnswer, lcg } from '../game/bot.js';
const K = SETS.map((s) => s.key), PAIRS = K.flatMap((_, i) => K.slice(i + 1).map((__, d) => [i, i + 1 + d]));

function run({ part, of, N, base }) {
  const R = { games: [], cards: {} };
  PAIRS.forEach(([i, j], pi) => {
    if (pi % of !== part) return;
    for (let n = 0; n < N; n++) {
      const seed = (base + i * 7919 + j * 104729 + n * 15485863) >>> 0, rnd = lcg(seed ^ 0x5bd1e995);
      const g = new Duel({ decks: [K[i], K[j]], seed, first: n & 1 });
      let s = 0;
      while (!g.over && s++ < 6000) { const a = botAnswer(g, rnd); if (!g.answer(g.req.p, a)) throw new Error('bot sai ' + JSON.stringify([g.req, a])); }
      R.games.push([i, j, g.over ? g.over.w : -1, n & 1, g.turn, g.steps, g.over?.why]);
      if (!g.over) continue;
      const seen = new Set(g.ev.filter((e) => e.t === 'act' || e.t === 'sum').map((e) => g.cards[e.u - 1].id + '|' + g.cards[e.u - 1].own));
      for (const x of seen) { const [id, o] = x.split('|'); const c = (R.cards[id] ??= [0, 0]); c[0]++; if (+o === g.over.w) c[1]++; }
    }
  });
  return R;
}
if (!isMainThread) parentPort.postMessage(run(workerData));
else {
  const N = +process.argv[2] || 40, of = Math.max(1, Math.min(PAIRS.length, os.availableParallelism() - 1)), t0 = Date.now(), base = +process.env.SEED || 0;
  const parts = await Promise.all(Array.from({ length: of }, (_, part) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { part, of, N, base } }); w.on('message', ok); w.on('error', no); })));
  const W = Array(10).fill(0), G = Array(10).fill(0), MU = {}, why = {}, cards = {}; let first = 0, turns = 0, steps = 0, stuck = 0, total = 0;
  for (const p of parts) {
    for (const [i, j, w, f, t, s, y] of p.games) { if (w < 0) { stuck++; continue; } total++; G[i]++; G[j]++; W[w ? j : i]++; (MU[`${K[i]}-${K[j]}`] ??= [0, 0])[w]++; if (w === f) first++; turns += t; steps += s; why[y] = (why[y] || 0) + 1; }
    for (const [id, [a, b]] of Object.entries(p.cards)) { const c = (cards[id] ??= [0, 0]); c[0] += a; c[1] += b; }
  }
  const pc = (a, b) => ((100 * a) / b).toFixed(1) + '%';
  console.log(K.map((k, i) => `${k} ${pc(W[i], G[i])}`).join('  '));
  console.log(`trận ${total}, kẹt ${stuck}, đi trước thắng ${pc(first, total)}, trung bình ${(turns / total).toFixed(1)} lượt, ${(steps / total).toFixed(0)} quyết định, ${((Date.now() - t0) / 1000).toFixed(1)}s trên ${of} luồng`, why);
  if (process.env.MU) console.log(MU);
  if (process.env.CARDS) { const un = Object.values(CARDS).filter((c) => !cards[c.id] && c.sub !== 'token').map((c) => c.name); console.log('Chưa từng dùng:', un.length, un.join(', ')); }
  for (const k of (process.env.TOP || '').split(',').filter(Boolean)) console.log(`\n${k}\n` + Object.entries(cards).filter(([id]) => CARDS[id].deck === k).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).map(([id, [a, b]]) => `${CARDS[id].name} ${pc(b, a)} (${a})`).join('\n'));
}
