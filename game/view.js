// Dựng góc nhìn của từng người chơi. Mọi thông tin ẩn (bài trên tay, lá úp, bộ bài của đối thủ) bị lược bỏ ở đây.
import { START_LP } from './engine.js';
const EV_KEEP = 110;
export function makeView(G, me) {
  const pub = (c) => ({ u: c.u, id: c.id });
  const fld = (c, v) => {
    if (!c) return null;
    const see = c.up || c.ctl === v, o = { u: c.u, up: c.up ? 1 : 0, ps: c.pos };
    if (c.own !== c.ctl) o.stolen = 1;
    if (see) o.id = c.id;
    if (c.z === 'm' && see) { [o.a, o.d] = c.up ? G.stats(c) : [c.D.atk, c.D.def]; if (c.up) o.fl = G.flags(c); }
    if (see && !c.up && c.z === 's' && c.ctl === v) { const w = G.over ? '' : G.whyNot(c, v); if (w) o.no = w; o.sq = c.D.kind === 'T' || c.D.sub === 'quick' ? 1 : 0; }
    if (c.dk) o.dk = 1; if (c.ch && see) o.ch = c.ch; if (c.bty && see) o.bt = c.bty; if (c.z === 'm' && c.up && c.D.pc === 'P') o.sp = c.stp; if (c.ori && see) o.ori = c.ori; if ((c.oid || c.cpy) && see) { o.cp = 1; [o.ba, o.bd] = [c.D.atk, c.D.def]; }
    if (c.z === 'm' && c.up) { if (G.vs) o.th = G.th(c); if (c.D.air) o.fu = c.fuel; if (c.bond && G.cards[c.bond - 1].bond === c.u && G.cards[c.bond - 1].z === 'm') o.bd2 = c.bond; if (G.given(c)) o.gv = 1; }
    if (c.ctr) o.ct = c.ctr; if (c.eq) o.eq = c.eq; if (c.lg) o.lg = c.lg;
    return o;
  };
  const side = (p) => {
    const P = G.P[p], mine = p === me;
    return {
      key: P.key, lp: P.lp, dk: P.d.length, h: P.h.map((c) => { if (!mine) return { u: c.u }; const w = G.over ? '' : G.whyNot(c, me); return w ? { ...pub(c), no: w, lk: G.locked(c) ? 1 : undefined } : pub(c); }), g: P.g.map(pub), x: P.x.map(pub),
      e: mine ? P.e.map(pub) : P.e.length, m: P.m.map((c) => fld(c, me)), s: P.s.map((c) => fld(c, me)), f: fld(P.f, me),
      sin: P.sin || undefined, san: P.san ?? undefined, mel: P.mel.l ? P.mel : undefined, na: P.noAtk === G.turn || P.lockTurn === G.turn ? 1 : 0,
    };
  };
  const hideCard = (b) => { const c = G.cards[b.u - 1]; if ((c.z === 'm' || c.z === 's' || c.z === 'f') && !c.up && c.ctl !== me) return { u: b.u, z: b.z, p: b.p }; return b; };
  let req = null;
  if (G.req) req = G.req.p === me ? { ...G.req, cards: G.req.look ? G.req.cards : G.req.cards?.map(hideCard) } : { wait: 1, k: G.req.k };
  const ev = G.ev.slice(-EV_KEEP).map((e) => {
    if (!e.vis) return e;
    const { vis, ...r } = e; if (!vis[me]) delete r.id; return r;
  });
  return { me, lp0: START_LP, turn: G.turn, tp: G.tp, ph: G.phase, st: G.steps, pl: [side(0), side(1)], chain: G.chain.map((l) => ({ u: l.c.u, id: l.c.id, p: l.p })), req, ev, seq: G.ev.length, over: G.over, sky: G.sky ? { ...G.sky } : undefined, aim: G.cols ? [0, 1].map((p) => [0, 1, 2, 3, 4].map((i) => G.mon(1 - p).filter((m) => G.aimed(m).includes(i)).length)) : undefined, sched: G.sched.length ? G.sched.map((s) => ({ p: s.p, id: s.id, n: s.t - G.turn })) : undefined, sum: G.over ? summary(G) : undefined };
}
/** Số liệu cho màn tổng kết trận. */
export function summary(G) {
  return { turns: G.turn, pl: G.P.map((P) => { const S = P.stat, L = Object.entries(S.dmg).filter(([i]) => i !== '?').sort((a, b) => b[1] - a[1]); return { dmg: Object.values(S.dmg).reduce((a, b) => a + b, 0), top: L.slice(0, 3), hit: S.hit[0] ? S.hit : null, kill: S.kill, heal: S.heal, ss: S.ss, st: S.spell + S.trap, gap: S.gap, gapT: S.gapT }; }) };
}
/** Nhật ký cả trận theo góc nhìn của me. Lá đang giấu chỉ ghi là "lá úp". Mỗi dòng: [loại, người, mã lá, dữ liệu thêm]. */
export function matchLog(G, me) {
  const L = [], id = {}, up = {}, add = (...r) => L.push(r), see = (u) => (id[u] && (up[u] || G.cards[u - 1]?.own === me) ? id[u] : 0);
  for (const e of G.ev) {
    if (e.t === 'mv') {
      const v = !e.vis || e.vis[me], p = e.to.p, f = e.from.p; if (v && e.id) id[e.u] = e.id; const c = v ? e.id : 0, last = L[L.length - 1]; up[e.u] = !!e.up;
      switch (e.why) {
        case 'draw': if (last?.[0] === 'draw' && last[1] === p) { last[3].n++; if (c) last[3].ids.push(c); } else add('draw', p, 0, { n: 1, ids: c ? [c] : [] }); break;
        case 'set': add('set', p, c, { m: e.to.z === 'm' ? 1 : 0 }); break;
        case 'dig': add('dig', p, c); break;
        case 'find': case 'salv': case 'loot': case 'bury': case 'mill': case 'bounce': case 'ban': case 'disc': case 'steal': case 'back': case 'foist': add(e.why, e.why === 'bounce' || e.why === 'ban' ? f : p, c); break;
        case 'cost': add(e.to.z === 'x' ? 'banc' : 'cost', f, c); break;
        case 'trib': add('trib', f, c); break; case 'mat': add('mat', f, c); break;
      }
    } else if (e.t === 'pos') { if (e.vis?.[me] !== false && e.id) id[e.u] = e.id; up[e.u] = !!e.up; } else if (e.t === 'copy') { add('copy', G.cards[e.u - 1].ctl, e.id, { from: see(e.u) }); id[e.u] = e.id; }
    else if (e.t === 'turn') add('turn', e.p, 0, { n: e.turn });
    else if (e.t === 'act') { id[e.u] = e.id; add('act', e.p, e.id, e.n > 1 ? { n: e.n } : undefined); }
    else if (e.t === 'sum') { id[e.u] = e.id; up[e.u] = true; add('sum', e.p, e.id, { how: e.how }); }
    else if (e.t === 'flip') { id[e.u] = e.id; up[e.u] = true; add('flip', G.cards[e.u - 1].ctl, e.id); }
    else if (e.t === 'atk') add('atk', e.p, see(e.a), { d: e.d ? see(e.d) || -1 : 0 });
    else if (e.t === 'die') add('die', G.cards[e.u - 1].own, see(e.u)); else if (e.t === 'neg') add('neg', -1, see(e.u));
    else if (e.t === 'lp') add('lp', e.p, 0, { n: e.n, lp: e.lp, w: e.why }); else if (e.t === 'feud') add('feud', e.p, 0, { i: e.i });
    else if (e.t === 'clash') add('clash', e.p, 0, { ids: e.ids, v: e.v, win: e.win ? 1 : 0 }); else if (e.t === 'chose') add('chose', e.p, 0, { x: e.x });
    else if (e.t === 'fired' || e.t === 'paid') add(e.t, e.p, e.id, e.n ? { n: e.n } : undefined); else if (e.t === 'sin') add('sin', e.p, 0, { n: e.n });
    else if (e.t === 'sky') { if (!e.more) add('sky', -1, 0, { n: e.n }); } else if (e.t === 'th') add('th', G.cards[e.u - 1].ctl, see(e.u), { n: e.n }); else if (e.t === 'hang') add('hang', e.p, see(e.u)); else if (e.t === 'brawl') add('brawl', e.p, see(e.a), { b: see(e.b), A: e.A, B: e.B }); else if (e.t === 'bond' && !e.end) add('bond', G.cards[e.a - 1].ctl, see(e.a), { b: see(e.b) });
    else if (e.t === 'sing') add('sing', e.p, see(e.u), { h: e.hit }); else if (e.t === 'lang') add('lang', e.p, see(e.u), { n: e.n, own: e.own });
    else if (e.t === 'san') add('san', e.p, 0, { n: e.n, d: e.d }); else if (e.t === 'mad') add('mad', e.p, 0); else if (e.t === 'daze' || e.t === 'lk') add(e.t, e.p, 0); else if (e.t === 'veer') add('veer', e.p, see(e.d)); else if (e.t === 'whim') add('whim', e.p, see(e.u), { x: e.x });
    else if (e.t === 'dice') add('dice', e.p, 0, { n: e.n }); else if (e.t === 'guess') { id[e.u] = e.id; add('guess', e.p, e.id, { ok: e.ok ? 1 : 0 }); } else if (e.t === 'trade') { id[e.a] = e.ids[0]; id[e.b] = e.ids[1]; add('trade', e.p, e.ids[0], { b: e.ids[1] }); }
    else if (e.t === 'step') { if (e.n > 1) add('step', G.cards[e.u - 1].ctl, see(e.u), { n: e.n }); } else if (e.t === 'promo') add('promo', e.p, 0);
    else if (e.t === 'coin') add('coin', e.p ?? -1, 0, { h: e.h ? 1 : 0, cat: e.cat ? 1 : undefined }); else if (e.t === 'over') add('over', e.w, 0, { why: e.why });
  }
  return L;
}
