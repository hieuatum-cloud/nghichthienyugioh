import test from 'node:test'; import assert from 'node:assert/strict';
import { Duel, ATK_CAP } from '../game/engine.js';
import { CARDS, DECKLIST, SETS, nameToId } from '../game/index.js';
import { botAnswer, lcg } from '../game/bot.js';
import { makeView } from '../game/view.js';
const KEYS = SETS.map((s) => s.key);

test('đủ 1174 lá, mỗi bộ 50 đến 55 lá + 4 Dung hợp, lá nào cũng có bộ dùng', () => {
  assert.equal(Object.values(CARDS).filter((c) => c.sub !== 'token').length, 1174);
  const used = new Set();
  for (const k of KEYS) {
    const d = DECKLIST[k]; assert.ok(d.main.length >= 50 && d.main.length <= 55, k + ' có ' + d.main.length + ' lá'); assert.equal(d.extra.length, 4);
    const own = d.main.filter((i) => CARDS[i].deck === k); assert.equal(own.length, 30); assert.equal(new Set(own).size, 30);
    const n = {}; for (const i of d.main) { n[i] = (n[i] || 0) + 1; assert.ok(n[i] <= 3); used.add(i); } d.extra.forEach((i) => used.add(i));
    assert.ok(d.main.some((i) => CARDS[i].cb && CARDS[i].deck === k), k + ' phải có lá lật kèo');
  }
  assert.deepEqual(Object.values(CARDS).filter((c) => c.sub !== 'token' && !used.has(c.id)).map((c) => c.name), []);
});

function check(g) {
  let n = 0; const seen = new Set();
  for (const P of g.P) {
    for (const z of ['d', 'h', 'g', 'x', 'e']) for (const c of P[z]) { assert.equal(c.z, z); assert.equal(c.own, P.p); assert.ok(!seen.has(c)); seen.add(c); n++; assert.notEqual(c.D.sub, 'token'); }
    for (const z of ['m', 's']) P[z].forEach((c, i) => { if (!c) return; assert.equal(c.z, z); assert.equal(c.i, i); assert.equal(c.ctl, P.p); assert.ok(!seen.has(c)); seen.add(c); if (c.D.sub !== 'token') n++; if (z === 'm' && c.up) { const [a, d] = g.stats(c); assert.ok(a >= 0 && a <= ATK_CAP && d <= ATK_CAP); } });
    if (P.f) { assert.equal(P.f.z, 'f'); n++; }
    assert.ok(P.e.length <= 4);
  }
  assert.equal(n, g.P.reduce((s, P) => s + DECKLIST[P.key].main.length + 4, 0), 'không lá nào biến mất hay nhân đôi');
}
/** Góc nhìn không được chứa mã lá ẩn của đối thủ. */
function noLeak(g, me) {
  const v = makeView(g, me), o = v.pl[1 - me];
  assert.ok(o.h.every((c) => !c.id)); assert.equal(typeof o.e, 'number'); assert.equal(typeof o.dk, 'number');
  for (const c of [...o.m, ...o.s]) if (c && !c.up) assert.ok(!c.id && c.a === undefined);
  if (v.req && !v.req.wait && v.req.cards) for (const b of v.req.cards) { const c = g.cards[b.u - 1]; if (g.onField(c) && !c.up && c.ctl !== me) assert.ok(!b.id); if (c.z === 'd') assert.ok(c.own === me || v.req.prompt.startsWith('Bộ bài đối thủ')); /* chỉ khi đang cướp bài */ }
}
test('chơi ngẫu nhiên hoàn toàn: không lỗi, không mất lá, không lộ bài', () => {
  for (let s = 0; s < 260; s++) {
    const r = lcg(s * 977 + 5), g = new Duel({ decks: [KEYS[s % 15], KEYS[(s * 7 + 3) % 15]], seed: s * 31337, first: s & 1 });
    let k = 0;
    while (!g.over && k++ < 900) {
      const q = g.req, m = q.min + Math.floor(r() * (q.max - q.min + 1));
      let idx = [...Array(q.n).keys()].sort(() => r() - 0.5).slice(0, m);
      if (q.k === 'idle' && q.acts[idx[0]].k === 'end' && r() < 0.7) idx = [Math.floor(r() * q.n)];
      assert.ok(g.answer(q.p, idx)); if (k % 9 === 0) check(g); if (k % 23 === 0) { noLeak(g, 0); noLeak(g, 1); }
    }
    check(g);
  }
});
test('dựng lại trận từ hạt giống và danh sách câu trả lời cho kết quả y hệt', () => {
  const o = { decks: ['oly', 'pm'], seed: 4242, first: 1 }, r = lcg(9), g = new Duel(o), log = [];
  while (!g.over) { const p = g.req.p, a = botAnswer(g, r); log.push([p, a]); g.answer(p, a); }
  const h = new Duel(o); for (const [p, a] of log) assert.ok(h.answer(p, a));
  assert.deepEqual(h.ev, g.ev); assert.deepEqual(makeView(h, 0), makeView(g, 0));
});
test('sát thương hiệu ứng tối đa 1000 mỗi lá mỗi lượt', () => {
  const g = new Duel({ decks: ['oly', 'tc'], seed: 1 }), c = g.P[0].h[0];
  g.fxDmg(c, 1, 700); g.fxDmg(c, 1, 700); assert.equal(g.P[1].lp, 11000);
});

