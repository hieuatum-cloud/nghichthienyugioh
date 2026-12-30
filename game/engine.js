// Bộ máy luật. Toàn bộ trận đấu là một generator: mỗi lần cần người chơi quyết định thì `yield` một yêu cầu.
// Trận đấu được lưu dưới dạng (hạt giống + danh sách câu trả lời) và dựng lại bằng cách chạy lại từ đầu,
// nên engine phải tất định: không dùng Date/Math.random ở đây.
import { FEUDS, CARDS, DECKLIST } from './index.js';
import { SAN, BEAT, BISHOP, FUEL, GIVEN_MAX, MARK, LANG, REWARD, RICE, TV, VS_BONUS, natural, condText, costText, isPassive, opText, FLAGS } from './dsl.js';

export const ENGINE = 13; // tăng số này khi sửa luật hoặc lá bài khiến trận cũ không thể dựng lại
export const START_LP = 12000, HAND = 5, HAND_MAX = 6, ATK_CAP = 5000, FX_DMG_CAP = 1000;
class Over extends Error {}
/** Mỗi quân cờ ngắm những cột nào, tính lệch so với cột đối diện. */
const AIM = { P: [], K: [], R: [0], B: [-1, 1], N: [-2, 2], Q: [-1, 0, 1] };
const isRef = (s) => s === 'atker' || s === 'summoned' || s === 'last' || s === 'battled';

