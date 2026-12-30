// Luồng phòng chơi: tạo phòng → chọn bộ bài → đấu → đấu lại.
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { Duel, ENGINE } from '../game/engine.js';
import { DECKLIST } from '../game/index.js';
import { makeView, matchLog } from '../game/view.js';

export const AWAY = 13000; // quá 13 giây không có tín hiệu thì coi như đã out
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const EMOTES = 20, VIP_EMOTES = 4; // 8 emoji và 12 câu khiêu khích; Thần Bài có thêm 4 câu riêng
/** Danh hiệu Thần Bài: chỉ là hình thức, KHÔNG đụng tới xáo bài, luật hay thắng thua. key do vipKey(mật mã) tạo ra. */
export const VIP = { name: 'hieu', key: '9d0fc07298c6a8947cc992363e6e53cea10a668b0e313df185cfb53e460f3ce0' };
const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').trim().toLowerCase();
/** Bộ gõ tiếng Việt hay tự đổi W thành Ư, AA thành Â, số thành dấu thanh. Nên chỉ so phần chữ cái: bỏ dấu, bỏ số và ký hiệu, coi W như U, chữ lặp tính một. */
const fold = (k) => plain(k).toUpperCase().replace(/W/g, 'U').replace(/[^A-Z]/g, '').replace(/(.)\1+/g, '$1');
export const vipKey = (k) => createHash('sha256').update(fold(k)).digest('hex');
export const isVip = (n, k) => plain(n) === VIP.name && typeof k === 'string' && k.length < 60 && vipKey(k) === VIP.key;
/** Người tên đúng mà nhập sai mật mã thì báo ngay, đừng lặng lẽ cho vào như người thường. */
const seat = (b) => { const vip = isVip(b.n, b.vk); if (!vip && b.vk && plain(b.n) === VIP.name) throw new Fail('vk', 403); return { n: clean(b.n), vip: vip ? 1 : undefined, deck: null, ready: false }; };
export const BANS = 2; // chế độ thường: mỗi người cấm 2 bộ, lần lượt từng bộ một
export const SIX = 'six', POOL = 6; // chế độ bốc 6: game bốc ngẫu nhiên 6 bộ, mỗi người cấm 2, còn đúng 2 bộ thì chọn
export const CHAT_LEN = 200, CHAT_KEEP = 60; // độ dài một tin, số tin giữ lại của mỗi người
export class Fail extends Error { constructor(code, status = 400) { super(code); this.code = code; this.status = status; } }

const cache = (globalThis.__ntDuels ??= new Map()); // giữ trận trong bộ nhớ để khỏi dựng lại mỗi lần
/** take: lấy trận ra khỏi bộ nhớ tạm để sửa. Chỉ khi lưu xong mới cất lại, nên lưu hỏng thì lần sau dựng lại từ dữ liệu gốc. */
function replay(code, R, take) {
  const c = cache.get(code); if (take) cache.delete(code);
  if (c && c.seed === R.seed && c.n === R.inputs.length) return c.G;
  const G = new Duel({ decks: R.pl.map((p) => p.deck), seed: R.seed, first: R.first });
  for (const [p, ...a] of R.inputs) if (!G.answer(p, a)) throw new Fail('stale', 409);
  return G;
}
function remember(code, R, G) { cache.delete(code); cache.set(code, { seed: R.seed, n: R.inputs.length, G }); if (cache.size > 60) cache.delete(cache.keys().next().value); }

/** Người đã tắt hỏi phản ứng thì tự động bỏ qua. */
function autoPass(R, G) { while (G.req && G.req.k === 'chain' && R.pl[G.req.p].auto) { const p = G.req.p; G.answer(p, []); R.inputs.push([p]); } }

