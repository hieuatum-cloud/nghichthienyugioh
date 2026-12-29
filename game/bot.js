// Máy tự đấu, chỉ dùng để kiểm thử và cân bằng các bộ bài (không có trong game).
import { BEAT } from './dsl.js';
export function botAnswer(G, rnd) {
  const q = G.req, p = q.p, o = 1 - p;
  const mv = (c) => (c.z === 'm' ? (c.up ? G.atk(c) : 1200) : c.D.atk || 0);
  const val = (c) => (G.given(c) ? -8 : c.D.kind === 'M' ? mv(c) / 100 + (c.D.sub === 'token' ? -4 : c.D.fx.length ? 4 : 0) : 10);
  const opps = G.mon(o), mine = G.mon(p);
  const oMax = Math.max(0, ...opps.filter((c) => c.up && c.pos === 'a').map(mv));
  const best = (L, f) => Math.max(0, ...L.map(f));
  const pot = mine.filter((c) => c.up && c.pos === 'a').reduce((s, c) => s + mv(c), 0) / 100;
  const canHit = G.tp === p && G.phase === 'm1' && G.turn > 1;
  /** Chấm điểm cột i cho quái c trong trận có quân cờ. */
  const seat = (c, i) => {
    const t = c.D.pc, F = 4 - i, O = G.P[o].m, on = (k) => k >= 0 && k < 5 && !!O[k]; let v = 0;
    const L = ({ R: [0], B: [-1, 1], N: [-2, 2], Q: [-1, 0, 1] }[t] || []).map((d) => F + d);
    for (const k of L) if (on(k)) v += 1.5 + (mine.some((m) => m !== c && G.aimed(m).includes(k)) ? 3 : 0) + (k !== F && (t === 'B' || t === 'Q') ? 1.2 : 0);
    if ((t === 'R' || t === 'Q') && opps.length && !on(F)) v += 5;
    const bad = opps.filter((m) => G.aimed(m).includes(i)).length; v -= bad > 1 ? 5 : bad; const f = O[F]; if (f?.up && (f.D.pc === 'R' || f.D.pc === 'Q')) v += 4; // chắn cột của Xe
    return v;
  };
  const V = (op, c, x) => {
    switch (op.op) {
      case 'draw': return 8 * (op.n || 1);
      case 'dmg': return op.n / 100 + (G.P[o].lp <= op.n ? 100 : 0);
      case 'dmgP': return (op.n * G.sel(p, op.side, op.z, op.f).length) / 100;
      case 'heal': return op.n / 220; case 'healP': return (op.n * G.sel(p, op.side, op.z, op.f).length) / 220;
      case 'dest': case 'ban': case 'bounce': case 'spin': { const T = G.targets(op, p, c, x); const L = T.map((t) => (t.ctl === p ? -val(t) : val(t))).sort((a, b) => b - a).slice(0, op.n || 1); return L.reduce((a, b) => a + b, 0) * (op.op === 'bounce' ? 0.7 : 1); }
      case 'destAll': return G.sel(p, op.side, op.z, op.f).reduce((s, t) => s + (t.ctl === p ? -1 : 1) * val(t), 0);
      case 'bounceAll': return 0.7 * G.sel(p, op.side, op.z, op.f).reduce((s, t) => s + (t.ctl === p ? -1 : 1) * val(t), 0);
      case 'destHalf': return (opps.reduce((s, t) => s + val(t), 0) - mine.reduce((s, t) => s + val(t), 0)) / 2;
      case 'find': return 9; case 'bury': return 4; case 'salv': return 7;
      case 'ss': return 10 + best(G.ssPool(op, p, c), (y) => y.D.atk) / 200; case 'ssSelf': return 8 + (c.D.atk || 0) / 250;
      case 'tok': return 4 * op.n; case 'setST': return 8; case 'fuse': case 'rite': return 28; case 'eqp': return 8;
      case 'pump': if (op.who === 'atker' || op.who === 'to' || op.who === 'opps') return 5; if (op.dur === 'perm') return 3; return canHit && pot && opps.length ? 5 : G.battle ? 6 : 0.5;
      case 'half': return op.who === 'self' ? -3 : canHit || G.battle || op.dur === 'perm' ? 8 : 3;
      case 'give': if (op.flag === 'curse') return op.who === 'opps' ? 5 * opps.length : 6; if (op.flag === 'direct') return canHit ? best(mine.filter((m) => G.match(m, op.f || {})), mv) / 90 * (opps.length ? 1 : 0) : 0; if (op.flag === 'must') return oMax && best(mine, mv) > oMax ? 6 : 0.2; if (op.flag === 'twice') return canHit ? 8 : 0; if (op.who === 'to' || op.who === 'atker' || op.who === 'summoned') return 7; return 2;
      case 'turnPos': return 4; case 'hide': return 7;
      case 'steal': return best(opps.filter((t) => !G.has(t, 'notgt') && G.match(t, op.f || {})), mv) / 90 + (canHit ? 3 : -8);
      case 'neg': { const l = G.chain[G.chain.length - 1]; return l ? 11 : 0; }
      case 'negAtk': return G.battle ? mv(G.battle.a) / 130 : 0;
      case 'odisc': return 7; case 'opick': return 9; case 'disc': return -5; case 'mill': return 1; case 'omill': return 1; case 'ctr': return 3; case 'maslow': return 8;
      case 'later': return 0.75 * op.a.reduce((s, y) => s + (y.op === 'ssSelf' ? 8 : ['dest', 'ban'].includes(y.op) ? 10 * (y.n || 1) : y.op === 'destAll' ? (opps.length - mine.length) * 14 : y.op === 'pump' ? -3 : V(y, c, x)), 0);
      case 'rewind': return (G.rewindTo(p) - G.P[p].lp) / 180; case 'recall': return 10 + best(G.recalls(p, op.f, c), (y) => y.D.atk) / 200;
      case 'hasten': return 3 * G.sched.filter((s) => (s.p === p) === (op.side === 'me')).length;
      case 'swapAD': { const d = (t) => (G.def(t) - G.atk(t)) / 100; if (op.who === 'atker' && G.battle) return -d(G.battle.a); if (op.who === 'summoned') return 5; const T = opps.filter((t) => t.up && t.pos === 'a'); return canHit || op.dur === 'perm' ? best(T, (t) => -d(t)) : 0; }
      case 'page': { const T = op.who === 'self' ? [c] : op.who === 'eq' ? [G.cards[c.eq - 1]].filter(Boolean) : mine.filter((m) => G.pageOk(m, 'page')); return op.who === 'mine' ? 4 * T.length : 5; }
      case 'restart': return best(mine.filter((m) => m.ch === 3 && m.D.fx.some((e) => e.ch === 1 && e.t === 'chap')), () => 4); case 'perish': return -val(c);
      case 'dil': { const f = (L) => L.reduce((s, y) => s + V(y, c, x), 0); return Math.min(f(op.a), f(op.b)) + 2; }
      case 'osac': return opps.length ? Math.min(...opps.map(val)) * (op.n || 1) + 2 : 0; case 'odc': return 6 * Math.min(op.n || 1, G.P[o].h.length);
      case 'copy': return (best([...mine, ...opps].filter((t) => t !== c && t.up), (t) => t.D.atk) - c.D.atk) / 90; case 'copyA': return (best((op.side === 'opp' ? opps : [...mine, ...opps]).filter((t) => t !== c && t.up), (t) => G.atk(t)) - (c.z === 'm' ? G.atk(c) : 0)) / 100;
      case 'forge': return 6; case 'copyS': return best(G.spellPool(p, c), (y) => y.D.fx[0].ops.reduce((s, z) => s + V(z, c, x), 0));
      case 'wanted': return (op.who === 'to' || op.who === 'summoned' || op.who === 'atker' ? 3 : 0.7) * (op.n || 1) * (op.who === 'mine' ? mine.length : 1);
      case 'wash': return (op.n * G.btySum(p)) / 200; case 'dmgB': return V({ op: 'dmg', n: Math.min(1000, op.n * G.btySum(p)) }); case 'defect': return G.phase === 'm1' && canHit && best(mine.filter((m) => m !== c), mv) > c.D.atk ? 9 : -6;
      case 'clash': return 0.45 * op.a.reduce((s, y) => s + V(y, c, x), 0) + 0.55 * op.b.reduce((s, y) => s + V(y, c, x), 0); case 'peek': return 2; case 'both': return 1; case 'recyc': return 1; case 'dmgAtk': return 6;
      case 'sin': return 4 * (op.n || 1); case 'dmgSin': return V({ op: 'dmg', n: Math.min(1000, op.n * G.P[o].sin) }); case 'absolve': return -1.5 * Math.min(op.n, G.P[o].sin);
      case 'rot': return op.who === 'mine' ? 3 * mine.filter((m) => m.D.tarot).length : 5; case 'fate': return 4; case 'scry': return 2;
      case 'mel': return 3 * op.n; case 'climax': return V({ op: 'dmg', n: Math.min(1000, op.n * G.P[p].mel.l) }) - G.P[p].mel.l;
      case 'exile': return 2; case 'send': return 4; case 'horn': return 4 + Math.min(3, G.sel(p, 'me', 'x', op.f).length) * 2; case 'loot': return 8;
      case 'evo': { const m = op.who === 't' ? G.whoTargets(op, p, c) : [c]; return Math.max(-2, ...m.map((y) => (Math.max(0, ...G.evoPool(y, p, op.n).map((z) => z.D.atk)) - y.D.atk) / 100 + 4)); }
      case 'flipF': { const T = op.who === 'self' ? [c] : op.who === 't' ? G.whoTargets(op, p, c) : G.sel(p, 'me', 'm', { du: 1, up: 1 }); const gain = (y) => ((y.dk ? -1 : 1) * (y.D.dk[0] - y.D.atk)) / 100, atkT = G.phase === 'm1' && G.tp === p && G.turn > 1; const L = T.map((y) => (y.pos === 'a' && atkT ? gain(y) : -gain(y) * 0.4) + (y.dk ? 0 : 2)); return op.who === 't' ? Math.max(0, ...L) : L.reduce((s, y) => s + y, 0); }
      case 'step': { const T = mine.filter((m) => m.up && m.D.pc === 'P'); return op.who === 't' ? best(T, (t) => (t.stp + op.n >= 3 ? 17 : 5 * op.n)) : T.reduce((s, t) => s + (t.stp + 1 >= 3 ? 15 : 5), 0) + (T.length ? 0 : 1); }
      case 'slide': { const T = mine.filter((m) => m.up); return T.length ? Math.max(...T.map((t) => { const a = seat(t, t.i); return Math.max(...[0, 1, 2, 3, 4].filter((i) => !G.P[p].m[i]).map((i) => seat(t, i) - a), 0); })) * 1.5 : 0; }
      case 'rice': return 3; case 'lose': return -op.n / 130; case 'sacAll': return -mine.filter((m) => m.D.deck === 'cv' && m.D.pc !== 'K').reduce((s, m) => s + val(m), 0);
      case 'dice': { const f = (L) => L.reduce((s, y) => s + V(y, c, x), 0); return (2 * f(op.a) + 3 * f(op.b) + f(op.c)) / 6; } case 'guess': return 4 * op.n; case 'redraw': return G.P[p].h.length < 3 ? 0 : -1;
      case 'trade': { const T = opps.filter((t) => !G.has(t, 'notgt')); return T.length && mine.length ? best(T, val) - Math.min(...mine.map(val)) : 0; }
      case 'sing': return opps.length > mine.length ? V({ op: 'dmg', n: op.n }) : opps.length < mine.length ? op.m / 220 : 8; case 'lang': return 6; case 'fetch': return 8; case 'rndm': return opps.length ? opps.reduce((s, t) => s + val(t), 0) / opps.length : 0;
      case 'among': return op.L.map((a) => a.reduce((s, y) => s + V(y, c, x), 0)).sort((a, b) => b - a).slice(0, op.n).reduce((a, b) => a + b, 0);
      case 'dusk': { if (!G.sky) return 0; const n = op.w === 'x' ? 1 - G.sky.n : op.w === 'n' ? 1 : 0, w = mine.filter((m) => m.D.race === 'Ma Sói').length, d = mine.filter((m) => m.D.race === 'Dân Làng').length; return n === G.sky.n ? 0.5 : (n ? w * 4 - d * 2 : d * 2 - w * 4) + 1; }
      case 'hang': { const L = opps.filter((t) => !G.has(t, 'notgt')).map(val).sort((a, b) => b - a); return L[Math.min(1, L.length - 1)] || 0; }
      case 'bind': return best(opps, val) / 3; case 'spy': return 2;
      case 'haunt': return 8; case 'foist': return 10; case 'grow': return -3; case 'stance': { const f = (t) => opps.filter((y) => y.up && BEAT[t] === G.th(y)).length - opps.filter((y) => y.up && BEAT[G.th(y)] === t).length; return Math.max(...[1, 2, 3].map(f)) > f(G.th(c)) ? 4 : 0; }
      case 'brawl': { let v = 0; for (const a of mine) for (const b of opps) if (a.up && b.up && !G.has(b, 'notgt')) { const [x1, y1] = G.edge(a, b); if (G.atk(a) + x1 > G.atk(b) + y1) v = Math.max(v, val(b)); } return v; }
      case 'lastone': return opps.reduce((s, t) => s + val(t), 0) - best(opps, val) - mine.reduce((s, t) => s + val(t), 0) + best(mine, val);
      case 'refuel': return mine.filter((m) => m.D.air && !m.fuel).length * 7 + 1;
      case 'extraNS': return G.P[p].h.some((h) => h.D.kind === 'M' && h.D.lv <= 4) ? 4 : -4;
      case 'lock': return opps.length ? 5 + oMax / 400 : 0; case 'silence': return 3; case 'noAtk': return canHit ? -pot / 3 : 0;
      case 'when': return G.cond(op.c, p, c) ? op.a.reduce((s, y) => s + V(y, c, x), 0) : 0;
      case 'one': return Math.max(op.a.reduce((s, y) => s + V(y, c, x), 0), op.b.reduce((s, y) => s + V(y, c, x), 0));
      case 'coin': return (op.a.reduce((s, y) => s + V(y, c, x), 0) + op.b.reduce((s, y) => s + V(y, c, x), 0)) / 2;
    }
    return 0;
  };
  const fxVal = (c, i, x) => {
    const e = c.D.fx[i];
    if (!e) { // trang bị / duy trì / môi trường không có hiệu ứng kích hoạt
      if (c.D.sub === 'equip') return mine.some((m) => m.up && m.pos === 'a') ? 6 : 0;
      if (c.D.sub === 'field' && G.P[p].f?.up) return -1; return 7;
    }
    let v = e.ops.reduce((s, y) => s + V(y, c, x), 0);
    if (e.lp) v -= e.lp / (G.P[p].lp > 4500 ? 350 : 130); if (e.disc) v -= 5 * e.disc; if (e.banG) v -= e.banG; if (e.bty) v -= 1.2 * e.bty;
    if (e.trib) v -= G.tribs(c, e, p).map(val).sort((a, b) => a - b).slice(0, e.trib).reduce((a, b) => a + Math.max(1, b), 0);
    if (e.self === 'trib') v -= val(c); if (e.self === 'gy') v -= 4; if (e.self === 'disc') v -= 4;
    if (e.noAtk && canHit) v -= pot / 3;
    return v;
  };
  const argmax = (L, f) => { let b = -1e9, k = 0; L.forEach((x, i) => { const v = f(x, i) + rnd() * 0.5; if (v > b) { b = v; k = i; } }); return [k, b]; };
  if (q.k === 'sel') {
    const C = q.cards.map((x) => G.cards[x.u - 1]), low = q.hint === 'cost' || q.hint === 'mat';
    if (q.hint === 'scry') { const mineD = C[0].own === p; return C.map((c, i) => i).filter((i) => (mineD ? C[i].D.kind === 'M' && C[i].D.lv > 6 : C[i].D.kind === 'M' && C[i].D.atk >= 1700)); }
    const s = C.map((c, i) => [i, (low ? -1 : 1) * (val(c) + (low && c.z === 'g' ? -20 : 0) + (low && c.D.boss ? 10 : 0)) + rnd()]).sort((a, b) => b[1] - a[1]);
    return s.slice(0, Math.max(q.min, Math.min(1, q.max))).map((x) => x[0]);
  }
  if (q.k === 'slot') { const c = G.cards[q.su - 1], [k] = argmax(q.slots, (i) => seat(c, i)); return [k]; }
  if (q.k === 'opt') {
    if (q.posq) { const c = G.cards[q.su - 1]; return [c.D.atk >= 1400 && (G.tp === p && G.phase === 'm1' || c.D.atk > oMax) ? 0 : c.D.def >= 1000 || c.D.atk < 1000 ? 1 : 0]; }
    if (q.yes) { const c = G.cards[q.su - 1]; return [fxVal(c, q.fx, { card: c }) > 0 ? 0 : 1]; }
    if (q.re) { const a = G.cards[q.su - 1]; const [k, b] = argmax(q.re, (u) => (u ? mv(a) - (G.cards[u - 1].pos === 'a' ? mv(G.cards[u - 1]) : G.def(G.cards[u - 1])) : 9999)); return [b > 0 ? k : q.n - 1]; }
    if (q.opts[0] === 'Quái' && q.opts[2] === 'Bẫy') return [0];
    if (q.sg) return [G.P[o].lp <= 800 || G.P[p].lp > 6000 ? 0 : 1]; if (q.lg) return [opps.length ? 2 : 1]; if (q.am) { const c = G.cards[q.su - 1], e = c.D.fx.find((y) => y.ops?.some((z) => z.op === 'among')), L = e.ops.find((z) => z.op === 'among').L; return [argmax(q.am, (j) => L[j].reduce((s, y) => s + V(y, c, {}), 0))[0]]; }
    if (q.th) { const [k] = argmax(q.th, (t) => opps.filter((y) => y.up && BEAT[t] === G.th(y)).length - opps.filter((y) => y.up && BEAT[G.th(y)] === t).length); return [k]; }
    if (q.dl && G.dl) { const f = (L) => L.reduce((s, y) => s + (y.op === 'draw' ? 8 * y.n : y.op === 'dmg' ? y.n / 110 + (G.P[p].lp <= y.n ? 200 : 0) : y.op === 'heal' ? y.n / 220 : y.op === 'osac' ? (mine.length ? Math.min(...mine.map(val)) : 0) * y.n : y.op === 'odc' ? 6 * Math.min(y.n, G.P[p].h.length) : y.op === 'dest' ? (y.z === 's' ? 9 * Math.min(y.n, G.sel(p, 'me', 's', {}).length) : best(mine, val)) : 7), 0); return [f(G.dl.o.a) <= f(G.dl.o.b) ? 0 : 1]; }
    return [Math.floor(rnd() * q.n)];
  }
  if (q.k === 'chain') {
    const x = q.on ? { card: G.cards[q.on - 1] } : {};
    const [k, b] = argmax(q.cards, (cc, i) => fxVal(G.cards[cc.u - 1], q.fxs[i], x) - (G.battle && G.battle.a.ctl !== p ? (mv(G.battle.a) < 1300 && G.P[p].lp > 4500 ? 6 : 0) : 0));
    return b > 5 ? [k] : [];
  }
  if (q.k === 'battle') {
    const [k, b] = argmax(q.atks, (a) => {
      const A = G.cards[a.a - 1], v = mv(A); if (!a.d && !a.t) return v / 50 + (G.P[o].lp <= v ? 1000 : 0);
      const T = G.cards[a.t - 1]; if (!T.up) return v >= 1500 ? 6 : v >= 1000 && mv(A) > 0 ? 0.5 : -2;
      const D = (T.pos === 'a' ? G.atk(T) : G.def(T)) + (a.y || 0) - (a.x || 0); if (G.given(T)) return -10;
      return v > D ? 8 + val(T) - v / 400 + (T.pos === 'a' ? (v - D) / 100 : 0) : v === D && T.pos === 'a' ? (val(T) - val(A)) : -10;
    });
    return [b > 0 || !q.stop ? k : q.n - 1];
  }
  // idle
  const note = (c) => { const m = G.P[p].mel, n = c?.D.nt; return !n || c.up && c.z !== 'h' ? 0 : m.l && (n > m.n || (m.n === 7 && n === 1)) ? 3 + (7 - n + m.n) / 3 : m.l >= 2 ? -3 : (4 - n) / 2; }; // đánh nốt thấp trước, nốt cao sau
  const [k] = argmax(q.acts, (a) => {
    const c = a.u ? G.cards[a.u - 1] : null, nb = a.k === 'ns' || a.k === 'act' ? note(c) : 0;
    switch (a.k) {
      case 'end': return 0;
      case 'battle': return 1.2;
      case 'act': { const v = fxVal(c, a.i, {}); return v > 2 ? Math.max(0.3, v + 3 + nb) : -5; }
      case 'ns': { if (c.D.cur) return -4; if (a.tr) { const T = mine.map((m) => mv(m)).sort((x, y) => x - y).slice(0, a.tr).reduce((s, y) => s + y, 0); return (c.D.atk - T * 0.7) / 100; } if (c.D.fx.some((e) => e.t === 'flip')) return 1; if (c.D.atk < oMax && c.D.def > c.D.atk && !c.D.fx.some((e) => e.t === 'sum' || e.t === 'nsum')) return 1; return 5 + c.D.atk / 300 + (c.D.fx.some((e) => e.t === 'sum' || e.t === 'nsum') ? 3 : 0) + nb; }
      case 'set': return a.tr ? -5 : c.D.fx.some((e) => e.t === 'flip') ? 7 : c.D.atk < oMax ? 4 + c.D.def / 1000 : 0.5;
      case 'sst': return c.D.kind === 'T' ? 4 : c.D.sub === 'quick' && G.phase === 'm2' ? 1 : -5;
      case 'pos': { const at = G.atk(c); if (c.pos === 'd') return at >= 1000 && at > oMax ? 5 : -5; return at < oMax && G.def(c) > at || (at < 1000 && opps.length) ? (G.phase === 'm2' || !G.attackers(p).includes(c) ? 3 : -1) : -5; }
      case 'flip': return c.D.fx.some((e) => e.t === 'flip') ? 6 : c.D.atk > oMax ? 4 : -3;
    }
    return -9;
  });
  return [k];
}
export function lcg(s) { return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
