// Cơ chế riêng của 7 bộ mới và lá hỗ trợ theo hệ.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Duel } from '../game/engine.js'; import fs from 'node:fs'; import { CARDS, nameToId, publicCards } from '../game/index.js'; import { botAnswer, lcg } from '../game/bot.js'; import { makeView, matchLog, summary } from '../game/view.js';
const auto = (q, pick) => pick?.(q) ?? (q.k === 'sel' ? [...Array(Math.max(q.min, Math.min(1, q.max))).keys()] : q.k === 'chain' ? [] : [0]);
function arena(a, b = 'tc') { // lượt 3 của người 0, sân và tay trống
  const g = new Duel({ decks: [a, b], seed: 7, first: 0 });
  g.idleAll = (pick) => { let n = 0; while (!g.over && g.req && g.req.k !== 'idle' && g.req.k !== 'battle' && n++ < 60) assert.ok(g.answer(g.req.p, auto(g.req, pick)), JSON.stringify(g.req).slice(0, 200)); };
  g.do = (k, c, i, pick) => { const n = g.req.acts.findIndex((x) => x.k === k && (!c || x.u === c.u) && (i === undefined || x.i === i)); assert.ok(n >= 0, `không có hành động ${k} ${c?.D.name || ''}`); assert.ok(g.answer(g.req.p, [n])); g.idleAll(pick); };
  g.pass = (pick) => g.do('end', null, undefined, pick);
  g.idleAll(); g.pass(); g.pass(); assert.equal(g.turn, 3);
  for (const P of g.P) { P.h.length = 0; P.m.fill(null); P.s.fill(null); P.f = null; }
  g.put = (p, name, z = 'm', o = {}) => { const c = g.mk(nameToId(name), p, 'none'); if (z === 'h' || z === 'g') { g.P[p][z].push(c); c.z = z; c.up = z === 'g'; } else if (z === 'f') { g.P[p].f = c; c.z = 'f'; c.up = true; c.ctl = p; } else { c.ctl = p; const i = g.P[p][z].indexOf(null); g.P[p][z][i] = c; c.i = i; c.z = z; c.up = o.up ?? true; c.pos = o.pos || 'a'; c.ts = 1; if (c.D.story) c.ch = o.ch || 1; if (c.D.tarot) c.ori = o.ori || 1; } return c; };
  g.go = () => { g.it = (function* () { g.setPhase('m1'); while ((yield* g.idle(true)) !== 'battle') { g.phase = 'end'; return; } g.setPhase('bp'); yield* g.battlePhase(); g.setPhase('m2'); yield* g.idle(false); })(); g.step(); };
  g.hit = (a, t, pick) => { const n = g.req.atks.findIndex((x) => x.a === a.u && x.t === (t ? t.u : 0)); assert.ok(n >= 0, 'không tấn công được'); g.answer(g.req.p, [n]); g.idleAll(pick); };
  return g;
}
const HK = 'Hiệp Khách Lang Thang';

