import test from 'node:test'; import assert from 'node:assert/strict';
import { handle, isVip, vipKey, AWAY, VIP } from '../lib/room.js'; import { getStore } from '../lib/store.js';
import { Duel } from '../game/engine.js'; import { botAnswer, lcg } from '../game/bot.js';
const db = getStore(); const no = (p, code) => assert.rejects(p, (e) => e.code === code);
async function setup(keepBans) {
  let now = 1e12; const H = (b) => handle(db, b, now);
  const A = await H({ a: 'create', n: 'An<b>' }); const B = await H({ a: 'join', c: A.code.toLowerCase(), n: 'Bình' });
  const call = (who, b) => H({ ...b, c: A.code, t: who ? B.token : A.token });
  if (!keepBans) await call(0, { a: 'bans', n: 0 });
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

test('tắt hỏi phản ứng rồi úp bài thì tự bật lại; ván mới luôn bật', async () => {
  const { call, A } = await setup();
  await call(0, { a: 'deck', d: 'dv' }); await call(1, { a: 'deck', d: 'dv' }); await call(0, { a: 'ready', r: 1 }); let r = await call(1, { a: 'ready', r: 1 });
  const p = r.w.G.tp; r = await call(p, { a: 'auto', r: 1 }); assert.equal(r.w.pl[p].auto, true);
  for (let k = 0; k < 30; k++) { const q = r.w.G.req; if (q.k !== 'idle') { r = await call(p, { a: 'act', s: r.w.G.st, i: [...Array(q.min).keys()] }); continue; } const i = q.acts.findIndex((a) => a.k === 'sst'); if (i < 0) return; r = await call(p, { a: 'act', s: r.w.G.st, i: [i] }); break; }
  assert.equal(r.w.pl[p].auto, false); assert.equal(r.w.note, 'autoon'); assert.equal((await call(1 - p, { a: 'poll', v: 0 })).w.note, undefined); void A;
});

test('cấm bộ: lần lượt A B A B, công khai, sai lượt bị chặn, xong mới được chọn, ván sau đổi người cấm trước', async () => {
  const { call, A } = await setup(true); const see = async (p) => (await call(p, { a: 'poll', v: 0 })).w; let w = await see(0); const f = w.bt, g = 1 - f;
  assert.equal(w.phase, 'ban'); assert.equal(w.bans, 2); assert.ok(f === 0 || f === 1); await no(call(1, { a: 'bans', n: 0 }), 'host'); await no(call(f, { a: 'deck', d: 'oly' }), 'state'); await no(call(f, { a: 'ready', r: 1 }), 'state');
  for (const d of [['oly'], ['oly', 'tc'], 'khongco', null, undefined, '__proto__']) await no(call(f, { a: 'ban', d }), 'bad');
  await no(call(g, { a: 'ban', d: 'oly' }), 'turn'); await call(f, { a: 'ban', d: 'oly' }); w = await see(g); assert.deepEqual(w.bl, [[f, 'oly']], 'đối thủ thấy ngay'); assert.equal(w.bt, g);
  await no(call(f, { a: 'ban', d: 'tc' }), 'turn'); await no(call(g, { a: 'ban', d: 'oly' }), 'banned'); await call(g, { a: 'ban', d: 'nv' }); await call(f, { a: 'ban', d: 'tc' }); await no(call(f, { a: 'deck', d: 'ta' }), 'state');
  w = (await call(g, { a: 'ban', d: 'mv' })).w; assert.equal(w.phase, 'lobby'); assert.deepEqual(w.bl, [[f, 'oly'], [g, 'nv'], [f, 'tc'], [g, 'mv']]); await no(call(f, { a: 'ban', d: 'dv' }), 'state');
  for (const d of ['oly', 'nv', 'tc', 'mv']) for (const p of [0, 1]) await no(call(p, { a: 'deck', d }), 'banned');
  await call(0, { a: 'deck', d: 'ta' }); await call(1, { a: 'deck', d: 'dt' }); assert.equal((await see(0)).pl[1].deck, undefined, 'chọn bộ vẫn bí mật'); await call(0, { a: 'ready', r: 1 }); await call(1, { a: 'ready', r: 1 });
  w = (await call(1, { a: 'surrender' })).w; assert.equal(w.phase, 'over'); assert.equal(w.G.sum.pl.length, 2);
  w = (await call(0, { a: 'again' })).w; assert.equal(w.phase, 'ban'); assert.deepEqual(w.bl, []); assert.equal(w.bt, g, 'đổi người cấm trước');
  await call(g, { a: 'ban', d: 'ta' }); w = (await call(0, { a: 'bans', n: 0 })).w; assert.equal(w.phase, 'lobby'); assert.deepEqual(w.bl, []); await call(1, { a: 'deck', d: 'ta' });
  // phòng tạo từ bản cũ, đang cấm dở theo kiểu bí mật: vẫn chơi tiếp được
  const [room] = await db.get(A.code, ['room']), R = JSON.parse(room); R.phase = 'ban'; R.bans = 1; delete R.bl; delete R.bf; R.pl[0].ban = ['oly']; await db.set(A.code, { room: JSON.stringify(R) });
  await call(0, { a: 'ban', d: 'kl' }); w = (await call(1, { a: 'ban', d: 'pt' })).w; assert.equal(w.phase, 'lobby');
});

test('bốc 6: game bốc 6 bộ khác nhau, mỗi người cấm 2, còn đúng 2 bộ, người cấm trước được chọn trước', async () => {
  const { DECKLIST } = await import('../game/index.js'), ALL = Object.keys(DECKLIST), { call } = await setup(true), see = async (p) => (await call(p, { a: 'poll', v: 0 })).w; await no(call(1, { a: 'bans', n: 'six' }), 'host'); let w = (await call(0, { a: 'bans', n: 'six' })).w; assert.equal(w.bans, 'six'); assert.equal(w.phase, 'ban');
  const K = w.pool; assert.equal(new Set(K).size, 6); assert.ok(K.every((k) => ALL.includes(k))); assert.deepEqual((await see(1)).pool, K, 'hai người thấy cùng 6 bộ'); await no(call(w.bt, { a: 'ban', d: ALL.find((k) => !K.includes(k)) }), 'bad');
  let last = -1; const first = w.bt; for (let i = 0; i < 4; i++) { w = await see(0); assert.equal(w.phase, 'ban'); assert.notEqual(w.bt, last, 'luân phiên'); last = w.bt; await no(call(1 - last, { a: 'ban', d: K[i] }), 'turn'); if (i) await no(call(last, { a: 'ban', d: K[0] }), 'banned'); await call(last, { a: 'ban', d: K[i] }); }
  w = await see(1); assert.equal(w.phase, 'pick'); assert.deepEqual(w.two, K.slice(-2)); assert.equal(w.pk, first); const [x, y] = K.slice(-2), a = w.pk, b = 1 - a;
  await no(call(b, { a: 'pick', d: x }), 'turn2'); for (const d of [K[0], null, [x], 'zz', ALL.find((k) => !K.includes(k))]) await no(call(a, { a: 'pick', d }), 'bad'); await no(call(a, { a: 'deck', d: x }), 'state'); await no(call(a, { a: 'ready', r: 1 }), 'state');
  await call(a, { a: 'pick', d: y }); w = await see(b); assert.equal(w.phase, 'lobby'); assert.equal(w.pl[a].deck, y); assert.equal(w.pl[b].deck, x); await no(call(b, { a: 'deck', d: y }), 'state'); await no(call(a, { a: 'pick', d: x }), 'state');
  await call(0, { a: 'ready', r: 1 }); w = (await call(1, { a: 'ready', r: 1 })).w; assert.equal(w.phase, 'duel'); assert.equal(w.G.pl[a].key, y);
  await call(0, { a: 'surrender' }); w = (await call(1, { a: 'again' })).w; assert.equal(w.phase, 'ban'); assert.equal(w.bt, 1 - first, 'ván sau đổi người cấm trước'); assert.equal(w.pl[1].deck, null); assert.deepEqual(w.bl, []); assert.equal(w.pool.length, 6);
  w = (await call(0, { a: 'bans', n: 2 })).w; assert.equal(w.phase, 'ban'); assert.equal(w.bans, 2); assert.equal(w.pool, undefined); w = (await call(0, { a: 'bans', n: 0 })).w; assert.equal(w.phase, 'lobby');
});
test('phòng cũ đang cấm tới cùng thì tự chuyển sang bốc 6, không kẹt', async () => {
  const { DECKLIST } = await import('../game/index.js'), K = Object.keys(DECKLIST), { call, A } = await setup(true), code = A.code; const [v, room] = await db.get(code, ['v', 'room']); const R = JSON.parse(room); R.bans = 'all'; R.phase = 'ban'; R.bl = [[R.bf ?? 0, K[0]]]; R.bf ??= 0; await db.set(code, { v: +v + 1, room: JSON.stringify(R) });
  await no(call(1 - (R.bf ?? 0), { a: 'ban', d: K[3] }), 'state'); const w = (await call(0, { a: 'poll', v: 0 })).w; assert.equal(w.bans, 'six'); assert.equal(w.phase, 'ban'); assert.equal(w.pool.length, 6); assert.deepEqual(w.bl, []);
});

test('trò chuyện: hai người gửi cùng lúc không mất tin, gửi lại không nhân đôi, chỉ tải tin còn thiếu, chặn nhắn dồn', async () => {
  const { call, tick, H, A } = await setup(), poll = async (p, cn) => (await call(p, { a: 'poll', v: 0, cn })).ch; assert.equal(await poll(0, [0, 0]), undefined);
  await Promise.all([call(0, { a: 'chat', x: 'Chào  bạn\n<b>nhé</b>', k: 'a1' }), call(1, { a: 'chat', x: '  Hello 😎 ', k: 'b1' })]); let L = await poll(1, [0, 0]); assert.equal(L.length, 2); assert.equal(L.find((m) => m.p === 0).x, 'Chào bạn <b>nhé</b>'); assert.equal(L.find((m) => m.p === 1).x, 'Hello 😎');
  const r = await call(0, { a: 'chat', x: 'Chào', k: 'a1' }); assert.equal(r.ch[0].i, 1); assert.equal(await poll(1, [1, 1]), undefined, 'đủ tin rồi thì không gửi lại'); tick(100); await call(0, { a: 'chat', x: 'x'.repeat(500), k: 'a2' }); L = await poll(1, [1, 1]); assert.equal(L.length, 1); assert.equal(L[0].x.length, 200);
  for (const x of ['', '   ', '\u202e\n', null, 5, ['a'], {}]) await no(call(0, { a: 'chat', x }), 'bad'); await no(H({ a: 'chat', c: A.code, t: '0giả', x: 'hi' }), 'auth');
  for (let i = 0; i < 6; i++) await call(0, { a: 'chat', x: 'tin ' + i }); await no(call(0, { a: 'chat', x: 'nữa' }), 'slow'); tick(9000); for (let i = 0; i < 80; i++) { tick(2000); await call(0, { a: 'chat', x: 'dài ' + i }); } L = await poll(1, [0, 0]); assert.equal(L.filter((m) => m.p === 0).length, 60); assert.equal(L.at(-1).x, 'dài 79'); assert.equal(L.at(-1).i, 88);
  const v = (await call(1, { a: 'poll', v: 0 })).v; await call(1, { a: 'chat', x: 'không đụng tới trận' }); assert.equal((await call(1, { a: 'poll', v })).w, undefined);
});

test('nhật ký và câu khiêu khích qua API; đầu hàng rồi máy chủ khởi động lại vẫn xem được kết quả', async () => {
  const { call } = await setup(); await no(call(0, { a: 'log' }), 'state'); await call(0, { a: 'deck', d: 'dv' }); await call(1, { a: 'deck', d: 'pt' }); await call(0, { a: 'ready', r: 1 }); await call(1, { a: 'ready', r: 1 });
  const a = (await call(0, { a: 'log' })).log, b = (await call(1, { a: 'log' })).log; const d = (L, p) => L.find((r) => r[0] === 'draw' && r[1] === p)[3]; assert.equal(d(a, 0).ids.length, 5); assert.equal(d(a, 1).ids.length, 0); assert.equal(d(b, 1).ids.length, 5);
  assert.equal((await call(1, { a: 'emote', e: 19 })).em.e, 19); await no(call(0, { a: 'emote', e: 20 }), 'bad');
  await call(1, { a: 'surrender' }); globalThis.__ntDuels.clear(); const L = (await call(0, { a: 'log' })).log.at(-1); assert.deepEqual([L[0], L[1], L[3].why], ['over', 0, 'surrender']);
});

test('Redis trục trặc đúng lúc lưu nước đi: trận không lệch, thử lại là đi tiếp được', async () => {
  const { call, A } = await setup(); await call(0, { a: 'deck', d: 'dv' }); await call(1, { a: 'deck', d: 'pt' }); await call(0, { a: 'ready', r: 1 }); await call(1, { a: 'ready', r: 1 });
  const [room] = await db.get(A.code, ['room']), R = JSON.parse(room), G = new Duel({ decks: ['dv', 'pt'], seed: R.seed, first: R.first }), rnd = lcg(8), cas = db.cas;
  for (let n = 0; n < 12 && !G.over; n++) {
    const p = G.req.p, i = botAnswer(G, rnd), s = G.steps; db.cas = async () => { throw new Error('mất kết nối'); }; await assert.rejects(call(p, { a: 'act', s, i })); delete db.cas; assert.equal(db.cas, cas);
    const r = await call(p, { a: 'act', s, i }); G.answer(p, i); assert.equal(r.w.G.st, G.steps); assert.deepEqual(r.w.G.pl.map((x) => x.lp), G.P.map((x) => x.lp));
  }
});

test('Thần Bài: đúng tên và đúng mật mã mới được, không đổi gì trong trận, câu riêng chỉ Thần Bài gửi được', async () => {
  const old = VIP.key; VIP.key = vipKey('MA-THU');
  try {
    for (const [n, k, ok] of [['Hieu', 'MA-THU', 1], [' Hiếu ', ' ma-thu ', 1], ['HIEU', 'ma-thu', 1], ['Hieu', 'sai', 0], ['Hieu', undefined, 0], ['Hieu', ['MA-THU'], 0], ['Hieu2', 'MA-THU', 0], ['Trúc', 'MA-THU', 0], ['', '', 0]]) assert.equal(!!isVip(n, k), !!ok, `${n} / ${k}`);
    const H = (b) => handle(db, b, 3e12), A = await H({ a: 'create', n: 'Hieu', vk: 'MA-THU' }), B = (await no(H({ a: 'join', c: A.code, n: 'Hieu', vk: 'nham' }), 'vk'), await H({ a: 'join', c: A.code, n: 'Hieu' })), call = (p, b) => H({ ...b, c: A.code, t: p ? B.token : A.token }); assert.equal(A.vip, 1); assert.equal(B.vip, undefined);
    let w = (await call(1, { a: 'poll', v: 0 })).w; assert.equal(w.pl[0].vip, 1); assert.equal(w.pl[1].vip, undefined); assert.equal(JSON.stringify(w).includes('MA-THU'), false, 'không lộ mật mã');
    await call(0, { a: 'emote', e: 21 }); await no(call(1, { a: 'emote', e: 21 }), 'bad'); await no(call(0, { a: 'emote', e: 24 }), 'bad');
    await call(0, { a: 'bans', n: 0 }); await call(0, { a: 'deck', d: 'lp' }); await call(1, { a: 'deck', d: 'oly' }); await call(0, { a: 'ready', r: 1 }); w = (await call(1, { a: 'ready', r: 1 })).w; const [room] = await db.get(A.code, ['room']), R = JSON.parse(room), g = new Duel({ decks: ['lp', 'oly'], seed: R.seed, first: R.first }); assert.deepEqual(w.G.pl[1].h.map((c) => c.id), g.P[1].h.map((c) => c.id), 'bài chia đúng như xáo thường'); assert.equal(w.G.pl[0].lp, 12000); assert.equal(w.G.pl[0].h.length, w.G.pl[1].h.length);
  } finally { VIP.key = old; }
});

test('Thần Bài: bộ gõ tiếng Việt làm méo mật mã vẫn nhận, và nhận được cả khi đã ngồi trong phòng cũ hay đang đấu', async () => {
  const old = VIP.key; VIP.key = vipKey('THAN WCAAG2');
  try {
    for (const k of ['THAN WCAAG2', 'than-ưcâg2', 'THAN ƯCÂG2'.normalize('NFD'), 'THAN–WCAÀG', ' thanwcaag2 ']) assert.ok(isVip('Hiếu', k), k); for (const k of ['', 'THAN', 'WCAAG2', 'THAN WCAAG X', 22, null, {}]) assert.ok(!isVip('Hieu', k), String(k));
    const H = (b) => handle(db, b, 4e12); await no(H({ a: 'create', n: 'Hieu', vk: 'sai' }), 'vk'); const A = await H({ a: 'create', n: 'Hieu' }), B = await H({ a: 'join', c: A.code, n: 'Trúc', vk: 'sai' }), call = (p, b) => H({ ...b, c: A.code, t: p ? B.token : A.token });
    await no(call(0, { a: 'vip', vk: 'sai' }), 'vk'); await no(call(1, { a: 'vip', vk: 'THAN WCAAG2' }), 'vk'); // sai mã, và đúng mã nhưng sai tên
    await call(0, { a: 'bans', n: 0 }); await call(0, { a: 'deck', d: 'oly' }); await call(1, { a: 'deck', d: 'dv' }); await call(0, { a: 'ready', r: 1 }); await call(1, { a: 'ready', r: 1 });
    const a = (await call(0, { a: 'poll', v: 0 })).w, b = (await call(1, { a: 'poll', v: 0 })).w; assert.equal(a.pl[0].vip, undefined); const r = await call(0, { a: 'vip', vk: 'than ưcâg2' }), q = await call(1, { a: 'poll', v: 0 });
    assert.equal(r.w.pl[0].vip, 1); assert.equal(q.w.pl[0].vip, 1); assert.equal(q.w.pl[1].vip, undefined); assert.equal(q.v, r.v); assert.deepEqual(r.w.G, a.G, 'trận đang đấu giữ nguyên'); assert.deepEqual(q.w.G, b.G);
    const p = r.w.G.req.wait ? 1 : 0, z = p ? q.w : r.w; assert.ok((await call(p, { a: 'act', i: [z.G.req.n - 1], s: z.G.st })).w.pl[0].vip, 'đánh tiếp được và còn danh hiệu');
  } finally { VIP.key = old; }
});