function viewOf(R, G, me) {
  const hide = R.phase === 'lobby' || R.phase === 'ban' || R.phase === 'pick';
  const base = { phase: R.phase, me, bans: R.bans ?? 0, bl: R.bl || [], pool: R.pool, bt: R.phase === 'ban' ? banTurn(R) : undefined, pk: R.phase === 'pick' ? picker(R) : undefined, two: R.phase === 'pick' || (R.fix && hide) ? left(R) : undefined, pl: R.pl.map((p, i) => (p ? { n: p.n, vip: p.vip ? 1 : undefined, deck: hide && i !== me && !R.fix ? undefined : p.deck, ready: !!p.ready, auto: i === me ? !!p.auto : undefined } : null)), score: R.score, note: R.note === 'autoon' && R.noteFor !== me ? undefined : R.note, games: R.games };
  if (G && !hide) base.G = makeView(G, me);
  return base;
}
const clean = (s) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) || 'Vô danh';
/** Bộ bài đã bị một trong hai người cấm ở ván này. */
const banned = (R, d) => !!d && !!R.bans && (R.bl || []).some((x) => x[1] === d);
/** Ai đang tới lượt cấm: luân phiên, bắt đầu từ R.bf. */
const banTurn = (R) => ((R.bl || []).length % 2 ? 1 - (R.bf ?? 0) : R.bf ?? 0);
/** Bắt đầu lượt cấm mới; phòng không dùng luật cấm thì vào thẳng phần chọn bộ. */
function newRound(R, swap) { for (const p of R.pl) if (p) { p.ready = false; delete p.ban; if (R.fix) p.deck = null; } delete R.fix; delete R.pool; R.bl = []; R.bans = R.bans === SIX || R.bans === 'all' ? SIX : R.bans ? BANS : 0; if (R.pl[1]) R.bf = R.bf === undefined ? randomInt(2) : swap ? 1 - R.bf : R.bf; R.phase = R.bans && R.pl[1] ? 'ban' : 'lobby'; if (R.bans === SIX && R.pl[1]) R.pool = draft(); }
/** Bốc ngẫu nhiên 6 bộ khác nhau. */
function draft() { const L = Object.keys(DECKLIST); return Array.from({ length: POOL }, () => L.splice(randomInt(L.length), 1)[0]); }
/** Các bộ chưa bị cấm. */
const left = (R) => (R.pool || Object.keys(DECKLIST)).filter((d) => !banned(R, d));
/** Bốc 6: người KHÔNG cấm lượt cuối được chọn trước 1 trong 2 bộ còn lại. */
const picker = (R) => 1 - R.bl[R.bl.length - 1][0];
const okDeck = (d) => (typeof d === 'string' && Object.hasOwn(DECKLIST, d) ? d : null);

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
      const R = { phase: 'lobby', pl: [seat(body), null], bans: BANS, bl: [], score: [0, 0], games: 0, inputs: [] };
      if (await save(db, code, '', R, null, { t0: token, p0: now })) return { code, token, seat: 0, vip: R.pl[0].vip };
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
      R.pl[1] = seat(body); newRound(R);
      if (await save(db, code, v, R, null, { t1: token, p1: now })) return { code, token, seat: 1, vip: R.pl[1].vip };
    }
    throw new Fail('busy', 503);
  }

  const token = String(body?.t || ''), me = token[0] === '1' ? 1 : 0;
  const [v0, t0, t1, p0, p1, em, c0, c1] = await db.get(code, ['v', 't0', 't1', 'p0', 'p1', 'em', 'cn0', 'cn1']);
  if (!v0) throw new Fail('noroom', 404);
  if (!token || (me ? t1 : t0) !== token) throw new Fail('auth', 403);
  const seen = [p0, p1];

  if (a === 'poll') {
    if (body.hb) { await db.set(code, { ['p' + me]: now }); seen[me] = now; }
    const out = { v: +v0, on: [0, 1].map((i) => i === me || online(seen[i], now)) };
    if (em) out.em = JSON.parse(em);
    // chat: chỉ đọc nội dung khi người hỏi còn thiếu tin
    const cn = [+c0 || 0, +c1 || 0], has = [0, 1].map((i) => (Array.isArray(body.cn) ? +body.cn[i] || 0 : 0));
    if (cn.some((n, i) => n > has[i])) { const B = await db.get(code, ['ch0', 'ch1']); out.ch = B.flatMap((s, p) => (s ? JSON.parse(s) : []).filter((m) => m.i > has[p]).map((m) => ({ ...m, p }))).sort((x, y) => x.t - y.t); }
    if (+body.v !== +v0) { const [w] = await db.get(code, ['w' + me]); out.w = JSON.parse(w); }
    return out;
  }
  if (a === 'emote') {
    const e = +body.e, old = em ? JSON.parse(em) : null;
    if (!Number.isInteger(e) || e < 0 || e >= EMOTES + VIP_EMOTES) throw new Fail('bad');
    if (e >= EMOTES) { const [room] = await db.get(code, ['room']); if (!JSON.parse(room).pl[me]?.vip) throw new Fail('bad'); }
    if (old && old.p === me && now - old.t < 1200) return { ok: 1 };
    const n = { s: (old?.s || 0) + 1, p: me, e, t: now };
    await db.set(code, { em: JSON.stringify(n) }); return { em: n };
  }

  if (a === 'chat') { // mỗi người chỉ ghi vào ngăn của mình, nên hai người gửi cùng lúc không đè tin nhau
    const x = [...(typeof body.x === 'string' ? body.x : '').replace(/[\u0000-\u001f\u007f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, CHAT_LEN).join('').trim(), k = String(body.k || '').slice(0, 24); if (!x) throw new Fail('bad');
    const [s] = await db.get(code, ['ch' + me]), L = s ? JSON.parse(s) : [], old = k && L.find((m) => m.k === k); if (old) return { ch: [{ ...old, p: me }] }; // gửi lại vì rớt mạng: không nhân đôi
    if (L.filter((m) => now - m.t < 8000).length >= 8) throw new Fail('slow', 429);
    const m = { i: (L.at(-1)?.i || 0) + 1, t: now, x, k }; L.push(m); await db.set(code, { ['ch' + me]: JSON.stringify(L.slice(-CHAT_KEEP)), ['cn' + me]: m.i }); return { ch: [{ ...m, p: me }] };
  }

  if (a === 'log') { // nhật ký cả trận, chỉ đọc
    const [room] = await db.get(code, ['room']), R = JSON.parse(room); if (R.phase !== 'duel' && R.phase !== 'over') throw new Fail('state', 409); if (R.eng !== ENGINE) throw new Fail('old', 409);
    const G = replay(code, R); if (R.quit !== undefined && !G.over) { cache.delete(code); G.surrender(R.quit); } return { log: matchLog(G, me) };
  }

  if (a === 'vip') { // nhận danh hiệu khi đã ngồi trong phòng; chỉ sửa tấm biển tên, không đụng tới trận đang đấu
    for (let k = 0; k < 4; k++) {
      const [v, ...L] = await db.get(code, ['v', 'room', 'w0', 'w1']), [R, w0, w1] = L.map((s) => JSON.parse(s)), P = R.pl[me];
      if (!isVip(P.n, body.vk)) throw new Fail('vk', 403);
      for (const x of [R, w0, w1]) x.pl[me].vip = 1;
      if (await db.cas(code, v, { v: +v + 1, room: JSON.stringify(R), w0: JSON.stringify(w0), w1: JSON.stringify(w1) })) return { v: +v + 1, w: me ? w1 : w0 };
    }
    throw new Fail('busy', 503);
  }

  for (let k = 0; k < 4; k++) {
    const [v, room] = await db.get(code, ['v', 'room']);
    const R = JSON.parse(room), P = R.pl[me]; let G = null;
    delete R.note;
    if (R.bans === 'all' && R.phase !== 'duel' && R.phase !== 'over') { newRound(R); if (a === 'ban' || a === 'pick') { if (await save(db, code, v, R, null)) throw new Fail('state', 409); continue; } } // phòng cũ còn ở chế độ cấm tới cùng
    if (a === 'bans') { // chủ phòng chọn chế độ: 0 tắt, 2 cấm thường, 'six' bốc 6
      if (me !== 0) throw new Fail('host', 403); if (!['lobby', 'ban', 'pick'].includes(R.phase)) throw new Fail('state', 409);
      R.bans = body.n === SIX ? SIX : body.n ? BANS : 0; newRound(R);
    } else if (a === 'ban') { // cấm lần lượt và công khai: A, B, A, B
      if (R.phase !== 'ban') throw new Fail('state', 409); if (banTurn(R) !== me) throw new Fail('turn', 409);
      const d = okDeck(body.d); if (!d || (R.pool && !R.pool.includes(d))) throw new Fail('bad'); if (banned(R, d)) throw new Fail('banned', 409);
      (R.bl ||= []).push([me, d]);
      if (R.bans === SIX) { if (left(R).length <= 2) R.phase = 'pick'; }
      else if (R.bl.length >= 2 * R.bans) { R.phase = 'lobby'; for (const p of R.pl) if (banned(R, p.deck)) p.deck = null; }
    } else if (a === 'pick') { // chọn 1 trong 2 bộ cuối, người kia tự nhận bộ còn lại
      if (R.phase !== 'pick') throw new Fail('state', 409); if (picker(R) !== me) throw new Fail('turn2', 409);
      const L = left(R); if (!L.includes(body.d)) throw new Fail('bad');
      P.deck = body.d; R.pl[1 - me].deck = L.find((d) => d !== body.d); R.fix = 1; R.phase = 'lobby';
    } else if (a === 'deck' || a === 'ready') {
      if (R.phase !== 'lobby') throw new Fail('state', 409);
      if (a === 'deck' && R.fix) throw new Fail('state', 409);
      if (a === 'deck') { const d = okDeck(body.d); if (d && banned(R, d)) throw new Fail('banned', 409); P.deck = d; P.ready = false; }
      else {
        if (!P.deck) throw new Fail('nodeck');
        P.ready = !!body.r;
        if (R.pl.every((p) => p?.ready)) {
          R.phase = 'duel'; delete R.quit; R.eng = ENGINE; R.seed = randomInt(2 ** 32); R.inputs = [];
          R.first = R.games ? 1 - R.first : randomInt(2); // ván đầu ngẫu nhiên, các ván sau đổi lượt
          for (const p of R.pl) { p.ready = false; p.auto = false; }
          G = new Duel({ decks: R.pl.map((p) => p.deck), seed: R.seed, first: R.first }); autoPass(R, G);
        }
      }
    } else if (a === 'again') {
      if (R.phase !== 'over') throw new Fail('state', 409);
      newRound(R, true); // ván sau đổi người cấm trước
    } else if (a === 'auto' || a === 'act' || a === 'surrender') {
      if (R.phase !== 'duel') throw new Fail('state', 409);
      let bad = R.eng !== ENGINE;
      if (!bad) try { G = replay(code, R, true); } catch (e) { if (!(e instanceof Fail)) throw e; bad = true; }
      if (bad) { // game đã được cập nhật luật giữa chừng, không dựng lại trận cũ được
        newRound(R); R.note = 'updated'; R.inputs = []; G = null;
      } else if (a === 'auto') { P.auto = !!body.r; autoPass(R, G); }
      else if (a === 'surrender') { G.surrender(me); R.quit = me; }
      else {
        if (!online(seen[1 - me], now)) throw new Fail('paused', 409);
        if (body.s !== G.steps) throw new Fail('late', 409);
        const sets = G.req?.k === 'idle' && G.req.p === me && Array.isArray(body.i) && G.req.acts[body.i[0]]?.k === 'sst';
        if (!G.answer(me, body.i)) throw new Fail('illegal');
        if (sets && P.auto) { P.auto = false; R.note = 'autoon'; R.noteFor = me; } // vừa úp bài thì bật lại hỏi phản ứng, kẻo Bẫy bị bỏ qua
        R.inputs.push([me, ...body.i]); autoPass(R, G);
      }
      if (G?.over) { R.phase = 'over'; R.score[G.over.w]++; R.games++; }
    } else throw new Fail('bad');
    const nv = await save(db, code, v, R, G, { ['p' + me]: now });
    if (nv) { seen[me] = now; return { v: nv, on: [0, 1].map((i) => online(seen[i], now)), w: viewOf(R, G, me) }; }
  }
  throw new Fail('busy', 503);
}