export class Duel {
  constructor({ decks, seed, first = 0 }) {
    this.seed = seed >>> 0; this.turn = 0; this.tp = first; this.phase = 'start';
    this.cards = []; this.ev = []; this.pending = []; this.chain = []; this.battle = null; this.over = null; this.req = null; this.steps = 0; this.sched = []; this.met = new Set();
    this.sky = decks.includes('ms') ? { n: 0, left: 2 } : null; // ngày đêm của Làng Ma Sói
    this.vs = decks.includes('vd'); // trận có Võ Sư: xét khắc thế
    this.cols = decks.includes('cv'); // trận có bộ cờ vua: cả hai người được chọn cột khi đặt quái
    this.P = decks.map((k, p) => {
      const L = DECKLIST[k];
      const s = { key: k, lp: START_LP, d: [], h: [], g: [], x: [], e: [], m: [null, null, null, null, null], s: [null, null, null, null, null], f: null, ns: 0, noAtk: 0, lockTurn: 0, attacked: 0, sin: 0, mel: { n: 0, l: 0 }, fate: 0, hist: [], atkN: 0, stat: { dmg: {}, hit: [0, ''], kill: 0, heal: 0, ss: 0, gap: 0, gapT: 0, spell: 0, trap: 0 } };
      s.san = decks[1 - p] === 'ck' ? SAN.max : null; s.daze = 0; s.duel = {}; // Tỉnh Táo, chỉ bị bào mòn khi đấu với Cổ Thần Vực Thẳm
      s.d = this.shuffle(L.main.map((id) => ({ id })));
      s.e = L.extra.map((id) => ({ id }));
      return { ...s, p };
    });
    // uid cấp sau khi xáo để không lộ vị trí lá
    for (const P of this.P) for (const z of ['d', 'e']) P[z] = P[z].map((o) => this.mk(o.id, P.p, z));
    this.it = this.main();
    this.step();
  }
  rnd() { let t = (this.seed = (this.seed + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  mk(id, own, z) {
    const c = { u: this.cards.length + 1, id, D: CARDS[id], own, orig: own, ctl: own, z, i: 0 };
    this.fresh(c); c.dmgT = c.dmgN = 0; /* giữ cả khi rời sân, để dùng lại trong lượt vẫn chịu giới hạn sát thương */ c.used = {}; this.cards.push(c); return c;
  }
  fresh(c) { if (c.oid) { c.id = c.oid; c.D = CARDS[c.id]; c.oid = null; } c.bty = 0; c.ch = 0; c.ori = 0; c.up = false; c.pos = 'a'; c.ts = 0; c.atks = 0; c.hit = []; c.posCh = 0; c.ctr = 0; c.eq = 0; c.dk = 0; c.mods = []; c.fl = []; c.back = 0; c.endKill = 0; c.stp = 0; c.onceT = 0; c.th = 0; c.fuel = 0; c.dv = 0; c.bond = 0; c.lg = 0; c.lk = 0; }

  // ---------- vòng chạy ----------
  step(ans) {
    try {
      const r = this.it.next(ans);
      this.req = r.done ? null : r.value;
      this.steps++;
    } catch (e) { if (!(e instanceof Over)) throw e; this.req = null; }
  }
  /** Kiểm tra câu trả lời có hợp lệ với yêu cầu hiện tại không. */
  valid(p, a) {
    const q = this.req;
    if (!q || this.over || q.p !== p || !Array.isArray(a)) return false;
    if (a.length < q.min || a.length > q.max || new Set(a).size !== a.length) return false;
    return a.every((i) => Number.isInteger(i) && i >= 0 && i < q.n);
  }
  answer(p, a) { if (!this.valid(p, a)) return false; this.step(a); return true; }
  surrender(p) { if (this.over) return; this.end(1 - p, 'surrender', false); }
  end(w, why, thr = true) { this.over = { w, why }; this.emit({ t: 'over', w, why }); if (thr) throw new Over(); this.req = null; }
  emit(e) { e.q = this.ev.length + 1; this.ev.push(e); return e; }

  // ---------- truy vấn ----------
  mon(p) { return this.P[p].m.filter(Boolean); }
  st(p) { return this.P[p].s.filter(Boolean); }
  field(p) { const P = this.P[p]; return [...P.m, ...P.s, P.f].filter(Boolean); }
  allField() { return [...this.field(0), ...this.field(1)]; }
  live() { return this.allField().filter((c) => c.up); }
  onField(c) { return c.z === 'm' || c.z === 's' || c.z === 'f'; }
  room(p) { return this.P[p].m.filter((x) => !x).length; }
  roomS(p) { return this.P[p].s.filter((x) => !x).length; }
  /** Hiệu ứng e có thuộc mặt đang ngửa (sáng/tối) của lá không? */
  faceOk(c, e) { return (!e.face || (e.face === 'd') === !!c.dk) && (!e.ch || e.ch === c.ch) && (!e.ori || e.ori === c.ori) && (!e.sky || (!!this.sky && (e.sky === 'n') === !!this.sky.n)) && (!e.tc || e.tc === this.th(c)) && (!e.lg || e.lg === c.lg); }
  silenced(c) { return c.z === 'm' && c.fl.some((f) => f.f === 'sil'); }

  match(c, f = {}, raw) {
    const d = c.D;
    if (f.k ? f.k === 'any' ? false : f.k === 'ST' ? d.kind === 'M' : d.kind !== f.k : f.nm ? false : d.kind !== 'M') return false;
    if (f.nm && d.name !== f.nm) return false;
    if (f.xn && d.name === f.xn) return false;
    if (f.deck && d.deck !== f.deck) return false;
    if (f.tag && d.tag !== f.tag && !(d.tag2 && d.tag2.includes(f.tag))) return false;
    if (f.race && d.race !== f.race) return false;
    if (f.attr && d.attr !== f.attr) return false;
    if (f.sub && d.sub !== f.sub) return false;
    if (f.lv && d.lv !== f.lv) return false;
    if (f.lvx && !(d.lv <= f.lvx)) return false;
    if (f.lvn && !(d.lv >= f.lvn)) return false;
    if (f.up && !c.up) return false;
    if (f.dn && c.up) return false;
    if (f.tk && d.sub !== 'token') return false;
    if (f.nt && d.sub === 'token') return false;
    if (f.cu && !c.fl.some((x) => x.f === 'curse')) return false;
    if (f.st && c.orig === c.own) return false;
    if (f.gv && !this.given(c)) return false;
    if (f.mk && !this.has(c, 'mark')) return false;
    if (f.du && !d.dk) return false;
    if (f.ch && c.ch !== f.ch) return false;
    if (f.pc && d.pc !== f.pc) return false;
    if (f.aim && this.aims(c) < f.aim) return false;
    const atk = f.ax || f.an ? (raw || !this.onField(c) ? d.atk : this.atk(c)) : 0;
    if (f.ax && !(atk <= f.ax)) return false;
    if (f.an && !(atk >= f.an)) return false;
    return true;
  }
  // ---------- võ sư, máy bay, tàu ngầm, vật nguyền ----------
  th(c) { return c.th || natural(c.D); }
  /** Phần CÔNG/THỦ được cộng riêng cho trận đấu giữa a và t: khắc thế và chỉ điểm. */
  edge(a, t) {
    let x = 0, y = 0; if (!t) return [0, 0];
    if (this.vs && t.up && (a.D.vs || t.D.vs)) { const i = this.th(a), j = this.th(t); if (BEAT[i] === j) x += VS_BONUS; if (BEAT[j] === i) y += VS_BONUS; }
    if (a.D.deck === 'qs' && this.has(t, 'mark')) x += MARK; if (t.up && t.D.deck === 'qs' && this.has(a, 'mark')) y += MARK;
    return [x, y];
  }
  flying(c) { return !!c.D.air && c.z === 'm' && c.up && c.fuel > 0 && !this.silenced(c); }
  diving(c) { return !!c.D.dive && c.z === 'm' && c.up && !!c.dv && !this.silenced(c); }
  given(c) { return !!c.D.cur && c.z === 'm' && c.ctl !== c.own; }
  givenN(p) { return this.mon(p).filter((c) => this.given(c)).length; }
  /** Quái a có đánh tới được quái t không? */
  reach(a, t) { return !this.diving(t) && (!this.flying(t) || a.D.attr === 'Phong' || !!a.D.air || this.has(a, 'aa')); }
  /** Quái của người q đang thật sự đứng chắn trước đòn của a. */
  wall(a, q) { return this.mon(q).filter((t) => this.reach(a, t) && !this.given(t)); }
  setSky(n) { const S = this.sky; if (!S) return; S.left = 2; if (S.n === n) { this.emit({ t: 'sky', n, more: 1 }); return; } S.n = n; this.emit({ t: 'sky', n }); this.raise(n ? 'night' : 'day', null); }
  canGive(p) { return this.room(1 - p) > 0 && this.givenN(1 - p) < GIVEN_MAX; }
  gift(c, p) { const fd = c.z === 'd'; this.move(c, 'm', { p: 1 - p, up: true, pos: 'd', why: 'foist' }); this.emit({ t: 'foist', u: c.u, id: c.id, p }); if (fd) this.shuffle(this.P[p].d); }
  // ---------- quân cờ: ngắm và chiếu ----------
  /** Các cột phía đối thủ mà quân c đang ngắm. Hai bên nhìn đối mặt nên cột i đối diện cột 4 - i. */
  aimed(c) { const t = AIM[c.D.pc]; if (!this.cols || !t || c.z !== 'm' || !c.up || c.pos !== 'a' || this.silenced(c)) return []; return t.map((d) => 4 - c.i + d).filter((i) => i >= 0 && i < 5); }
  /** Số quân cờ của đối phương đang ngắm quái c. */
  aims(c) { return this.cols && c.z === 'm' ? this.mon(1 - c.ctl).filter((m) => this.aimed(m).includes(c.i)).length : 0; }
  /** Cột đối diện của Xe hoặc Hậu đang trống. */
  openFile(c) { return (c.D.pc === 'R' || c.D.pc === 'Q') && this.aimed(c).length > 0 && !this.P[1 - c.ctl].m[4 - c.i]; }
  promos(p) { return this.zone(p, 'hd').filter((y) => y.D.deck === 'cv' && 'QRBN'.includes(y.D.pc) && this.ssable(y, p)); }
  /** Tốt tiến n bước; đủ 3 bước thì phong cấp. */
  *advance(c, n) {
    if (c.z !== 'm' || !c.up || c.D.pc !== 'P' || this.silenced(c)) return; const p = c.ctl, v = Math.min(3, c.stp + n); if (v !== c.stp) { c.stp = v; this.emit({ t: 'step', u: c.u, n: v }); }
    if (v < 3) return; const [t] = yield* this.pick(p, this.promos(p), 1, 1, `“${c.D.name}” phong cấp thành`, 'good', c); if (!t) return;
    const i = c.i, fd = t.z === 'd'; this.move(c, 'g', { why: 'trib' }); this.emit({ t: 'promo', p }); yield* this.summon(t, p, { i }); if (fd) this.shuffle(this.P[p].d);
  }
  /** Chọn cột để đặt quái c (chỉ hỏi trong trận có bộ cờ vua). */
  *slot(p, c, L, prompt) {
    L ??= [0, 1, 2, 3, 4].filter((i) => !this.P[p].m[i]); if (!this.cols || L.length < 2) return L[0];
    const [n] = yield { p, k: 'slot', n: L.length, min: 1, max: 1, slots: L, src: c.id, su: c.u, prompt: prompt || `Đặt “${c.D.name}” vào cột nào?` }; return L[n];
  }
  zone(p, z) {
    const P = this.P[p];
    switch (z) {
      case 'm': return this.mon(p); case 's': return [...this.st(p), P.f].filter(Boolean); case 'ms': return this.field(p);
      case 'g': return P.g; case 'h': return P.h; case 'd': return P.d; case 'x': return P.x;
      case 'hg': return [...P.h, ...P.g]; case 'hd': return [...P.h, ...P.d]; case 'gd': case 'dg': return [...P.d, ...P.g]; case 'hdg': return [...P.h, ...P.d, ...P.g];
    }
    return [];
  }
  /** Các lá thỏa bộ lọc; side tính theo người p. */
  sel(p, side, z, f = {}) {
    const ps = side === 'any' ? [p, 1 - p] : [side === 'me' ? p : 1 - p];
    const ff = !f.k && !f.nm && z !== 'm' && (z === 's' || z === 'ms') ? { ...f, k: z === 's' ? 'ST' : 'any' } : f;
    return ps.flatMap((q) => this.zone(q, z)).filter((c) => this.match(c, ff));
  }
  cond(c, p, x) {
    if (!c) return true;
    if (Array.isArray(c)) return c.every((y) => this.cond(y, p, x));
    const P = this.P[p], O = this.P[1 - p];
    switch (c) {
      case 'lpLess': return P.lp < O.lp;
      case 'oppMore': return this.mon(1 - p).length > this.mon(p).length;
      case 'noM': return !this.mon(p).length;
      case 'oppM': return !!this.mon(1 - p).length;
      case 'few': return this.mon(0).length + this.mon(1).length <= 3;
      case 'alone': return this.mon(p).length === 1;
      case 'duo': return ['DC', 'Marvel'].every((t) => this.mon(p).some((m) => m.up && this.match(m, { tag: t })));
      case 'tri': return ['Lục Quân', 'Hải Quân', 'Không Quân'].every((race) => this.mon(p).some((m) => m.up && this.match(m, { race })));
      case 'inD': return x?.z === 'm' && x.pos === 'd';
      case 'eqd': return this.live().some((e) => e.eq === x?.u);
    }
    if (c.san) return O.san !== null && O.san <= c.san;
    if (c.less) { const [s, z, f, n] = c.less; return this.sel(p, s, z, f).length < n; }
    if (c.lpMax) return P.lp <= c.lpMax;
    if (c.bty) return this.btySum(p) >= c.bty;
    if (c.sin) return O.sin >= c.sin;
    if (c.mel) return P.mel.l >= c.mel;
    if (c.sched) return this.sched.some((s) => s.p === p);
    if (c.ch3) return this.mon(p).some((m) => m.up && m.ch === 3);
    if (c.eqNm) return !!x?.eq && this.cards[x.eq - 1].D.name === c.eqNm;
    if (c.tgt) { const { mk, ...f } = c.tgt; return !!this.lastT && (!mk || !!this.lastMk) && this.match(this.lastT, f, true); }
    if (c.ctr) return (x?.ctr || 0) >= c.ctr;
    if (c.have) { const [s, z, f, n = 1] = c.have; return this.sel(p, s, z, f).filter((y) => (z !== 'm' || y.up) && !(x && y === x && x.z === 'g')).length >= n; }
    return false;
  }
  /** Lá src có đang áp hiệu ứng bị động e lên quái c không? */
  applies(src, e, c) {
    const same = src.ctl === c.ctl;
    switch (e.who) {
      case 'self': return src === c;
      case 'eq': return src.eq === c.u;
      case 'mine': if (!same) return false; break;
      case 'others': if (!same || src === c) return false; break;
      case 'opps': if (same) return false; break;
      case 'all': break;
      default: return false;
    }
    return this.match(c, e.f, true);
  }
  *passives(type) { for (const s of this.live()) { if (this.silenced(s)) continue; for (const e of s.D.fx) if (e.t === type && this.faceOk(s, e)) yield [s, e]; } }
  stats(c) {
    let [a, d] = c.dk ? c.D.dk : [c.D.atk, c.D.def];
    if (c.z !== 'm' || !c.up) return [a, d];
    for (const [s, e] of this.passives('aura')) {
      if (!this.applies(s, e, c) || (e.if && !this.cond(e.if, s.ctl, s))) continue;
      if (e.pair) { const t = this.mon(c.ctl).find((m) => m !== c && m.up && m.D.name === e.pair); if (t) { a += t.D.atk; d += t.D.def; } continue; }
      let n = 1;
      if (e.per) n = this.sel(s.ctl, e.per.side, e.per.z, e.per.f).length;
      if (e.perCtr) n = s.ctr;
      if (e.perB) n = s.bty;
      if (e.perV) n = e.perV === 'sin' ? this.P[1 - s.ctl].sin : e.perV === 'mel' ? this.P[s.ctl].mel.l : this.sched.filter((y) => y.p === s.ctl).length;
      a += (e.atk || 0) * n; d += (e.def || 0) * n;
    }
    if (this.cols) for (const m of this.mon(1 - c.ctl)) if ((m.D.pc === 'B' || m.D.pc === 'Q') && c.i !== 4 - m.i && this.aimed(m).includes(c.i)) a -= BISHOP;
    for (const m of c.mods) if (!m.h) { a += m.a || 0; d += m.d || 0; }
    if (c.mods.filter((m) => m.sw).length % 2) [a, d] = [d, a];
    for (const m of c.mods) if (m.h) a = Math.ceil(a / 2 / 50) * 50;
    return [Math.max(0, Math.min(ATK_CAP, a)), Math.max(0, Math.min(ATK_CAP, d))];
  }
  atk(c) { return this.stats(c)[0]; }
  def(c) { return this.stats(c)[1]; }
  has(c, flag) {
    if (!c.up && this.onField(c) && c.z === 'm') return false;
    if (c.fl.some((f) => f.f === flag)) return true;
    if (c.z === 'm') {
      if (flag === 'fly') return this.flying(c); if (flag === 'dive') return this.diving(c); if (flag === 'land') return !!c.D.air && !c.fuel && !this.silenced(c);
      if (flag === 'noatk' && c.D.air && !c.fuel && !this.silenced(c)) return true; if (flag === 'notgt' && this.diving(c)) return true;
    }
    if ((flag === 'chk' || flag === 'noatk' || flag === 'nopos') && this.aims(c) > 1) return true; // bị chiếu
    if (c.z === 'm') { for (const [s, e] of this.passives('flag')) if (e.flag === flag && this.applies(s, e, c) && (!e.if || this.cond(e.if, s.ctl, s))) return true; return false; }
    return c.D.fx.some((e) => e.t === 'flag' && e.flag === flag && e.who === 'self' && (!e.if || this.cond(e.if, c.ctl, c)));
  }
  flags(c) { return Object.keys(FLAGS).filter((k) => this.has(c, k)); }

  // ---------- di chuyển ----------
  detach(c) {
    const P = this.P[c.ctl];
    if (c.z === 'm' || c.z === 's') { if (P[c.z][c.i] === c) P[c.z][c.i] = null; }
    else if (c.z === 'f') { if (P.f === c) P.f = null; }
    else if (c.z !== 'none') { const L = this.P[c.own][c.z]; const i = L.indexOf(c); if (i >= 0) L.splice(i, 1); }
  }
  /** Chuyển lá đến vùng khác. o: {p,up,pos,why,reveal,top} */
  move(c, z, o = {}) {
    const from = { p: this.onField(c) ? c.ctl : c.own, z: c.z, i: c.i };
    const wasField = this.onField(c), wasUp = c.up, wasM = c.z === 'm';
    this.detach(c); if (o.take !== undefined) c.own = c.ctl = o.take; // cướp bài: đổi chủ hẳn
    const leaving = wasField && !(z === 'm' || z === 's' || z === 'f');
    if (leaving) { this.fresh(c); }
    if (z === 'm' || z === 's' || z === 'f') {
      const p = o.p ?? c.ctl; c.ctl = p;
      if (z === 'f') { if (this.P[p].f) this.move(this.P[p].f, 'g', { why: 'rule' }); this.P[p].f = c; c.i = 0; }
      else { const i = o.i ?? this.P[p][z].indexOf(null); if (i < 0 || this.P[p][z][i]) throw new Error('hết ô'); this.P[p][z][i] = c; c.i = i; }
      if (!wasField) { this.fresh(c); }
      c.up = o.up ?? true; if (o.pos) c.pos = o.pos;
      if (!wasField) c.ts = this.turn;
      c.z = z;
    } else if (c.D.sub === 'token') { c.z = 'none'; }
    else {
      c.ctl = c.own; let zz = z;
      if (z !== 'g' && z !== 'x' && c.D.sub === 'fusion') zz = 'e'; // quái Dung hợp về Extra Deck
      c.z = zz; const L = this.P[c.own][zz];
      L.push(c);
      if (zz !== 'g' && zz !== 'x') c.proper = 0;
      c.up = zz === 'g' || zz === 'x';
    }
    const pub = c.z === 'g' || c.z === 'x' || c.z === 'none' || (this.onField(c) && c.up) || o.reveal || (wasField && wasUp && c.z !== 'd');
    const vis = [0, 1].map((v) => !!(pub || (this.onField(c) ? c.ctl === v : c.z === 'h' ? c.own === v : false)));
    this.emit({ t: 'mv', u: c.u, id: c.id, vis, from, to: { p: this.onField(c) ? c.ctl : c.own, z: c.z, i: c.i }, up: c.up, pos: c.pos, why: o.why });
    if (leaving && wasM) this.dropEquips(c);
    if (c.z === 'g' && o.why !== 'rule0') this.raise('gy', c);
    return c;
  }
  dropEquips(m) { for (const e of this.live()) if (e.eq === m.u) { e.eq = 0; this.move(e, 'g', { why: 'rule' }); } }
  toDeck(c) { this.move(c, 'd'); if (c.z === 'd') this.shuffle(this.P[c.own].d); }
  drawN(p, n) {
    const P = this.P[p]; if (this.turn && this.phase !== 'draw') this.raise('oDraw', null, { p });
    for (let i = 0; i < n; i++) { if (!P.d.length) this.end(1 - p, 'deck'); this.move(P.d[P.d.length - 1], 'h', { why: 'draw' }); }
  }
  millN(p, n) { const P = this.P[p]; for (let i = 0; i < n && P.d.length; i++) this.move(P.d[P.d.length - 1], 'g', { why: 'mill' }); }
  lp(p, n, why, src) {
    const P = this.P[p]; if (!n) return;
    const old = P.lp; P.lp = Math.max(0, P.lp + n);
    if (n < 0 && why !== 'cost' && why !== 'pay') { const S = this.P[1 - p].stat, d = old - P.lp, id = src?.oid || src?.id || '?'; S.dmg[id] = (S.dmg[id] || 0) + d; if (d > S.hit[0]) S.hit = [d, id]; }
    if (n > 0) P.stat.heal += n;
    for (const q of [0, 1]) { const g = this.P[1 - q].lp - this.P[q].lp; if (g > this.P[q].stat.gap) { this.P[q].stat.gap = g; this.P[q].stat.gapT = this.turn; } }
    this.emit({ t: 'lp', p, n, lp: P.lp, why });
    if (P.lp <= 0) this.end(1 - p, 'lp');
    if (n < 0 && why !== 'cost') this.raise('hit', null, { p });
    if (n > 0 && why === 'heal') this.raise('oHeal', null, { p });
  }
  /** Sát thương hiệu ứng: tối đa 1000 mỗi lá mỗi lượt. */
  fxDmg(src, p, n) {
    if (src.dmgT !== this.turn) { src.dmgT = this.turn; src.dmgN = 0; }
    const m = Math.min(n, FX_DMG_CAP - src.dmgN); if (m <= 0) return;
    src.dmgN += m; this.lp(p, -m, 'fx', src);
  }
  destroy(c, by = {}) {
    if (!this.onField(c)) return false;
    const oppFx = by.fx && by.p !== c.ctl;
    if (by.fx && oppFx && this.has(c, 'noed')) { this.emit({ t: 'guard', u: c.u }); return false; }
    if (by.battle && this.has(c, 'nobd')) { this.emit({ t: 'guard', u: c.u }); return false; }
    if (by.battle && this.has(c, 'once') || by.fx && oppFx && this.has(c, 'once')) { if (c.onceT !== this.turn) { c.onceT = this.turn; this.emit({ t: 'guard', u: c.u }); this.raise('guard', c); return false; } }
    if (this.has(c, 'cat')) { const live = this.rnd() < 0.5; this.emit({ t: 'coin', h: live, p: c.ctl, cat: c.u }); if (live) { this.emit({ t: 'guard', u: c.u }); return false; } }
    const p = c.ctl, isM = c.z === 'm', bty = isM ? c.bty : 0; c.dieT = this.turn; if (isM && by.p !== undefined && by.p !== p) this.P[by.p].stat.kill++;
    const snap = { p, isM };
    this.emit({ t: 'die', u: c.u });
    const eligible = c.up || by.battle, ch = c.ch, ori = c.ori, bond = c.bond;
    this.move(c, 'g', { why: 'die' }); if (c.z === 'g' && isM) { c.ch = ch; c.ori = ori; } // hiệu ứng "khi bị phá hủy" tính theo chương / chiều lúc còn trên sân
    if (bty && by.p !== undefined && by.p !== p) this.pay(by.p, bty, c);
    if (by.battle && isM && c.D.deck === 'ck' && by.p === 1 - p) this.calm(by.p, 1);
    if (isM) { if (eligible) this.raise('die', c, { p }); this.raise('myDie', c, snap); this.raise('oppDie', c, snap); }
    if (bond) { const b = this.cards[bond - 1]; if (b.z === 'm' && b.bond === c.u) { b.bond = 0; this.emit({ t: 'bond', a: c.u, b: b.u, end: 1 }); this.destroy(b, {}); } } // tình nhân chết theo
    return true;
  }
  // ---------- oan gia ngõ hẹp ----------
  /** Hai oan gia cùng ngửa mặt ở hai phía sân: diễn màn đối mặt và hiệu ứng, mỗi cặp 1 lần mỗi trận. */
  feud() {
    const F = [0, 1].map((p) => this.mon(p).filter((m) => m.up)); if (!F[0].length || !F[1].length) return;
    FEUDS.forEach((f, i) => {
      if (this.met.has(i)) return; let a, b;
      for (const p of [0, 1]) if (!b) { a = F[p].find((m) => (m.oid || m.id) === f.a); b = a && F[1 - p].find((m) => (m.oid || m.id) === f.b); }
      if (!b) return;
      this.met.add(i); this.emit({ t: 'feud', i, a: a.u, b: b.u, p: a.ctl });
      const until = this.until('next');
      if (f.fx === 'dd' || f.fx === 'ac') this.mod(a, { a: 500, d: 0, u: until }); if (f.fx === 'dd') this.mod(b, { a: 500, d: 0, u: until });
      if (f.fx === 'sa') this.flag(a, 'noatk', 'next'); if (f.fx === 'sb') this.flag(b, 'noatk', 'next');
      if (f.fx === 'hn') for (const p of [this.tp, 1 - this.tp]) this.lp(p, 500, 'heal');
      if (f.fx === 'tl' && this.P[0].d.length && this.P[1].d.length) for (const p of [this.tp, 1 - this.tp]) this.drawN(p, 1);
    });
  }
  // ---------- tỉnh táo ----------
  /** Người q mất n Tỉnh Táo vì lá src. Về 0 thì mất trí: chịu sát thương rồi tỉnh lại một phần. */
  mind(q, n, src) {
    const Q = this.P[q]; Q.san = Math.max(0, (Q.san ?? SAN.max) - n); this.emit({ t: 'san', p: q, n: Q.san, d: -n }); this.raise('mind', null, { p: 1 - q });
    if (!Q.san) { Q.san = SAN.back; this.emit({ t: 'mad', p: q, n: Q.san }); this.fxDmg(src, q, SAN.dmg); }
  }
  calm(q, n) { const Q = this.P[q]; if (Q.san === null || Q.san >= SAN.max) return; Q.san = Math.min(SAN.max, Q.san + n); this.emit({ t: 'san', p: q, n: Q.san, d: n }); }
  dazed(p) { const s = this.P[p].san; return s !== null && s <= SAN.daze && this.P[p].daze !== this.turn; }
  locked(c) { return c.z === 'h' && c.lk === this.turn; }
  /** Chọn mục tiêu cho hiệu ứng. Người đang hoang mang thì lần đầu mỗi lượt bị chọn ngẫu nhiên (đòn tấn công xử lý ở battlePhase). */
  *aimAt(p, L, n, prompt, hint, src) {
    if (L.length > n && this.dazed(p)) { this.P[p].daze = this.turn; this.emit({ t: 'daze', p }); return this.shuffle([...L]).slice(0, n); }
    return yield* this.pick(p, L, n, n, prompt, hint, src);
  }
  // ---------- truy nã ----------
  btySum(p) { return this.mon(p).reduce((s, m) => s + m.bty, 0); }
  bounty(c, n) { const v = Math.max(0, Math.min(5, c.bty + n)); if (v === c.bty) return; c.bty = v; this.emit({ t: 'bty', u: c.u, n: v }); }
  /** Lấy n tiền thưởng trên quái của p, ưu tiên quái mang nhiều nhất. */
  spendB(p, n) { while (n-- > 0) { const m = this.mon(p).sort((a, b) => b.bty - a.bty)[0]; if (!m?.bty) return; this.bounty(m, -1); } }
  pay(p, n, c) { this.emit({ t: 'paid', p, n, id: c.id }); this.lp(p, REWARD * n, 'heal'); if (n >= 3 && this.P[p].d.length) this.drawN(p, 1); this.raise('paid', null, { p }); }
  /** Sau khi quái a gây n sát thương chiến đấu: hút máu. */
  drainLp(a, n) { if (a.z === 'm' && this.has(a, 'drain')) this.lp(a.ctl, Math.ceil(n / 200) * 100, 'heal'); }
  mod(c, m) { c.mods.push(m); const [a, d] = this.stats(c); this.emit({ t: 'stat', u: c.u, a, d, n: m.h ? -1 : (m.a || m.d) }); }
  until(dur) { return dur === 'perm' ? 1e9 : dur === 'next' ? this.turn + 1 : this.turn; }
  flag(c, f, dur) { c.fl.push({ f, u: this.until(dur) }); this.emit({ t: 'flag', u: c.u, f }); }
  setPos(c, pos, up = true) { c.pos = pos; c.up = up; this.emit({ t: 'pos', u: c.u, pos, up, id: c.id, vis: [0, 1].map((v) => up || c.ctl === v) }); if (!up) { this.dropEquips(c); c.mods = []; c.fl = []; c.stp = 0; c.dk = 0; c.ch = 0; c.ori = 0; } }

  // ---------- hiệu ứng kích hoạt theo sự kiện ----------
  raise(type, card, x = {}) {
    const self = { sum: 1, nsum: 1, ssum: 1, flip: 1, die: 1, gy: 1, kill: 1, hurt: 1, atk: 1, atkd: 1, evod: 1, turnD: 1, turnL: 1, chap: 1, ori: 1, guard: 1 };
    const add = (c, i, p) => this.pending.push({ c, i, p, D: c.D, x: { ...x, card } });
    if (self[type]) { card.D.fx.forEach((e, i) => { if (e.t === type && !this.silenced(card) && this.faceOk(card, e)) add(card, i, type === 'die' ? x.p : card.ctl); }); }
    for (const c of this.live()) {
      if (this.silenced(c)) continue;
      c.D.fx.forEach((e, i) => {
        if (!this.faceOk(c, e)) return;
        if (self[e.t] || e.t !== type) { if (!((type === 'kill' && e.t === 'eqKill') || (type === 'hurt' && (e.t === 'eqHurt' || e.t === 'myHurt')) || (type === 'sum' && (e.t === 'mySum' || e.t === 'oppSum')) || (type === 'ssum' && (e.t === 'mySS' || e.t === 'oppSS')) || (type === 'mySpell' && e.t === 'oppSpell'))) return; }
        const p = c.ctl;
        if (e.t === 'eqKill' || e.t === 'eqHurt') { if (c.eq !== card.u) return; }
        else if (e.t === 'stby' || e.t === 'end') { if (p !== this.tp) return; }
        else if (e.t === 'oStby') { if (p === this.tp) return; }
        else if (e.t === 'mind') { if (x.p !== p) return; }
        else if (e.t === 'hit' || e.t === 'mySpell' || e.t === 'myTrap') { if (x.p !== p) return; }
        else if (e.t === 'oppAtk') { if (card.ctl === p) return; }
        else if (e.t === 'myDie') { if (x.p !== p || card === c || !this.match(card, e.f, true)) return; }
        else if (e.t === 'oppDie') { if (x.p === p || !this.match(card, e.f, true)) return; }
        else if (e.t === 'mySum' || e.t === 'mySS' || e.t === 'myHurt') { if (card.ctl !== p || !this.match(card, e.f, true)) return; }
        else if (e.t === 'oppSum') { if (card.ctl === p || !card.up || !this.match(card, e.f, true)) return; }
        else if (e.t === 'paid') { if (x.p !== p) return; }
        else if (e.t === 'fired' || e.t === 'chose' || e.t === 'note') { if (x.p !== p) return; }
        else if (['oDraw', 'oIdle', 'oHeal', 'oFind', 'oppSpell'].includes(e.t)) { if (x.p === p) return; }
        else if (e.t === 'oppSS' || e.t === 'oAtk2') { if (card.ctl === p) return; }
        else if (e.t === 'oppPos') { if (card.ctl === p) return; }
        add(c, i, p);
      });
    }
  }
  usedKey(c, i) { return `${c.id}:${i}`; }
  used(p, c, i) { return this.P[p].use?.[this.usedKey(c, i)] === this.turn; }
  mark(p, c, i) { (this.P[p].use ??= {})[this.usedKey(c, i)] = this.turn; }

  // ---------- điều kiện kích hoạt ----------
  costOk(c, e, p) {
    const P = this.P[p];
    if (e.lp && P.lp <= e.lp) return false;
    if (e.disc && P.h.filter((x) => x !== c && this.match(x, e.discF || { k: 'any' })).length < e.disc) return false;
    if (e.trib) { const T = this.tribs(c, e, p); if (T.length < e.trib) return false; }
    if (e.banG && P.g.filter((x) => x !== c && this.match(x, e.banF || {})).length < e.banG) return false;
    if (e.ctr && c.ctr < e.ctr) return false;
    if (e.bty && this.btySum(p) < e.bty) return false;
    if (e.mill && P.d.length < e.mill) return false;
    if (e.noAtk && P.attacked === this.turn) return false;
    return true;
  }
  tribs(c, e, p) { return this.mon(p).filter((x) => x !== c && !this.has(x, 'stuck') && this.match(x, e.tribF || {})); }
  targets(o, p, c, x) {
    if (isRef(o.side)) { const r = this.ref(o.side, x); return r ? [r] : []; }
    let L = this.sel(p, o.side, o.z || 'm', o.f || {});
    if (o.z === 'g' && !o.f) L = this.sel(p, o.side, 'g', { k: 'any' });
    return L.filter((t) => t !== c && !(t.ctl !== p && this.onField(t) && this.has(t, 'notgt')));
  }
  ref(k, x) {
    if (k === 'atker') { const a = this.battle?.a; return a && a.z === 'm' ? a : null; }
    if (k === 'summoned') { const s = x?.card; return s && s.z === 'm' ? s : null; }
    if (k === 'last') { const l = x?.last; return l && l.z === 'm' ? l : null; }
    return null;
  }
  whoTargets(o, p, c) {
    const f = o.f || {};
    if (o.who === 't') return this.sel(p, 'me', 'm', { ...f, up: 1 }).filter((t) => (o.op === 'step' ? t.D.pc === 'P' : o.op === 'evo' ? this.evoPool(t, p, o.n).length : o.op === 'flipF' ? t.D.dk : ['page', 'restart', 'rot'].includes(o.op) ? this.pageOk(t, o.op) : true));
    if (o.who === 'to') return this.sel(p, 'opp', 'm', { ...f, up: 1 }).filter((t) => !this.has(t, 'notgt'));
    if (o.who === 'ta') return this.sel(p, 'any', 'm', { ...f, up: 1 }).filter((t) => t.ctl === p || !this.has(t, 'notgt'));
    return null;
  }
  ssable(c, p) { return c.D.kind === 'M' && c.D.sub !== 'token' && ((c.D.sub !== 'ritual' && c.D.sub !== 'fusion') || c.proper); }
  rewindTo(p) { const H = this.P[p].hist, v = (this.tp === p ? H[H.length - 2] : H[H.length - 1]) ?? 0; return Math.min(v, this.P[p].lp + 4500); }
  recalls(p, f, c) { return this.P[p].g.filter((y) => y !== c && y.dieT >= this.turn - 1 && this.match(y, f) && this.ssable(y, p)); }
  /** Quái y có đổi chương / xoay chiều được không? */
  pageOk(y, op) { return !!y && y.z === 'm' && y.up && (op === 'page' ? y.D.story && y.ch < 3 : op === 'restart' ? y.D.story && y.ch > 1 : op === 'rot' ? !!y.D.tarot : true); }
  spellPool(p, c) { return [...this.P[p].g, ...this.P[1 - p].g].filter((y) => y !== c && y.D.kind === 'S' && y.D.sub === 'normal' && !y.D.cb && y.D.fx[0]?.t === 'act' && !['copyS', 'fuse'].includes(y.D.fx[0].ops[0].op) && this.can(y.D.fx[0].ops[0], p, c, {})); }
  /** Quái vừa ngửa mặt trên sân: mở chương 1, định chiều xuôi/ngược, đánh nốt nhạc. */
  enter(c) {
    const P = this.P[c.ctl];
    if (c.D.story) { c.ch = 1; this.emit({ t: 'chap', u: c.u, n: 1 }); this.raise('chap', c); }
    if (c.D.tarot) { c.ori = P.fate || (this.rnd() < 0.5 ? 1 : 2); P.fate = 0; this.emit({ t: 'ori', u: c.u, n: c.ori }); this.raise('ori', c); }
    if (c.D.wt) this.bounty(c, c.D.wt);
    if (c.D.air) { c.fuel = FUEL; this.emit({ t: 'fuel', u: c.u, n: FUEL }); }
    if (c.D.dive) { c.dv = 1; this.emit({ t: 'dive', u: c.u, n: 1 }); }
    if (c.D.st0) { c.stp = c.D.st0; this.emit({ t: 'step', u: c.u, n: c.stp }); }
    this.playNote(c.ctl, c);
  }
  nextCh(c) { if (!this.pageOk(c, 'page')) return; c.ch++; this.emit({ t: 'chap', u: c.u, n: c.ch }); const [a, d] = this.stats(c); this.emit({ t: 'stat', u: c.u, a, d, n: 0 }); this.raise('chap', c); }
  playNote(p, c, by) {
    const m = this.P[p].mel, n = by ? m.n : c.D.nt; if (!n && !by) return;
    if (by) { if (!m.l) return; m.l += by; } else { const ok = m.l > 0 && (n > m.n || (m.n === 7 && n === 1)); m.l = ok ? m.l + 1 : 1; m.n = n; }
    this.emit({ t: 'note', p, n: m.n, l: m.l }); if (m.l > 1) this.raise('note', null, { p });
  }
  /** Các hẹn giờ đến hạn nổ ở đầu lượt. */
  *fire() {
    const due = this.sched.filter((s) => s.t <= this.turn); this.sched = this.sched.filter((s) => s.t > this.turn);
    for (const s of due) { this.emit({ t: 'fired', id: s.id, p: s.p }); const L = { c: s.c, p: s.p, x: s.x, tg: [], e: { ops: [] } }; for (const o of s.ops) if (this.can(o, s.p, s.c, s.x)) yield* this.runLate(o, L); this.raise('fired', null, { p: s.p }); }
  }
  /** Các quái mà m có thể tiến hóa thành. */
  evoPool(m, p, n) { return this.zone(p, 'hd').filter((y) => y !== m && y.D.kind === 'M' && y.D.deck === m.D.deck && this.ssable(y, p) && y.D.lv > m.D.lv && y.D.lv <= m.D.lv + n); }
  /** Hiệu ứng o có làm được gì không (dùng để biết có cho kích hoạt)? free = số ô quái sẽ trống thêm sau khi trả giá. */
  can(o, p, c, x, free = 0) {
    const P = this.P[p], O = this.P[1 - p];
    switch (o.op) {
      case 'draw': return P.d.length >= (o.n || 1);
      case 'dest': case 'bounce': case 'ban': case 'spin': return this.targets(o, p, c, x).length > 0;
      case 'destAll': case 'bounceAll': return this.sel(p, o.side, o.z, o.f).length > 0;
      case 'destHalf': return this.mon(0).length + this.mon(1).length > 0;
      case 'turnPos': return this.targets({ ...o, z: 'm' }, p, c, x).some((t) => t.up);
      case 'hide': return o.side === 'self' ? c.up : this.targets({ ...o, z: 'm' }, p, c, x).some((t) => t.up && t.D.sub !== 'token');
      case 'silence': return this.targets({ ...o, z: 'm' }, p, c, x).some((t) => t.up);
      case 'steal': return this.room(p) + free > 0 && this.sel(p, 'opp', 'm', o.f).some((t) => !this.has(t, 'notgt'));
      case 'find': case 'bury': return P.d.some((y) => this.match(y, o.f));
      case 'salv': return P.g.some((y) => (y !== c || o.f?.nm === c.D.name) && y.D.sub !== 'fusion' && this.match(y, o.f));
      case 'ss': return this.room(p) + free > 0 && this.ssPool(o, p, c).length > 0;
      case 'ssSelf': return this.room(p) + free > 0;
      case 'tok': return this.room(p) + free > 0;
      case 'pump': case 'half': case 'give': case 'wanted': {
        if (o.who === 'eq') return !!c.eq;
        if (isRef(o.who)) return o.who === 'last' || !!this.ref(o.who, x);
        const T = this.whoTargets(o, p, c); if (T) return T.length > 0;
        if (o.who === 'self') return c.z === 'm';
        return this.sel(p, o.who === 'opps' ? 'opp' : o.who === 'all' ? 'any' : 'me', 'm', o.f).some((y) => y.up);
      }
      case 'neg': return true;
      case 'negAtk': return !!this.battle && !this.battle.neg;
      case 'odisc': case 'opick': return O.h.length > 0;
      case 'setST': return this.roomS(p) > 0 && this.zone(p, o.from).some((y) => this.match(y, o.f));
      case 'fuse': return this.fusions(p, o.from, c).length > 0;
      case 'rite': return this.rites(p, o.f, c).length > 0;
      case 'eqp': return this.roomS(p) > 0 && this.zone(p, o.from).some((y) => this.match(y, o.f));
      case 'one': return this.can(o.a[0], p, c, x, free) || this.can(o.b[0], p, c, x, free);
      case 'maslow': return c.ctr < 5;
      case 'later': return this.sched.length < 12;
      case 'rewind': return this.rewindTo(p) > P.lp;
      case 'recall': return this.room(p) + free > 0 && this.recalls(p, o.f, c).length > 0;
      case 'hasten': return this.sched.some((s) => (s.p === p) === (o.side === 'me'));
      case 'step': return this.sel(p, 'me', 'm', { ...(o.f || {}), up: 1, pc: 'P' }).length > 0;
      case 'slide': return this.whoTargets(o, p, c).length > 0;
      case 'sacAll': return this.sel(p, 'me', 'm', { deck: 'cv' }).some((y) => y.D.pc !== 'K');
      case 'dice': return this.can(o.b[0], p, c, x, free); case 'guess': return P.d.length >= o.n; case 'redraw': return P.h.some((y) => y !== c);
      case 'trade': return this.mon(p).length > 0 && this.mon(1 - p).some((t) => !this.has(t, 'notgt'));
      case 'swapAD': case 'page': case 'restart': case 'rot': {
        if (isRef(o.who)) return o.who === 'last' || !!this.ref(o.who, x);
        if (o.who === 'self') return c.z === 'm'; if (o.who === 'eq') return !!c.eq && this.pageOk(this.cards[c.eq - 1], o.op);
        const T = this.whoTargets(o, p, c); if (T) return T.length > 0;
        return this.sel(p, 'me', 'm', o.f).some((y) => y.up && this.pageOk(y, o.op));
      }
      case 'perish': return this.onField(c);
      case 'dil': return this.can(o.a[0], p, c, x, free) || this.can(o.b[0], p, c, x, free);
      case 'osac': return this.mon(1 - p).length > 0; case 'odc': return O.h.length > 0;
      case 'copy': case 'copyA': return c.z === 'm' && this.sel(p, o.side, 'm', { ...(o.f || {}), up: 1 }).some((y) => y !== c);
      case 'forge': return this.room(p) + free > 0 && this.sel(p, o.side, 'm', { ...(o.f || {}), up: 1 }).some((y) => y !== c);
      case 'copyS': return this.spellPool(p, c).length > 0;
      case 'sin': return O.sin < 7; case 'dmgSin': return O.sin > 0; case 'absolve': return O.sin > 0;
      case 'scry': return (o.side === 'me' ? P : O).d.length > 0; case 'climax': return P.mel.l > 0;
      case 'wash': case 'dmgB': return this.btySum(p) > 0;
      case 'defect': return c.z === 'm' && c.ctl === p && this.room(1 - p) > 0;
      case 'clash': return P.d.length > 0 && O.d.length > 0; case 'peek': return O.h.length > 0; case 'both': return P.d.length >= o.n && O.d.length >= o.n;
      case 'recyc': return P.g.filter((y) => y !== c && y.D.kind === 'M').length >= o.n; case 'dmgAtk': return !!this.battle && this.battle.a.z === 'm';
      case 'send': return P.d.some((y) => this.match(y, o.f));
      case 'loot': return O.d.length > 0;
      case 'evo': return o.who === 't' ? this.whoTargets(o, p, c).length > 0 : c.z === 'm' && this.evoPool(c, p, o.n).length > 0;
      case 'flipF': return o.who === 't' ? this.whoTargets(o, p, c).length > 0 : o.who === 'self' ? c.z === 'm' : this.sel(p, 'me', 'm', { ...o.f, up: 1, du: 1 }).length > 0;
      case 'noAtk': return P.attacked !== this.turn;
      case 'sing': return true; case 'lang': return true; case 'fetch': return this.zone(p, 'dg').some((y) => this.match(y, o.f)); case 'among': return o.L.some((a) => this.can(a[0], p, c, x, free)); case 'rndm': return this.sel(p, 'opp', 'm', o.f || {}).length > 0; case 'wither': return this.mon(1 - p).some((t) => t.up);
      case 'dig': return P.d.length > 0; case 'veer': return !!this.battle && this.mon(p).some((t) => this.reach(this.battle.a, t)); case 'blink': return !!this.battle && this.battle.a.z === 'm'; case 'unblink': return c.z === 'x'; case 'whim': return true; case 'tuck': return P.h.length > 0;
      case 'dusk': return !!this.sky; case 'stance': return c.z === 'm' && !!c.D.vs;
      case 'hang': return this.mon(1 - p).some((t) => !this.has(t, 'notgt')); case 'spy': return this.field(1 - p).some((t) => !t.up);
      case 'bind': case 'brawl': return this.mon(p).some((t) => t.up) && this.mon(1 - p).some((t) => t.up && !this.has(t, 'notgt'));
      case 'haunt': return this.canGive(p); case 'foist': return this.canGive(p) && this.gifts(p, o, c).length > 0;
      case 'lastone': return this.mon(0).length + this.mon(1).length > 1; case 'refuel': return this.mon(p).some((t) => t.up && t.D.air);
      default: return true;
    }
  }
  gifts(p, o, c) { return this.zone(p, o.from).filter((y) => y !== c && y.D.cur && this.match(y, o.f)); }
  ssPool(o, p, c) {
    const x = o.x || {};
    const ps = x.side === 'any' ? [p, 1 - p] : x.side === 'opp' ? [1 - p] : [p];
    return ps.flatMap((q) => this.zone(q, o.from)).filter((y) => y !== c && this.match(y, o.f) && this.ssable(y, p));
  }
  /** Có thể kích hoạt hiệu ứng thứ i của lá c không? */
  canFx(c, i, p, x) {
    const e = c.D.fx[i];
    if (!this.faceOk(c, e)) return false;
    if (e.t !== 'act' && this.used(p, c, i)) return false; // Phép/Bẫy không giới hạn, hiệu ứng khác 1 lần/lượt theo tên lá
    if (e.duel && this.P[p].duel[this.usedKey(c, i)]) return false;
    if (e.if && !this.cond(e.if, p, c)) return false;
    if (!this.costOk(c, e, p)) return false;
    const free = (e.trib || 0) + (e.self === 'trib' ? 1 : 0);
    if (!e.ops.length) return true;
    if (e.ops[0].op === 'when') return true;
    // mục tiêu của phép phải còn lại sau khi hiến tế: chỉ cần hiệu ứng đầu khả thi
    return this.can(e.ops[0], p, c, x, free);
  }
  /** Vì sao chưa dùng được lá này lúc này? Chuỗi rỗng nếu không có gì cần nói. */
  whyNot(c, p) {
    if (this.locked(c)) return 'Ảo giác: lá này bị khóa đến hết lượt.';
    const d = c.D, P = this.P[p], own = this.tp === p, main = own && (this.phase === 'm1' || this.phase === 'm2');
    if (d.kind === 'M') {
      if (c.z !== 'h' || !main || this.canNS(c, p) || d.fx.some((e, i) => e.t === 'hand' && this.canFx(c, i, p))) return '';
      if (d.sub === 'ritual') return 'Quái Nghi lễ chỉ ra sân bằng Phép Nghi lễ.';
      if (P.ns >= 1) return 'Bạn đã Triệu hồi thường trong lượt này.';
      const n = this.tribNeed(c, p); return n ? `Cần hiến tế ${n} quái trên sân để triệu hồi.` : 'Sân của bạn đã đủ 5 quái.';
    }
    const i = this.actIdx(c), e = d.fx[i], set = c.z === 's' && !c.up, on = e?.on || 'free', slow = d.kind === 'T' || d.sub === 'quick';
    if (c.up && c.z !== 'h') return '';
    const out = [];
    if (c.z === 'h') { if (!main) return ''; if (d.kind === 'T') return 'Bẫy phải úp xuống sân trước, từ lượt sau mới dùng được.'; if (d.sub !== 'field' && !this.roomS(p)) return 'Bạn đã hết ô Phép/Bẫy.'; }
    if (set && slow && c.ts >= this.turn) out.push('Vừa úp trong lượt này, từ lượt sau mới dùng được.');
    if (d.sub === 'equip' && !this.canAct(c, p)) out.push('Bạn chưa có quái phù hợp để trang bị.');
    else if (e) {
      if (e.if && !this.cond(e.if, p, c)) out.push(`Chưa đủ điều kiện: ${condText(e.if)}.`);
      if (!this.costOk(c, e, p)) out.push(`Chưa trả được giá: ${costText(e)}.`);
      if (on === 'free' && !out.length && (main || !slow) && e.ops.length && !this.canAct(c, p)) out.push('Hiện chưa có mục tiêu hoặc lá bài phù hợp.');
    }
    if (set && slow) out.push({ atk: 'Game sẽ hỏi bạn khi quái của đối thủ tấn công.', sum: 'Game sẽ hỏi bạn khi đối thủ triệu hồi quái phù hợp.', chain: 'Game sẽ hỏi bạn khi đối thủ kích hoạt lá phù hợp.', free: 'Dùng được trong lượt của bạn, hoặc khi game hỏi trong lượt đối thủ.' }[on]);
    return out.join(' ');
  }
  /** Hiệu ứng "act" của Phép/Bẫy; lá không khai báo thì coi như kích hoạt trống. */
  actIdx(c) { return c.D.fx.findIndex((e) => e.t === 'act'); }
  canAct(c, p, x) {
    const d = c.D, i = this.actIdx(c);
    if (c.z === 'h' && d.sub !== 'field' && !this.roomS(p)) return false;
    if (d.sub === 'equip') return this.sel(p, 'me', 'm', { ...(d.eqF || {}), up: 1 }).length > 0;
    if (i < 0) return true;
    return this.canFx(c, i, p, x);
  }
  speed(c, e) { return c.D.sub === 'counter' ? 3 : c.D.kind === 'T' || c.D.sub === 'quick' || e?.t === 'quick' || e?.t === 'hq' ? 2 : 1; }
  /** Hiệu ứng nhanh mà p có thể dùng để phản ứng trong cửa sổ win. */
  fast(p, win) {
    const L = [], last = this.chain[this.chain.length - 1];
    const winOk = (c, e) => {
      const on = e?.on || 'free', bat = e?.ops?.[0];
      if (last && last.spd === 3 && this.speed(c, e) < 3) return false;
      if (on === 'atk') return win?.t === 'atk' && win.card.ctl !== p && !this.battle?.neg && win.card.z === 'm' && !this.chain.some((l) => l.p === p && l.e?.on === 'atk');
      if (on === 'sum') return win?.t === 'sum' && win.p !== p && win.card.z === 'm' && win.card.up && this.match(win.card, e.f || {}) && !this.chain.some((l) => l.p === p && l.e?.on === 'sum');
      if (on === 'chain') return !!last && last.p !== p && !last.neg && this.match(last.c, e.f || { k: 'any' });
      if (last) return last.p !== p;
      if (!win) return false;
      if (win.t === 'atk' && bat && (bat.op === 'pump' || bat.op === 'give') && (bat.who === 't' || bat.who === 'mine')) return true; // tăng lực khi giao chiến
      return win.p !== p;
    };
    const P = this.P[p];
    for (const c of P.s) {
      if (!c || c.up || c.ts >= this.turn) continue;
      if (c.D.kind !== 'T' && c.D.sub !== 'quick') continue;
      const e = c.D.fx[this.actIdx(c)];
      if (winOk(c, e) && this.canAct(c, p, win)) L.push({ c, i: this.actIdx(c) });
    }
    for (const c of P.h) {
      if (this.locked(c)) continue;
      if (c.D.sub === 'quick' && this.tp === p) { const i = this.actIdx(c); if (winOk(c, c.D.fx[i]) && this.canAct(c, p, win)) L.push({ c, i }); }
      c.D.fx.forEach((e, i) => { if (e.t === 'hq' && winOk(c, e) && this.canFx(c, i, p, win)) L.push({ c, i }); });
    }
    for (const c of this.mon(p)) if (c.up && !this.silenced(c)) c.D.fx.forEach((e, i) => { if (e.t === 'quick' && winOk(c, e) && !this.chain.some((l) => l.c === c) && this.canFx(c, i, p, win)) L.push({ c, i }); });
    return L;
  }

  // ---------- hỏi người chơi ----------
  brief(c) { return { u: c.u, id: c.id, z: c.z, p: this.onField(c) ? c.ctl : c.own }; }
  *pick(p, L, min, max, prompt, hint = 'good', src) {
    max = Math.min(max, L.length); min = Math.min(min, max);
    if (!max) return [];
    if (L.length === min) return [...L];
    const a = yield { p, k: 'sel', n: L.length, min, max, prompt, hint, src: src?.id, cards: L.map((c) => this.brief(c)) };
    return a.map((i) => L[i]);
  }
  *opt(p, opts, prompt, src, x = {}) { const [i] = yield { p, k: 'opt', n: opts.length, min: 1, max: 1, prompt, opts, src: src?.id, su: src?.u, ...x }; return i; }

  // ---------- chuỗi hiệu ứng ----------
  *settle(win) {
    for (let guard = 0; guard < 40; guard++) {
      this.feud();
      const trig = this.pending.splice(0);
      this.chain = []; this.ssd = null;
      for (const q of [this.tp, 1 - this.tp]) {
        for (const t of trig) {
          if (t.p !== q || !this.trigOk(t)) continue;
          const e = t.c.D.fx[t.i];
          if (this.optional(e) && !this.given(t.c) && (yield* this.opt(q, ['Kích hoạt', 'Bỏ qua'], `Kích hoạt hiệu ứng của “${t.c.D.name}”?`, t.c, { yes: 1, fx: t.i })) === 1) continue;
          if (!this.trigOk(t)) continue;
          yield* this.link(t.c, t.i, q, t.x);
        }
      }
      if (this.chain.length || win) yield* this.respond(win);
      if (this.chain.length) yield* this.resolve();
      this.cleanup();
      win = this.sumWin(); // quái vừa được triệu hồi đặc biệt cũng mở cửa sổ phản ứng
      if (!this.pending.length && !win) break;
    }
    this.chain = [];
  }
  sumWin() { const s = this.ssd; this.ssd = null; return s && s.z === 'm' && s.up ? { t: 'sum', p: s.ctl, card: s } : null; }
  trigOk(t) {
    const { c, i, p, x } = t; if (c.D !== t.D) return false; const ty = c.D.fx[i].t;
    if (ty === 'gy' || ty === 'die') { if (c.z !== 'g') return false; }
    else if (!this.onField(c) || !c.up || c.ctl !== p || this.silenced(c)) return false;
    if (this.chain.some((l) => l.c === c && l.i === i)) return false;
    return this.canFx(c, i, p, x);
  }
  optional(e) {
    if (e.lp || e.disc || e.trib || e.banG || e.self || e.mill) return true;
    const auto = { san: 1, dig: 1, wither: 1, whim: 1,  draw: 1, dmg: 1, dmgP: 1, heal: 1, healP: 1, pump: 1, ctr: 1, maslow: 1, omill: 1, odisc: 1, opick: 1, find: 1, half: 1, give: 1, salv: 1, tok: 1, when: 1, ssSelf: 1, extraNS: 1, setST: 1, turnPos: 0, exile: 1, send: 1, horn: 1, loot: 1, flipF: 1, later: 1, page: 1, dil: 1, osac: 1, odc: 1, copyA: 1, copy: 1, forge: 1, sin: 1, dmgSin: 1, rot: 1, fate: 1, scry: 1, mel: 1, hasten: 1, perish: 1, wanted: 1, wash: 1, dmgB: 1, clash: 1, peek: 1, both: 1, recyc: 0, swapAD: 1, sing: 1, lang: 1, fetch: 1, among: 1, rndm: 1, dusk: 1, hang: 1, bind: 1, spy: 1, foist: 1, grow: 1, refuel: 1, dest: 0, step: 1, rice: 1, lose: 1, dice: 1, guess: 1, disc: 1 };
    return !e.ops.every((o) => auto[o.op]);
  }
  /** Đưa một hiệu ứng lên chuỗi: lật lá, trả giá, chọn mục tiêu. */
  *link(c, i, p, x = {}) {
    const e = i >= 0 ? c.D.fx[i] : { t: 'act', ops: [] };
    const L = { c, i, p, e, x: { ...x }, tg: [], neg: false, spd: this.speed(c, e), act: e.t === 'act' };
    if (i >= 0 && !L.act) this.mark(p, c, i); if (e.duel) this.P[p].duel[this.usedKey(c, i)] = 1;
    if (L.act) {
      if (c.z === 'h') this.move(c, c.D.sub === 'field' ? 'f' : 's', { p, up: true, why: 'act' });
      else if (!c.up) { c.up = true; this.emit({ t: 'pos', u: c.u, pos: 'a', up: true, id: c.id, vis: [true, true] }); }
    }
    if (L.act) { this.P[p].stat[c.D.kind === 'S' ? 'spell' : 'trap']++; this.playNote(p, c); }
    this.chain.push(L);
    this.emit({ t: 'act', u: c.u, id: c.id, p, n: this.chain.length, fx: i });
    // trả giá
    const P = this.P[p];
    if (e.lp) this.lp(p, -e.lp, 'cost');
    if (e.mill) this.millN(p, e.mill);
    if (e.ctr) c.ctr -= e.ctr;
    if (e.bty) this.spendB(p, e.bty);
    if (e.disc) for (const y of yield* this.pick(p, P.h.filter((h) => h !== c && this.match(h, e.discF || { k: 'any' })), e.disc, e.disc, `Chọn ${e.disc} lá để bỏ`, 'cost', c)) this.move(y, 'g', { why: 'cost' });
    if (e.trib) for (const y of yield* this.pick(p, this.tribs(c, e, p), e.trib, e.trib, `Chọn ${e.trib} quái để hiến tế`, 'cost', c)) this.move(y, 'g', { why: 'trib' });
    if (e.banG) for (const y of yield* this.pick(p, P.g.filter((h) => h !== c && this.match(h, e.banF || {})), e.banG, e.banG, `Chọn ${e.banG} quái trong Mộ để trục xuất`, 'cost', c)) this.move(y, 'x', { why: 'cost' });
    if (e.noAtk) P.noAtk = this.turn;
    if (e.self === 'trib' || e.self === 'gy' || e.self === 'disc') this.move(c, 'g', { why: 'cost' });
    if (e.self === 'ban') this.move(c, 'x', { why: 'cost' });
    // chọn mục tiêu
    if (c.D.sub === 'equip' && L.act) { const [t] = yield* this.pick(p, this.sel(p, 'me', 'm', { ...(c.D.eqF || {}), up: 1 }), 1, 1, 'Chọn quái để trang bị', 'buff', c); L.eq = t; if (t) this.emit({ t: 'tgt', u: [t.u], src: c.u }); }
    for (let k = 0; k < e.ops.length; k++) {
      const o = e.ops[k]; let T = null, hint = 'kill', txt;
      if (['dest', 'bounce', 'ban', 'spin', 'turnPos', 'hide', 'silence', 'steal'].includes(o.op) && !isRef(o.side) && o.side !== 'self' && !(o.z === 'h' || o.z === 'd')) {
        T = this.targets({ z: 'm', side: 'opp', ...o }, p, c, L.x);
        if (o.op === 'turnPos' || o.op === 'silence' || o.op === 'hide') T = T.filter((t) => t.up && !(o.op === 'hide' && t.D.sub === 'token'));
      } else if (['pump', 'half', 'give', 'wanted', 'evo', 'flipF', 'swapAD', 'page', 'restart', 'rot', 'step', 'slide'].includes(o.op)) { T = this.whoTargets(o, p, c); hint = o.who === 't' ? 'buff' : 'kill'; }
      if (T) {
        txt = opText(o); T = T.filter((t) => !L.tg.some((g) => g?.includes(t)) || T.length === 1);
        L.tg[k] = yield* this.aimAt(p, T, o.n || 1, 'Chọn mục tiêu: ' + txt, hint, c);
        if (L.tg[k].length) this.emit({ t: 'tgt', u: L.tg[k].map((t) => t.u), src: c.u });
        if (!L.x.last) { L.x.last = L.tg[k][0]; L.x.mk = !!L.x.last && this.has(L.x.last, 'mark'); } // nhớ dấu chỉ điểm trước khi mục tiêu rời sân
        this.lastT = L.x.last; this.lastMk = L.x.mk;
      }
    }
    if (L.act) L.raiseAct = c.D.kind === 'S' ? 'mySpell' : 'myTrap';
  }
  *respond(win) {
    let p = this.chain.length ? 1 - this.chain[this.chain.length - 1].p : this.tp, passes = 0;
    while (passes < 2 && this.chain.length < 12) {
      const F = this.fast(p, win);
      if (F.length) {
        const last = this.chain[this.chain.length - 1];
        const why = last ? `Đối thủ kích hoạt “${last.c.D.name}”` : win?.t === 'atk' ? (win.p === p ? 'Quái của bạn đang tấn công' : `“${win.card.D.name}” đang tấn công`) : win?.t === 'sum' ? `Đối thủ triệu hồi “${win.card.up ? win.card.D.name : 'quái úp'}”` : 'Cuối lượt của đối thủ';
        const mine = last && last.p === p;
        const a = yield { p, k: 'chain', n: F.length, min: 0, max: 1, prompt: (mine ? 'Tiếp tục chuỗi' : why) + '. Bạn có muốn phản ứng không?', cards: F.map((f) => this.brief(f.c)), fxs: F.map((f) => f.i), on: win?.card?.u, last: last?.c.u };
        if (a.length) { const f = F[a[0]]; yield* this.link(f.c, f.i, p, win ? { card: win.card } : {}); passes = 0; p = 1 - p; continue; }
      }
      passes++; p = 1 - p;
    }
  }
  *resolve() {
    const links = this.chain;
    for (let n = links.length - 1; n >= 0; n--) {
      const L = links[n], c = L.c, d = c.D;
      const stays = L.act && ['continuous', 'field', 'equip'].includes(d.sub);
      this.emit({ t: 'res', u: c.u, n: n + 1, neg: L.neg });
      if (!L.neg && !(stays && !this.onField(c)) && !(this.silenced(c) && c.z === 'm')) {
        if (L.eq !== undefined) { if (L.eq?.z === 'm' && L.eq.up) { c.eq = L.eq.u; this.emit({ t: 'eq', u: c.u, to: L.eq.u }); } }
        for (let k = 0; k < L.e.ops.length; k++) yield* this.run(L.e.ops[k], L, L.tg[k]);
      }
      if (L.act && c.z === 's' && c.up && (!stays || (d.sub === 'equip' && !c.eq))) this.move(c, 'g', { why: 'rule' });
      if (L.raiseAct && !L.neg) this.raise(L.raiseAct, null, { p: L.p });
    }
    this.chain = [];
  }
  /** Dọn trang bị mất chủ. */
  cleanup() { for (const e of this.live()) if (e.eq) { const m = this.cards[e.eq - 1]; if (m.z !== 'm' || !m.up) { e.eq = 0; this.move(e, 'g', { why: 'rule' }); } } }

  // ---------- thực thi hiệu ứng ----------
  *summon(c, p, o = {}) {
    if (!this.room(p)) return false;
    let pos = o.pos;
    if (!pos) pos = (yield* this.opt(p, ['Thế Công', 'Thế Thủ'], `Đặt “${c.D.name}” ở thế nào?`, c, { posq: 1 })) ? 'd' : 'a';
    const i = o.i ?? (yield* this.slot(p, c));
    this.move(c, 'm', { p, up: true, pos, i, why: o.why || 'ss' });
    c.ctl = p;
    if (o.sil) this.flag(c, 'sil', 'perm');
    if (o.end) c.endKill = this.turn;
    this.emit({ t: 'sum', u: c.u, id: c.id, p, how: o.why || 'ss', boss: c.D.boss || c.D.sub === 'fusion' || c.D.sub === 'ritual' ? 1 : 0 });
    this.P[p].stat.ss++; this.enter(c); this.raise('sum', c); this.raise('ssum', c);
    this.ssd = c;
    return true;
  }
  *run(o, L, tg) {
    if (L.x?.last) { this.lastT = L.x.last; this.lastMk = L.x.mk; }
    const { c, p, x } = L, P = this.P[p], q = 1 - p, by = { fx: 1, p };
    const alive = (tg || []).filter((t) => (o.z === 'g' ? t.z === 'g' : this.onField(t)));
    const refT = () => (isRef(o.side) ? [this.ref(o.side, x)].filter(Boolean) : alive);
    switch (o.op) {
      case 'draw': this.drawN(p, o.n || 1); break;
      case 'odraw': this.drawN(q, o.n || 1); break;
      case 'dmg': this.fxDmg(c, q, o.n); break;
      case 'dmgP': this.fxDmg(c, q, Math.min(1000, o.n * this.sel(p, o.side, o.z, o.f).length)); break;
      case 'heal': this.lp(p, o.n, 'heal'); break;
      case 'healP': this.lp(p, o.n * this.sel(p, o.side, o.z, o.f).length, 'heal'); break;
      case 'dest': for (const t of refT()) this.destroy(t, by); break;
      case 'destAll': for (const t of this.sel(p, o.side, o.z, o.f)) if (t !== c) this.destroy(t, by); break;
      case 'destHalf': { const A = this.shuffle([...this.mon(0), ...this.mon(1)]); for (const t of A.slice(0, Math.ceil(A.length / 2))) this.destroy(t, by); break; }
      case 'bounce': for (const t of refT()) this.move(t, 'h', { why: 'bounce' }); break;
      case 'bounceAll': for (const t of this.sel(p, o.side, o.z, o.f)) this.move(t, 'h', { why: 'bounce' }); break;
      case 'ban': for (const t of refT()) this.move(t, 'x', { why: 'ban' }); break;
      case 'spin': for (const t of refT()) this.toDeck(t); break;
      case 'find': {
        const T = yield* this.pick(p, P.d.filter((y) => this.match(y, o.f)), o.n || 1, o.n || 1, `Chọn ${o.n || 1} lá từ bộ bài để thêm lên tay`, 'good', c);
        for (const t of T) this.move(t, 'h', { reveal: 1, why: 'find' }); this.shuffle(P.d); if (T.length) this.raise('oFind', null, { p }); break;
      }
      case 'bury': { const T = yield* this.pick(p, P.d.filter((y) => this.match(y, o.f)), 1, o.n || 1, 'Chọn lá từ bộ bài để đưa xuống Mộ', 'bury', c); for (const t of T) this.move(t, 'g', { why: 'bury' }); this.shuffle(P.d); break; }
      case 'salv': { const T = yield* this.pick(p, P.g.filter((y) => (y !== c || o.f?.nm === c.D.name) && y.D.sub !== 'fusion' && this.match(y, o.f)), o.n || 1, o.n || 1, 'Chọn lá trong Mộ để đưa lên tay', 'good', c); for (const t of T) this.move(t, 'h', { why: 'salv', reveal: 1 }); break; }
      case 'ss': {
        const xx = o.x || {};
        for (let k = 0; k < (xx.n || 1); k++) {
          if (!this.room(p)) break;
          const [t] = yield* this.pick(p, this.ssPool(o, p, c), 1, 1, 'Chọn quái để triệu hồi đặc biệt', 'good', c);
          if (!t) break;
          const fromDeck = t.z === 'd'; yield* this.summon(t, p, { sil: xx.sil, end: xx.end }); if (fromDeck) this.shuffle(P.d); x.last = t;
        }
        break;
      }
      case 'ssSelf': if (c.z === 'h' || c.z === 'g') yield* this.summon(c, p); break;
      case 'tok': for (let k = 0; k < o.n && this.room(p); k++) { const t = this.mk(o.id, p, 'none'); yield* this.summon(t, p, { pos: o.k.atk >= 1000 ? undefined : 'd', why: 'tok' }); } break;
      case 'pump': for (const t of this.whom(o, L, tg)) this.mod(t, { a: o.atk || 0, d: o.def || 0, u: this.until(o.dur || 'turn') }); break;
      case 'half': for (const t of this.whom(o, L, tg)) this.mod(t, { h: 1, u: this.until(o.dur || 'turn') }); break;
      case 'give': for (const t of this.whom(o, L, tg)) this.flag(t, o.flag, o.dur || 'turn'); break;
      case 'turnPos': for (const t of refT()) if (t.up) { this.setPos(t, t.pos === 'a' ? 'd' : 'a'); this.raise('oppPos', t); } break;
      case 'hide': for (const t of o.side === 'self' ? [c] : refT()) if (t.z === 'm' && t.up && t.D.sub !== 'token') { this.setPos(t, 'd', false); this.raise('oppPos', t); } break;
      case 'steal': for (const t of alive) if (t.z === 'm' && t.ctl === q && this.room(p)) {
        const i = yield* this.slot(p, t); this.detach(t); const from = { p: t.ctl, z: 'm', i: t.i }; P.m[i] = t; t.ctl = p; t.i = i; t.back = this.turn; t.atks = 0; t.hit = []; t.posCh = 0;
        this.emit({ t: 'mv', u: t.u, id: t.id, vis: [t.up || p === 0, t.up || p === 1], from, to: { p, z: 'm', i }, up: t.up, pos: t.pos, why: 'steal' });
        if (t.up && t.pos === 'd') this.setPos(t, 'a');
      } break;
      case 'neg': { const i = this.chain.indexOf(L), T = this.chain[i - 1]; if (T && !T.neg) { T.neg = true; this.emit({ t: 'neg', u: T.c.u }); if (this.onField(T.c)) this.destroy(T.c, by); } break; }
      case 'negAtk': if (this.battle) { this.battle.neg = true; if (o.end) this.battle.end = true; this.emit({ t: 'negatk', u: this.battle.a.u }); } break;
      case 'mill': this.millN(p, o.n); break;
      case 'omill': this.millN(q, o.n); break;
      case 'odisc': for (let k = 0; k < (o.n || 1); k++) { const H = this.P[q].h; if (H.length) this.move(H[Math.floor(this.rnd() * H.length)], 'g', { why: 'disc' }); } break;
      case 'opick': { const [t] = yield* this.pick(p, [...this.P[q].h], this.P[q].h.length ? 1 : 0, 1, 'Bài trên tay đối thủ. Chọn 1 lá để bỏ xuống Mộ', 'kill', c); if (t) this.move(t, 'g', { why: 'disc' }); break; }
      case 'disc': for (const t of yield* this.pick(p, [...P.h], o.n || 1, o.n || 1, `Chọn ${o.n || 1} lá để bỏ`, 'cost', c)) this.move(t, 'g', { why: 'disc' }); break;
      case 'ctr': if (this.onField(c)) { c.ctr += o.n || 1; this.emit({ t: 'ctr', u: c.u, n: c.ctr }); } break;
      case 'maslow': if (this.onField(c) && c.ctr < 5) {
        c.ctr++; this.emit({ t: 'ctr', u: c.u, n: c.ctr });
        const f = { deck: 'tt' };
        if (c.ctr === 1) this.lp(p, 1200, 'heal');
        else if (c.ctr === 2) for (const t of this.sel(p, 'me', 'm', { ...f, up: 1 })) this.mod(t, { a: 0, d: 800, u: this.until('next') });
        else if (c.ctr === 3) yield* this.run({ op: 'salv', f }, L);
        else this.drawN(p, 1);
      } break;
      case 'setST': { if (!this.roomS(p)) break; const [t] = yield* this.pick(p, this.zone(p, o.from).filter((y) => this.match(y, o.f)), 1, 1, 'Chọn lá để úp lên sân', 'good', c); if (t) { const fd = t.z === 'd'; this.move(t, 's', { p, up: false, why: 'set' }); if (fd) this.shuffle(P.d); } break; }
      case 'eqp': { if (c.z !== 'm' || !this.roomS(p)) break; const [t] = yield* this.pick(p, this.zone(p, o.from).filter((y) => this.match(y, o.f)), 1, 1, 'Chọn Phép Trang bị', 'good', c); if (t) { const fd = t.z === 'd'; this.move(t, 's', { p, up: true, why: 'act' }); t.eq = c.u; this.emit({ t: 'eq', u: t.u, to: c.u }); if (fd) this.shuffle(P.d); } break; }
      case 'later': this.sched.push({ t: this.turn + o.n, p, id: c.oid || c.id, c, ops: o.a, x: { card: x.card } }); this.emit({ t: 'sched', p, id: c.id, n: o.n }); break;
      case 'rewind': { const v = this.rewindTo(p) - P.lp; if (v > 0) { this.emit({ t: 'rewind', p }); this.lp(p, v, 'heal'); } break; }
      case 'recall': { const [t] = yield* this.pick(p, this.recalls(p, o.f, c), 1, 1, 'Chọn quái để tua lại', 'good', c); if (t) { this.emit({ t: 'rewind', p }); yield* this.summon(t, p); x.last = t; } break; }
      case 'hasten': for (const s of this.sched) if ((s.p === p) === (o.side === 'me')) s.t = Math.max(this.turn + 1, s.t + (o.side === 'me' ? -o.n : o.n)); this.emit({ t: 'sched', p, id: c.id, n: 0 }); break;
      case 'swapAD': for (const t of this.whom(o, L, tg)) this.mod(t, { sw: 1, u: this.until(o.dur || 'turn') }); break;
      case 'page': for (const t of o.who === 'eq' ? [this.cards[c.eq - 1]] : this.whom(o, L, tg)) this.nextCh(t); break;
      case 'restart': for (const t of this.whom(o, L, tg)) if (this.pageOk(t, 'restart')) { t.ch = 1; this.emit({ t: 'chap', u: t.u, n: 1 }); this.raise('chap', t); } break;
      case 'perish': if (this.onField(c)) this.destroy(c, { p }); break;
      case 'dil': {
        const ca = this.can(o.a[0], p, c, x), cb = this.can(o.b[0], p, c, x); let i = ca ? 0 : 1; this.dl = { o, L };
        if (ca && cb) i = yield* this.opt(q, [o.ta, o.tb], `“${c.D.name}” đặt bạn vào thế lưỡng nan. Bạn phải chọn:`, c, { ch: 1, dl: 1 });
        this.dl = null; this.emit({ t: 'chose', p: q, x: i ? o.tb : o.ta }); for (const y of i ? o.b : o.a) yield* this.runLate(y, L); this.raise('chose', null, { p }); break;
      }
      case 'osac': for (const t of yield* this.pick(q, this.mon(q), o.n || 1, o.n || 1, `Chọn ${o.n || 1} quái của bạn để đưa xuống Mộ`, 'cost', c)) this.move(t, 'g', { why: 'trib' }); break;
      case 'odc': for (const t of yield* this.pick(q, [...this.P[q].h], o.n || 1, o.n || 1, `Chọn ${o.n || 1} lá trên tay để bỏ`, 'cost', c)) this.move(t, 'g', { why: 'disc' }); break;
      case 'copy': case 'copyA': case 'forge': {
        const [t] = yield* this.pick(p, this.sel(p, o.side, 'm', { ...(o.f || {}), up: 1 }).filter((y) => y !== c), 1, 1, 'Chọn quái để sao chép', 'copy', c); if (!t) break;
        if (o.op === 'copyA') { if (c.z === 'm' && c.up) { const w = this.atk(t), m = { a: w - this.atk(c), d: 0, u: this.until('perm') }; c.mods.push(m); m.a += w - this.atk(c); c.mods.pop(); this.mod(c, m); /* bù phần CÔNG đang bị ép xuống dưới 0 */ } break; }
        const T = CARDS[t.id];
        if (o.op === 'forge') { if (!this.room(p)) break; const k = this.mk(t.id, p, 'none'); k.D = { ...T, sub: 'token', form: undefined, deck: c.D.deck, fx: [], story: 0, tarot: 0, nt: 0, pc: 0, st0: 0, vs: 0, air: 0, dive: 0, cur: 0, dk: undefined, atk: Math.round(T.atk / 200) * 100, def: Math.round(T.def / 200) * 100 }; k.cpy = 1; yield* this.summon(k, p, { why: 'tok' }); break; }
        if (c.z !== 'm' || !c.up) break; c.oid = c.oid || c.id; c.id = t.id; c.D = { ...T, deck: 'bt', sub: T.fx.length ? 'effect' : 'normal', boss: 0 };
        { const [a, d] = this.stats(c); this.emit({ t: 'copy', u: c.u, id: c.id, a, d }); } if (c.D.story) c.ch = 1; if (c.D.tarot) c.ori = t.ori || 1; c.th = 0; c.fuel = c.D.air ? FUEL : 0; c.dv = c.D.dive ? 1 : 0; break;
      }
      case 'copyS': { const [t] = yield* this.pick(p, this.spellPool(p, c), 1, 1, 'Chọn Phép Thường để dùng lại', 'good', c); if (!t) break; this.emit({ t: 'act', u: t.u, id: t.id, p, n: 1, fx: 0 }); for (const y of t.D.fx[0].ops) if (this.can(y, p, c, x)) yield* this.runLate(y, L); break; }
      case 'sin': this.P[q].sin = Math.min(7, this.P[q].sin + (o.n || 1)); this.emit({ t: 'sin', p: q, n: this.P[q].sin }); break;
      case 'dmgSin': this.fxDmg(c, q, Math.min(1000, o.n * this.P[q].sin)); break;
      case 'absolve': this.P[q].sin = Math.max(0, this.P[q].sin - o.n); this.emit({ t: 'sin', p: q, n: this.P[q].sin }); break;
      case 'rot': for (const t of this.whom(o, L, tg)) if (this.pageOk(t, 'rot')) { t.ori = 3 - t.ori; this.emit({ t: 'ori', u: t.u, n: t.ori }); this.raise('ori', t); } break;
      case 'fate': P.fate = 1 + (yield* this.opt(p, ['Chiều xuôi', 'Chiều ngược'], 'Quái “Ẩn Chính” kế tiếp của bạn ra sân theo chiều nào?', c, { ch: 1, ft: 1 })); break;
      case 'scry': { const D = o.side === 'me' ? P.d : this.P[q].d, top = D.slice(-o.n).reverse(); const T = yield* this.pick(p, top, 0, top.length, o.side === 'me' ? 'Các lá sắp rút của bạn. Chọn lá muốn đưa xuống đáy' : 'Bộ bài đối thủ. Chọn lá muốn đưa xuống đáy', 'scry', c); for (const t of T) { D.splice(D.indexOf(t), 1); D.unshift(t); } this.emit({ t: 'scry', p, side: o.side === 'me' ? p : q }); break; }
      case 'mel': this.playNote(p, c, o.n || 1); break;
      case 'climax': { const l = P.mel.l; P.mel = { n: 0, l: 0 }; this.emit({ t: 'note', p, n: 0, l: 0 }); this.fxDmg(c, q, Math.min(1000, o.n * l)); break; }
      case 'wanted': for (const t of this.whom(o, L, tg)) this.bounty(t, o.n || 1); break;
      case 'wash': { let s = 0; for (const m of this.mon(p)) { s += m.bty; this.bounty(m, -5); } if (s) this.lp(p, s * o.n, 'heal'); break; }
      case 'dmgB': this.fxDmg(c, q, Math.min(1000, o.n * this.btySum(p))); break;
      case 'defect': if (c.z === 'm' && c.ctl === p && this.room(q)) {
        const from = { p, z: 'm', i: c.i }; this.detach(c); const i = this.P[q].m.indexOf(null); this.P[q].m[i] = c; c.ctl = q; c.i = i; c.back = 0; c.atks = 0; c.hit = []; c.posCh = 0;
        this.emit({ t: 'mv', u: c.u, id: c.id, vis: [true, true], from, to: { p: q, z: 'm', i }, up: c.up, pos: c.pos, why: 'steal' }); this.bounty(c, o.n);
      } break;
      case 'clash': {
        const D = [this.P[0].d, this.P[1].d]; if (!D[0].length || !D[1].length) break; const K = D.map((d) => d.pop()), v = K.map((k) => (k.D.kind === 'M' ? k.D.lv : 0)); K.forEach((k, j) => D[j].unshift(k));
        const win = v[p] > v[q]; this.emit({ t: 'clash', p, ids: K.map((k) => k.id), v, win }); for (const y of win ? o.a : o.b) if (this.can(y, p, c, x)) yield* this.runLate(y, L); break;
      }
      case 'peek': { const H = this.P[q].h; if (H.length) yield { p, k: 'sel', n: H.length, min: 0, max: 0, look: 1, prompt: 'Bài trên tay đối thủ', hint: 'good', src: c.id, cards: H.map((y) => this.brief(y)) }; break; }
      case 'both': if (P.d.length >= o.n && this.P[q].d.length >= o.n) { this.drawN(p, o.n); this.drawN(q, o.n); } break;
      case 'recyc': for (const t of yield* this.pick(p, P.g.filter((y) => y !== c && y.D.kind === 'M'), o.n, o.n, `Chọn ${o.n} quái trong Mộ để xáo vào bộ bài`, 'good', c)) this.toDeck(t); break;
      case 'dmgAtk': { const a = this.battle?.a; if (a?.z === 'm') this.fxDmg(c, q, Math.min(1000, this.atk(a))); break; }
      case 'exile': if (c.z === 'g') this.move(c, 'x', { why: 'ban' }); break;
      case 'send': { const T = yield* this.pick(p, P.d.filter((y) => this.match(y, o.f)), 1, 1, 'Chọn lá từ bộ bài để trục xuất', 'bury', c); for (const t of T) this.move(t, 'x', { why: 'ban' }); this.shuffle(P.d); break; }
      case 'horn': if (this.onField(c)) {
        c.ctr++; this.emit({ t: 'ctr', u: c.u, n: c.ctr });
        if (c.ctr >= o.n) { c.ctr = 0; this.emit({ t: 'ctr', u: c.u, n: 0 }); this.emit({ t: 'horn', p }); yield* this.run({ op: 'ss', from: 'x', f: o.f, x: { n: 3 } }, L); }
      } break;
      case 'loot': { const D = this.P[q].d, [t] = yield* this.pick(p, D.slice(-o.n).reverse(), 1, 1, 'Bộ bài đối thủ. Chọn 1 lá để cướp', 'good', c); if (t) this.move(t, 'h', { take: p, reveal: 1, why: 'loot' }); break; }
      case 'flipF': for (const t of this.whom(o, L, tg)) if (t.D.dk) {
        t.dk = t.dk ? 0 : 1; const [a, d] = this.stats(t); this.emit({ t: 'face', u: t.u, dk: t.dk, a, d }); this.raise(t.dk ? 'turnD' : 'turnL', t);
      } break;
      case 'evo': { const m = o.who === 't' ? alive[0] : c; if (!m || m.z !== 'm' || m.ctl !== p) break; const [t] = yield* this.pick(p, this.evoPool(m, p, o.n), 1, 1, `“${m.D.name}” tiến hóa thành`, 'good', c); if (!t) break;
        const fd = t.z === 'd'; this.move(m, 'g', { why: 'trib' }); this.emit({ t: 'evo', p }); yield* this.summon(t, p); if (fd) this.shuffle(P.d); this.raise('evod', t); break; }
      case 'extraNS': P.ns -= 1; break;
      case 'lock': this.P[q].lockTurn = this.tp === q ? this.turn + 2 : this.turn + 1; this.emit({ t: 'lock', p: q }); break;
      case 'noAtk': P.noAtk = this.turn; break;
      case 'silence': for (const t of refT()) this.flag(t, 'sil', 'turn'); break;
      case 'when': if (this.cond(o.c, p, c)) for (const y of o.a) yield* this.runLate(y, L); break;
      case 'one': {
        const ca = this.can(o.a[0], p, c, x), cb = this.can(o.b[0], p, c, x);
        const i = ca && cb ? yield* this.opt(p, [o.a, o.b].map((a) => { const s = a.map(opText).join(', rồi '); return s[0].toUpperCase() + s.slice(1); }), 'Chọn hiệu ứng', c, { ch: 1 }) : ca ? 0 : 1;
        for (const y of i ? o.b : o.a) yield* this.runLate(y, L); break;
      }
      case 'coin': { const h = this.rnd() < 0.5; this.emit({ t: 'coin', h, p }); for (const y of h ? o.a : o.b) yield* this.runLate(y, L); break; }
      case 'step': for (const t of this.whom(o, L, tg)) yield* this.advance(t, o.n || 1); break;
      case 'slide': for (const t of alive) if (t.z === 'm' && t.ctl === p) {
        const to = yield* this.slot(p, t, [0, 1, 2, 3, 4].filter((i) => i !== t.i), `Chuyển “${t.D.name}” sang cột nào?`), y = P.m[to], i = t.i;
        P.m[to] = t; t.i = to; P.m[i] = y; if (y) y.i = i; this.emit({ t: 'slide', p, a: i, b: to });
      } break;
      case 'rice': { const n = RICE[Math.min(c.ctr, 4)]; if (this.onField(c)) { c.ctr++; this.emit({ t: 'ctr', u: c.u, n: c.ctr }); } this.fxDmg(c, q, n); break; }
      case 'sacAll': for (const m of this.sel(p, 'me', 'm', { deck: 'cv' })) if (m.D.pc !== 'K') this.move(m, 'g', { why: 'trib' }); break;
      case 'lose': this.lp(p, -o.n, c.own !== p ? 'fx' : 'pay', c); break;
      case 'grow': if (this.onField(c)) { c.ctr++; this.emit({ t: 'ctr', u: c.u, n: c.ctr }); this.lp(p, -Math.min(FX_DMG_CAP, o.n * c.ctr), c.own !== p ? 'fx' : 'pay', c); } break;
      case 'sing': {
        const m = this.mon(p).length, k = this.mon(q).length; let hit = k > m; if (k === m) hit = !(yield* this.opt(p, [`Gây ${o.n} sát thương`, `Hồi ${o.m} LP`], 'Hai bên bằng số quái. An Thắng hát để làm gì?', c, { ch: 1, sg: 1 }));
        this.emit({ t: 'sing', u: c.eq || c.u, p, hit: hit ? 1 : 0 }); if (hit) this.fxDmg(c, q, o.n); else this.lp(p, o.m, 'heal'); break;
      }
      case 'lang': {
        const t = c.eq ? this.cards[c.eq - 1] : null; if (!t || t.z !== 'm') break; const own = t.D.name === 'An Thắng', n = own ? 1 + (yield* this.opt(p, ['Tiếng Nga: tăng 900 THỦ', 'Tiếng Nhật: tăng 800 CÔNG', 'Tiếng Việt: phá hủy 1 quái của đối thủ'], 'An Thắng nói tiếng gì?', c, { ch: 1, lg: 1 })) : 1 + Math.floor(this.rnd() * 3);
        this.emit({ t: 'lang', u: t.u, c: c.u, p, n, own: own ? 1 : 0 }); if (n < 3) { c.lg = n; const [A, B] = this.stats(t); this.emit({ t: 'stat', u: t.u, a: A, d: B, n: 1 }); break; }
        yield* this.runLate({ op: 'dest', side: 'opp', z: 'm', f: {}, n: 1 }, L); if (this.onField(c)) this.move(c, 'g', { why: 'rule' }); break;
      }
      case 'fetch': { const [t] = yield* this.pick(p, this.zone(p, 'dg').filter((y) => this.match(y, o.f)), 1, 1, 'Chọn lá để đưa lên tay', 'good', c); if (t) { const fd = t.z === 'd'; this.move(t, 'h', { reveal: 1, why: fd ? 'find' : 'salv' }); if (fd) { this.shuffle(P.d); this.raise('oFind', null, { p }); } } break; }
      case 'among': { let R = o.L.map((a, i) => i); for (let k = 0; k < o.n; k++) { const C = R.filter((i) => this.can(o.L[i][0], p, c, x)); if (!C.length) break; const i = C.length === 1 ? 0 : yield* this.opt(p, C.map((j) => { const s = o.L[j].map(opText).join(', rồi '); return s[0].toUpperCase() + s.slice(1); }), o.n > 1 ? `Chọn hiệu ứng ${k + 1}/${o.n}` : 'Chọn hiệu ứng', c, { ch: 1, am: C }), j = C[i]; R = R.filter((y) => y !== j); for (const y of o.L[j]) yield* this.runLate(y, L); } break; }
      case 'rndm': case 'wither': { const M = o.op === 'wither' ? this.mon(q).filter((t) => t.up) : this.sel(p, 'opp', 'm', o.f || {}); if (M.length) { const t = M[Math.floor(this.rnd() * M.length)]; this.emit({ t: 'tgt', u: [t.u], src: c.u }); if (o.op === 'wither') this.mod(t, { a: -o.n, d: 0, u: this.until('perm') }); else if (o.w === 'b') this.move(t, 'h', { why: 'bounce' }); else this.destroy(t, by); } break; }
      case 'san': this.mind(q, o.n, c); break;
      case 'dig': { const top = P.d.slice(-o.n).reverse(), [t] = yield* this.pick(p, top, 1, 1, 'Chọn 1 lá để lấy lên tay, các lá còn lại xuống đáy', 'good', c); for (const y of top) if (y !== t) { P.d.splice(P.d.indexOf(y), 1); P.d.unshift(y); } if (t) this.move(t, 'h', { why: 'dig' }); break; }
      case 'veer': { const b = this.battle, M = b ? this.mon(p).filter((t) => this.reach(b.a, t)) : []; if (M.length) { b.t = M[Math.floor(this.rnd() * M.length)]; b.a.hit[b.a.hit.length - 1] = b.t.u; b.veer = 1; this.emit({ t: 'veer', a: b.a.u, d: b.t.u, p }); } break; }
      case 'blink': { const a = this.battle?.a; if (a?.z === 'm') { this.move(a, 'x', { why: 'ban' }); if (a.z === 'x') { this.sched.push({ t: this.turn + 2, p, id: c.oid || c.id, c: a, ops: [{ op: 'unblink' }], x: {} }); this.emit({ t: 'sched', p, id: c.id, n: 2 }); } } break; }
      case 'unblink': if (c.z === 'x' && this.room(c.own)) yield* this.summon(c, c.own, { sil: 1 }); break;
      case 'whim': { const i = Math.floor(this.rnd() * o.L.length); this.emit({ t: 'whim', p, u: c.u, x: opText(o.L[i][0]) }); for (const y of o.L[i]) if (this.can(y, p, c, x)) yield* this.runLate(y, L); break; }
      case 'tuck': { const [t] = yield* this.pick(p, [...P.h], 1, 1, 'Chọn 1 lá để úp xuống đáy bộ bài', 'cost', c); if (t) { this.move(t, 'd', { why: 'spin' }); if (t.z === 'd') { P.d.splice(P.d.indexOf(t), 1); P.d.unshift(t); } } break; }
      case 'dusk': if (this.sky) this.setSky(o.w === 'x' ? 1 - this.sky.n : o.w === 'n' ? 1 : 0); break;
      case 'hang': {
        const N = yield* this.pick(p, this.mon(q).filter((t) => !this.has(t, 'notgt')), 2, 2, 'Biểu quyết treo cổ: đề cử 2 quái của đối thủ', 'kill', c); if (N.length) this.emit({ t: 'tgt', u: N.map((t) => t.u), src: c.u });
        const [t] = yield* this.pick(q, N, 1, 1, 'Cả làng đòi treo cổ. Chọn quái của bạn phải lên giá', 'cost', c); if (t) { this.emit({ t: 'hang', u: t.u, p }); this.destroy(t, by); } break;
      }
      case 'bind': {
        const [a] = yield* this.pick(p, this.mon(p).filter((t) => t.up), 1, 1, 'Se duyên: chọn quái của bạn', 'buff', c), [b] = yield* this.pick(p, this.mon(q).filter((t) => t.up && !this.has(t, 'notgt')), 1, 1, 'Se duyên: chọn quái của đối thủ', 'kill', c);
        if (a && b) { a.bond = b.u; b.bond = a.u; this.emit({ t: 'bond', a: a.u, b: b.u }); } break;
      }
      case 'spy': { const H = this.field(q).filter((t) => !t.up); if (H.length) yield { p, k: 'sel', n: H.length, min: 0, max: 0, look: 1, prompt: 'Lá úp trên sân đối thủ', hint: 'good', src: c.id, cards: H.map((y) => this.brief(y)) }; break; }
      case 'haunt': if (c.z === 'h' && this.canGive(p)) this.gift(c, p); break;
      case 'foist': if (this.canGive(p)) { const [t] = yield* this.pick(p, this.gifts(p, o, c), 1, 1, 'Chọn vật nguyền để gửi sang sân đối thủ', 'good', c); if (t) this.gift(t, p); } break;
      case 'stance': if (c.z === 'm' && c.up) { const T = [1, 2, 3].filter((i) => i !== this.th(c)), i = yield* this.opt(p, T.map((i) => `Thế ${TV[i]} (khắc ${TV[BEAT[i]]})`), `“${c.D.name}” đang ở thế ${TV[this.th(c)]}. Đổi sang thế nào?`, c, { ch: 1, th: T }); c.th = T[i]; this.emit({ t: 'th', u: c.u, n: c.th }); } break;
      case 'brawl': {
        const [a] = yield* this.pick(p, this.mon(p).filter((t) => t.up), 1, 1, 'Đấu tay đôi: chọn quái của bạn', 'buff', c), [b] = yield* this.pick(p, this.mon(q).filter((t) => t.up && !this.has(t, 'notgt')), 1, 1, 'Đấu tay đôi: chọn đối thủ', 'kill', c); if (!a || !b) break;
        const [x1, y1] = this.edge(a, b), A = this.atk(a) + x1, B = this.atk(b) + y1; this.emit({ t: 'brawl', a: a.u, b: b.u, A, B, p });
        const db = A >= B && this.destroy(b, { battle: 1, p }), da = B >= A && this.destroy(a, { battle: 1, p: q }); if (db && a.z === 'm') this.raise('kill', a); if (da && b.z === 'm') this.raise('kill', b); break;
      }
      case 'lastone': { const K = []; for (const s of [q, p]) K.push(...yield* this.pick(s, this.mon(s), 1, 1, 'Chọn 1 quái của bạn để giữ lại', 'good', c)); for (const t of [...this.mon(q), ...this.mon(p)]) if (!K.includes(t)) this.destroy(t, by); break; }
      case 'refuel': for (const t of this.mon(p)) if (t.up && t.D.air) { t.fuel = FUEL; this.emit({ t: 'fuel', u: t.u, n: FUEL }); } break;
      case 'dice': { const n = 1 + Math.floor(this.rnd() * 6); this.emit({ t: 'dice', n, p }); for (const y of n < 3 ? o.a : n < 6 ? o.b : o.c) if (this.can(y, p, c, x)) yield* this.runLate(y, L); break; }
      case 'guess': for (let k = 0; k < (o.n || 1) && P.d.length; k++) {
        const g = yield* this.opt(p, ['Quái', 'Phép', 'Bẫy'], 'Lá trên cùng bộ bài của bạn là gì?', c, { ch: 1 }), t = P.d[P.d.length - 1], ok = t.D.kind === 'MST'[g];
        this.emit({ t: 'guess', p, id: t.id, ok }); this.move(t, ok ? 'h' : 'g', { reveal: 1, why: ok ? 'find' : 'mill' });
      } break;
      case 'redraw': { const H = P.h.filter((y) => y !== c); for (const t of H) this.move(t, 'd', { why: 'spin' }); this.shuffle(P.d); this.drawN(p, H.length); break; }
      case 'trade': {
        const [a] = yield* this.pick(p, this.mon(p), 1, 1, 'Chọn quái của bạn để đem đổi', 'cost', c), [b] = yield* this.pick(p, this.mon(q).filter((t) => !this.has(t, 'notgt')), 1, 1, 'Chọn quái của đối thủ để lấy', 'kill', c); if (!a || !b) break;
        const i = a.i, j = b.i; P.m[i] = b; this.P[q].m[j] = a; b.i = i; b.ctl = p; a.i = j; a.ctl = q; for (const t of [a, b]) { t.back = 0; t.atks = 0; t.hit = []; t.posCh = 0; }
        this.emit({ t: 'trade', p, i, j, a: a.u, b: b.u, ids: [a.id, b.id] }); // chủ cũ đã biết lá của mình, chủ mới được xem lá vừa nhận
        break;
      }
      case 'fuse': yield* this.fusion(o.from, L); break;
      case 'rite': yield* this.ritual(o.f, L); break;
      default: throw new Error('op? ' + o.op);
    }
  }
  /** Hiệu ứng lồng (trong when/one/coin): mục tiêu được chọn lúc thực thi. */
  *runLate(o, L) {
    let tg = null; const { c, p, x } = L;
    if (['dest', 'bounce', 'ban', 'spin', 'turnPos', 'hide', 'silence', 'steal'].includes(o.op) && !isRef(o.side)) tg = yield* this.aimAt(p, this.targets({ z: 'm', side: 'opp', ...o }, p, c, x), o.n || 1, 'Chọn mục tiêu: ' + opText(o), 'kill', c);
    else if (['pump', 'half', 'give', 'wanted', 'swapAD', 'page', 'restart', 'rot', 'evo', 'flipF', 'step', 'slide'].includes(o.op)) { const T = this.whoTargets(o, p, c); if (T) tg = yield* this.aimAt(p, T, 1, 'Chọn mục tiêu: ' + opText(o), o.who === 't' ? 'buff' : 'kill', c); }
    yield* this.run(o, L, tg);
  }
  whom(o, L, tg) {
    const { c, p, x } = L, f = { ...(o.f || {}), up: 1 };
    switch (o.who) {
      case 'self': return c.z === 'm' && c.up ? [c] : []; case 'eq': return c.eq && this.cards[c.eq - 1].z === 'm' ? [this.cards[c.eq - 1]] : [];
      case 'mine': return this.sel(p, 'me', 'm', f);
      case 'others': return this.sel(p, 'me', 'm', f).filter((y) => y !== c);
      case 'opps': return this.sel(p, 'opp', 'm', f);
      case 'all': return this.sel(p, 'any', 'm', f);
      case 'atker': case 'summoned': case 'last': { const r = this.ref(o.who, x); return r && r.up ? [r] : []; }
      default: return (tg || []).filter((t) => t.z === 'm' && t.up);
    }
  }

  // ---------- Dung hợp & Nghi lễ ----------
  matPool(p, from) {
    const P = this.P[p];
    const F = this.mon(p).filter((c) => !this.has(c, 'stuck')); if (from === 'field') return F;
    return [...F, ...P.h.filter((c) => c.D.kind === 'M'), ...(from === 'hmg' ? P.g.filter((c) => c.D.kind === 'M') : [])];
  }
  matOk(c, m) { return this.match(c, m, true) || (c.D.fx.some((e) => e.t === 'flag' && e.flag === 'wild')); }
  /** Có thể ghép pool vào các ô nguyên liệu không? (tối đa 1 lá thay thế vạn năng) */
  assign(mats, pool, wild = 1) {
    if (!mats.length) return true;
    const [m, ...rest] = mats;
    for (let i = 0; i < pool.length; i++) {
      const ok = this.match(pool[i], m, true), w = !ok && wild && pool[i].D.fx.some((e) => e.t === 'flag' && e.flag === 'wild');
      if ((ok || w) && this.assign(rest, pool.filter((_, j) => j !== i), wild - (w ? 1 : 0))) return true;
    }
    return false;
  }
  fusions(p, from, src) {
    const pool = this.matPool(p, from).filter((c) => c !== src);
    const freeing = this.room(p) > 0 || this.mon(p).length > 0;
    if (!freeing) return [];
    return this.P[p].e.filter((f) => f.D.mats && this.assign(f.D.mats, pool) && (this.room(p) > 0 || this.fuseWithField(f, pool)));
  }
  fuseWithField(f, pool) { return pool.some((c) => c.z === 'm' && f.D.mats.some((m, i) => this.matOk(c, m) && this.assign(f.D.mats.filter((_, j) => j !== i), pool.filter((y) => y !== c)))); }
  *fusion(from, L) {
    const { p, c } = L;
    const [f] = yield* this.pick(p, this.fusions(p, from, c), 1, 1, 'Chọn quái Dung hợp', 'good', c);
    if (!f) return;
    let pool = this.matPool(p, from).filter((y) => y !== c); const used = [];
    let mats = [...f.D.mats], wild = 1;
    // ô khó nhất trước
    for (let k = 0; k < mats.length; k++) {
      const m = mats[k], rest = mats.slice(k + 1);
      const needField = !this.room(p) && !used.some((u) => u.z === 'm');
      const cand = pool.filter((y) => {
        const ok = this.match(y, m, true), w = !ok && wild && this.matOk(y, m); if (!ok && !w) return false;
        const left = pool.filter((z) => z !== y); if (!this.assign(rest, left, wild - (w ? 1 : 0))) return false;
        return !(needField && y.z !== 'm' && !left.some((z) => z.z === 'm' && rest.some((r) => this.matOk(z, r))));
      });
      const [t] = yield* this.pick(p, cand, 1, 1, `Nguyên liệu ${k + 1}/${mats.length} cho “${f.D.name}”`, 'mat', c);
      if (!t) return;
      if (!this.match(t, m, true)) wild--;
      used.push(t); pool = pool.filter((y) => y !== t);
    }
    if (!this.room(p) && !used.some((u) => u.z === 'm')) return;
    for (const t of used) this.move(t, t.z === 'g' ? 'x' : 'g', { why: 'mat' });
    f.proper = 1; yield* this.summon(f, p, { why: 'fusion' });
  }
  ritLv(c) { return c.D.fx.some((e) => e.t === 'flag' && e.flag === 'rite') ? 99 : c.D.lv; }
  ritPool(p, r) { return [...this.mon(p).filter((c) => !this.has(c, 'stuck')), ...this.P[p].h.filter((c) => c.D.kind === 'M' && c !== r)]; }
  rites(p, f) {
    return this.P[p].h.filter((r) => r.D.sub === 'ritual' && r.D.kind === 'M' && this.match(r, f) && this.ritPool(p, r).reduce((s, c) => s + this.ritLv(c), 0) >= r.D.lv && (this.room(p) > 0 || this.mon(p).length > 0));
  }
  *ritual(f, L) {
    const { p, c } = L;
    const [r] = yield* this.pick(p, this.rites(p, f), 1, 1, 'Chọn quái Nghi lễ', 'good', c);
    if (!r) return;
    let sum = 0; const used = [];
    while (sum < r.D.lv) {
      let pool = this.ritPool(p, r).filter((y) => !used.includes(y));
      const need = r.D.lv - sum;
      if (!this.room(p) && !used.some((u) => u.z === 'm')) { const fld = pool.filter((y) => y.z === 'm'); if (fld.length) pool = fld; }
      const [t] = yield* this.pick(p, pool, 1, 1, `Hiến tế cho “${r.D.name}”: cần thêm ${need} Cấp`, 'mat', c);
      if (!t) return; used.push(t); sum += this.ritLv(t);
    }
    for (const t of used) this.move(t, 'g', { why: 'trib' });
    r.proper = 1; yield* this.summon(r, p, { why: 'ritual' });
  }

  // ---------- lượt chơi ----------
  *main() {
    for (const p of [this.tp, 1 - this.tp]) this.drawN(p, HAND);
    for (;;) { yield* this.doTurn(); this.tp = 1 - this.tp; }
  }
  setPhase(ph) { this.phase = ph; this.emit({ t: 'ph', ph, p: this.tp, turn: this.turn }); }
  *doTurn() {
    this.turn++; const p = this.tp, P = this.P[p];
    P.ns = 0; P.atkN = 0; P.hist.push(P.lp); for (const c of this.field(p)) { c.atks = 0; c.hit = []; c.posCh = 0; }
    this.emit({ t: 'turn', p, turn: this.turn });
    this.setPhase('draw');
    if (this.turn > 1) this.drawN(p, 1);
    this.setPhase('stby'); for (const m of this.mon(p)) if (m.fl.some((f) => f.f === 'curse')) this.mod(m, { a: -300, d: 0, u: this.until('perm') });
    for (const m of this.mon(p)) if (m.up && m.D.story) this.nextCh(m);
    if (this.sky && this.turn > 1 && --this.sky.left <= 0) this.setSky(1 - this.sky.n);
    for (const m of this.mon(p)) if (m.up) { if (m.D.air) { m.fuel = m.fuel > 0 ? m.fuel - 1 : FUEL; this.emit({ t: 'fuel', u: m.u, n: m.fuel }); } if (m.D.dive && !m.dv) { m.dv = 1; this.emit({ t: 'dive', u: m.u, n: 1 }); } }
    if (this.cols) for (const m of [...this.mon(p), ...this.mon(1 - p)]) if (m.D.pc === 'P') yield* this.advance(m, 1);
    yield* this.fire();
    if (P.san !== null && P.san <= SAN.lock && P.h.length) { P.h[Math.floor(this.rnd() * P.h.length)].lk = this.turn; this.emit({ t: 'lk', p }); }
    this.raise('stby'); this.raise('oStby'); yield* this.settle(null);
    this.setPhase('m1');
    yield* this.restOfTurn('m1');
  }
  /** Phần còn lại của lượt, tính từ Giai đoạn Chính 1, Chiến đấu hoặc Chính 2. */
  *restOfTurn(from) {
    const p = this.tp, P = this.P[p];
    let next = from === 'm1' ? yield* this.idle(true) : from;
    if (next === 'battle') { this.setPhase('bp'); P.attacked = this.turn; next = 'bp'; }
    if (next === 'bp') { yield* this.battlePhase(); this.setPhase('m2'); next = 'm2'; }
    if (next === 'm2') yield* this.idle(false);
    this.setPhase('end'); this.raise('end'); if (this.turn > 1 && !P.atkN) this.raise('oIdle', null, { p }); yield* this.settle({ t: 'end', p });
    for (const c of [...this.mon(0), ...this.mon(1)]) if (c.endKill === this.turn && c.z === 'm') this.destroy(c, { fx: 1, p: c.ctl });
    for (const c of [...this.mon(0), ...this.mon(1)]) if (c.back === this.turn) {
      const o = c.own; c.back = 0;
      if (this.room(o)) { this.detach(c); const from = { p: c.ctl, z: 'm', i: c.i }, i = this.P[o].m.indexOf(null); this.P[o].m[i] = c; c.ctl = o; c.i = i; this.emit({ t: 'mv', u: c.u, id: c.id, vis: [c.up || o === 0, c.up || o === 1], from, to: { p: o, z: 'm', i }, up: c.up, pos: c.pos, why: 'back' }); }
      else this.move(c, 'g', { why: 'rule' });
    }
    for (let k = 0; k < 8; k++) { // lá vừa bỏ có thể khiến bạn rút thêm, nên soát lại số lá trên tay
      if (P.h.length > HAND_MAX) for (const c of yield* this.pick(p, [...P.h], P.h.length - HAND_MAX, P.h.length - HAND_MAX, `Tay chỉ giữ được ${HAND_MAX} lá. Chọn ${P.h.length - HAND_MAX} lá để bỏ`, 'cost')) this.move(c, 'g', { why: 'disc' });
      if (!this.pending.length) break; yield* this.settle(null);
    }
    for (const c of this.allField()) { c.mods = c.mods.filter((m) => m.u > this.turn); c.fl = c.fl.filter((f) => f.u > this.turn); }
  }
  tribNeed(c, p) { return this.hasHand(c, 'free', p) ? 0 : c.D.lv <= 4 ? 0 : c.D.lv <= 6 ? 1 : 2; }
  hasHand(c, flag, p) { return c.D.fx.some((e) => e.t === 'flag' && e.flag === flag && (!e.if || this.cond(e.if, p, c))); }
  tribVal(c) { return this.hasHand(c, 'trib2', c.ctl) && c.up ? 2 : 1; }
  canNS(c, p) {
    if (c.D.kind !== 'M' || c.D.sub === 'ritual' || this.P[p].ns >= 1) return false;
    const n = this.tribNeed(c, p), M = this.mon(p).filter((m) => !this.has(m, 'stuck'));
    return n ? M.reduce((s, m) => s + this.tribVal(m), 0) >= n : this.room(p) > 0;
  }
  attackers(p) {
    if (this.turn === 1 || this.P[p].noAtk === this.turn || this.P[p].lockTurn === this.turn) return [];
    return this.mon(p).filter((c) => c.up && c.pos === 'a' && !this.has(c, 'noatk') && this.atkTargets(c).length > 0);
  }
  atkTargets(a) {
    const opp = this.mon(1 - a.ctl).filter((t) => this.reach(a, t)), wall = this.wall(a, 1 - a.ctl), all = this.has(a, 'all'), max = this.has(a, 'twice') ? 2 : 1;
    let T = [];
    if (all && a.hit.length && a.atks > 0 && !a.hit.includes(0)) T = opp.filter((t) => !a.hit.includes(t.u));
    else if (a.atks >= max) return [];
    else T = opp;
    const fresh = a.atks < max;
    const taunt = T.filter((t) => this.has(t, 'taunt'));
    let R = a.D.pc === 'N' && !this.silenced(a) ? T : taunt.length ? taunt : T.filter((t) => !(this.has(t, 'shy') && wall.length > 1));
    if (fresh && !(all && a.hit.length)) { if (!wall.length || ((this.has(a, 'direct') || this.openFile(a)) && !taunt.length)) R = [...R, null]; }
    return R;
  }
  idleActs(p, m1) {
    const P = this.P[p], A = [];
    for (const c of P.h) {
      if (this.locked(c)) continue;
      if (this.canNS(c, p)) { A.push({ k: 'ns', c, tr: this.tribNeed(c, p) }); A.push({ k: 'set', c, tr: this.tribNeed(c, p) }); }
      if (c.D.kind === 'S' && this.canAct(c, p)) A.push({ k: 'act', c, i: this.actIdx(c) });
      if (c.D.kind !== 'M' && (c.D.sub === 'field' || this.roomS(p))) A.push({ k: 'sst', c });
      c.D.fx.forEach((e, i) => { if (e.t === 'hand' && this.canFx(c, i, p)) A.push({ k: 'act', c, i }); });
    }
    for (const c of [...P.s, P.f]) {
      if (!c) continue;
      if (!c.up) {
        const e = c.D.fx[this.actIdx(c)], on = e?.on || 'free';
        const okT = c.D.kind === 'T' && c.ts < this.turn && on === 'free', okS = c.D.kind === 'S' && (c.D.sub !== 'quick' || c.ts < this.turn);
        if ((okT || okS) && this.canAct(c, p)) A.push({ k: 'act', c, i: this.actIdx(c) });
      } else c.D.fx.forEach((e, i) => { if (e.t === 'ign' && this.canFx(c, i, p)) A.push({ k: 'act', c, i }); });
    }
    for (const c of this.mon(p)) {
      if (c.up && !this.silenced(c)) c.D.fx.forEach((e, i) => { if ((e.t === 'ign' || (e.t === 'quick' && (!e.on || e.on === 'free'))) && this.canFx(c, i, p)) A.push({ k: 'act', c, i }); });
      if (c.ts < this.turn && !c.posCh && !c.atks && !this.has(c, 'nopos')) A.push({ k: c.up ? 'pos' : 'flip', c });
    }
    for (const c of P.g) c.D.fx.forEach((e, i) => { if (e.t === 'grave' && this.canFx(c, i, p)) A.push({ k: 'act', c, i }); });
    const att = m1 ? this.attackers(p) : [];
    if (m1 && this.turn > 1 && att.length) A.push({ k: 'battle' });
    if (!(m1 && att.some((c) => this.has(c, 'must')))) A.push({ k: 'end' });
    return A;
  }
  *idle(m1) {
    for (;;) {
      const p = this.tp, A = this.idleActs(p, m1);
      const [n] = yield { p, k: 'idle', n: A.length, min: 1, max: 1, acts: A.map((a) => ({ k: a.k, u: a.c?.u, i: a.i, tr: a.tr })), prompt: m1 ? 'Giai đoạn Chính' : 'Giai đoạn Chính 2' };
      const a = A[n];
      if (a.k === 'end') return 'end';
      if (a.k === 'battle') return 'battle';
      yield* this.doIdle(a, p);
    }
  }
  *doIdle(a, p) {
    const c = a.c, P = this.P[p];
    switch (a.k) {
      case 'act': yield* this.link(c, a.i, p, {}); yield* this.settleChain(); break;
      case 'sst': this.move(c, c.D.sub === 'field' ? 'f' : 's', { p, up: false, why: 'set' }); break;
      case 'pos': c.posCh = 1; this.setPos(c, c.pos === 'a' ? 'd' : 'a'); break;
      case 'flip': c.posCh = 1; this.setPos(c, 'a'); this.emit({ t: 'flip', u: c.u, id: c.id }); this.enter(c); this.raise('flip', c); yield* this.settle({ t: 'sum', p, card: c }); break;
      case 'ns': case 'set': {
        let need = a.tr; const used = [];
        while (need > 0) { const [t] = yield* this.pick(p, this.mon(p).filter((m) => !used.includes(m) && !this.has(m, 'stuck')), 1, 1, `Chọn quái để hiến tế (còn ${need})`, 'cost', c); used.push(t); need -= this.tribVal(t); }
        for (const t of used) this.move(t, 'g', { why: 'trib' });
        P.ns++;
        const up = a.k === 'ns', i = yield* this.slot(p, c);
        this.move(c, 'm', { p, up, i, pos: up ? 'a' : 'd', why: up ? 'ns' : 'set' });
        if (up) { this.emit({ t: 'sum', u: c.u, id: c.id, p, how: 'ns', boss: c.D.boss }); this.enter(c); this.raise('sum', c); this.raise('nsum', c); yield* this.settle({ t: 'sum', p, card: c }); }
        else yield* this.settle(null);
        break;
      }
    }
  }
  /** Chuỗi bắt đầu bằng một lần kích hoạt chủ động, sau đó giải quyết mọi hiệu ứng phát sinh. */
  *settleChain() {
    this.ssd = null;
    yield* this.respond(null);
    yield* this.resolve(); this.cleanup();
    yield* this.settle(this.sumWin());
  }
  *battlePhase() {
    const p = this.tp;
    for (;;) {
      const L = this.attackers(p); const A = [];
      for (const c of L) for (const t of this.atkTargets(c)) A.push({ c, t });
      if (!A.length) return;
      const must = L.some((c) => this.has(c, 'must') && !c.atks);
      const [n] = yield { p, k: 'battle', n: A.length + (must ? 0 : 1), min: 1, max: 1, prompt: must ? 'Có quái buộc phải tấn công' : 'Giai đoạn Chiến đấu', atks: A.map((a) => { const [x, y] = this.edge(a.c, a.t); return { a: a.c.u, t: a.t ? a.t.u : 0, x: x || undefined, y: y || undefined }; }), stop: !must };
      if (n === A.length) return;
      { const T = this.dazed(p) ? this.atkTargets(A[n].c) : []; if (T.length > 1) { this.P[p].daze = this.turn; A[n].t = T[Math.floor(this.rnd() * T.length)]; this.emit({ t: 'daze', p }); } } // hoang mang: đánh trúng ai thì trúng
      yield* this.attack(A[n].c, A[n].t);
      { const c = A[n].c; if (c.z === 'm' && c.up && c.atks && this.has(c, 'tired')) c.fl.push({ f: 'noatk', u: this.turn + 2 }); } // mệt: nghỉ trọn lượt sau của chủ
      const b = this.battle; this.battle = null;
      if (b?.end) return;
    }
  }
  *attack(a, t) {
    const p = a.ctl, q = 1 - p;
    a.atks++; a.hit.push(t ? t.u : 0);
    this.battle = { a, t, neg: false, end: false }; if (a.dv) { a.dv = 0; this.emit({ t: 'dive', u: a.u, n: 0 }); }
    const B = this.battle;
    for (let r = 0; r < 5; r++) {
      this.emit({ t: 'atk', a: a.u, d: B.t ? B.t.u : 0, p }); if (!r && ++this.P[p].atkN === 2) this.raise('oAtk2', a, { p });
      if (!r) { this.raise('atk', a); if (B.t?.up) this.raise('atkd', B.t); this.raise('oppAtk', a); }
      const n0 = this.wall(a, q).length;
      yield* this.settle(r ? null : { t: 'atk', p, card: a });
      if (B.neg || a.z !== 'm' || !a.up || a.ctl !== p || a.pos !== 'a' || this.has(a, 'noatk')) return;
      const gone = B.t ? B.t.z !== 'm' || B.t.ctl !== q : this.wall(a, q).length > 0 && n0 === 0;
      if (!gone) break;
      // mục tiêu biến mất hoặc có quái mới xuất hiện: được chọn lại
      a.atks--; a.hit.pop(); const T = this.atkTargets(a);
      const ch = T.length ? yield* this.opt(p, [...T.map((x) => (x ? 'Tấn công ' + (x.up ? `“${x.D.name}”` : 'quái úp') : 'Tấn công trực tiếp')), 'Dừng tấn công'], 'Mục tiêu đã thay đổi. Chọn lại', a, { re: T.map((x) => (x ? x.u : 0)) }) : 0;
      a.atks++; if (ch >= T.length) { a.hit.push(-1); return; }
      B.t = T[ch]; a.hit.push(B.t ? B.t.u : 0);
    }
    t = B.t;
    if (!t) { this.emit({ t: 'hitd', a: a.u, d: 0 }); let n = this.atk(a); if (this.has(a, 'softd')) n = Math.ceil(n / 200) * 100; if (n) { this.lp(q, -n, 'battle', a); this.drainLp(a, n); if (a.D.wt) this.bounty(a, 1); this.raise('hurt', a); } yield* this.settle(null); return; }
    let flipped = false;
    if (!t.up) { this.setPos(t, 'd'); this.emit({ t: 'flip', u: t.u, id: t.id }); this.enter(t); flipped = true; }
    const [ea, ed] = this.edge(a, t), A = this.atk(a) + ea, D = (t.pos === 'a' ? this.atk(t) : this.def(t)) + ed; if (ea || ed) this.emit({ t: 'edge', a: a.u, d: t.u, x: ea, y: ed });
    this.emit({ t: 'hitd', a: a.u, d: t.u, A, D, pos: t.pos });
    const nodmg = this.has(a, 'nodmg') || this.has(t, 'nodmg');
    let killT = false, killA = false;
    if (t.pos === 'a') {
      if (A > D) { killT = true; if (!nodmg) { this.lp(q, D - A, 'battle', a); this.raise('hurt', a); } }
      else if (A < D) { killA = true; if (!nodmg) { this.lp(p, A - D, 'battle', t); this.raise('hurt', t); } }
      else if (A > 0) { killT = killA = true; }
    } else if (A > D) { killT = true; if (this.has(a, 'pierce') && !nodmg) { this.lp(q, D - A, 'battle', a); this.raise('hurt', a); } }
    else if (A < D && !nodmg) this.lp(p, A - D, 'battle', t);
    if (!nodmg && A !== D) { const w = A > D ? a : t; if (w === t || t.pos === 'a' || this.has(a, 'pierce')) { if (w === a || t.pos === 'a') this.drainLp(w, Math.abs(A - D)); } }
    const dt = killT && this.destroy(t, { battle: 1, p }), da = killA && this.destroy(a, { battle: 1, p: q });
    for (const [w, k] of [[a, dt || (A > D && !nodmg && (t.pos === 'a' || this.has(a, 'pierce')))], [t, da]]) if (k && w.z === 'm' && w.D.wt) this.bounty(w, 1); // gây án thì tiền thưởng tăng
    if (a.z === 'm' && t.z === 'm') { const va = this.has(a, 'venom'), vt = this.has(t, 'venom'); if (va) this.destroy(t, { fx: 1, p }); if (vt) this.destroy(a, { fx: 1, p: q }); }
    if (dt && a.z === 'm') this.raise('kill', a);
    if (da && t.z === 'm') this.raise('kill', t);
    if (flipped) this.pending.unshift(...t.D.fx.map((e, i) => (e.t === 'flip' ? { c: t, i, p: q, x: { card: t }, flip: 1 } : null)).filter(Boolean));
    yield* this.settle(null);
  }
}
// hiệu ứng LẬT vẫn chạy dù quái đã bị phá hủy trong đòn đánh lật nó
const baseTrigOk = Duel.prototype.trigOk;
Duel.prototype.trigOk = function trigOk(t) {
  if (t.flip) return !this.chain.some((l) => l.c === t.c && l.i === t.i) && this.canFx(t.c, t.i, t.p, t.x);
  return baseTrigOk.call(this, t);
};
export { condText, isPassive };