test('Định Luật: hẹn giờ nổ đúng lượt, đẩy nhanh, tua LP, mèo sống chết', () => {
  let g = arena('vl'); const n = g.put(0, 'Hố Đen Đang Lớn', 'h'), t = g.put(1, HK); g.go(); g.do('act', n);
  assert.equal(g.sched.length, 1); assert.equal(g.sched[0].t, 6); assert.equal(makeView(g, 1).sched[0].n, 3); assert.equal(g.P[0].h.length, 1);
  g.sched[0].t = 4; g.turn = 4; const it = g.fire(); let r = it.next(); while (!r.done) r = it.next([0]); assert.equal(t.z, 'x'); assert.equal(g.sched.length, 0);
  g = arena('vl'); const k = g.put(0, 'Johannes Kepler', 'h'); g.put(1, HK); g.sched.push({ t: 5, p: 0, id: 'vl20', c: k, ops: [{ op: 'heal', n: 500 }], x: {} }); g.go(); g.do('ns', k); assert.equal(g.sched[0].t, 4, 'nhanh hơn 1 lượt');
  g = arena('vl'); const p = g.put(0, 'Nghịch Lý Thời Gian', 'h'); g.P[0].lp = 6000; g.P[0].hist = [12000, 6000]; g.go(); g.do('act', p); assert.equal(g.P[0].lp, 10500, 'hồi tối đa 4500');
  let live = 0; for (let i = 0; i < 60; i++) { g = arena('vl'); g.rs = i; const m = g.put(0, 'Con Mèo Của Schrödinger'); for (let j = 0; j < i; j++) g.rnd(); if (!g.destroy(m, { battle: 1, p: 1 })) live++; } assert.ok(live > 15 && live < 45, 'khoảng một nửa số lần sống: ' + live);
});
test('Văn Đàn: ba chương, sang trang, quay về chương 1, Chí Phèo tự hủy cuối lượt', () => {
  const g = arena('vh'); const c = g.put(0, 'Chí Phèo', 'm', { ch: 2 }), s = g.put(0, 'Sang Trang Mới', 'h'), v = g.put(0, 'Viết Lại Kết Cục', 'h'); g.go(); assert.ok(!g.has(c, 'all')); assert.equal(g.atk(c), 2800);
  g.do('act', s); assert.equal(c.ch, 3); assert.ok(g.has(c, 'all')); assert.equal(g.atk(c), 4100); assert.equal(makeView(g, 1).pl[0].m[0].ch, 3);
  g.do('act', v); assert.equal(c.ch, 1); assert.ok(g.has(c, 'must')); c.ch = 3; g.raise('end'); const it = g.settle(null); let r = it.next(); while (!r.done) r = it.next([0]); assert.equal(c.z, 'g');
  const h = arena('vh'), k = h.put(0, 'Kim Trọng', 'h'); h.go(); h.do('ns', k); assert.equal(k.ch, 1); assert.equal(h.P[0].h.length, 1); h.nextCh(k); assert.equal(k.ch, 2); h.nextCh(k); h.nextCh(k); assert.equal(k.ch, 3, 'dừng ở chương 3');
});
test('Triết Gia: đối thủ là người chọn, chỉ một điều làm được thì điều đó xảy ra', () => {
  for (const pick of [0, 1]) { const g = arena('tg'); const s = g.put(0, 'Bài Toán Xe Điện', 'h'), t = g.put(1, HK); let who = -1; g.go(); g.do('act', s, undefined, (q) => (q.dl ? ((who = q.p), [pick]) : undefined)); assert.equal(who, 1); assert.equal(t.z, pick ? 'm' : 'g'); assert.equal(g.P[1].lp, pick ? 11000 : 12000); }
  const g = arena('tg'); const s = g.put(0, 'Bài Toán Xe Điện', 'h'); let asked = 0; g.go(); g.do('act', s, undefined, (q) => { if (q.dl) asked++; }); assert.equal(asked, 0); assert.equal(g.P[1].lp, 11000);
});
test('Bảo Tàng: bản sao lấy chỉ số và hiệu ứng, rời sân thì trở lại như cũ; bản chép tay giảm nửa', () => {
  const g = arena('bt', 'oly'); const z = g.put(1, 'Zeus, Chúa Tể Sấm Sét'), c = g.put(0, 'Cô Gái Đeo Hoa Tai Ngọc Trai'), e = g.put(0, 'Giá Vẽ Trống', 'h'); g.go(); g.do('act', c, undefined, (q) => (q.k === 'sel' ? [q.cards.findIndex((x) => x.u === z.u)] : undefined));
  assert.equal(c.id, z.id); assert.equal(c.D.atk, z.D.atk); assert.equal(c.D.deck, 'bt'); assert.equal(makeView(g, 1).pl[0].m[0].cp, 1);
  g.do('act', e, undefined, (q) => (q.hint === 'copy' ? [q.cards.findIndex((x) => x.u === z.u)] : undefined)); const k = g.mon(0).find((m) => m.D.sub === 'token'); assert.equal(k.D.atk, 1500); assert.equal(k.D.fx.length, 0);
  g.destroy(c, { battle: 1, p: 1 }); assert.equal(CARDS[c.id].name, 'Cô Gái Đeo Hoa Tai Ngọc Trai'); g.destroy(k, { battle: 1, p: 1 }); assert.equal(k.z, 'none');
});
test('Đại Tội: bị phạt khi rút thêm, hồi LP, đánh hai lần, ngồi yên; tối đa 7 ấn', () => {
  const run = (g) => { const it = g.settle(null); let r = it.next(); while (!r.done) r = it.next(auto(r.value)); };
  let g = arena('dt'); g.put(0, 'Mammon, Tội Tham Lam'); g.phase = 'm1'; g.drawN(1, 1); run(g); assert.equal(g.P[1].sin, 1);
  g = arena('dt'); g.put(0, 'Beelzebub, Tội Phàm Ăn'); g.lp(1, 500, 'heal'); run(g); assert.equal(g.P[1].sin, 1); assert.equal(g.P[1].lp, 11900);
  g = arena('tc', 'dt'); g.put(1, 'Satan, Tội Phẫn Nộ', 'm', { pos: 'd' }); const a = g.put(0, HK), b = g.put(0, HK), d = g.put(1, 'Tiểu Quỷ Xúi Giục'), d2 = g.put(1, 'Tiểu Quỷ Xúi Giục'); g.go(); g.do('battle'); g.hit(a, d); assert.equal(g.P[0].sin, 2, 'một ấn từ Satan, một từ Tiểu Quỷ'); g.hit(b, d2); assert.ok(g.P[0].sin >= 2); assert.equal(g.mon(0).length, 1, 'Satan phá 1 quái');
  g = arena('tc', 'dt'); g.put(1, 'Belphegor, Tội Lười Biếng', 'm', { pos: 'd' }); g.go(); g.do('end'); g.it = (function* () { g.raise('oIdle', null, { p: 0 }); yield* g.settle(null); })(); g.step(); assert.equal(g.P[0].sin, 1);
  g = arena('dt'); const t = g.put(0, 'Trái Cấm', 'h'); g.P[1].sin = 6; g.go(); g.do('act', t); assert.equal(g.P[1].sin, 7);
});
test('Tarot: mỗi chiều một hiệu ứng, xoay chiều, chọn trước chiều, bói bài không lộ cho đối thủ', () => {
  let g = arena('ta'); const h = g.put(0, 'Người Treo Ngược (XII)', 'm', { ori: 1 }), n0 = g.P[0].h.length; g.it = (function* () { g.destroy(h, { battle: 1, p: 1 }); yield* g.settle(null); yield* g.idle(false); })(); g.step(); g.idleAll(); assert.equal(g.P[0].h.length, n0 + 2, 'chiều xuôi chết thì rút 2');
  g = arena('ta'); const s = g.put(0, 'Ách Gậy', 'h'), t = g.put(0, 'Thần Chết (XIII)', 'h'), x = g.put(1, HK); g.put(0, HK); g.put(0, HK); g.go(); g.do('act', s, undefined, (q) => (q.ft ? [1] : undefined)); assert.equal(g.P[0].fate, 2); g.do('ns', t, undefined, (q) => (q.hint === 'cost' ? [0] : undefined)); assert.equal(t.ori, 2); assert.equal(x.z, 'g', 'chiều ngược phá 1 quái');
  g = arena('ta'); const p = g.put(0, 'Nữ Tư Tế (II)', 'h'); g.P[0].fate = 2; g.go(); const n = g.req.acts.findIndex((a) => a.k === 'ns' && a.u === p.u); g.answer(0, [n]); while (g.req.hint !== 'scry') g.answer(g.req.p, auto(g.req)); const top = g.P[1].d.at(-1); assert.equal(g.req.cards[0].id, top.id); assert.equal(makeView(g, 1).req.cards, undefined); g.answer(0, [0]); assert.equal(g.P[1].d[0], top);
});
test('Nhạc Viện: nốt cao hơn thì nối dài, thấp hơn thì bắt đầu lại, Si nối về Đô, cao trào kết thúc giai điệu', () => {
  const g = arena('nv'), N = (n) => g.playNote(0, { D: { nt: n } }), m = () => [g.P[0].mel.n, g.P[0].mel.l]; N(1); N(3); N(7); assert.deepEqual(m(), [7, 3]); N(1); assert.deepEqual(m(), [1, 4]); N(1); assert.deepEqual(m(), [1, 1]); N(4); N(5);
  const c = g.put(0, 'Cao Trào', 'h'); g.pending = []; g.go(); g.do('act', c); assert.equal(g.P[0].mel.l, 0); assert.equal(g.P[1].lp, 12000 - 1000, '4 nốt × 300, tối đa 1000');
});
test('lá hệ: tăng CÔNG đúng hệ, thưởng thêm khi phá đúng hệ bị khắc', () => {
  const g = arena('oly'); const q = g.put(0, 'Zeus, Chúa Tể Sấm Sét'), w = g.put(0, HK), a0 = g.atk(q), b0 = g.atk(w); g.put(0, 'Hào Quang Bất Diệt', 's'); assert.equal(g.atk(q) - a0, q.D.attr === 'Quang' ? 300 : 0); assert.equal(g.atk(w), b0);
  for (const [name, bonus] of [['Freya, Nữ Thần Chiến Trận', 0], ['Loki, Kẻ Lừa Dối', 1]]) { const h = arena('oly'); h.put(0, 'Zeus, Chúa Tể Sấm Sét'); const t = h.put(1, name), s = h.put(0, 'Quang Diệt Ám', 'h'); h.go(); h.do('act', s); assert.equal(t.z, 'g'); assert.equal(h.P[0].h.length, bonus); assert.equal(h.P[0].lp, 10800 + 800 * bonus); }
});
test('tổng kết trận: sát thương theo lá, đòn mạnh nhất, khoảng cách LP lớn nhất', () => {
  const g = arena('oly'); const z = g.put(0, 'Zeus, Chúa Tể Sấm Sét'); g.go(); g.do('battle'); g.hit(z, null); g.surrender(1); const s = summary(g); assert.equal(s.pl[0].dmg, g.atk(z)); assert.deepEqual(s.pl[0].hit, [g.atk(z), z.id]); assert.equal(s.pl[1].gap, g.atk(z)); assert.equal(s.turns, 3);
});
test('Truy nã: gây án thì tiền thưởng tăng, bên phá hủy lĩnh thưởng, tiêu tiền để trả giá, chạy sang phe đối thủ', () => {
  let g = arena('pt'); const b = g.put(0, 'Clyde Barrow', 'h'), t = g.put(1, 'Tiểu Quỷ Xúi Giục'); g.P[1].lp = 5000; g.go(); g.do('ns', b); assert.equal(b.bty, 1); assert.equal(makeView(g, 1).pl[0].m[0].bt, 1);
  g.do('battle'); g.hit(b, t); assert.equal(b.bty, 2); assert.equal(t.z, 'g');
  b.bty = 3; const lp = g.P[1].lp, h = g.P[1].h.length; g.destroy(b, { battle: 1, p: 1 }); assert.equal(g.P[1].lp, lp + 1200); assert.equal(g.P[1].h.length, h + 1); assert.equal(b.bty, 0);
  g = arena('pt'); const c = g.put(0, 'Al Capone'); c.bty = 3; g.go(); const i = c.D.fx.findIndex((e) => e.bty); const n0 = g.P[0].h.length; g.do('act', c, i); assert.equal(c.bty, 1); assert.equal(g.P[0].h.length, n0 + 2);
  g = arena('pt'); const r = g.put(0, 'Rome Bốc Cháy', 'h'); g.put(0, 'Marcus Brutus').bty = 3; g.put(1, HK); g.go(); assert.ok(!g.req.acts.some((a) => a.u === r.u && a.k === 'act'), 'thiếu tiền thì không dùng được');
  g = arena('pt'); const x = g.put(0, 'Trần Ích Tắc'), z = g.put(0, HK); g.go(); g.do('act', x, x.D.fx.findIndex((e) => e.ops?.[0].op === 'defect')); assert.equal(x.ctl, 1); assert.equal(x.bty, 2); const l0 = (g.P[0].lp = 4000); g.do('battle'); g.hit(z, x); assert.equal(g.P[0].lp, l0 + 800); assert.ok(g.P[0].g.includes(x), 'về Mộ của chủ gốc');
});
test('lá chung mới: hút máu, tẩm độc, đọ bài, soi tay, luân hồi, gậy ông đập lưng ông', () => {
  let g = arena('oly'); const v = g.put(0, 'Ma Cà Rồng Lữ Khách'); g.P[0].lp = 3000; g.go(); g.do('battle'); g.hit(v, null); assert.equal(g.P[0].lp, 3800); assert.equal(g.P[1].lp, 10400);
  g = arena('oly'); const s = g.put(1, 'Rắn Lục Đuôi Đỏ', 'm', { pos: 'd' }), q = g.put(0, 'Người Đá Ngàn Năm'); g.go(); g.do('battle'); g.hit(q, s); assert.equal(s.z, 'g'); assert.equal(q.z, 'm', 'rắn chết trước thì không kịp đầu độc');
  g = arena('oly'); const s2 = g.put(1, 'Rùa Cõng Đảo', 'm', { pos: 'd' }), k = g.put(0, HK); g.put(1, 'Dao Tẩm Độc', 's').eq = s2.u; g.go(); g.do('battle'); g.hit(k, s2); assert.equal(k.z, 'g', 'giao chiến với quái tẩm độc'); assert.equal(s2.z, 'm');
  g = arena('oly'); const d = g.put(0, 'Đọ Bài May Rủi', 'h'); const D = (p, nm) => { const c = g.mk(nameToId(nm), p, 'd'); g.P[p].d.push(c); return c; }; const mine = D(0, 'Zeus, Chúa Tể Sấm Sét'), op = D(1, HK); g.go(); g.do('act', d); assert.ok(g.ev.some((e) => e.t === 'clash' && e.win)); assert.equal(g.P[0].h.length, 2); assert.equal(g.P[0].d[0], mine); assert.equal(g.P[1].d[0], op);
  g = arena('oly'); const w = g.put(0, 'Kẻ Buôn Tin', 'h'), hid = g.put(1, 'Phản Lực', 'h'); g.go(); g.answer(0, [g.req.acts.findIndex((a) => a.k === 'ns' && a.u === w.u)]); while (g.req.k !== 'sel') g.answer(g.req.p, auto(g.req)); assert.equal(g.req.look, 1); assert.equal(g.req.cards[0].id, hid.id); assert.equal(makeView(g, 1).req.cards, undefined); assert.ok(g.answer(0, []));
  g = arena('oly'); const r = g.put(0, 'Vòng Luân Hồi', 'h'); for (let i = 0; i < 4; i++) g.put(0, HK, 'g'); const dn = g.P[0].d.length; g.go(); g.do('act', r); assert.equal(g.P[0].h.length, 2); assert.equal(g.P[0].d.length, dn + 2);
  g = arena('oly'); const a = g.put(0, HK); const tr = g.put(1, 'Gậy Ông Đập Lưng Ông', 's', { up: false }); tr.ts = 1; g.go(); g.do('battle'); g.hit(a, null, (y) => (y.k === 'chain' ? [0] : undefined)); assert.equal(g.P[0].lp, 11000); assert.equal(g.P[1].lp, 12000);
});
test('chỉ 3 lá chung có mặt ở mọi bộ', async () => { const { DECKLIST } = await import('../game/index.js'); const D = Object.values(DECKLIST), all = D[0].main.filter((i) => i[0] === 'c' && /^c\d/.test(i) && D.every((d) => d.main.includes(i))); assert.equal(new Set(all).size, 3); });

