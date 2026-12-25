import test from 'node:test'; import assert from 'node:assert/strict';
import { handle, AWAY } from '../lib/room.js'; import { getStore } from '../lib/store.js';
import { Duel } from '../game/engine.js'; import { botAnswer, lcg } from '../game/bot.js';
const db = getStore(); const no = (p, code) => assert.rejects(p, (e) => e.code === code);
async function setup() {
  let now = 1e12; const H = (b) => handle(db, b, now);
  const A = await H({ a: 'create', n: 'An<b>' }); const B = await H({ a: 'join', c: A.code.toLowerCase(), n: 'Bình' });
  const call = (who, b) => H({ ...b, c: A.code, t: who ? B.token : A.token });
  return { A, B, call, H, tick: (ms) => { now += ms; } };
}
test('phòng: vào phòng, đủ người thì khóa, sai mã, sai token', async () => {
  const { A, H, call } = await setup();
  await no(H({ a: 'join', c: A.code, n: 'C' }), 'full'); await no(H({ a: 'join', c: 'ZZZZZ' }), 'noroom'); await no(H({ a: 'poll', c: A.code, t: '0bad' }), 'auth');
  await no(call(0, { a: 'ready', r: 1 }), 'nodeck');
  await call(0, { a: 'deck', d: 'oly' }); const w = (await call(1, { a: 'poll', v: 0 })).w; assert.equal(w.pl[0].n, 'Anb'); assert.equal(w.pl[0].deck, undefined, 'không lộ bộ bài đối thủ chọn');
});
test('đấu trọn một trận qua API, có tạm dừng khi một người out và chơi tiếp được', async () => {
  const { call, tick, A } = await setup();
  await call(0, { a: 'deck', d: 'dv' }); await call(1, { a: 'deck', d: 'bq' }); await call(0, { a: 'ready', r: 1 }); await call(1, { a: 'ready', r: 1 });
  let v = [(await call(0, { a: 'poll', v: 0, hb: 1 })).w, (await call(1, { a: 'poll', v: 0, hb: 1 })).w];
  assert.equal(v[0].phase, 'duel');
  const [room] = await db.get(A.code, ['room']); const R = JSON.parse(room), rnd = lcg(3);
  let G = new Duel({ decks: ['dv', 'bq'], seed: R.seed, first: R.first }), n = 0;
  while (!G.over) {
    const p = G.req.p; tick(500);
    if (n === 12) { // đối thủ mất kết nối
      tick(AWAY + 1000); assert.equal((await call(p, { a: 'poll', v: 0, hb: 1 })).on[1 - p], false);
      await no(call(p, { a: 'act', s: G.steps, i: [0] }), 'paused'); globalThis.__ntDuels.clear(); // máy chủ cũng khởi động lại
      await call(1 - p, { a: 'poll', v: 0, hb: 1 });
    }
    const i = botAnswer(G, rnd); const s = G.steps; await call(1 - p, { a: 'poll', v: -1, hb: 1 });
    await no(call(1 - p, { a: 'act', s, i }), 'illegal');
    const r = await call(p, { a: 'act', s, i }); G.answer(p, i); n++;
    if (n === 3) await no(call(p, { a: 'act', s, i }), 'late');
    assert.equal(r.w.G.st, G.steps); assert.deepEqual(r.w.G.pl.map((x) => x.lp), G.P.map((x) => x.lp));
  }
  const e = (await call(0, { a: 'poll', v: 0 })).w; assert.equal(e.phase, 'over'); assert.equal(e.score[G.over.w], 1);
  await call(1, { a: 'again' }); assert.equal((await call(0, { a: 'poll', v: 0 })).w.phase, 'lobby');
});
test('đầu hàng, tắt hỏi phản ứng, emoji', async () => {
  const { call } = await setup();
  await call(0, { a: 'deck', d: 'vm' }); await call(1, { a: 'deck', d: 'vm' }); await call(0, { a: 'ready', r: 1 }); await call(1, { a: 'ready', r: 1 });
  assert.equal((await call(0, { a: 'auto', r: 1 })).w.pl[0].auto, true);
  await call(1, { a: 'emote', e: 3 }); assert.equal((await call(0, { a: 'poll', v: 0 })).em.e, 3); await no(call(1, { a: 'emote', e: 99 }), 'bad');
  const r = await call(1, { a: 'surrender' }); assert.deepEqual(r.w.G.over, { w: 0, why: 'surrender' });
});
