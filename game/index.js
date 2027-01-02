// Gom toàn bộ lá bài, gán mã, và dựng danh sách từng bộ.
import oly from './cards/oly.js'; import tc from './cards/tc.js'; import lh from './cards/lh.js'; import bq from './cards/bq.js'; import th from './cards/th.js';
import dv from './cards/dv.js'; import vm from './cards/vm.js'; import tt from './cards/tt.js'; import pm from './cards/pm.js'; import mv from './cards/mv.js';
import rg from './cards/rg.js'; import pr from './cards/pr.js'; import ht from './cards/ht.js'; import ct from './cards/ct.js';
import { kl, vl, vh, tg, bt, dt, ta, nv, pt } from './cards/gop1.js'; import { cv, ms, dn, vd, qs, lp, ck } from './cards/gop2.js';
import common, { RIVALS, RIVAL_FX } from './cards/common.js';
import { COMMON, GRAND, STRIKE, looks } from './cards/decks.js';
import { cardText, KIND } from './dsl.js';

export const SETS = [oly, tc, lh, bq, th, dv, vm, tt, pm, mv, rg, pr, ht, ct, kl, vl, vh, tg, bt, dt, ta, nv, pt, cv, ms, dn, vd, qs, lp, ck];
export const CARDS = {};
const byName = {};

// {a:1} trong định nghĩa nghĩa là "thuộc bộ này"
function resolve(o, key) {
  if (Array.isArray(o)) return o.map((x) => resolve(x, key));
  if (o && typeof o === 'object') {
    const r = {};
    for (const [k, v] of Object.entries(o)) { if (k === 'a' && v === 1) r.deck = key; else r[k] = resolve(v, key); }
    return r;
  }
  return o;
}
function tokens(card) {
  let n = 0;
  const walk = (o) => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      if (o.op === 'tok') {
        const id = `k-${card.deck}-${o.k.name}`;
        CARDS[id] ??= { id, deck: card.deck, kind: 'M', sub: 'token', fx: [], ...o.k };
        o.id = id; n++;
      }
      Object.values(o).forEach(walk);
    }
  };
  walk(card.fx);
  return n;
}
for (const s of [...SETS, common]) {
  const add = (d, pre) => (d0, i) => {
    const c = resolve(d0, s.key);
    if (c.vs) c.fx.push({ t: 'ign', ops: [{ op: 'stance' }] }); // mọi Võ Sư đều đổi được thế
    c.id = `${s.key}${pre}${String(i + 1).padStart(2, '0')}`; c.deck = s.key;
    if (byName[c.name]) throw new Error('Trùng tên lá: ' + c.name);
    byName[c.name] = c; CARDS[c.id] = c; tokens(c);
    return c.id;
  };
  s.mainIds = s.main.map(add(s, ''));
  s.extraIds = s.extra.map(add(s, 'x'));
}
export const DECKLIST = {};
for (const s of SETS) {
  const main = [...s.mainIds];
  for (const [nm, n] of Object.entries(COMMON[s.key])) {
    if (!byName[nm] || byName[nm].deck !== 'c') throw new Error('Không có lá chung: ' + nm);
    for (let i = 0; i < n; i++) main.push(byName[nm].id);
  }
  DECKLIST[s.key] = { main, extra: s.extraIds };
}
for (const s of [...SETS, common]) { // gán kiểu đánh theo thứ tự quái
  const [m, x, k = ''] = STRIKE[s.key], put = (L, t) => { if (L.length !== t.length) throw new Error(`Kiểu đánh bộ ${s.key}: ${t.length} ký hiệu cho ${L.length} quái`); L.forEach((c, i) => { c.hk = t[i]; }); };
  put(s.mainIds.map((i) => CARDS[i]).filter((c) => c.kind === 'M'), m); put(s.extraIds.map((i) => CARDS[i]), x); put(Object.values(CARDS).filter((c) => c.sub === 'token' && c.deck === s.key), k);
}
for (const n of Object.keys(GRAND)) if (!byName[n]) throw new Error('Cảnh lớn sai tên lá: ' + n);
export const nameToId = (n) => byName[n]?.id;
/** Các cặp oan gia, đổi tên lá thành mã lá. */
export const FEUDS = RIVALS.map(([a, b, fx, qa, qb, why]) => { if (!byName[a] || !byName[b] || !RIVAL_FX[fx]) throw new Error('Oan gia sai: ' + a + ' / ' + b); return { a: byName[a].id, b: byName[b].id, fx, qa, qb, why }; });

export function publicCards() {
  const cards = {};
  for (const c of Object.values(CARDS)) {
    const tx = cardText(c);
    cards[c.id] = { n: c.name, ic: c.icon, dk: c.deck, k: c.kind, sb: c.sub, kd: KIND(c), tx, fm: tx.map };
    if (c.kind === 'M') Object.assign(cards[c.id], { hk: c.hk, at: c.attr, rc: c.race, lv: c.lv, a: c.atk, d: c.def });
    const lk = looks(c); if (lk) cards[c.id].v = lk;
    if (c.bk) cards[c.id].bk = c.bk; if (c.tp) cards[c.id].tp = c.tp;
    if (c.form) cards[c.id].form = c.form;
    if (c.dk) cards[c.id].dr = c.dk; // chỉ số mặt tối
    if (c.story) cards[c.id].st3 = 1; if (c.tarot) cards[c.id].tar = 1; if (c.nt) cards[c.id].nt = c.nt; if (c.wt) cards[c.id].wt = c.wt; if (c.pc) cards[c.id].pc = c.pc;
    if (c.vs) cards[c.id].vs = 1; if (c.air) cards[c.id].air = 1; if (c.dive) cards[c.id].dive = 1; if (c.cur) cards[c.id].cur = 1;
    if (c.boss) cards[c.id].boss = 1;
    if (c.tag || c.tag2) cards[c.id].tg = c.tag2 ? c.tag2.join('/') : c.tag;
    if (c.cn) cards[c.id].cn = c.cn;
  }
  const decks = [...SETS, common].map((s) => ({ key: s.key, name: s.name, boss: byName[s.boss]?.id, motif: s.motif, hue: s.hue, desc: s.desc, style: s.style, main: DECKLIST[s.key]?.main, extra: s.extraIds }));
  return { cards, decks, feuds: FEUDS, feudFx: RIVAL_FX };
}