test('Oan gia ngõ hẹp: đủ 188 cặp, bộ 19-01 đứng ngoài, gặp ở hai phía đối diện mới diễn, đúng hiệu ứng, mỗi cặp 1 lần mỗi trận', () => {
  const F = publicCards().feuds; assert.equal(F.length, 188); assert.equal(new Set(F.map((f) => [f.a, f.b].sort().join())).size, 188); assert.ok(F.every((f) => CARDS[f.a].deck !== 'lp' && CARDS[f.b].deck !== 'lp')); for (const f of F) { assert.notEqual(f.a, f.b); assert.ok(f.qa && f.qb && f.why); }
  const run = (g) => { const it = g.settle(null); let r = it.next(), n = 0; while (!r.done && n++ < 50) r = it.next(auto(r.value)); };
  F.forEach((f, i) => { for (const p of [0, 1]) { // người nói trước đứng ở phía nào cũng được
    const g = arena('oly'), a = g.put(p, CARDS[f.a].name), b = g.put(1 - p, CARDS[f.b].name), v = [g.atk(a), g.atk(b)], lp = g.P.map((P) => P.lp), h = g.P.map((P) => P.h.length), na = [g.has(a, 'noatk'), g.has(b, 'noatk')]; g.feud();
    const ev = g.ev.filter((e) => e.t === 'feud' && e.i === i); assert.equal(ev.length, 1); assert.equal(ev[0].a, a.u);
    assert.equal(g.atk(a) - v[0], f.fx === 'dd' || f.fx === 'ac' ? 500 : 0, f.a); assert.equal(g.atk(b) - v[1], f.fx === 'dd' ? 500 : 0); assert.equal(g.has(a, 'noatk'), na[0] || f.fx === 'sa'); assert.equal(g.has(b, 'noatk'), na[1] || f.fx === 'sb'); assert.ok(!(na[0] && f.fx === 'sa') && !(na[1] && f.fx === 'sb'), 'hiệu ứng phải có tác dụng thật');
    assert.deepEqual(g.P.map((P) => P.lp), lp.map((x) => x + (f.fx === 'hn' ? 500 : 0))); assert.deepEqual(g.P.map((P) => P.h.length), h.map((x) => x + (f.fx === 'tl' ? 1 : 0)));
    run(g); assert.equal(g.ev.filter((e) => e.t === 'feud' && e.i === i).length, 1, 'không diễn lại');
  } });
  let g = arena('dv'); g.put(0, 'Trần Hưng Đạo'); g.put(0, 'Trần Ích Tắc'); g.feud(); assert.ok(!g.ev.some((e) => e.t === 'feud'), 'cùng một phía thì không');
  g = arena('dv'); g.put(0, 'Trần Hưng Đạo'); g.put(1, 'Trần Ích Tắc', 'm', { up: false, pos: 'd' }); g.feud(); assert.ok(!g.ev.some((e) => e.t === 'feud'), 'quái úp thì không');
  g = arena('vl'); const c = g.put(0, 'Niels Bohr', 'h'); g.put(1, 'Marie Curie'); g.put(0, 'Albert Einstein', 'm'); g.go(); g.do('ns', c); assert.ok(g.ev.some((e) => e.t === 'feud'), 'tự diễn trong trận thật'); assert.equal(g.P[1].lp, 12500);
});
test('nhật ký trận: đủ diễn biến, không lộ lá giấu của đối thủ', () => {
  const g = arena('oly'); const s = g.put(0, 'Phản Lực', 'h'), m = g.put(0, HK, 'h'); g.go(); g.do('sst', s); g.do('set', m); const mine = matchLog(g, 0).slice(-2), opp = matchLog(g, 1).slice(-2);
  assert.deepEqual(mine.map((r) => r[2]), [s.id, m.id]); assert.deepEqual(opp.map((r) => r[2]), [0, 0]); assert.deepEqual(opp.map((r) => r[3].m), [0, 1]);
  for (const r of matchLog(g, 1)) if (r[0] === 'draw' && r[1] === 0) assert.deepEqual(r[3].ids, [], 'không lộ lá đối thủ rút');
});