// ---------- dựng thế trận để thử từng luật ----------
function arena(a = 'oly', b = 'tc') { // đến lượt 3 (lượt của người 0), sân trống, tay trống
  const g = new Duel({ decks: [a, b], seed: 7, first: 0 });
  const end = () => { while (g.req.k !== 'idle') g.answer(g.req.p, g.req.k === 'sel' ? [...Array(g.req.min).keys()] : g.req.k === 'chain' ? [] : [0]); g.answer(g.req.p, [g.req.acts.findIndex((x) => x.k === 'end')]); while (g.req.k !== 'idle') g.answer(g.req.p, g.req.k === 'sel' ? [...Array(g.req.min).keys()] : []); };
  end(); end(); assert.equal(g.turn, 3); assert.equal(g.tp, 0);
  for (const P of g.P) { P.h.length = 0; P.m.fill(null); P.s.fill(null); P.f = null; }
  g.put = (p, name, z = 'm', o = {}) => { const c = g.mk(nameToId(name), p, 'none'); if (z === 'h' || z === 'g') { g.P[p][z].push(c); c.z = z; c.up = z === 'g'; } else { c.ctl = p; const i = g.P[p][z].indexOf(null); g.P[p][z][i] = c; c.i = i; c.z = z; c.up = o.up ?? true; c.pos = o.pos || 'a'; c.ts = o.ts ?? 1; } return c; };
  g.refresh = () => { const e = g.req.acts.findIndex((x) => x.k === 'end'); void e; g.it = g.main2(); g.step(); };
  g.main2 = function* () { this.setPhase('m1'); const n = yield* this.idle(true); if (n === 'battle') { this.setPhase('bp'); this.P[this.tp].attacked = this.turn; yield* this.battlePhase(); this.setPhase('m2'); yield* this.idle(false); } };
  g.do = (k, c, i) => { const n = g.req.acts.findIndex((x) => x.k === k && (!c || x.u === c.u) && (i === undefined || x.i === i)); assert.ok(n >= 0, `không có hành động ${k} ${c?.D.name}`); assert.ok(g.answer(g.req.p, [n])); };
  g.hit = (a, t) => { const n = g.req.atks.findIndex((x) => x.a === a.u && x.t === (t ? t.u : 0)); assert.ok(n >= 0, 'không tấn công được'); g.answer(g.req.p, [n]); };
  g.has2 = (k, c) => g.req.k === 'idle' && g.req.acts.some((x) => x.k === k && x.u === c.u);
  return g;
}
const W = 'Hiệp Khách Lang Thang', HK = 'Hiệp Khách Lang Thang'; // quái thường 1900 CÔNG

