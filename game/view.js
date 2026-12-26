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
    if (c.dk) o.dk = 1;
    if (c.ctr) o.ct = c.ctr; if (c.eq) o.eq = c.eq;
    return o;
  };
  const side = (p) => {
    const P = G.P[p], mine = p === me;
    return {
      key: P.key, lp: P.lp, dk: P.d.length, h: P.h.map((c) => (mine ? pub(c) : { u: c.u })), g: P.g.map(pub), x: P.x.map(pub),
      e: mine ? P.e.map(pub) : P.e.length, m: P.m.map((c) => fld(c, me)), s: P.s.map((c) => fld(c, me)), f: fld(P.f, me),
      na: P.noAtk === G.turn || P.lockTurn === G.turn ? 1 : 0,
    };
  };
  const hideCard = (b) => { const c = G.cards[b.u - 1]; if ((c.z === 'm' || c.z === 's' || c.z === 'f') && !c.up && c.ctl !== me) return { u: b.u, z: b.z, p: b.p }; return b; };
  let req = null;
  if (G.req) req = G.req.p === me ? { ...G.req, cards: G.req.cards?.map(hideCard) } : { wait: 1, k: G.req.k };
  const ev = G.ev.slice(-EV_KEEP).map((e) => {
    if (!e.vis) return e;
    const { vis, ...r } = e; if (!vis[me]) delete r.id; return r;
  });
  return { me, turn: G.turn, tp: G.tp, ph: G.phase, st: G.steps, pl: [side(0), side(1)], chain: G.chain.map((l) => ({ u: l.c.u, id: l.c.id, p: l.p })), req, ev, seq: G.ev.length, over: G.over };
}
