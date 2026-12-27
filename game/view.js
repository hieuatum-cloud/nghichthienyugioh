// Dựng góc nhìn của từng người chơi. Mọi thông tin ẩn (bài trên tay, lá úp, bộ bài của đối thủ) bị lược bỏ ở đây.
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
    if (c.dk) o.dk = 1; if (c.ch && see) o.ch = c.ch; if (c.bty && see) o.bt = c.bty; if (c.ori && see) o.ori = c.ori; if ((c.oid || c.cpy) && see) { o.cp = 1; [o.ba, o.bd] = [c.D.atk, c.D.def]; }
    if (c.ctr) o.ct = c.ctr; if (c.eq) o.eq = c.eq;
    return o;
  };
  const side = (p) => {
    const P = G.P[p], mine = p === me;
    return {
      key: P.key, lp: P.lp, dk: P.d.length, h: P.h.map((c) => { if (!mine) return { u: c.u }; const w = G.over ? '' : G.whyNot(c, me); return w ? { ...pub(c), no: w } : pub(c); }), g: P.g.map(pub), x: P.x.map(pub),
      e: mine ? P.e.map(pub) : P.e.length, m: P.m.map((c) => fld(c, me)), s: P.s.map((c) => fld(c, me)), f: fld(P.f, me),
      sin: P.sin || undefined, mel: P.mel.l ? P.mel : undefined, na: P.noAtk === G.turn || P.lockTurn === G.turn ? 1 : 0,
    };
  };
  const hideCard = (b) => { const c = G.cards[b.u - 1]; if ((c.z === 'm' || c.z === 's' || c.z === 'f') && !c.up && c.ctl !== me) return { u: b.u, z: b.z, p: b.p }; return b; };
  let req = null;
  if (G.req) req = G.req.p === me ? { ...G.req, cards: G.req.cards?.map(hideCard) } : { wait: 1, k: G.req.k };
  const ev = G.ev.slice(-EV_KEEP).map((e) => {
    if (!e.vis) return e;
    const { vis, ...r } = e; if (!vis[me]) delete r.id; return r;
  });
  return { me, turn: G.turn, tp: G.tp, ph: G.phase, st: G.steps, pl: [side(0), side(1)], chain: G.chain.map((l) => ({ u: l.c.u, id: l.c.id, p: l.p })), req, ev, seq: G.ev.length, over: G.over, sched: G.sched.length ? G.sched.map((s) => ({ p: s.p, id: s.id, n: s.t - G.turn })) : undefined, sum: G.over ? summary(G) : undefined };
}
/** Số liệu cho màn tổng kết trận. */
export function summary(G) {
  return { turns: G.turn, pl: G.P.map((P) => { const S = P.stat, L = Object.entries(S.dmg).filter(([i]) => i !== '?').sort((a, b) => b[1] - a[1]); return { dmg: Object.values(S.dmg).reduce((a, b) => a + b, 0), top: L.slice(0, 3), hit: S.hit[0] ? S.hit : null, kill: S.kill, heal: S.heal, ss: S.ss, st: S.spell + S.trap, gap: S.gap, gapT: S.gapT }; }) };
}
