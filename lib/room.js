// Luồng phòng chơi: tạo phòng → chọn bộ bài → đấu → đấu lại.
import { randomBytes, randomInt } from 'node:crypto';
import { Duel, ENGINE } from '../game/engine.js';
import { DECKLIST } from '../game/index.js';
import { makeView } from '../game/view.js';

export const AWAY = 13000; // quá 13 giây không có tín hiệu thì coi như đã out
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const EMOTES = 8;
export class Fail extends Error { constructor(code, status = 400) { super(code); this.code = code; this.status = status; } }

const cache = (globalThis.__ntDuels ??= new Map()); // giữ trận trong bộ nhớ để khỏi dựng lại mỗi lần
function replay(code, R) {
  const c = cache.get(code);
  if (c && c.seed === R.seed && c.n === R.inputs.length) return c.G;
  const G = new Duel({ decks: R.pl.map((p) => p.deck), seed: R.seed, first: R.first });
  for (const [p, ...a] of R.inputs) if (!G.answer(p, a)) throw new Fail('stale', 409);
  return G;
}
function remember(code, R, G) { cache.delete(code); cache.set(code, { seed: R.seed, n: R.inputs.length, G }); if (cache.size > 60) cache.delete(cache.keys().next().value); }

/** Người đã tắt hỏi phản ứng thì tự động bỏ qua. */
function autoPass(R, G) { while (G.req && G.req.k === 'chain' && R.pl[G.req.p].auto) { const p = G.req.p; G.answer(p, []); R.inputs.push([p]); } }

function viewOf(R, G, me) {
  const base = { phase: R.phase, me, pl: R.pl.map((p, i) => (p ? { n: p.n, deck: R.phase === 'lobby' && i !== me ? undefined : p.deck, ready: !!p.ready, auto: i === me ? !!p.auto : undefined } : null)), score: R.score, note: R.note, games: R.games };
  if (G && R.phase !== 'lobby') base.G = makeView(G, me);
  return base;
}
const clean = (s) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) || 'Vô danh';
const okDeck = (d) => (Object.hasOwn(DECKLIST, d) ? d : null);

async function save(db, code, v, R, G, extra = {}) {
  const nv = (+v || 0) + 1;
  const ok = await db.cas(code, v ?? '', { v: nv, room: JSON.stringify(R), w0: JSON.stringify(viewOf(R, G, 0)), w1: JSON.stringify(viewOf(R, G, 1)), ...extra });
  if (!ok) { cache.delete(code); return 0; }
  if (G) remember(code, R, G);
  return nv;
}
const online = (t, now) => now - (+t || 0) < AWAY;