test('chiến đấu: công đấu công, công đấu thủ, đánh trực tiếp', () => {
  let g = arena(); const a = g.put(0, W), b = g.put(1, 'Kẻ Phá Khiên'); g.refresh(); g.do('battle'); g.hit(a, b);
  assert.equal(g.P[1].lp, 12000 - (a.D.atk - b.D.atk)); assert.equal(b.z, 'g'); assert.equal(a.z, 'm');
  g = arena(); const c = g.put(0, W), d = g.put(1, 'Sa Tăng Lưu Sa Hà', 'm', { pos: 'd' }); g.refresh(); g.do('battle'); g.hit(c, d);
  assert.equal(g.P[0].lp, 11900); assert.equal(d.z, 'm');
  g = arena(); const e = g.put(0, W); g.refresh(); g.do('battle'); g.hit(e, null); assert.equal(g.P[1].lp, 10100);
  g = arena(); const x = g.put(0, W), y = g.put(1, HK); g.refresh(); g.do('battle'); g.hit(x, y); assert.equal(x.z, 'g'); assert.equal(y.z, 'g'); assert.equal(g.P[0].lp, 12000);
});
test('lượt đầu tiên: không rút bài, không tấn công', () => {
  const g = new Duel({ decks: ['oly', 'tc'], seed: 3, first: 0 }); assert.equal(g.P[0].h.length, 5); assert.equal(g.turn, 1); g.put = null;
  assert.ok(!g.req.acts.some((a) => a.k === 'battle')); assert.deepEqual(g.attackers(0), []);
});
test('hiến tế: cấp 5-6 cần 1, cấp 7+ cần 2, vật tế thần tính 2, mỗi lượt 1 lần triệu hồi thường', () => {
  const g = arena(); const z = g.put(0, 'Poseidon, Thần Biển Cả', 'h'), h = g.put(0, 'Ares, Thần Chiến Tranh', 'h'), n = g.put(0, HK, 'h');
  g.refresh(); assert.ok(!g.has2('ns', z)); assert.ok(!g.has2('ns', h)); assert.ok(g.has2('ns', n));
  const s = g.put(0, 'Vật Tế Thần'); g.refresh(); assert.ok(g.has2('ns', z)); assert.ok(g.has2('ns', h));
  g.do('ns', z); assert.equal(s.z, 'g'); assert.equal(z.z, 'm'); while (g.req.k !== 'idle') g.answer(g.req.p, [0]); assert.ok(!g.has2('ns', n));
});
test('bẫy: không dùng được trong lượt vừa úp; Cọc Gỗ Bạch Đằng phá quái đang tấn công', () => {
  let g = arena(); const a = g.put(0, W); const t = g.put(1, 'Cọc Gỗ Bạch Đằng', 's', { up: false, ts: 2 }); g.refresh(); g.do('battle'); g.hit(a, null);
  assert.equal(g.req.k, 'chain'); assert.equal(g.req.p, 1); g.answer(1, [0]); assert.equal(a.z, 'g'); assert.equal(t.z, 'g'); assert.equal(g.P[1].lp, 12000);
  g = arena(); const b = g.put(0, W); g.put(1, 'Cọc Gỗ Bạch Đằng', 's', { up: false, ts: 3 }); g.refresh(); g.do('battle'); g.hit(b, null); assert.equal(g.P[1].lp, 10100);
});
test('chuỗi: bẫy phản đòn vô hiệu phép; phản đòn chỉ bị phản đòn khác chặn', () => {
  const g = arena(); const b = g.put(1, W); const s = g.put(0, 'Sấm Truyền Đơn Độc', 'h'); g.put(0, HK, 'h');
  const n = g.put(1, 'Thiên Mệnh Khước Từ', 's', { up: false }), q = g.put(0, 'Cuồng Phong Quét Sạch', 'h'), r = g.put(0, 'Thiên Mệnh Khước Từ', 's', { up: false });
  g.refresh(); g.do('act', s); g.answer(0, [0]); // bỏ 1 lá (Hiệp Khách)
  assert.equal(g.req.k, 'chain'); assert.equal(g.req.p, 1); g.answer(1, [0]);
  assert.equal(g.req.p, 0); assert.deepEqual(g.req.cards.map((c) => c.u), [r.u], 'chỉ phản đòn mới nối tiếp được'); assert.equal(q.z, 'h');
  g.answer(0, []); assert.equal(b.z, 'm'); assert.equal(s.z, 'g'); assert.equal(n.z, 'g'); assert.equal(g.P[1].lp, 10000);
});
test('Dung hợp: Chiến Tranh Dòng Điện cần Tesla + Edison; Thế Thân Vạn Năng thay được 1 lá', () => {
  for (const second of ['Thomas Edison', 'Thế Thân Vạn Năng']) {
    const g = arena('pm'); const a = g.put(0, 'Nikola Tesla'), b = g.put(0, second, 'h'), s = g.put(0, 'Hợp Nhất Huyền Thoại', 'h'); g.put(1, W);
    g.refresh(); g.do('act', s);
    for (let i = 0; i < 12 && g.req.k !== 'idle'; i++) { const q = g.req; if (q.prompt === 'Chọn quái Dung hợp') g.answer(0, [q.cards.findIndex((c) => CARDS[c.id].name === 'Chiến Tranh Dòng Điện')]); else g.answer(q.p, q.k === 'chain' ? [] : [0]); }
    const f = g.mon(0).find((c) => c.D.name === 'Chiến Tranh Dòng Điện'); assert.ok(f); assert.equal(a.z, 'g'); assert.equal(b.z, 'g'); assert.equal(g.atk(f), 3500);
  }
});
test('Nghi lễ: Cậu Bé Làng Gióng một mình gọi được Thánh Gióng', () => {
  const g = arena('lh'); const b = g.put(0, 'Cậu Bé Làng Gióng'), r = g.put(0, 'Thánh Gióng, Phù Đổng Thiên Vương', 'h'), s = g.put(0, 'Hội Gióng', 'h'), e = g.put(1, W);
  g.refresh(); assert.ok(!g.has2('ns', r)); g.do('act', s); for (let i = 0; i < 12 && g.req.k !== 'idle'; i++) g.answer(g.req.p, g.req.k === 'chain' ? [] : [0]);
  assert.equal(r.z, 'm'); assert.equal(b.z, 'g'); assert.equal(e.z, 'g');
});
test('cướp quái đến cuối lượt rồi trả lại; quái bị buộc phải tấn công', () => {
  const g = arena('th'); const e = g.put(1, HK), s = g.put(0, 'Đổi Phe', 'h'); g.it = g.doTurnRest(); g.step();
  g.do('act', s); assert.equal(e.ctl, 0); assert.equal(g.P[0].lp, 10000); g.do('end'); while (g.req.k !== 'idle') g.answer(g.req.p, g.req.k === 'sel' ? [...Array(g.req.min).keys()] : []); assert.equal(e.ctl, 1); assert.equal(g.tp, 1);
  g.flag(e, 'must', 'turn'); assert.ok(!g.idleActs(1, true).some((a) => a.k === 'end'));
});
Duel.prototype.doTurnRest = function* () { this.turn--; for (const P of this.P) P.d.push(...[]); yield* this.main3(); };
Duel.prototype.main3 = function* () { for (;;) { yield* this.doTurn(); this.tp = 1 - this.tp; } };
test('Giao Thoa Vũ Trụ: có đủ DC và Marvel thì mạnh hơn', () => {
  const g = arena('mv'); const c = g.put(0, 'Captain America'); assert.ok(!g.has(c, 'nobd')); g.put(0, 'Aquaman'); assert.ok(g.has(c, 'nobd'));
});
test('Găng Tay Vô Cực phá đúng một nửa số quái', () => {
  const g = arena('mv'); g.put(0, W); g.put(0, 'Aquaman'); g.put(1, HK); g.put(1, 'Lưu Bị'); const s = g.put(0, 'Găng Tay Vô Cực', 'h');
  g.refresh(); g.do('act', s); while (g.req.k !== 'idle') g.answer(g.req.p, g.req.k === 'chain' ? [] : [0]); assert.equal(g.mon(0).length + g.mon(1).length, 2);
});
test('hết bài để rút thì thua', () => {
  const g = arena(); g.P[1].d.length = 0; g.it = g.main3b(); g.step(); assert.deepEqual(g.over, { w: 0, why: 'deck' });
});
Duel.prototype.main3b = function* () { this.tp = 1; yield* this.doTurn(); };