// ---------- dữ liệu lá và tranh ----------
const read = (f) => JSON.parse(fs.readFileSync(new URL('../public/' + f, import.meta.url)));
test('cards.json khớp với định nghĩa lá bài (nếu lỗi: chạy npm run cards)', () => { assert.deepEqual(read('cards.json'), JSON.parse(JSON.stringify(publicCards()))); });
test('lá nào cũng có tranh và chữ hiệu ứng sạch', () => {
  const I = read('icons.json');
  for (const c of Object.values(publicCards().cards)) { assert.ok(I[c.ic], c.n); assert.ok(c.sb === 'normal' || c.sb === 'token' || c.tx.length || c.k !== 'M', c.n); for (const t of c.tx) assert.ok(!/undefined|NaN|\[object|\s\s|: \.|^\./.test(t), c.n + ': ' + t); }
});
test('mỗi lá đều có tranh và có ghi nguồn tác giả', () => {
  const A = read('art/index.json'), C = read('art/credits.json');
  for (const id of Object.keys(publicCards().cards)) { assert.ok(A.sheets[A.cards[id]]?.ids.includes(id), id); assert.ok(C[id]?.[0] && C[id][2], 'thiếu nguồn ' + id); assert.ok(fs.existsSync(new URL(`../public/art/${A.cards[id]}.webp`, import.meta.url))); }
});

// ---------- Ván Cờ Bất Tử ----------
const at = (g, p, name, i, o) => { const c = g.put(p, name, 'm', o); g.P[p].m[c.i] = null; g.P[p].m[i] = c; c.i = i; return c; };
const drain = (g, it, pick) => { let r = it.next(), n = 0; while (!r.done && n++ < 80) { g.req = r.value; r = it.next(auto(r.value, pick)); } };
test('Quân cờ: ngắm đúng cột, Tượng làm yếu, bị 2 quân ngắm là bị chiếu, Thế Thủ thì không ngắm', () => {
  const g = arena('cv', 'oly'), v = at(g, 1, HK, 2), x = at(g, 0, 'Xe Công Thành', 2); assert.deepEqual(g.aimed(x), [2]); assert.equal(g.aims(v), 1); assert.ok(!g.has(v, 'noatk'));
  const b = at(g, 0, 'François Philidor', 1); assert.deepEqual(g.aimed(b), [2, 4]); assert.equal(g.atk(v), 1900 - 300); assert.equal(g.aims(v), 2); assert.ok(g.has(v, 'noatk') && g.has(v, 'nopos') && g.flags(v).includes('chk'));
  assert.deepEqual(makeView(g, 1).aim[1], [0, 0, 2, 0, 1]); b.pos = 'd'; assert.equal(g.aims(v), 1); assert.equal(g.atk(v), 1900); b.pos = 'a'; g.flag(b, 'sil', 'turn'); assert.equal(g.aims(v), 1);
  const n = at(g, 0, 'Kỵ Mã Nhảy Vọt', 0); assert.deepEqual(g.aimed(n), [2]); const q = at(g, 0, 'Vera Menchik', 4); assert.deepEqual(g.aimed(q), [0, 1]);
});
test('Quân cờ: Xe đánh thẳng khi cột đối diện trống, Mã bỏ qua khiêu khích', () => {
  const g = arena('cv', 'oly'), x = at(g, 0, 'Xe Công Thành', 0), t = at(g, 1, 'Người Gác Cổng Thiên Mệnh', 2); assert.ok(!g.atkTargets(x).includes(null), 'khiêu khích vẫn chặn Xe'); t.pos = 'a';
  g.P[1].m[2] = null; const y = at(g, 1, HK, 2); g.P[1].m[4] = null; assert.ok(g.atkTargets(x).includes(null)); at(g, 1, HK, 4); assert.ok(!g.atkTargets(x).includes(null), 'cột bị chắn'); assert.ok(g.atkTargets(x).includes(y));
  const n = at(g, 0, 'Kỵ Mã Nhảy Vọt', 1); const k = at(g, 1, 'Người Gác Cổng Thiên Mệnh', 0); assert.deepEqual(g.atkTargets(x), [k]); assert.equal(g.atkTargets(n).length, 3);
});
test('Tốt: tiến ở đầu mỗi lượt, đủ 3 bước thì phong cấp ngay tại ô đó; Tốt Thông đi trước 1 bước', () => {
  const g = arena('cv', 'oly'), t = at(g, 0, 'Tốt Tiên Phong', 3); g.put(0, 'Hậu Trắng, Nữ Hoàng Bàn Cờ', 'h'); drain(g, g.advance(t, 1)); assert.equal(t.stp, 1); assert.equal(makeView(g, 1).pl[0].m[3].sp, 1); drain(g, g.advance(t, 1)); assert.equal(t.z, 'm');
  drain(g, g.advance(t, 1), (q) => (q.hint === 'good' && q.k === 'sel' ? [q.cards.findIndex((c) => CARDS[c.id].boss)] : undefined)); assert.equal(t.z, 'g'); assert.equal(g.P[0].m[3].D.name, 'Hậu Trắng, Nữ Hoàng Bàn Cờ');
  const h = arena('cv', 'oly'), s = h.put(0, 'Tốt Thông', 'h'); h.go(); h.do('ns', s); assert.equal(s.stp, 1); h.setPos(s, 'd', false); assert.equal(s.stp, 0);
  const k = arena('cv', 'oly'), a = k.put(0, 'Tốt Thí'), b = k.put(1, HK); void b; k.go(); k.do('end'); k.tp = 1; k.it = k.doTurn(); k.step(); k.idleAll(); assert.equal(a.stp, 1, 'tiến cả ở lượt đối thủ');
});
test('Vua bị phá hủy thì chủ mất 1000 LP; Tốt được Vua che chở', () => {
  const g = arena('cv', 'oly'), k = at(g, 0, 'Vua Trắng, Bậc Quân Vương', 2), t = at(g, 0, 'Tốt Thí', 1), x = at(g, 0, 'Xe Công Thành', 0); assert.equal(g.atk(x), x.D.atk + 300); assert.ok(!g.destroy(t, { battle: 1, p: 1 })); assert.ok(g.has(k, 'shy'));
  g.destroy(k, { fx: 1, p: 1 }); drain(g, g.settle(null)); assert.equal(g.P[0].lp, 11000); assert.equal(summary(g).pl[1].dmg, 0); assert.ok(g.destroy(t, { battle: 1, p: 1 }));
});
test('Chọn cột: cả hai người được hỏi khi có bộ cờ, trận khác thì không; đổi cột, Nhập Thành, Ván Cờ Bất Tử', () => {
  let g = arena('cv', 'oly'), c = g.put(0, HK, 'h'), asked = 0; g.go(); g.do('ns', c, undefined, (q) => (q.k === 'slot' ? ((asked = q.slots.length), [3]) : undefined)); assert.equal(asked, 5); assert.equal(c.i, 3); assert.equal(g.P[0].m[3], c);
  g = arena('oly', 'cv'); c = g.put(0, HK, 'h'); g.go(); g.do('set', c, undefined, (q) => (q.k === 'slot' ? (assert.equal(makeView(g, 1).req.src, undefined), [4]) : undefined)); assert.equal(c.i, 4);
  g = arena('oly', 'tc'); c = g.put(0, HK, 'h'); g.go(); g.do('ns', c, undefined, (q) => { assert.notEqual(q.k, 'slot'); }); assert.equal(c.i, 0);
  g = arena('cv', 'oly'); const f = g.put(0, 'Bàn Cờ 64 Ô', 'f'), a = at(g, 0, 'Xe Công Thành', 0), b = at(g, 0, 'Tốt Thí', 4); g.go(); g.do('act', f, undefined, (q) => (q.k === 'sel' ? [q.cards.findIndex((x) => x.u === a.u)] : q.k === 'slot' ? [q.slots.indexOf(4)] : undefined)); assert.equal(a.i, 4); assert.equal(b.i, 0); assert.equal(g.P[0].m[0], b);
  g = arena('cv', 'oly'); const w = g.put(0, 'Ván Cờ Bất Tử 1851', 'h'), k = g.put(0, 'Vua Trắng, Bậc Quân Vương'), t = g.put(0, 'Tốt Thí'), v = g.put(1, HK); g.P[0].lp = 3000; g.go(); g.do('act', w); assert.equal(k.z, 'm'); assert.equal(t.z, 'g'); assert.equal(v.z, 'g');
  g = arena('oly', 'cv'); const n = g.put(1, 'Nhập Thành', 's', { up: false }), m = g.put(1, 'Xe Công Thành'), h = g.put(0, HK); n.ts = 0; g.go(); g.do('battle'); g.hit(h, m, (q) => (q.k === 'chain' ? [0] : undefined)); assert.equal(m.z, 'm'); assert.ok(m.fl.some((x) => x.f === 'once')); assert.equal(g.P[0].lp, 12000);
});
test('Hạt lúa trên bàn cờ nhân đôi tới 800', () => { const g = arena('cv', 'oly'), s = g.put(0, 'Sissa Và Bàn Cờ Lúa'); let lp = 12000; for (const n of [50, 100, 200, 400, 800, 800]) { g.turn += 2; drain(g, g.run({ op: 'rice' }, { c: s, p: 0, x: {} })); lp -= n; assert.equal(g.P[1].lp, lp); } });
test('lá chung đợt ba: chặn từ tay, xúc xắc, đoán bài, thay tay, đổi tù binh, dùng lại từ Mộ', () => {
  let g = arena('oly', 'tc'); const run = (o, c, pick) => drain(g, g.run(o, { c, p: 0, x: {} }, null), pick), any = () => g.put(0, 'Đố Vui Có Thưởng', 's');
  const top = () => g.P[0].d[g.P[0].d.length - 1], K = { M: 0, S: 1, T: 2 }; let t = top(); run({ op: 'guess', n: 1 }, any(), () => [K[t.D.kind]]); assert.equal(t.z, 'h'); t = top(); run({ op: 'guess', n: 1 }, any(), () => [(K[t.D.kind] + 1) % 3]); assert.equal(t.z, 'g');
  g = arena('oly', 'tc'); for (let i = 0; i < 4; i++) g.put(0, HK, 'h'); const H = [...g.P[0].h], d = g.P[0].d.length; run({ op: 'redraw' }, any()); assert.equal(g.P[0].h.length, 4); assert.equal(g.P[0].d.length, d); assert.ok(H.some((c) => c.z === 'd'));
  g = arena('oly', 'tc'); const a = g.put(0, 'Chim Đưa Tin'), b = g.put(1, 'Người Đá Ngàn Năm'); run({ op: 'trade' }, any()); assert.equal(a.ctl, 1); assert.equal(b.ctl, 0); assert.equal(g.P[0].m[b.i], b); assert.equal(g.P[1].m[a.i], a); g.destroy(b, { battle: 1, p: 1 }); assert.equal(b.z, 'm'); g.move(b, 'g'); assert.ok(g.P[1].g.includes(b));
  const seen = new Set(); for (let i = 0; i < 40; i++) { g = arena('oly', 'tc'); for (let j = 0; j < i; j++) g.rnd(); run({ op: 'dice', a: [{ op: 'heal', n: 1 }], b: [{ op: 'heal', n: 2 }], c: [{ op: 'heal', n: 3 }] }, any()); const n = g.ev.findLast((e) => e.t === 'dice').n; seen.add(n); assert.equal(g.P[0].lp, 12000 + (n < 3 ? 1 : n < 6 ? 2 : 3)); } assert.equal(seen.size, 6);
  g = arena('oly', 'tc'); const z = g.put(0, 'Người Đá Ngàn Năm', 'h'), w = g.put(0, HK), o = g.put(1, 'Cô Bé Chặn Cổng', 'h'); void w; g.go(); g.do('ns', z, undefined, (q) => (q.k === 'chain' ? [0] : undefined)); assert.equal(z.z, 'm', 'Cấp 5 thì không bị chặn'); assert.equal(o.z, 'h');
  g = arena('oly', 'tc'); const y = g.put(0, 'Zeus, Chúa Tể Sấm Sét', 'h'), r = g.put(1, 'Cô Bé Chặn Cổng', 'h'); g.put(0, HK); g.put(0, HK); g.go(); g.do('ns', y, undefined, (q) => (q.k === 'chain' && q.p === 1 ? [0] : undefined)); assert.equal(y.z, 'h'); assert.equal(r.z, 'g'); assert.equal(g.P[1].lp, 11300);
  g = arena('oly', 'tc'); const s = g.put(0, 'Bức Thư Từ Cõi Chết', 'g'); g.go(); g.do('act', s); assert.equal(s.z, 'x'); assert.equal(g.P[0].h.length, 1);
});
test('cái giá khi triệu hồi là bắt buộc: Hiệp Sĩ Gãy Kiếm phải bỏ 1 lá, không được bỏ qua', () => {
  const g = arena('oly', 'tc'), k = g.put(0, 'Hiệp Sĩ Gãy Kiếm', 'h'); for (let i = 0; i < 3; i++) g.put(0, HK, 'h'); let yes = 0; g.go(); g.do('ns', k, undefined, (q) => { if (q.yes) yes++; }); assert.equal(yes, 0); assert.equal(g.P[0].h.length, 2);
});
test('câu chữ của thế lưỡng nan khớp số thật, không lệch khi chỉnh số', () => {
  let n = 0; for (const c of Object.values(CARDS)) for (const e of c.fx) for (const o of e.ops || []) if (o.op === 'dil') for (const [L, t] of [[o.a, o.ta], [o.b, o.tb]]) for (const y of L) if (y.op === 'heal' || y.op === 'dmg') { n++; assert.ok(t.includes(`${y.op === 'heal' ? 'hồi' : 'Mất'} ${y.n} LP`), `${c.name}: ${t}`); } assert.ok(n > 8);
});

// ---------- cơ chế của 4 bộ mới: ngày đêm, treo cổ, se duyên, vật nguyền, thế võ, máy bay, tàu ngầm, chỉ điểm ----------
{
/** Tìm mã lá theo tên đầy đủ hoặc phần trước dấu phẩy. */
const nameToId = (n) => { const c = Object.values(CARDS).find((x) => x.name === n) || Object.values(CARDS).find((x) => x.name.split(',')[0] === n); assert.ok(c, 'không có lá ' + n); return c.id; };
const auto = (q, pick) => pick?.(q) ?? (q.k === 'sel' ? [...Array(Math.max(q.min, Math.min(1, q.max))).keys()] : q.k === 'chain' ? [] : [0]);
function arena(a, b = 'tc') { // lượt 3 của người 0, sân và tay trống
  const g = new Duel({ decks: [a, b], seed: 7, first: 0 });
  g.all = (pick) => { let n = 0; while (!g.over && g.req && g.req.k !== 'idle' && g.req.k !== 'battle' && n++ < 80) assert.ok(g.answer(g.req.p, auto(g.req, pick)), JSON.stringify(g.req).slice(0, 200)); };
  g.has1 = (k, c, i) => g.req?.acts?.some((x) => x.k === k && (!c || x.u === c.u) && (i === undefined || x.i === i));
  g.do = (k, c, i, pick) => { const n = g.req.acts.findIndex((x) => x.k === k && (!c || x.u === c.u) && (i === undefined || x.i === i)); assert.ok(n >= 0, `không có hành động ${k} ${c?.D.name || ''}`); assert.ok(g.answer(g.req.p, [n])); g.all(pick); };
  g.hit = (a, t, pick) => { const n = g.req.atks.findIndex((x) => x.a === a.u && x.t === (t?.u || 0)); assert.ok(n >= 0, `không đánh được ${t?.D.name || 'trực tiếp'}`); assert.ok(g.answer(g.req.p, [n])); g.all(pick); };
  g.aims2 = (a, t) => g.req.k === 'battle' && g.req.atks.some((x) => x.a === a.u && x.t === (t?.u || 0));
  g.pass = (pick) => { if (g.req.k === 'battle') { g.answer(g.req.p, [g.req.n - 1]); g.all(pick); } g.do('end', null, undefined, pick); };
  g.all(); g.pass(); g.pass(); assert.equal(g.turn, 3);
  for (const P of g.P) { P.h.length = 0; P.m.fill(null); P.s.fill(null); P.f = null; }
  g.put = (p, name, z = 'm', o = {}) => { const c = g.mk(nameToId(name), p, 'none'); if (z === 'h' || z === 'g' || z === 'd') { g.P[p][z].push(c); c.z = z; c.up = z === 'g'; } else { const q = o.on ?? p; c.ctl = q; const i = g.P[q][z].indexOf(null); g.P[q][z][i] = c; c.i = i; c.z = z; c.up = o.up ?? true; c.pos = o.pos || 'a'; c.ts = 1; if (z === 'm' && c.up) g.enter(c); g.pending.length = 0; } return c; };
  g.go = () => { g.it = (function* () { g.setPhase('m1'); for (;;) { const r = yield* g.idle(true); if (r === 'battle') { g.setPhase('bp'); yield* g.battlePhase(); g.setPhase('m2'); yield* g.idle(false); } break; } g.setPhase('end'); g.raise('end'); yield* g.settle({ t: 'end', p: g.tp }); for (const c of g.allField()) { c.mods = c.mods.filter((m) => m.u > g.turn); c.fl = c.fl.filter((f) => f.u > g.turn); } for (;;) { g.tp = 1 - g.tp; yield* g.doTurn(); } })(); g.step(); g.all(); };
  return g;
}
const idx = (c, t, op) => c.D.fx.findIndex((e) => e.t === t && (!op || e.ops.some((o) => o.op === op)));

test('ngày đêm: 2 lượt đổi một lần, trận không có Ma Sói thì không có trời', () => {
  assert.equal(new Duel({ decks: ['oly', 'tc'], seed: 1 }).sky, null);
  const g = new Duel({ decks: ['oly', 'ms'], seed: 3 }), r = lcg(5), S = {}; let n = 0; while (!g.over && g.turn < 9 && n++ < 3000) { S[g.turn] ??= []; if (g.req.k === 'idle') S[g.turn].push(g.sky.n); const L = g.req; g.answer(L.p, L.k === 'idle' ? [L.n - 1] : L.k === 'chain' ? [] : L.k === 'battle' ? [L.n - 1] : botAnswer(g, r)); }
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map((t) => S[t][0]), [0, 0, 1, 1, 0, 0, 1, 1]);
});
test('Ma Sói chỉ mạnh ban đêm; Trăng Tròn kéo đêm đến hết lượt sau; Đêm Nay Ai Chết? chạy cả hai chiều', () => {
  const g = arena('ms'); g.setSky(0); const w = g.put(0, 'Ma Sói Đầu Đàn'), v = g.put(0, 'Sói Đội Lốt Cừu'), s = g.put(0, 'Trăng Tròn', 'h'); g.put(0, 'Đêm Nay Ai Chết?', 's'); g.pending.length = 0; g.go(); const lp = g.P[1].lp;
  assert.equal(g.atk(w), 2700); assert.equal(g.has(v, 'shy'), true); assert.equal(g.has(w, 'all'), false);
  g.do('act', s); assert.equal(g.sky.n, 1); assert.equal(g.atk(w), 2700 + 300 + 500); assert.equal(g.atk(v), 1700 + 500 + 300 + 500); assert.equal(g.has(v, 'shy'), false); assert.equal(g.has(w, 'all'), true); assert.equal(g.P[1].lp, lp - 500);
  const t = g.turn, me = g.P[0].lp; g.pass(); assert.equal(g.turn, t + 1); assert.equal(g.sky.n, 1, 'lượt kế tiếp vẫn là đêm'); g.pass(); assert.equal(g.sky.n, 0, 'rồi trời sáng'); assert.equal(g.P[0].lp, me + 700); assert.equal(g.atk(w), 2700);
});
test('treo cổ: mình đề cử 2, đối thủ chọn 1; chỉ có 1 quái thì chết luôn; ban đêm Trưởng Làng không bỏ phiếu được', () => {
  const g = arena('ms'); g.setSky(0); const h = g.put(0, 'Trưởng Làng'), a = g.put(1, 'Zeus'), b = g.put(1, 'Ares'), c = g.put(1, 'Hera'); g.go(); let who = [];
  g.do('act', h, idx(h, 'ign', 'hang'), (q) => { who.push(q.p); return q.p === 0 ? [q.cards.findIndex((x) => x.u === a.u), q.cards.findIndex((x) => x.u === b.u)] : [q.cards.findIndex((x) => x.u === b.u)]; });
  assert.deepEqual(who, [0, 1]); assert.equal(b.z, 'g'); assert.equal(a.z, 'm'); assert.equal(c.z, 'm');
  const g2 = arena('ms'); g2.setSky(0); const s = g2.put(0, 'Biểu Quyết Treo Cổ', 'h'), z = g2.put(1, 'Zeus'); g2.go(); g2.do('act', s); assert.equal(z.z, 'g'); assert.equal(g2.P[0].lp, 12000 - 700);
  const g3 = arena('ms'); g3.setSky(1); const t = g3.put(0, 'Trưởng Làng'); g3.put(1, 'Zeus'); g3.go(); assert.equal(g3.has1('act', t), false);
});
test('se duyên: một bên bị phá hủy thì bên kia chết theo, kể cả quái miễn phá hủy; về tay thì hết duyên', () => {
  for (const back of [0, 1]) { const g = arena('ms'), c = g.put(0, 'Bán Sói'), t = g.put(1, 'Zeus'), o = g.put(1, 'Hera'); c.bond = t.u; t.bond = c.u; g.flag(t, 'noed', 'perm'); g.flag(t, 'nobd', 'perm'); if (back) { g.move(c, 'h'); assert.equal(t.z, 'm'); g.destroy(o, {}); assert.equal(t.z, 'm'); } else { g.destroy(c, { fx: 1, p: 1 }); assert.equal(t.z, 'g'); assert.equal(o.z, 'm'); assert.equal(c.bond, 0); } }
  const g = arena('ms'), c = g.put(0, 'Thần Tình Yêu Cupid', 'h'), t = g.put(1, 'Zeus'); g.go(); g.do('ns', c); assert.equal(c.bond, t.u); assert.equal(t.bond, c.u); const v = makeView(g, 1); assert.equal(v.pl[1].m[t.i].bd2, c.u); assert.ok(matchLog(g, 0).some((x) => x[0] === 'bond'));
});
test('soi bài úp: chỉ người dùng thấy, đối thủ không thấy, lá vẫn úp', () => {
  const g = arena('ms'), t = g.put(0, 'Tiên Tri'); const x = g.put(1, 'Hố Bẫy Không Đáy', 's', { up: false }); g.go(); const n = g.req.acts.findIndex((a) => a.u === t.u && a.k === 'act'); g.answer(0, [n]); for (let k = 0; k < 9 && !g.req.look; k++) g.answer(g.req.p, []); assert.ok(g.req.look);
  assert.equal(makeView(g, 0).req.cards[0].id, x.id); assert.equal(makeView(g, 1).req.cards, undefined); assert.equal(x.up, false); g.answer(0, []); assert.equal(makeView(g, 0).pl[1].s[x.i].id, undefined, 'xem xong thì lại không thấy nữa');
});
test('vật nguyền: gửi sang sân đối thủ, hại người giữ, tối đa 2, không chắn đòn trực tiếp, không hiến tế được', () => {
  const g = arena('dn'), r = g.put(0, 'Búp Bê Robert', 'h'), b = g.put(0, 'Ghế Tử Thần Busby', 'h'), o = g.put(0, 'Bình Cổ Basano', 'h'), k = g.put(0, 'Tên Trộm Mộ Xui Xẻo'), hand = () => g.P[0].h.length; g.go();
  const n0 = hand(); g.do('act', r, idx(r, 'hand')); assert.equal(r.ctl, 1); assert.equal(r.own, 0); assert.equal(r.z, 'm'); assert.equal(r.pos, 'd'); assert.equal(hand(), n0, 'gửi đi thì rút bù 1 lá');
  g.do('act', b, idx(b, 'hand')); assert.equal(g.givenN(1), 2); assert.equal(g.has1('act', o), false, 'không gửi được món thứ ba'); assert.equal(g.has(r, 'stuck'), true); assert.equal(g.has(r, 'noatk'), true);
  g.do('battle'); assert.ok(g.aims2(k, null), 'vật nguyền không chắn đòn'); assert.ok(g.aims2(k, r), 'vẫn đánh vào vật nguyền được'); const lp = g.P[1].lp; g.hit(k, null); assert.equal(g.P[1].lp, lp - 1800);
  const l2 = g.P[1].lp; g.pass(); assert.equal(g.tp, 1); assert.equal(g.P[1].lp, l2 - 500, 'Robert hút LP đầu lượt người giữ'); const big = g.put(1, 'Zeus', 'h'), sm = g.put(1, 'Hồng Hài Nhi', 'h'); g.go(); assert.equal(g.has1('ns', big), false, 'không hiến tế vật nguyền');
  const l3 = g.P[1].lp; g.do('ns', sm); assert.equal(g.P[1].lp, l3 - 500, 'Busby hại khi triệu hồi'); const l4 = g.P[1].lp; g.do('act', r, idx(r, 'ign')); assert.equal(g.P[1].lp, l4 - 800); assert.equal(r.z, 'g'); assert.ok(g.P[0].g.includes(r), 'về Mộ của chủ cũ');
});
test('vật nguyền: hiệu ứng hại không được phép bỏ qua; Porsche bị phá thì người giữ mất LP; giữ nguyên quyền thu hồi', () => {
  const g = arena('dn'), t = g.put(0, 'Tranh Cậu Bé Khóc', 'm', { on: 1, pos: 'd' }), p = g.put(0, 'Chiếc Porsche Little Bastard', 'm', { on: 1, pos: 'd' }), s = g.put(0, 'Thu Hồi Tang Vật', 'h'); g.go(); const lp = g.P[1].lp, asked = [];
  g.destroy(p, { fx: 1, p: 0 }); g.it = (function* () { yield* g.settle(null); yield* g.idle(true); })(); g.step(); g.all((q) => { asked.push(q.k); }); assert.equal(g.P[1].lp, lp - 1000); assert.equal(asked.includes('opt'), false);
  const h = g.P[0].h.length; g.do('act', s); assert.equal(t.z, 'h'); assert.ok(g.P[0].h.includes(t)); assert.equal(g.P[0].h.length, h + 1); const d = arena('dn'), x = d.put(0, 'Tranh Cậu Bé Khóc', 'm', { on: 1, pos: 'd' }); d.go(); const n = d.P[1].d.length; d.pass((q) => (q.k === 'opt' && q.p === 1 ? assert.fail('đã hỏi người giữ') : undefined)); assert.equal(d.P[1].d.length, n - 1 - 3); assert.equal(x.ctl, 1);
});
test('thế võ: Cương khắc Khí khắc Nhu khắc Cương, thắng thế được +500; đổi thế 1 lần mỗi lượt', () => {
  const g = arena('vd'), a = g.put(0, 'Tomoe Gozen'), t = g.put(1, 'Nữ Oa Vá Trời'); assert.equal(g.th(a), 1); t.D = { ...t.D, atk: 2000, def: 1700 }; assert.equal(g.th(t), 3); assert.deepEqual(g.edge(a, t), [500, 0]); t.D = { ...t.D, atk: 2000, def: 2500 }; assert.deepEqual(g.edge(a, t), [0, 500]);
  g.go(); g.do('act', a, idx(a, 'ign', 'stance'), (q) => (q.th ? [q.th.indexOf(3)] : undefined)); assert.equal(g.th(a), 3); assert.deepEqual(g.edge(a, t), [500, 0], 'Khí khắc Nhu'); assert.equal(g.has1('act', a), false); assert.equal(makeView(g, 1).pl[0].m[a.i].th, 3);
  g.do('battle'); const w = g.req.atks.find((x) => x.a === a.u && x.t === t.u); assert.equal(w.x, 500); t.pos = 'a'; const lp = g.P[1].lp; g.hit(a, t); assert.equal(t.z, 'g'); assert.equal(g.P[1].lp, lp - (1900 + 500 - 2000));
  const o = arena('oly', 'tc'), x = o.put(0, 'Zeus'), y = o.put(1, 'Na Tra'); assert.deepEqual(o.edge(x, y), [0, 0]); assert.equal(makeView(o, 0).pl[0].m[0].th, undefined);
});
test('hiệu ứng theo thế: Trương Tam Phong thế Nhu mới không bị phá hủy trong chiến đấu', () => {
  const g = arena('vd'), z = g.put(0, 'Trương Tam Phong'); assert.equal(g.th(z), 2); assert.equal(g.has(z, 'nobd'), true); z.th = 1; assert.equal(g.has(z, 'nobd'), false); const d = g.put(0, 'Bồ Đề Đạt Ma'); g.go(); assert.equal(g.has1('act', d, idx(d, 'ign', 'heal')), false, 'ra sân ở thế Nhu'); d.th = 3; g.go(); assert.ok(g.has1('act', d, idx(d, 'ign', 'heal')));
});
test('đấu tay đôi: kẻ yếu chết, không ai mất LP; quyết chiến: mỗi bên giữ 1 quái', () => {
  const g = arena('vd'), a = g.put(0, 'Milo Xứ Croton'), t = g.put(1, 'Hồng Hài Nhi'), s = g.put(0, 'Thách Đấu Tay Đôi', 'h'); g.go(); g.do('act', s); assert.equal(t.z, 'g'); assert.equal(a.z, 'm'); assert.equal(g.P[1].lp, 12000); assert.equal(g.P[0].lp, 12000);
  const h = arena('vd'), m = [h.put(0, 'Milo Xứ Croton'), h.put(0, 'Diệp Vấn')], n = [h.put(1, 'Na Tra'), h.put(1, 'Nữ Oa Vá Trời'), h.put(1, 'Hằng Nga Cung Trăng')], q = h.put(0, 'Quyết Chiến Trên Đỉnh Núi', 'h'); h.P[0].lp = 5000; h.go(); h.do('act', q); assert.equal(h.mon(0).length, 1); assert.equal(h.mon(1).length, 1); assert.equal(h.P[0].lp, 6000); assert.ok(m && n);
});
test('máy bay: bay 2 lượt của mình rồi hạ cánh 1 lượt; đang bay chỉ hệ Phong, máy bay và phòng không đánh tới; không chắn đòn', () => {
  const g = arena('qs'), f = g.put(0, 'MiG-21', 'h'), e = g.put(1, 'Ngưu Ma Vương'), w = g.put(1, 'Tề Thiên Đại Thánh'); g.go(); g.do('ns', f); assert.equal(f.fuel, 2); assert.equal(g.flying(f), true); assert.equal(g.reach(e, f), false); assert.equal(g.reach(w, f), true, 'hệ Phong đánh tới'); assert.equal(makeView(g, 1).pl[0].m[f.i].fu, 2);
  g.pass(); g.do('battle'); assert.ok(g.aims2(e, null), 'chỉ có máy bay thì đánh thẳng được'); assert.equal(g.aims2(e, f), false); assert.equal(g.aims2(w, f), true); g.pass(); assert.equal(f.fuel, 1); g.pass(); g.pass(); assert.equal(f.fuel, 0); assert.equal(g.flying(f), false); assert.equal(g.has(f, 'noatk'), true); assert.equal(g.reach(e, f), true); assert.deepEqual(g.flags(f).includes('land'), true); g.pass(); g.pass(); assert.equal(f.fuel, 2); assert.equal(g.has(f, 'noatk'), false);
  const s = g.put(1, 'Hồng Hài Nhi'); g.flag(s, 'aa', 'perm'); assert.equal(g.reach(s, f), true); g.flag(f, 'sil', 'turn'); assert.equal(g.flying(f), false, 'bị vô hiệu thì rơi');
});
test('tàu ngầm: đang lặn thì không đánh, không chọn làm mục tiêu được; bắn xong nổi lên, đầu lượt sau lặn lại', () => {
  const g = arena('qs'), k = g.put(0, 'Tàu Ngầm Kilo'), t = g.put(1, 'Hồng Hài Nhi'), e = g.put(1, 'Ngưu Ma Vương'); g.go(); assert.equal(g.has(k, 'notgt'), true); assert.equal(g.reach(e, k), false); g.do('battle'); g.hit(k, t); assert.equal(k.dv, 0); assert.equal(g.has(k, 'notgt'), false); g.pass(); g.do('battle'); assert.equal(g.aims2(e, k), true); assert.equal(g.aims2(e, null), false); g.pass(); assert.equal(k.dv, 1);
  g.destroy(k, { fx: 1, p: 1 }); assert.equal(k.z, 'g', 'hiệu ứng phá tất cả vẫn trúng');
});
test('chỉ điểm: Bão Thép giao chiến với quái bị đánh dấu được +500, hết hạn thì thôi', () => {
  const g = arena('qs'), s = g.put(0, 'Xạ Thủ Bắn Tỉa'), l = g.put(0, 'Xe Tăng Leopard 2'), t = g.put(1, 'Ngưu Ma Vương'); g.go(); assert.deepEqual(g.edge(l, t), [0, 0]); g.do('act', s, idx(s, 'ign')); assert.equal(g.has(t, 'mark'), true); assert.deepEqual(g.edge(l, t), [500, 0]); assert.deepEqual(g.edge(t, l), [0, 500]); const a = g.put(0, 'Tên Lửa Tomahawk', 'h'); g.go(); const h = g.P[0].h.length; g.do('act', a); assert.equal(t.z, 'g'); assert.equal(g.P[0].h.length, h, 'trúng mục tiêu bị chỉ điểm thì rút 1');
  const u = g.put(1, 'Zeus'); g.flag(u, 'mark', 'next'); g.pass(); g.pass(); assert.equal(g.has(u, 'mark'), false);
});
test('ba quân chủng: cần đủ Lục, Hải, Không; tàu sân bay phóng máy bay thật sự biết bay', () => {
  const g = arena('qs'), c = g.put(0, 'Tàu Sân Bay Nimitz'), s = g.put(0, 'Hiệp Đồng Ba Quân Chủng', 'h'); g.go(); assert.equal(g.has1('act', s), false); g.do('act', c, idx(c, 'ign', 'tok')); const h = g.mon(0).find((m) => m.D.sub === 'token'); assert.equal(h.fuel, 2); assert.equal(g.flying(h), true); assert.equal(g.atk(h), 2100); g.put(0, 'Xe Tăng Leopard 2'); g.go(); assert.ok(g.has1('act', s)); const n = g.P[0].h.length; g.do('act', s); assert.equal(g.P[0].h.length, n + 1);
});
test('bản sao mang theo luật riêng của lá gốc; bản chép tay thì không', () => {
  const g = arena('bt', 'qs'), f = g.put(1, 'MiG-21'), c = g.put(0, 'Vincent van Gogh'); g.go(); const L = { c, p: 0, x: {}, tg: [] }; const run = (o) => { g.it = (function* () { yield* g.run(o, L); yield* g.idle(true); })(); g.step(); g.all(); };
  run({ op: 'copy', side: 'opp' }); assert.equal(c.D.name, 'MiG-21'); assert.equal(g.flying(c), true); assert.equal(g.has(c, 'noatk'), false); run({ op: 'forge', side: 'opp' }); const t = g.mon(0).find((m) => m.cpy); assert.equal(g.has(t, 'noatk'), false); assert.equal(g.flying(t), false); assert.ok(f);
});
const CODE_OK = (g, name) => g.mon(0).find((m) => m.D.name === name);
test('An Thắng hát theo số quái hai bên; bằng nhau thì được chọn; kém LP thì lấy Ngôn Ngữ từ bộ bài hoặc Mộ', () => {
  for (const [n, ch, d1, d0] of [[3, 0, -700, 0], [0, 0, 0, 900], [1, 0, -700, 0], [1, 1, 0, 900]]) { const g = arena('lp'), c = g.put(0, 'An Thắng', 'h'); for (let i = 0; i < n; i++) g.put(1, 'Na Tra'); g.go(); const L = g.P.map((p) => p.lp); let asked = 0; g.do('ns', c, undefined, (q) => (q.sg ? (asked++, [ch]) : undefined)); assert.equal(g.P[1].lp - L[1], d1, `địch ${n} quái`); assert.equal(g.P[0].lp - L[0], d0); assert.equal(asked, n === 1 ? 1 : 0); assert.equal(g.P[0].h.length, 0, 'không kém LP thì không lấy bài'); }
  for (const z of ['d', 'g']) { const g = arena('lp'), c = g.put(0, 'An Thắng', 'h'); g.P[0].lp = 5000; for (const x of g.P[0].d.filter((y) => y.D.name === 'Ngôn Ngữ')) g.P[0].d.splice(g.P[0].d.indexOf(x), 1); const l = g.put(0, 'Ngôn Ngữ', z); g.go(); g.do('ns', c); assert.equal(l.z, 'h', 'lấy từ ' + z); }
});
test('Ngôn Ngữ: Nga tăng THỦ, Nhật tăng CÔNG, Việt phá quái rồi tự xuống Mộ; An Thắng được chọn, người khác quay ngẫu nhiên', () => {
  for (const [i, da, dd] of [[0, 0, 900], [1, 800, 0], [2, 0, 0]]) { const g = arena('lp'), c = g.put(0, 'An Thắng'), t = g.put(1, 'Na Tra'), l = g.put(0, 'Ngôn Ngữ', 'h'); g.go(); let own = 0; g.do('act', l, undefined, (q) => (q.lg ? (own++, [i]) : undefined)); assert.equal(own, 1); assert.deepEqual(g.stats(c), [c.D.atk + da, c.D.def + dd]); assert.equal(t.z, i === 2 ? 'g' : 'm'); assert.equal(l.z, i === 2 ? 'g' : 's'); if (i < 2) { assert.equal(makeView(g, 1).pl[0].s[l.i].lg, i + 1); g.destroy(l, {}); assert.deepEqual(g.stats(c), [c.D.atk, c.D.def], 'mất trang bị thì mất chỉ số'); } }
  const seen = new Set(); for (let s = 0; s < 40; s++) { const g = arena('lp'), c = g.put(0, 'Minh Châu'), l = g.put(0, 'Ngôn Ngữ', 'h'); g.seed = s * 7919 + 3; g.put(1, 'Na Tra'); g.go(); g.do('act', l, undefined, (q) => (q.lg ? assert.fail('không phải An Thắng mà được chọn') : undefined)); seen.add(l.z === 'g' ? 3 : l.lg); assert.ok(c); } assert.equal(seen.size, 3, 'đủ cả ba thứ tiếng');
});
test('Linh Mục Quân tăng CÔNG vĩnh viễn, bị phá thì hồi LP; Hà Thu và Anh Thương cộng dồn chỉ số gốc cho nhau', () => {
  const g = arena('lp'), q0 = g.put(0, 'Linh Mục Quân', 'h'), t = g.put(0, 'Tú'); g.go(); g.do('ns', q0, undefined, (q) => (q.k === 'sel' ? [q.cards.findIndex((x) => x.u === t.u)] : undefined)); assert.equal(g.atk(t), 2100); g.pass(); g.pass(); assert.equal(g.atk(t), 2100, 'vẫn còn sang lượt sau'); const lp = g.P[0].lp; g.destroy(q0, { fx: 1, p: 1 }); g.it = (function* () { yield* g.settle(null); yield* g.idle(true); })(); g.step(); g.all(); assert.equal(g.P[0].lp, lp + 1000);
  const h = arena('lp'), a = h.put(0, 'Hà Thu', 'h'); h.go(); h.do('ns', a); const b = h.P[0].h.find((x) => x.D.name === 'Anh Thương'); assert.ok(b, 'lấy được Anh Thương từ bộ bài'); const S = [a.D.atk + b.D.atk, a.D.def + b.D.def]; assert.deepEqual(h.stats(a), [a.D.atk, a.D.def]); h.move(b, 'm', { p: 0, up: true, pos: 'd' }); assert.deepEqual(h.stats(a), S); assert.deepEqual(h.stats(b), S); h.move(b, 'g'); assert.deepEqual(h.stats(a), [a.D.atk, a.D.def]);
  const k = arena('lp'), c = k.put(0, 'Hà Thu', 'h'); for (const x of k.P[0].d.filter((y) => y.D.name === 'Anh Thương')) { k.P[0].d.splice(k.P[0].d.indexOf(x), 1); k.P[0].g.push(x); x.z = 'g'; } k.go(); k.do('ns', c); assert.equal(k.P[0].h.length, 0, 'Anh Thương ở Mộ thì thôi');
});
test('Nguyễn Hiếu: ốm thì đánh xong nghỉ một lượt, đầu lượt sau khỏi ốm; bản khỏe chọn 1 trong 3; mạnh theo số bạn', () => {
  const g = arena('lp'), o = g.put(0, 'Nguyễn Hiếu Bị Ốm'); g.put(0, 'Nguyễn Hiếu', 'h'); const no = (q) => (q.yes ? [1] : undefined); g.go(); g.do('battle'); g.hit(o, null, no); g.pass(no); g.pass(no); assert.equal(g.tp, 0); assert.equal(o.z, 'm'); assert.equal(g.has(o, 'noatk'), true, 'mệt trong lượt kế của mình'); g.pass(no); g.pass(no); assert.equal(g.has(o, 'noatk'), false, 'nghỉ xong lại đánh được');
  g.pass(no); g.pass((q) => (q.yes ? [0] : undefined)); assert.equal(o.z, 'g'); const n = CODE_OK(g, 'Nguyễn Hiếu'); assert.ok(n, 'khỏi ốm'); assert.equal(g.mon(0).length, 1, 'không tự gọi bản ốm của mình về'); assert.equal(g.atk(n), 2800 + 200 * g.mon(0).length);
  const h = arena('lp'), b = h.put(0, 'Nguyễn Hiếu'), t = h.put(1, 'Na Tra'); h.go(); h.do('act', b, idx(b, 'ign'), (q) => (q.am ? [0] : undefined)); assert.equal(t.z, 'g'); const l = h.P[0].h.length; assert.equal(h.has1('act', b, idx(b, 'ign')), false); assert.equal(h.destroy(b, { fx: 1, p: 1 }), false, 'đỡ lần đầu'); assert.equal(h.destroy(b, { fx: 1, p: 1 }), true); assert.equal(l, 0);
});
test('Quỳnh Chi biến hình: người và mèo trắng khác chỉ số, hiệu ứng; Thư Và Thiện chọn 2 điều khác nhau', () => {
  const g = arena('lp'), c = g.put(0, 'Nguyễn Phạm Quỳnh Chi'), t = g.put(1, 'Na Tra'); g.go(); assert.equal(g.has(c, 'pierce'), true); assert.equal(g.has(c, 'notgt'), false); g.do('act', c, idx(c, 'ign')); assert.deepEqual(g.stats(c), [1300, 2800]); assert.equal(g.has(c, 'notgt'), true); assert.equal(g.has(c, 'pierce'), false); assert.equal(t.z, 'h'); assert.equal(g.has1('act', c, idx(c, 'ign')), false, 'mỗi lượt 1 lần'); g.pass(); g.pass(); g.do('act', c, idx(c, 'ign')); assert.deepEqual(g.stats(c), [3200, 2000]);
  const h = arena('lp'), w = h.put(0, 'Thư Và Thiện'), s = h.put(1, 'Hố Bẫy Không Đáy', 's', { up: false }); h.go(); const lp = h.P[0].lp, L = { c: w, p: 0, x: {}, tg: [] }, seen = []; h.it = (function* () { yield* h.run(w.D.fx.find((e) => e.t === 'sum').ops[0], L); yield* h.idle(true); })(); h.step(); h.all((q) => (q.am ? (seen.push([...q.am]), [q.am.length - 1]) : undefined)); assert.deepEqual(seen, [[0, 1, 2], [0, 1]]); assert.equal(h.P[0].lp, lp + 1000); assert.equal(h.P[0].h.length, 1); assert.equal(s.z, 's', 'điều không chọn thì không xảy ra');
});
test('Chụp Ảnh Lén ra ảnh nửa chỉ số thuộc bộ 19-01; Gọi Lên Bảng Random phá đúng 1 quái; Dung hợp không đòi bản thường', () => {
  const g = arena('lp'), s = g.put(0, 'Chụp Ảnh Lén', 'h'), t = g.put(1, 'Ngưu Ma Vương'); g.go(); g.do('act', s); const k = g.mon(0).find((m) => m.cpy); assert.equal(k.D.deck, 'lp'); assert.equal(k.D.sub, 'token'); assert.equal(k.D.fx.length, 0); assert.ok(Math.abs(k.D.atk - t.D.atk / 2) <= 50);
  const h = arena('lp'), c = h.put(0, 'Gọi Lên Bảng Random'); for (let i = 0; i < 3; i++) h.put(1, 'Na Tra'); h.go(); h.it = (function* () { yield* h.run({ op: 'rndm' }, { c, p: 0, x: {}, tg: [] }); yield* h.idle(true); })(); h.step(); h.all(); assert.equal(h.mon(1).length, 2);
  for (const n of ['Nguyễn Hiếu Nổi Giận', 'Nguyễn Phạm Quỳnh Chi']) assert.equal(CARDS[nameToId(n)].mats.some((m) => m.nm), false);
});
const CT = 'Cthulhu, Kẻ Ngủ Dưới Biển Sâu', RL = "Thành Phố Chìm R'lyeh";
/** Chạy riêng một hiệu ứng của lá c rồi giải quyết hết hiệu ứng phát sinh. */
const fxRun = (g, c, ops, pick, p = 0) => { g.it = (function* () { for (const o of ops) yield* g.runLate(o, { c, p, x: {}, tg: [] }); yield* g.settle(null); g.setPhase('m1'); yield* g.restOfTurn('m1'); for (;;) { g.tp = 1 - g.tp; yield* g.doTurn(); } })(); g.step(); g.all(pick); };
test('Vực Thẳm: Tỉnh Táo chỉ có khi gặp bộ này, giảm đúng, về 0 thì chịu 1000 và hồi về 5, hạ quái thì hồi 1', () => {
  assert.equal(arena('oly').P[0].san, null); const g = arena('ck'), s = g.put(0, 'Pho Tượng Đất Sét', 'h'); assert.equal(g.P[1].san, 10); assert.equal(g.P[0].san, null); assert.equal(makeView(g, 1).pl[1].san, 10); assert.equal(makeView(g, 0).pl[0].san, undefined);
  g.go(); g.do('act', s); assert.equal(g.P[1].san, 7); g.P[1].san = 2; const lp = g.P[1].lp; fxRun(g, s, [{ op: 'san', n: 3 }]); assert.equal(g.P[1].san, 5); assert.equal(g.P[1].lp, lp - 1000); assert.ok(matchLog(g, 0).some((r) => r[0] === 'mad'));
  const m = g.put(0, 'Thanh Tra Legrasse'); g.destroy(m, { battle: 1, p: 1 }); assert.equal(g.P[1].san, 6); g.destroy(g.put(0, 'Thanh Tra Legrasse'), { fx: 1, p: 1 }); assert.equal(g.P[1].san, 6, 'phá bằng hiệu ứng thì không hồi'); g.P[1].san = 10; g.calm(1, 1); assert.equal(g.P[1].san, 10);
  const h = arena('oly', 'dv'), c = h.put(0, 'Medusa'); h.mind(1, 1, c); assert.equal(h.P[1].san, 9, 'lá chép sang bộ khác vẫn tính từ 10');
});
test('Vực Thẳm: hoang mang thì mục tiêu đầu tiên mỗi lượt bị chọn bừa, ảo giác khóa 1 lá trên tay', () => {
  const hit = [0, 0]; for (let i = 0; i < 40; i++) { const g = arena('tc', 'ck'); g.P[0].san = 6; g.seed = i * 7919 + 1; const c = g.put(0, HK), T = [g.put(1, 'Mi-Go, Nấm Từ Sao Diêm Vương'), g.put(1, 'Thanh Tra Legrasse')]; let asked = 0; const f = (q) => { if (q.k === 'sel') asked++; }; const D = [{ op: 'dest', side: 'opp', z: 'm', n: 1 }]; fxRun(g, c, D, f); assert.equal(asked, 0); hit[T[0].z === 'g' ? 0 : 1]++; g.put(1, HK); fxRun(g, c, D, f); assert.equal(asked, 1, 'lần sau trong lượt thì được chọn'); }
  assert.ok(hit[0] > 8 && hit[1] > 8, String(hit)); { const g = arena('tc', 'ck'); g.P[0].san = 8; let asked = 0; const c = g.put(0, HK); g.put(1, HK); g.put(1, HK); fxRun(g, c, [{ op: 'dest', side: 'opp', z: 'm', n: 1 }], (q) => { if (q.k === 'sel') asked++; }); assert.equal(asked, 1); }
  { const g = arena('tc', 'ck'), a = g.put(0, 'Ngưu Ma Vương'), T = [0, 1, 2].map(() => g.put(1, HK)); let n = 0; for (let i = 0; i < 12; i++) { const h = arena('tc', 'ck'), x = h.put(0, 'Ngưu Ma Vương'), Y = [0, 1, 2].map(() => h.put(1, HK)); h.P[0].san = 7; h.seed = i * 7919 + 1; h.go(); h.do('battle'); h.hit(x, Y[0]); if (Y[0].z === 'm') n++; assert.equal(Y.filter((c) => c.z === 'g').length, 1); assert.ok(h.ev.some((e) => e.t === 'daze')); } assert.ok(n > 2, 'đòn đầu tiên cũng bị đánh nhầm'); g.go(); g.do('battle'); g.hit(a, T[0]); assert.equal(T[0].z, 'g', 'tỉnh táo thì đánh đúng'); }
  const g = arena('ck'); for (let i = 0; i < 3; i++) g.put(1, HK, 'h'); g.P[1].san = 4; g.go(); g.pass(); assert.equal(g.tp, 1); const L = g.P[1].h.filter((c) => g.locked(c)); assert.equal(L.length, 1); assert.ok(!g.req.acts.some((a) => a.u === L[0].u), 'không dùng được lá bị khóa'); assert.match(g.whyNot(L[0], 1), /Ảo giác/); assert.equal(makeView(g, 1).pl[1].h.filter((c) => c.lk).length, 1); assert.ok(!JSON.stringify(makeView(g, 0)).includes('"lk":1'), 'đối thủ không biết lá nào bị khóa'); g.pass(); assert.ok(!g.locked(L[0]), 'hết lượt thì mở');
});
test('Vực Thẳm: Cthulhu ngủ 2 lượt rồi trở lại đúng 1 lần, R\'lyeh hồi LP và cho Người Cá đánh thẳng một nửa', () => {
  const g = arena('ck'), c = g.put(0, CT); g.go(); g.destroy(c, { fx: 1, p: 1 }); fxRun(g, c, []); assert.equal(c.z, 'g'); assert.equal(g.sched.length, 1); g.pass(); assert.equal(c.z, 'g'); g.pass(); assert.equal(g.turn, 5); assert.equal(c.z, 'm', 'tỉnh lại'); assert.equal(g.P[1].san, 6, 'ra sân lại thì vẫn bào Tỉnh Táo'); g.destroy(c, { fx: 1, p: 1 }); fxRun(g, c, []); assert.equal(g.sched.length, 0, 'chỉ 1 lần mỗi trận');
  const h = arena('ck'), f = h.put(0, 'Người Cá Innsmouth'); h.put(1, HK, 'm', { pos: 'd' }); assert.ok(!h.has(f, 'direct')); const r = h.put(0, RL, 's'); assert.ok(h.has(f, 'direct')); const lp = h.P[1].lp, a = h.atk(f); h.go(); h.do('battle'); h.hit(f, null); assert.equal(h.P[1].lp, lp - Math.ceil(a / 200) * 100); const my = h.P[0].lp; h.mind(1, 1, f); fxRun(h, r, []); assert.equal(h.P[0].lp, my + 300);
});
test('Vực Thẳm: đổi hướng đòn đánh, loại khỏi sân rồi trả lại, chọn 1 trong 4 lá đầu, đẩy lá xuống đáy, Shoggoth yếu dần', () => {
  const g = arena('tc', 'ck'), a = g.put(0, 'Ngưu Ma Vương'), x = g.put(1, 'Brown Jenkin, Chuột Mặt Người'), y = g.put(1, CT), v = g.put(1, 'Cthulhu Gọi Tên', 's', { up: false }); let n = 0; for (let i = 0; i < 1; i++) { g.seed = 5; g.go(); g.do('battle'); g.hit(a, x, (q) => (q.k === 'chain' ? [0] : undefined)); n++; } assert.equal(v.z, 'g'); assert.ok(g.ev.some((e) => e.t === 'veer')); assert.ok(a.z === 'g' || x.z === 'g', 'trận đánh vẫn diễn ra'); assert.ok(y && n);
  const h = arena('tc', 'ck'), b = h.put(0, 'Ngưu Ma Vương'), w = h.put(1, 'Góc Tường Sai Lệch', 's', { up: false }); h.go(); h.do('battle'); h.hit(b, null, (q) => (q.k === 'chain' ? [0] : undefined)); assert.equal(b.z, 'x'); assert.equal(w.z, 'g'); h.pass(); h.pass(); assert.equal(h.turn, 5); assert.equal(b.z, 'm'); assert.equal(b.ctl, 0); assert.ok(h.silenced(b), 'trở lại thì mất hiệu ứng');
  const k = arena('ck'), s = k.put(0, 'Đại Học Miskatonic', 'h'), top = k.P[0].d.slice(-4), d0 = k.P[0].d.length; k.go(); k.do('act', s, undefined, (q) => (q.k === 'sel' ? [1] : undefined)); assert.equal(k.P[0].h[0], top[2]); assert.equal(k.P[0].d.length, d0 - 1); assert.ok(k.P[0].d.slice(0, 3).every((c) => top.includes(c)), 'ba lá kia nằm dưới đáy'); assert.ok(!JSON.stringify(makeView(k, 1).ev).includes(`"id":"${top[2].id}"`), 'đối thủ không biết lá vừa lấy');
  const z = k.put(0, HK, 'h'); fxRun(k, s, [{ op: 'tuck' }], (q) => (q.k === 'sel' ? [q.cards.findIndex((c) => c.u === z.u)] : undefined)); assert.equal(k.P[0].d[0], z);
  const o = arena('ck'), sh = o.put(0, 'Shoggoth Khối Thịt Nghìn Mắt'); assert.equal(o.destroy(sh, { battle: 1, p: 1 }), false); fxRun(o, sh, []); assert.equal(o.atk(sh), sh.D.atk - 500); assert.equal(o.destroy(sh, { battle: 1, p: 1 }), true);
  const q = arena('ck'), m = q.put(0, 'Màu Sắc Từ Vũ Trụ', 's'), t = q.put(1, HK), v0 = q.atk(t); q.go(); q.pass(); assert.ok(m.up); assert.equal(q.atk(t), v0 - 400); assert.equal(q.P[1].san, 9);
});
test('mọi hiệu ứng của 204 lá mới đều chạy được, không lỗi, ở nhiều thế trận', () => {
  const N = Object.values(CARDS).filter((c) => ['ms', 'dn', 'vd', 'qs', 'lp', 'ck'].includes(c.deck) && c.sub !== 'token'); let ran = 0; const dead = [];
  for (const d of N) for (let i = 0; i < d.fx.length; i++) { const e = d.fx[i]; if (!e.ops) continue; let ok = 0;
    for (const sky of [0, 1]) for (const th of [1, 3]) { const g = arena(d.deck, 'tc'), r = lcg(i + 9); if (g.sky) g.setSky(sky); for (const n of ['Na Tra', 'Nữ Oa Vá Trời', 'Hồng Hài Nhi']) g.put(1, n); g.put(1, 'Hố Bẫy Không Đáy', 's', { up: false }); g.put(1, 'Zeus', 'h');
      const S = CARDS[Object.keys(CARDS).find((k) => CARDS[k].deck === d.deck && CARDS[k].kind === 'M' && CARDS[k].lv === 4)].name; g.put(0, S); g.put(0, S, 'g'); g.put(0, S, 'h'); if (d.deck === 'dn') { g.put(0, 'Búp Bê Robert', 'm', { on: 1 }); g.put(0, 'Búp Bê Okiku', 'g'); } if (d.deck === 'qs') { g.put(0, 'MiG-21'); g.put(0, 'Tàu Ngầm Kilo'); g.flag(g.mon(1)[0], 'mark', 'next'); } g.P[0].lp = 9000; if (d.deck === 'lp') g.put(0, 'Nguyễn Hiếu', 'h'); if (d.deck === 'ck') { g.put(0, CT, 'h'); g.put(0, 'Dagon, Cha Của Người Cá', 'h'); }
      const c = g.put(0, d.name, d.kind === 'M' ? (e.t === 'hand' ? 'h' : e.t === 'grave' || e.t === 'die' ? 'g' : 'm') : 's'); if (c.D.vs) c.th = th; if (d.sub === 'equip') c.eq = g.mon(0)[0].u; if (c.D.fx.some((q) => q.ctr)) c.ctr = 2; const L = { c, p: 0, i, e, x: { card: g.mon(1)[0], last: undefined }, tg: [] }; g.battle = { a: g.mon(1)[0], t: null, neg: false }; if (!g.faceOk(c, e)) continue;
      g.it = (function* () { for (const o of e.ops) if (g.can(o, 0, c, L.x)) { yield* g.runLate(o, L); ok = 1; } g.battle = null; yield* g.settle(null); yield* g.idle(true); })(); g.step(); let n = 0; while (!g.over && g.req && g.req.k !== 'idle' && n++ < 60) { assert.ok(g.answer(g.req.p, botAnswer(g, r)), d.name); makeView(g, 0); makeView(g, 1); } assert.ok(n < 60, d.name + ' kẹt'); for (const p of [0, 1]) for (const m of g.mon(p)) assert.equal(g.P[p].m[m.i], m); }
    if (ok) ran++; else dead.push(d.name + ' #' + i); }
  assert.ok(ran > 170, 'đã chạy ' + ran); assert.deepEqual(dead.filter((x) => !/Bị Cáo|Ai Chạm|Thân Kinh|Phá Sóng/.test(x)), []);
});
}