export async function handle(db, body, now = Date.now()) {
  const a = body?.a;
  if (a === 'create') {
    const token = '0' + randomBytes(12).toString('hex');
    for (let k = 0; k < 6; k++) {
      const code = Array.from({ length: 5 }, () => ABC[randomInt(ABC.length)]).join('');
      const R = { phase: 'lobby', pl: [{ n: clean(body.n), deck: null, ready: false }, null], score: [0, 0], games: 0, inputs: [] };
      if (await save(db, code, '', R, null, { t0: token, p0: now })) return { code, token, seat: 0 };
    }
    throw new Fail('busy', 503);
  }
  const code = String(body?.c || '').toUpperCase();
  if (!/^[A-Z2-9]{5}$/.test(code)) throw new Fail('noroom', 404);

  if (a === 'join') {
    for (let k = 0; k < 4; k++) {
      const [v, room, t1] = await db.get(code, ['v', 'room', 't1']);
      if (!v) throw new Fail('noroom', 404);
      if (t1) throw new Fail('full', 409);
      const token = '1' + randomBytes(12).toString('hex'), R = JSON.parse(room);
      R.pl[1] = { n: clean(body.n), deck: null, ready: false };
      if (await save(db, code, v, R, null, { t1: token, p1: now })) return { code, token, seat: 1 };
    }
    throw new Fail('busy', 503);
  }

  const token = String(body?.t || ''), me = token[0] === '1' ? 1 : 0;
  const [v0, t0, t1, p0, p1, em] = await db.get(code, ['v', 't0', 't1', 'p0', 'p1', 'em']);
  if (!v0) throw new Fail('noroom', 404);
  if (!token || (me ? t1 : t0) !== token) throw new Fail('auth', 403);
  const seen = [p0, p1];

  if (a === 'poll') {
    if (body.hb) { await db.set(code, { ['p' + me]: now }); seen[me] = now; }
    const out = { v: +v0, on: [0, 1].map((i) => i === me || online(seen[i], now)) };
    if (em) out.em = JSON.parse(em);
    if (+body.v !== +v0) { const [w] = await db.get(code, ['w' + me]); out.w = JSON.parse(w); }
    return out;
  }
  if (a === 'emote') {
    const e = +body.e, old = em ? JSON.parse(em) : null;
    if (!Number.isInteger(e) || e < 0 || e >= EMOTES) throw new Fail('bad');
    if (old && old.p === me && now - old.t < 1200) return { ok: 1 };
    const n = { s: (old?.s || 0) + 1, p: me, e, t: now };
    await db.set(code, { em: JSON.stringify(n) }); return { em: n };
  }

  for (let k = 0; k < 4; k++) {
    const [v, room] = await db.get(code, ['v', 'room']);
    const R = JSON.parse(room), P = R.pl[me]; let G = null;
    delete R.note;
    if (a === 'deck' || a === 'ready') {
      if (R.phase !== 'lobby') throw new Fail('state', 409);
      if (a === 'deck') { P.deck = okDeck(body.d); P.ready = false; }
      else {
        if (!P.deck) throw new Fail('nodeck');
        P.ready = !!body.r;
        if (R.pl.every((p) => p?.ready)) {
          R.phase = 'duel'; R.eng = ENGINE; R.seed = randomInt(2 ** 32); R.inputs = [];
          R.first = R.games ? 1 - R.first : randomInt(2); // ván đầu ngẫu nhiên, các ván sau đổi lượt
          for (const p of R.pl) p.ready = false;
          G = new Duel({ decks: R.pl.map((p) => p.deck), seed: R.seed, first: R.first }); autoPass(R, G);
        }
      }
    } else if (a === 'again') {
      if (R.phase !== 'over') throw new Fail('state', 409);
      R.phase = 'lobby'; for (const p of R.pl) p.ready = false;
    } else if (a === 'auto' || a === 'act' || a === 'surrender') {
      if (R.phase !== 'duel') throw new Fail('state', 409);
      let bad = R.eng !== ENGINE;
      if (!bad) try { G = replay(code, R); } catch (e) { if (!(e instanceof Fail)) throw e; bad = true; }
      if (bad) { // game đã được cập nhật luật giữa chừng, không dựng lại trận cũ được
        R.phase = 'lobby'; R.note = 'updated'; R.inputs = []; for (const p of R.pl) p.ready = false; G = null;
      } else if (a === 'auto') { P.auto = !!body.r; autoPass(R, G); }
      else if (a === 'surrender') { G.surrender(me); }
      else {
        if (!online(seen[1 - me], now)) throw new Fail('paused', 409);
        if (body.s !== G.steps) throw new Fail('late', 409);
        if (!G.answer(me, body.i)) throw new Fail('illegal');
        R.inputs.push([me, ...body.i]); autoPass(R, G);
      }
      if (G?.over) { R.phase = 'over'; R.score[G.over.w]++; R.games++; }
    } else throw new Fail('bad');
    const nv = await save(db, code, v, R, G, { ['p' + me]: now });
    if (nv) { seen[me] = now; return { v: nv, on: [0, 1].map((i) => online(seen[i], now)), w: viewOf(R, G, me) }; }
  }
  throw new Fail('busy', 503);
}