// ---------- cơ chế của 5 bộ mới ----------
const play = (g) => { for (let i = 0; i < 40 && g.req.k !== 'idle'; i++) g.answer(g.req.p, g.req.k === 'chain' ? [] : [...Array(Math.max(1, g.req.min)).keys()]); };
const stby = (g, p = 0) => { g.it = (function* () { g.tp = p; yield* g.doTurn(); })(); g.step(); for (let i = 0; i < 40 && !(g.req.k === 'idle'); i++) g.answer(g.req.p, g.req.k === 'chain' ? [] : [0]); };
test('Ragnarök: ngã xuống vào Valhalla, đủ 3 khúc tù và thì cùng trở về', () => {
  const g = arena('rg'); const L = ['Tyr, Vị Thần Một Tay', 'Berserker Cuồng Nộ', 'Einherjar Vô Danh'].map((n) => g.put(0, n)), s = g.put(0, 'Thiên Mệnh Khước Từ', 'h'), h = g.put(0, 'Sảnh Đường Valhalla', 's');
  g.P[0].s[h.i] = null; g.P[0].f = h; h.z = 'f'; void s; g.it = (function* () { for (const c of L) { c.onceT = g.turn; g.destroy(c, { battle: 1, p: 1 }); } yield* g.settle(null); yield* g.idle(false); })(); g.step(); play(g);
  assert.ok(L.every((c) => c.z === 'x')); h.ctr = 2; stby(g); assert.equal(h.ctr, 0); assert.ok(L.every((c) => c.z === 'm'), 'cả ba cùng trở về');
});
test('Pharaoh: quái bị nguyền mất 300 CÔNG mỗi đầu lượt của chủ nó; hồi sinh được quái trong Mộ đối thủ', () => {
  const g = arena('pr'); const e = g.put(1, W), k = g.put(1, HK, 'g'), s = g.put(0, 'Sách Của Người Chết', 'h'); g.flag(e, 'curse', 'perm'); stby(g, 1); assert.equal(g.atk(e), 1600); stby(g, 0); assert.equal(g.atk(e), 1600);
  g.do('act', s); play(g); assert.equal(k.z, 'm'); assert.equal(k.ctl, 0); g.move(k, 'g'); assert.ok(g.P[1].g.includes(k), 'chết thì về Mộ chủ cũ');
});
test('Hải Tặc: lá cướp được đổi chủ hẳn và nằm trên tay người cướp', () => {
  const g = arena('ht'); const top = g.P[1].d.slice(-3), n = g.P[1].d.length, s = g.put(0, 'Đột Kích Boong Tàu', 'h'); g.refresh(); g.do('act', s); while (g.req.k === 'chain') g.answer(g.req.p, []);
  assert.deepEqual(g.req.cards.map((c) => c.u), top.reverse().map((c) => c.u)); g.answer(0, [2]); const t = top[2]; assert.equal(t.own, 0); assert.ok(g.P[0].h.includes(t)); assert.equal(g.P[1].d.length, n - 1);
  g.move(t, 'g'); assert.ok(g.P[0].g.includes(t));
});
test('Cổ Tích: lật mặt đổi chỉ số và hiệu ứng, úp xuống thì về mặt sáng', () => {
  const g = arena('ct'); const c = g.put(0, 'Sói Xám Giả Dạng Bà Ngoại'); assert.equal(g.atk(c), c.D.atk); assert.ok(!g.has(c, 'pierce')); g.refresh(); g.do('act', c); play(g); assert.equal(g.atk(c), 2100); assert.ok(g.has(c, 'pierce')); assert.equal(makeView(g, 1).pl[0].m[0].dk, 1); assert.ok(!g.has2('act', c), 'mỗi lượt lật 1 lần'); g.setPos(c, 'd', false); assert.equal(c.dk, 0);
});
test('Khủng Long: tiến hóa lên quái cao hơn trong giới hạn Cấp', () => {
  const g = arena('kl'); const c = g.put(0, 'Raptor Con'); const pool = g.evoPool(c, 0, 2); assert.ok(pool.length && pool.every((x) => x.D.lv > 2 && x.D.lv <= 4 && x.D.deck === 'kl')); stby(g); assert.equal(c.z, 'g'); const m = g.mon(0)[0]; assert.ok(m.D.lv > 2 && m.D.lv <= 4); assert.equal(m.D.deck, 'kl');
});
test('Lời Tiên Tri Của Norn chặn được lá đối thủ; giải thích được vì sao chưa dùng được', () => {
  const g = arena('rg'); const t = g.put(1, 'Lời Tiên Tri Của Norn', 's', { up: false }), b = g.put(1, 'Tyr, Vị Thần Một Tay'), s = g.put(0, 'Tia Sét Của Zeus', 'h'); g.put(0, 'Medusa');
  assert.match(g.whyNot(t, 1), /Chưa trả được giá.*Ragnarök/); g.put(1, 'Berserker Cuồng Nộ', 'g'); assert.match(g.whyNot(t, 1), /^Game sẽ hỏi bạn khi đối thủ kích hoạt/);
  g.refresh(); g.do('act', s); assert.equal(g.req.k, 'chain'); assert.equal(g.req.p, 1); g.answer(1, [0]); play(g); assert.equal(b.z, 'm'); assert.equal(s.z, 'g'); assert.equal(g.P[1].x.length, 1);
});
test('Mặt Nạ Hannya tự quay về tay khi vào Mộ; các quái Dung hợp hiếm gặp vẫn chạy hiệu ứng', () => {
  const g = arena('bq'); const h = g.put(0, 'Mặt Nạ Hannya', 's'), m = g.put(0, 'Raijin, Quỷ Sấm', 'g'); h.eq = 999; g.it = (function* () { g.move(h, 'g'); yield* g.settle(null); yield* g.idle(false); })(); g.step(); play(g); assert.equal(h.z, 'h'); assert.equal(m.z, 'x');
  for (const [deck, name, ok] of [['ht', 'Thủy Quái Leviathan', (q) => q.st(1).length === 0], ['lh', 'Trăm Con Lên Rừng Xuống Biển', (q) => q.mon(0).filter((c) => c.D.sub === 'token').length === 2]]) {
    const q = arena(deck); q.put(1, 'Hố Bẫy Không Đáy', 's', { up: false }); q.put(1, 'Phản Lực', 's', { up: false }); const f = q.P[0].e.find((c) => c.D.name === name); q.P[1].s.forEach((c) => { if (c) c.ts = 99; });
    q.P[0].e.splice(q.P[0].e.indexOf(f), 1); f.z = 'none'; f.proper = 1; q.it = (function* () { yield* q.summon(f, 0, { pos: 'a' }); yield* q.settle(null); yield* q.idle(false); })(); q.step(); play(q); assert.ok(ok(q), name);
  }
});
test('giới hạn 1000 sát thương hiệu ứng mỗi lá mỗi lượt: rời sân rồi dùng lại vẫn tính chung', () => {
  const g = new Duel({ decks: ['oly', 'tc'], seed: 3, first: 0 }), c = g.P[0].h[0]; g.fxDmg(c, 1, 700); g.move(c, 'g'); g.move(c, 'h'); g.fxDmg(c, 1, 700); assert.equal(g.P[1].lp, 11000); g.turn += 1; g.fxDmg(c, 1, 700); assert.equal(g.P[1].lp, 10300);
});
test('nhịp ván: máy đấu 240 trận phải trung bình từ 12,5 lượt trở lên, ít ván chết yểu', async () => {
  const { botAnswer, lcg } = await import('../game/bot.js'), { SETS } = await import('../game/index.js'), K = SETS.map((x) => x.key); let t = 0, short = 0; const N = 240;
  for (let n = 0; n < N; n++) { const g = new Duel({ decks: [K[n % K.length], K[(n * 7 + 5) % K.length]], seed: n * 811 + 1, first: n & 1 }), r = lcg(n + 1); let k = 0; while (!g.over && k++ < 8000) g.answer(g.req.p, botAnswer(g, r)); assert.ok(g.over); t += g.turn; if (g.turn <= 7) short++; }
  assert.ok(t / N >= 12.5, `trung bình ${(t / N).toFixed(1)} lượt`); assert.ok(short / N < 0.2, `${short} ván quá ngắn`);
});