test('cảnh diễn: lá nào có hiệu ứng cũng có kiểu diễn, và kiểu nào cũng có hàm vẽ', () => {
  const src = fs.readFileSync(new URL('../public/js/strike.js', import.meta.url), 'utf8'), part = (a, b) => src.slice(src.indexOf(a), src.indexOf(b)), keys = (t) => new Set([...t.matchAll(/^  (?:\'([^\']+)\'|(\w+)): \(/gm)].map((m) => m[1] || m[2]));
  const kind = keys(part('const KIND = {', 'const BOSS = {') + src.slice(src.indexOf('const KIND = {'), src.indexOf('BOSS.ck ='))), spell = keys(part('const SPELL = {', 'for (const k of Object.keys(KIND))')), grand = keys(part('const GRANDS = {', '/** Diễn một hiệu ứng.')), deck = new Set(); let st = 0;
  for (const c of Object.values(publicCards().cards)) {
    if (c.k !== 'M') { assert.ok(c.v, c.n + ' chưa có kiểu diễn'); st++; } if (!c.v) continue;
    for (const [i, x] of Object.entries(c.v)) { if (i === 'g') { assert.ok(grand.has(x), `${c.n}: cảnh lớn ${x}`); deck.add(c.dk); continue; } const [look, area] = x.split('@'); assert.ok(spell.has(look) || (look.length === 1 && kind.has(look)), `${c.n}: kiểu ${look}`); assert.match(area, /^[ombcAULe][sq]?$/, c.n + ' ' + x); }
  }
  assert.equal(st, 510); assert.equal(deck.size, 31, 'bộ nào cũng có lá biểu tượng, cả kho chung'); assert.equal(publicCards().cards[nameToId('Cọc Gỗ Bạch Đằng')].v.g, 'stakes');
});
