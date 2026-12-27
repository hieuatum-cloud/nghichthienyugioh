// Cơ chế riêng của 7 bộ mới và lá hỗ trợ theo hệ.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Duel } from '../game/engine.js'; import fs from 'node:fs'; import { CARDS, nameToId, publicCards } from '../game/index.js'; import { makeView, matchLog, summary } from '../game/view.js';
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

test('Oan gia ngõ hẹp: đủ 41 cặp, gặp ở hai phía đối diện mới diễn, đúng hiệu ứng, mỗi cặp 1 lần mỗi trận', () => {
  const F = publicCards().feuds; assert.equal(F.length, 41); assert.equal(new Set(F.map((f) => f.a + f.b)).size, 41); for (const f of F) { assert.notEqual(f.a, f.b); assert.ok(f.qa && f.qb && f.why); }
  const run = (g) => { const it = g.settle(null); let r = it.next(), n = 0; while (!r.done && n++ < 50) r = it.next(auto(r.value)); };
  F.forEach((f, i) => { for (const p of [0, 1]) { // người nói trước đứng ở phía nào cũng được
    const g = arena('oly'), a = g.put(p, CARDS[f.a].name), b = g.put(1 - p, CARDS[f.b].name), v = [g.atk(a), g.atk(b)], lp = g.P.map((P) => P.lp), h = g.P.map((P) => P.h.length); g.feud();
    const ev = g.ev.filter((e) => e.t === 'feud' && e.i === i); assert.equal(ev.length, 1); assert.equal(ev[0].a, a.u);
    assert.equal(g.atk(a) - v[0], f.fx === 'dd' || f.fx === 'ac' ? 500 : 0, f.a); assert.equal(g.atk(b) - v[1], f.fx === 'dd' ? 500 : 0); assert.equal(g.has(a, 'noatk'), f.fx === 'sa'); assert.equal(g.has(b, 'noatk'), f.fx === 'sb');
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
  const g = arena('cv', 'oly'), k = at(g, 0, 'Vua Trắng, Bậc Quân Vương', 2), t = at(g, 0, 'Tốt Thí', 1), x = at(g, 0, 'Xe Công Thành', 0); assert.equal(g.atk(x), 2200); assert.ok(!g.destroy(t, { battle: 1, p: 1 })); assert.ok(g.has(k, 'shy'));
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
