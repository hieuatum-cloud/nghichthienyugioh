// Bàn đấu: vẽ quân bài, phát lại diễn biến và nhận thao tác của người chơi.
import { back, pic, card, deck, esc, face, feud, iconPath, motifSvg, stars } from './art.js';
import { sfx } from './sfx.js';
import * as fx from './fx.js';
import { MELEE, arrive, deathGrand, deathOf, slay, spell, strike } from './strike.js';
const { motion } = fx;
import { CROWN, presence, sceneHtml, seal, versus } from './scene.js';
import { FLAG_TEXT, NOTES, PHASES, STANCE } from './text.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const ICON = {
  menu: '<svg viewBox="0 0 24 24"><path d="M3 5h18v3H3zm0 5.5h18v3H3zM3 16h18v3H3z"/></svg>',
  on: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9zm12.5-2v2.2a3.5 3.5 0 0 1 0 5.6V17a5.6 5.6 0 0 0 0-10z"/></svg>', off: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9zm12 .4 1.4-1.4 2.1 2.1L20.600 8 22 9.400 19.900 11.500 22 13.600 20.600 15l-2.100-2.100L16.400 15 15 13.600l2.100-2.100z"/></svg>',
  emo: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8.500 8a1.600 1.600 0 1 1 0 3.200 1.600 1.600 0 0 1 0-3.200zm7 0a1.600 1.600 0 1 1 0 3.200 1.600 1.600 0 0 1 0-3.200zM12 18c-2.600 0-4.600-1.500-5.400-3.800h10.800C16.600 16.500 14.600 18 12 18z"/></svg>',
};
/** Câu khiêu khích bấm nhanh; số thứ tự nối tiếp sau các emoji. */
export const TAUNTS = ['Chỉ thế thôi à?', 'Tính cả rồi.', 'Khoan, đọc lá đã!', 'Đẹp lắm!', 'Ơ kìa...', 'Đừng vội mừng.', 'Lá đó mà cũng dám đánh?', 'Trời ơi là trời!', 'Nhanh lên bạn ơi.', 'Ván sau gỡ.', 'Tha cho tôi đi.', 'Thiên mệnh thuộc về ta!'];
/** Câu riêng của Thần Bài, đánh số nối tiếp. */
export const VIP_TAUNTS = ['Bài của bạn, ta đọc hết rồi.', 'Ván này kết thúc từ lúc chia bài.', 'Đánh với Thần Bài mà không run à?', 'Cho bạn đi lại một nước đấy.'];
export const EMOS = ['😂', '😮', '😭', '😡', '👍', '👏', '🤔', '😎'];

export class Board {
  constructor(root, cb) {
    this.cb = cb; this.els = new Map(); this.G = null; this.seq = 0; this.busy = false; this.queue = []; this.sel = []; this.on = null; this.emo = 0;
    this.root = root;
    root.innerHTML = `<div class="duel"><aside class="side"><button class="plate op"></button><section class="detail" aria-live="polite" tabindex="0"></section><button class="plate me"></button><div class="chips op"></div><div class="chips me"></div></aside>
      <main class="field"><div class="half op"><div class="scn"></div></div><div class="half me"><div class="scn"></div></div><div class="sky" aria-hidden="true"><b></b></div><div class="slots"></div><div class="layer"></div><canvas></canvas><div class="ui"></div></main>
      <aside class="side ctl"><div class="tn"></div><div class="phs">${Object.entries(PHASES).map(([k, v]) => `<span data-k="${k}">${v}</span>`).join('')}</div><p class="st" role="status"></p><div class="grow"></div><div class="acts"></div><div class="tools"><button class="half2" data-t="log">Nhật ký</button><button class="half2" data-t="chat" data-chat="">Chat</button><button class="wide" data-t="auto"></button><button data-t="emo" aria-label="Gửi emoji và câu khiêu khích">${ICON.emo}</button><button data-t="snd" aria-label="Âm thanh"></button><button data-t="menu" aria-label="Mở menu">${ICON.menu}</button></div></aside></div>`;
    const q = (s) => root.querySelector(s);
    this.d = { field: q('.field'), slots: q('.slots'), layer: q('.layer'), ui: q('.ui'), detail: q('.detail'), op: q('.plate.op'), me: q('.plate.me'), acts: q('.acts'), st: q('.st'), tn: q('.tn'), tools: q('.tools'), duel: q('.duel') };
    fx.mount(q('canvas'));
    this.detail(null);
    this.d.tools.onclick = (e) => { const b = e.target.closest('button'); if (b) this.tool(b.dataset.t); };
    this.d.field.addEventListener('click', (e) => { if (!e.target.closest('button,.tray')) this.clearPick(); });
    this.d.op.onclick = () => this.plateTap();
    root.querySelectorAll('.chips').forEach((x) => { x.onclick = (e) => { const c = e.target.closest('[data-i]'); if (c) { e.stopPropagation(); sfx.click(); this.chipInfo(c.dataset.i, x.classList.contains('me') ? this.me : 1 - this.me); } }; });
    this.ro = new ResizeObserver(() => { this.geom(); this.themed = null; this.d.field.querySelectorAll('.half').forEach((x) => { x.querySelectorAll('.crk,.red,.emb').forEach((y) => y.remove()); x.dataset.pain = 0; }); fx.size(); this.draw(false); this.ui(); }); this.ro.observe(this.d.field);
    this.sound();
  }
  destroy() { this.ro.disconnect(); this.dead = true; clearTimeout(this.heartT); this.vs?.stop(); this.skip?.(); if (this.fin && !this.fin.done) sfx.hush(); this.fin?.stop(); }
  // ---------- sân đấu biết đau ----------
  /** Mức tổn thương theo LP: 0 lành, 1 dưới 4500, 2 dưới 3000, 3 dưới 1500. */
  pain(p, quiet) {
    if (!this.g) return; const lp = this.G.pl[p].lp, n = lp < 1500 ? 3 : lp < 3000 ? 2 : lp < 4500 ? 1 : 0, e = this.d.field.querySelector(p === this.me ? '.half.me' : '.half.op'), old = +(e.dataset.pain || 0);
    if (n && !e.querySelector('.crk')) { const W = e.clientWidth, H = e.clientHeight, at = [[0.72, 0.45, 0.2, 5], [0.24, 0.6, 0.34, 7], [0.52, 0.35, 0.55, 9]]; if (W && H) e.insertAdjacentHTML('beforeend', `<svg class="crk" viewBox="0 0 ${W} ${H}" aria-hidden="true">${at.map(([x, y, r, k], i) => { const d = fx.crack(W * x, H * y, W * r, k, W, H); return `<g class="c${i + 1}"><path d="${d}" class="lo"/><path d="${d}" class="hi"/></g>`; }).join('')}</svg><i class="red"></i>${Array.from({ length: 9 }, (_, i) => `<i class="emb" style="left:${(i * 11 + 5 + Math.random() * 6).toFixed(0)}%;animation-delay:${(-Math.random() * 4).toFixed(1)}s"></i>`).join('')}`); }
    if (n === old) return; e.dataset.pain = n; if (n > old && !quiet) { sfx.crack(); this.quake(); }
    if (p === this.me) { clearTimeout(this.heartT); if (n > 1) this.beat(); }
  }
  /** Tiếng tim đập, chỉ người đang yếu nghe thấy. */
  beat() { const lp = this.G?.pl[this.me]?.lp; if (this.dead || this.G?.over || this.over || !(lp < 3000)) return; if (!document.hidden && !this.paused && !this.fin) sfx.heart(lp < 1500 ? 1 : 0.6); this.heartT = setTimeout(() => this.beat(), lp < 1500 ? 850 : 1350); }
  sound() { this.d.tools.querySelector('[data-t=snd]').innerHTML = this.cb.soundOn() ? ICON.on : ICON.off; this.d.tools.querySelector('[data-t=snd]').className = this.cb.soundOn() ? '' : 'off'; }
  tool(t) {
    if (t === 'snd') { this.cb.toggleSound(); this.sound(); } else if (t === 'menu') this.cb.menu(); else if (t === 'auto') this.cb.auto(); else if (t === 'log') this.toggleLog(); else if (t === 'chat') this.cb.chat();
    else { const o = this.d.duel.querySelector('.emob'); if (o) return o.remove(); const e = h(`<div class="emob"><div class="emos"><div class="em">${EMOS.map((x, i) => `<button data-e="${i}">${x}</button>`).join('')}</div><div class="ta">${TAUNTS.map((x, i) => `<button data-e="${EMOS.length + i}">${esc(x)}</button>`).join('')}${this.vip(this.me) ? VIP_TAUNTS.map((x, i) => `<button class="vip" data-e="${EMOS.length + TAUNTS.length + i}">${esc(x)}</button>`).join('') : ''}</div></div></div>`); e.onclick = (v) => { v.stopPropagation(); const b = v.target.closest('button'); if (b) this.cb.emote(+b.dataset.e); if (b || v.target === e) e.remove(); }; this.d.duel.append(e); }
  }
  /** Người p có danh hiệu Thần Bài không. */
  vip(p) { return !!this.info?.[p]?.vip; }
  emote(p, e) { const pl = p === this.me ? this.d.me : this.d.op; pl.querySelector('.emo')?.remove(); const say = e >= EMOS.length, x = h(say ? `<span class="emo say${this.vip(p) ? ' vip' : ''}">${esc([...TAUNTS, ...VIP_TAUNTS][e - EMOS.length] || '')}</span>` : `<span class="emo">${EMOS[e]}</span>`); pl.append(x); sfx.emote(); setTimeout(() => x.remove(), say ? 3600 : 2600); }
  /** Tin nhắn vừa tới, hiện thành bong bóng cạnh tên người gửi; chạm để mở khung chat. */
  say(p, t) { const pl = p === this.me ? this.d.me : this.d.op; pl.querySelector('.emo')?.remove(); const x = h(`<span class="emo say msg${this.vip(p) ? ' vip' : ''}"></span>`); x.textContent = t; x.onclick = (e) => { e.stopPropagation(); x.remove(); this.cb.chat(); }; pl.append(x); setTimeout(() => x.remove(), Math.min(9000, 3800 + t.length * 45)); }
  /** Nhật ký cả trận; chạm một dòng để đọc lá đó. */
  async toggleLog(keep) {
    const old = this.d.field.querySelector('.logp'); if (old && !keep) return old.remove(); if (keep && !old) return;
    const box = old || h('<section class="logp" aria-label="Nhật ký trận đấu"><header><h3>Nhật ký trận đấu</h3><button class="btn sm">Đóng</button></header><div class="ls"><p class="empty">Đang tải…</p></div></section>'), ls = box.querySelector('.ls');
    if (!old) { box.querySelector('.btn').onclick = () => box.remove(); box.onclick = (e) => { e.stopPropagation(); const b = e.target.closest('[data-id]'); if (b) { sfx.click(); this.detail(b.dataset.id); } }; this.d.field.append(box); }
    let r; try { r = await this.cb.log(); } catch { if (!old) ls.innerHTML = '<p class="empty">Chưa tải được nhật ký. Hãy đóng rồi mở lại.</p>'; return; }
    const end = !old || ls.scrollHeight - ls.scrollTop - ls.clientHeight < 60; ls.innerHTML = logRows(r.log, this.me, this.info.map((x) => x.n)); if (end) ls.scrollTop = ls.scrollHeight;
  }

  // ---------- hình học ----------
  geom() {
    const W = this.d.field.clientWidth, H = this.d.field.clientHeight; if (!W || !H) return;
    const ch = Math.min(H / 5.72, W / 7.5), cell = ch * 1.05, cx = W / 2, y0 = ch * 0.34 + Math.max(0, (H - ch * 5.72) * 0.28);
    this.g = { W, H, ch, cw: ch * 0.686, cell, hh: Math.max(ch * 1.02, Math.min(ch * 1.36, H - y0 - cell * 4 - ch * 0.18 - 14)), ys: { os: y0 + cell / 2, om: y0 + cell * 1.5, mm: y0 + cell * 2.5 + ch * 0.18, ms: y0 + cell * 3.5 + ch * 0.18 }, cx };
    this.g.hy = Math.max(H - this.g.hh / 2 - 5, this.g.ys.ms + cell / 2 + this.g.hh * 0.42); this.g.oy = Math.max(ch * 0.02, y0 - ch * 0.42);
    const S = [], box = (x, y, k, lab, p, m) => S.push(`<div class="slot ${k ? 'pile' : ''}" ${m ? `data-m="${m}"` : ''} data-k="${p ?? ''}${k || ''}" style="left:${x - ch / 2}px;top:${y - ch / 2}px;width:${ch}px;height:${ch}px">${lab ? `<span class="lab">${lab}</span>` : ''}</div>`);
    for (const me of [1, 0]) { const m = me ? this.g.ys.mm : this.g.ys.om, s = me ? this.g.ys.ms : this.g.ys.os; for (let i = 0; i < 5; i++) { box(cx + (i - 2) * cell, m, 0, 0, 0, me ? `me${i}` : `op${4 - i}`); box(cx + (i - 2) * cell, s); } for (const [k, l] of [['g', 'Mộ'], ['d', 'Bộ bài'], ['f', 'Môi trường'], ['e', 'Extra']]) { const a = this.pile(me, k); box(a.x, a.y, k, l, me ? 'me' : 'op'); } }
    this.d.slots.style.setProperty('--ch', ch + 'px'); this.d.slots.innerHTML = `<div class="seam" style="top:${this.g.ys.om + cell / 2 + ch * 0.09 - 3}px"></div>` + S.join('');
    this.d.slots.querySelectorAll('.pile').forEach((s) => { const k = s.dataset.k.slice(2), p = s.dataset.k.slice(0, 2); if (k !== 'f') { s.append(h('<button></button>')); s.append(h('<span class="cnt"></span>')); if (k === 'g') s.append(h('<button class="ban" hidden></button>')); } s.onclick = (e) => { const b = e.target.closest('button'); if (b) { e.stopPropagation(); this.openPile(p === 'me' ? this.me : 1 - this.me, b.className === 'ban' ? 'x' : k); } }; });
  }
  pile(me, k) { const { cx, cell, ys } = this.g, s = me ? 1 : -1; return { x: cx + (k === 'g' || k === 'd' ? 3 : -3) * cell * s, y: me ? (k === 'g' || k === 'f' ? ys.mm : ys.ms) : k === 'g' || k === 'f' ? ys.om : ys.os }; }
  at(p, z, i, n) {
    const g = this.g, me = p === this.me;
    if (z === 'm' || z === 's') return { x: g.cx + (i - 2) * g.cell * (me ? 1 : -1), y: g.ys[(me ? 'm' : 'o') + z], h: g.ch * (z === 'm' ? 0.98 : 0.94), zi: 5 };
    if (z === 'h') { const hh = me ? g.hh : g.ch * 0.92, w = hh * 0.686, room = me ? g.W * 0.94 : g.cell * 6, st = Math.min(w * 1.04, (room - w) / Math.max(1, n - 1)); return { x: g.cx + (i - (n - 1) / 2) * st * (me ? 1 : -1), y: me ? g.hy : g.oy, h: hh, zi: 20 + i }; }
    return { ...this.pile(me, z), h: g.ch * 0.94, zi: z === 'g' ? 4 : 3 };
  }

  // ---------- vẽ ----------
  draw(anim = true) {
    if (!this.G || !this.g) return; const live = new Map();
    for (const p of [0, 1]) {
      const P = this.G.pl[p], me = p === this.me, put = (c, z, i, n) => live.set(c.u, { c, p, z, me, i, ...this.at(p, z, i, n) });
      P.h.forEach((c, i) => put({ ...c, up: me ? 1 : c.id ? 1 : 0, ps: 'a' }, 'h', i, P.h.length));
      P.m.forEach((c, i) => c && put(c, 'm', i)); P.s.forEach((c, i) => c && put({ ...c, ps: 'a' }, 's', i)); if (P.f) put({ ...P.f, ps: 'a' }, 'f', 0);
      const t = P.g[P.g.length - 1]; if (t) put({ ...t, up: 1, ps: 'a' }, 'g', 0);
      const w = me ? 'me' : 'op', cnt = (k, n) => { const s = this.d.slots.querySelector(`[data-k=${w}${k}] .cnt`); if (s) s.textContent = n; };
      cnt('g', P.g.length); cnt('d', P.dk); cnt('e', Array.isArray(P.e) ? P.e.length : P.e);
      const b = this.d.slots.querySelector(`[data-k=${w}g] .ban`); if (b) { b.hidden = !P.x.length; b.textContent = innerWidth < 700 ? `Trục ${P.x.length}` : `Trục xuất ${P.x.length}`; b.setAttribute('aria-label', `Xem ${P.x.length} lá đã bị trục xuất`); }
      for (const [k, n] of [['d', P.dk], ['e', Array.isArray(P.e) ? P.e.length : P.e]]) { const s = this.d.slots.querySelector(`[data-k=${w}${k}] button`), t = n ? back(P.key, 'left:17%;right:17%;top:2%;bottom:2%', this.vip(p)) : ''; if (s && s.dataset.b !== t) { s.dataset.b = t; s.innerHTML = t; } }
      this.plate(p); this.chips(p);
      for (let i = 0; i < 5; i++) { const s = this.d.slots.querySelector(`[data-m=${w}${i}]`), n = this.G.aim?.[p][i] || 0; s?.classList.toggle('aim', n === 1); s?.classList.toggle('chk', n > 1); }
    }
    this.d.field.querySelector('.beam')?.remove();
    this.theme(); this.dread(); this.presence(); for (const p of [0, 1]) this.pain(p, !anim);
    this.d.layer.classList.toggle('anim', anim);
    for (const [u, el] of this.els) if (!live.has(u)) { this.els.delete(u); el.classList.add('gone'); el.style.pointerEvents = 'none'; setTimeout(() => el.remove(), anim ? 280 : 0); }
    for (const [u, L] of live) {
      let el = this.els.get(u);
      if (!el) { el = h(`<button class="card"><div class="rot"></div></button>`); el.onclick = (e) => { e.stopPropagation(); this.tap(u); }; el.ondblclick = (e) => e.preventDefault(); this.els.set(u, el); const o = this.birth?.get(u); this.place(el, o || L); if (anim && !o) el.classList.add('born'); this.d.layer.append(el); void el.offsetWidth; el.classList.remove('born'); }
      this.place(el, L); this.skin(el, L);
    }
    this.birth = null; this.live = live; this.marks();
  }
  place(el, L) { const w = L.h * 0.686; el.style.width = w + 'px'; el.style.height = L.h + 'px'; el.style.transform = `translate(${(L.x - w / 2).toFixed(1)}px,${(L.y - L.h / 2).toFixed(1)}px)`; el.style.setProperty('--z', L.zi); el.style.setProperty('--h', L.h + 'px'); }
  skin(el, L) {
    const { c, z, me } = L, show = c.id && (c.up || (me && (z === 'm' || z === 's'))), mset = show && !c.up;
    const bk = this.G.pl[L.p].key, vp = this.vip(L.p), alt = c.dk && card(c.id)?.form ? 1 : 0, key = `${show ? c.id : '-'}|${bk}${vp ? '*' : ''}${alt}`; if (el.dataset.f !== key) { el.dataset.f = key; el.firstChild.innerHTML = `${back(bk, '', vp)}${show ? face(c.id, alt) : ''}`; el.setAttribute('aria-label', show ? card(c.id).n : 'Lá úp'); }
    const fld = z === 'm' || z === 's' || z === 'f';
    el.className = `card ${z === 'h' ? 'hand' : ''} ${fld ? 'fld' : ''} ${z === 'm' && c.ps === 'd' ? 'd' : ''} ${mset ? 'mset' : ''} ${c.dk && !alt ? 'dark' : ''} ${vp && z === 'm' ? 'vipm' : ''} ${c.ori === 2 ? 'rev' : ''} ${c.cp ? 'cpy' : ''} ${c.gv ? 'gvn' : ''} ${c.fl?.includes('fly') ? 'fly' : ''} ${c.fl?.includes('dive') ? 'dive' : ''} ${c.fl?.includes('land') ? 'land' : ''}`;
    let x = '';
    if (z === 'm' && c.a !== undefined && show) { const K = card(c.id), b = c.dk ? { a: K.dr[0], d: K.dr[1] } : c.ba !== undefined ? { a: c.ba, d: c.bd } : K, k = (v, o) => (v > o ? 'u' : v < o ? 'w' : ''); x += `<span class="sta"><b class="${k(c.a, b.a)} ${c.ps === 'd' ? 'm' : ''}">${c.a}</b><b class="${k(c.d, b.d)} ${c.ps === 'a' ? 'm' : ''}">${c.d}</b></span>`; }
    if (c.fl?.includes('curse')) x += '<span class="cur"></span>';
    if (c.ch && show) x += `<span class="chp">${['', 'I', 'II', 'III'][c.ch]}</span>`;
    if (c.bt && show) x += `<span class="bty">$${c.bt}</span>`;
    if (c.sp !== undefined && show) x += `<span class="stp" role="img" aria-label="Đã tiến ${c.sp} trên 3 bước">${[1, 2, 3].map((n) => `<i class="${n <= c.sp ? 'on' : ''}"></i>`).join('')}</span>`;
    if (c.th && show) x += `<span class="thv t${c.th}">${STANCE[c.th]}</span>`;
    if (c.fu !== undefined && show) x += `<span class="fuel" role="img" aria-label="Nhiên liệu ${c.fu} trên 2">${[1, 2].map((n) => `<i class="${n <= c.fu ? 'on' : ''}"></i>`).join('')}</span>`;
    if (c.fl?.includes('mark')) x += '<span class="mrk"></span>'; if (c.bd2) x += '<span class="bnd">♥</span>'; if (c.gv) x += '<span class="gvl">Nguyền</span>';
    if (c.fl?.includes('chk')) x += '<span class="chkm">Chiếu</span>';
    if (c.lk) x += '<span class="lkd" role="img" aria-label="Bị khóa vì ảo giác"></span>';
    if (c.lg) x += `<span class="lgv">${['', 'Nga', 'Nhật'][c.lg]}</span>`;
    if (c.ct) x += `<span class="ctn">${c.ct}</span>`; if (!c.gv && c.fl?.some((f) => f === 'noatk' || f === 'sil')) x += '<span class="bad"></span>';
    if (el.dataset.x !== x) { el.dataset.x = x; while (el.childNodes.length > 1) el.lastChild.remove(); if (x) el.insertAdjacentHTML('beforeend', x); }
  }
  /** Sân đấu: mỗi nửa bàn mang màu và hoa văn của bộ bài bên đó. */
  theme() {
    const fk = this.G.pl.map((P) => (P.f?.up ? P.f.id : '')).join('|'); if (this.fk !== fk) { this.fk = fk; this.place2(); } this.skyNow();
    const k = this.G.pl.map((P) => P.key).join() + this.me; if (this.themed === k || !this.g) return; this.themed = k; for (const P of this.G.pl) for (const id of [deck(P.key).boss, ...({ ta: ['ta14', 'ta16', 'ta17'], bt: ['bt17', 'bt07'] }[P.key] || [])]) pic(id); /* tải sẵn tranh cho đòn kết liễu */ const mid = this.g.ys.om + this.g.cell / 2 + this.g.ch * 0.09;
    for (const me of [1, 0]) { const D = deck(this.G.pl[me ? this.me : 1 - this.me].key), e = this.d.field.querySelector(me ? '.half.me' : '.half.op'); e.style.setProperty('--a', D.hue[0]); e.style.setProperty('--b', D.hue[1]); e.style.setProperty('--k', D.hue[2]); e.style.setProperty('--m', motifSvg(D.key)); const sc = e.querySelector('.scn'), sk = D.key + motion.on; if (sc.dataset.k !== sk) { sc.dataset.k = sk; sc.innerHTML = sceneHtml(D.key, innerWidth < 1000 || (navigator.hardwareConcurrency || 4) < 4 ? 8 : 14); } if (me) { e.style.top = mid + 'px'; e.style.bottom = 0; } else { e.style.top = 0; e.style.height = mid + 'px'; } }
  }
  /** Lá Môi trường đang mở thì phong cảnh nửa sân đổi hẳn thành cảnh trong tranh của lá đó. */
  place2() { for (const p of [0, 1]) { const c = this.G.pl[p].f, id = c?.up ? c.id : '', s = this.d.field.querySelector(p === this.me ? '.half.me .scn' : '.half.op .scn'), old = s.parentNode.querySelector('.fs'); if (old?.dataset.id === id) continue; if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 700); } if (id) s.insertAdjacentHTML('afterend', `<div class="fs" data-id="${id}">${pic(id)}</div>`); } }
  /** Ngày hay đêm (chỉ trận có Làng Ma Sói). */
  skyNow() { const S = this.G.sky, e = this.d.field.querySelector('.sky'), k = S ? (S.n ? 'night' : 'day') : ''; e.className = `sky ${k}`; let t = this.d.duel.querySelector('.skyt'); if (!S) { t?.remove(); return; } if (!t) { t = h('<button class="skyt"></button>'); t.onclick = (v) => { v.stopPropagation(); this.d.detail.innerHTML = '<h3>Ngày và đêm</h3><div class="tx"><p>Trận bắt đầu lúc ban ngày, cứ 2 lượt lại đổi. Một số lá làm trời đổi ngay, kéo dài đến hết lượt kế tiếp.</p><p>Ban đêm Ma Sói mạnh lên, ban ngày Dân Làng được biểu quyết treo cổ.</p></div>'; }; this.d.tn.after(t); } t.dataset.n = S.n; t.textContent = `${S.n ? 'Đêm' : 'Ngày'}, còn ${S.left} lượt`; }
  /** Chừng nào trùm còn ngửa mặt trên sân thì nửa sân bên đó mang khí thế của nó; trùm đi thì tắt phụt. */
  presence() {
    for (const p of [0, 1]) { const c = motion.on && this.G.pl[p].m.find((c) => c?.up && c.id && card(c.id)?.boss), k = c ? card(c.id).dk : '', e = this.d.field.querySelector(p === this.me ? '.half.me' : '.half.op'), old = e.querySelector('.pres:not(.off)'); if ((old?.dataset.k || '') === k) continue; if (old) { old.classList.add('off'); setTimeout(() => old.remove(), 520); } if (!k) continue; const D = deck(k), n = h(`<div class="pres" data-k="${k}" aria-hidden="true">${presence(k)}</div>`); n.style.setProperty('--b', D.hue[1]); n.style.setProperty('--a', D.hue[0]); e.append(n); }
  }
  /** Người mất Tỉnh Táo thấy rìa màn hình của chính mình tối và chập chờn dần; bài vẫn rõ. */
  dread() { const v = this.G.pl[this.me].san, k = v === undefined || v > 7 ? 0 : v > 4 ? 1 : 2; let e = this.d.field.querySelector('.dread'); if (!k) { e?.remove(); return; } if (!e) { e = h('<div class="dread" aria-hidden="true"><i></i><i></i></div>'); this.d.field.append(e); } e.dataset.k = k; }
  /** Các chỉ số riêng của trận: ấn tội, giai điệu, hẹn giờ. */
  chips(p) {
    const P = this.G.pl[p], S = (this.G.sched || []).filter((x) => x.p === p), L = []; if (P.san !== undefined) L.push([`san s${P.san <= 4 ? 3 : P.san <= 7 ? 2 : 1}`, `Tỉnh Táo ${P.san}`]); if (P.sin) L.push(['sin', `Tội ${P.sin}`]); if (P.mel) L.push(['mel', `♪${P.mel.l} ${NOTES[P.mel.n]}`]); if (S.length) L.push(['sched', `Hẹn ${S.map((x) => x.n).sort((a, b) => a - b).join(', ')}`]);
    const e = this.root.querySelector(p === this.me ? '.chips.me' : '.chips.op'), t = L.map(([i, x]) => `<button data-i="${i.split(' ')[0]}" class="${i.split(' ')[1] || ''}">${x}</button>`).join(''); if (e.dataset.t !== t) { e.dataset.t = t; e.innerHTML = t; }
  }
  chipInfo(i, p) {
    const who = p === this.me ? 'bạn' : 'đối thủ', P = this.G.pl[p], S = (this.G.sched || []).filter((x) => x.p === p).sort((a, b) => a.n - b.n);
    const [t, L] = { san: [`Tỉnh Táo của ${who}: ${P.san} trên 10`, ['Từ 7 trở xuống, Hoang mang: mỗi lượt, lần đầu chọn mục tiêu (cho hiệu ứng hoặc đòn tấn công) thì mục tiêu bị chọn ngẫu nhiên.', 'Từ 4 trở xuống, Ảo giác: đầu lượt, 1 lá ngẫu nhiên trên tay bị khóa đến hết lượt.', 'Về 0, Mất trí: chịu 1000 sát thương rồi hồi về 5.', 'Phá hủy quái “Vực Thẳm” trong chiến đấu thì hồi 1.']], sin: [`Ấn tội trên ${who}: ${P.sin}`, ['Tối đa 7 ấn. Bộ Bảy Đại Tội càng mạnh khi đối thủ mang càng nhiều ấn tội.']], mel: [`Giai điệu của ${who}: ${P.mel?.l} nốt`, [`Nốt vừa đánh là ${NOTES[P.mel?.n]}. Đánh nốt cao hơn${P.mel?.n === 7 ? ' (sau Si thì về Đô)' : ''} để nối dài, đánh nốt thấp hơn hoặc bằng thì giai điệu bắt đầu lại.`]], sched: [`Hẹn giờ của ${who}`, S.map((x) => `${card(x.id).n}: còn ${x.n} lượt.`)] }[i];
    this.d.detail.innerHTML = `<h3>${esc(t)}</h3><div class="tx">${L.map((x) => `<p>${esc(x)}</p>`).join('')}${i === 'sched' ? '<p class="empty">Đếm cả lượt của hai người. Hiệu ứng chạy ở đầu lượt.</p>' : ''}</div>`;
  }
  plate(p) {
    const P = this.G.pl[p], me = p === this.me, el = me ? this.d.me : this.d.op, I = this.info[p], D = deck(P.key);
    const pk = P.key + I.n + (I.vip ? '*' : ''); if (!el.firstChild || el.dataset.k !== pk) { el.dataset.k = pk; el.classList.toggle('vip', !!I.vip); el.innerHTML = `${I.vip ? `<u class="vt">${CROWN} Thần Bài</u>` : ''}<div class="n"><span></span><em></em></div><div class="lp"></div><div class="bar"><i></i></div>`; el.querySelector('span').textContent = I.n; el.style.setProperty('--c', D.hue[1]); }
    el.querySelector('.n em').textContent = `${P.h.length} lá`; el.querySelector('.lp').textContent = P.lp; el.querySelector('.bar i').style.width = Math.min(100, (100 * P.lp) / (this.G.lp0 || 12000)) + '%'; el.classList.toggle('turn', this.G.tp === p);
  }

  // ---------- chi tiết lá ----------
  detail(id, c, hl) {
    if (!id) { this.d.detail.innerHTML = '<p class="empty">Chạm vào một lá bài để đọc hiệu ứng.</p>'; return; }
    const k = card(id), num = k.k === 'M' ? `<p class="num"><span>CÔNG ${c?.a ?? k.a}</span> <span>THỦ ${c?.d ?? k.d}</span></p>` : '', eq = c?.eq && this.live?.get(c.eq)?.c.id;
    const off = (t) => { const z = /^(?:(Ban đêm)|(Ban ngày)|Thế (Cương|Nhu|Khí)) ▸/.exec(t); if (z && c) return z[3] ? !!c.th && STANCE[c.th] !== z[3] : !!this.G?.sky && !!this.G.sky.n !== !!z[1]; const m = /^(?:Chương (\d)|(Xuôi)|(Ngược)) ▸/.exec(t); return m && c && (m[1] ? c.ch && +m[1] !== c.ch : c.ori && (m[2] ? 1 : 2) !== c.ori); };
    const fl = (c?.fl || []).filter((f) => !(k.tx || []).some((t) => t.toLowerCase().includes(FLAG_TEXT[f]) && t.startsWith('Lá này')));
    this.d.detail.innerHTML = `<div class="top"><div class="im">${pic(id)}</div><div><h3>${esc(k.n)}</h3>${k.k === 'M' ? stars(k.lv) : ''}<p class="k">${k.kd}${k.k === 'M' ? `, Cấp ${k.lv}` : ''}</p>${k.k === 'M' ? `<p class="k">${k.rc}, hệ ${k.at}${k.tg ? `, ${k.tg}` : ''}</p>` : ''}${num}</div></div>${c?.sq && this.info?.[this.me]?.auto ? '<p class="no off">Bạn đang tắt Hỏi phản ứng nên lá này sẽ bị bỏ qua trong lượt đối thủ. Bấm nút Hỏi phản ứng ở góc phải để bật lại.</p>' : ''}<div class="tx">${k.tx.map((t, i) => `<p class="${hl !== undefined && k.fm[hl] === i ? 'hl' : ''}${off(t) ? ' dim' : ''}">${esc(t)}</p>`).join('') || '<p class="empty">Quái Thường, không có hiệu ứng.</p>'}</div>${k.form && c?.a !== undefined && this.live?.get(c.u)?.z === 'm' ? `<p class="fl">Đang ở dạng ${k.form[c.dk ? 1 : 0]}</p>` : c?.dk ? '<p class="fl">Đang ở mặt tối</p>' : ''}${c?.ch ? `<p class="fl">Đang ở chương ${c.ch}</p>` : ''}${c?.ori ? `<p class="fl">Đang ở chiều ${c.ori === 1 ? 'xuôi' : 'ngược'}</p>` : ''}${c?.cp ? '<p class="fl">Đây là bản sao</p>' : ''}${c?.sp !== undefined ? `<p class="fl">Đã tiến ${c.sp}/3 bước</p>` : ''}${c?.th ? `<p class="fl">Đang ở thế ${STANCE[c.th]}, khắc ${STANCE[[0, 3, 1, 2][c.th]]}</p>` : ''}${c?.fu !== undefined ? `<p class="fl">Nhiên liệu ${c.fu}/2${c.fu ? '' : ', đang hạ cánh'}</p>` : ''}${c?.gv ? '<p class="fl">Vật nguyền do đối phương gửi sang</p>' : ''}${c?.bd2 && this.live?.get(c.bd2)?.c.id ? `<p class="fl">Bị se duyên với ${esc(card(this.live.get(c.bd2).c.id).n)}</p>` : ''}${c?.bt ? `<p class="fl">Đang mang ${c.bt} tiền thưởng</p>` : ''}${eq ? `<p class="fl">Đang trang bị cho ${esc(card(eq).n)}</p>` : ''}${c?.no ? `<p class="no">${esc(c.no)}</p>` : ''}${fl.length ? `<p class="fl">Đang chịu tác động: ${fl.map((f) => FLAG_TEXT[f]).join('; ')}</p>` : ''}`;
    this.d.detail.scrollTop = 0; const m = this.d.detail.querySelector('.hl'); if (m) m.scrollIntoView({ block: 'nearest' });
    this.els.forEach((e) => e.classList.remove('lit')); if (c?.eq) this.els.get(c.eq)?.classList.add('lit');
  }

  // ---------- nhận trạng thái mới ----------
  push(view, me, info) { this.me = me; this.info = info; this.queue.push(view); if (!this.busy) this.pump(); }
  async pump() {
    this.busy = true; if (!this.g) this.geom();
    while (this.queue.length && !this.dead) {
      const v = this.queue.shift(), fresh = this.G && v.seq >= this.seq && this.gid === v.gid;
      const evs = fresh ? v.ev.filter((e) => e.q > this.seq) : v.seq < 40 && v.turn === 1 ? v.ev : [];
      if (!fresh && this.gid !== v.gid && v.seq < 40 && v.turn === 1 && motion.on && !document.hidden) await this.versus(v);
      if (!fresh) { this.G = v.seq < 40 && v.turn === 1 ? this.blank(v) : structuredClone(v); this.els.forEach((e) => e.remove()); this.els.clear(); this.draw(false); }
      this.req = null; this.sel = []; this.on = null; this.ui();
      if (document.hidden || evs.length > 90) { this.G = structuredClone(v); } else {
        for (let i = 0; i < evs.length && !this.dead; i++) { const ms = this.play(evs[i], evs.length - i); if (ms && this.fin) { await Promise.race([wait(ms), new Promise((r) => { this.skip = r; })]); this.finEnd(); } else if (ms && evs[i].t === 'feud') { await Promise.race([wait(ms), new Promise((r) => { this.skip = r; })]); this.d.field.querySelector('.feud')?.remove(); } else if (ms) await wait(ms * (evs.length - i + this.queue.length * 20 > 34 ? 0.55 : 1)); if (evs[i].t === 'over' && this.vip(evs[i].w)) await this.stamp(evs[i].w); }
      }
      if (this.dead) return;
      this.G = structuredClone(v); this.seq = v.seq; this.gid = v.gid; this.draw();
      if (this.queue.length) continue;
      this.req = v.req; if (this.req && !this.req.wait) { if (this.lastAsk !== v.st && this.req.k !== 'idle' && this.req.k !== 'battle') sfx.ask(); this.lastAsk = v.st; const q = this.req; if (q.k === 'chain' && q.n === 1) this.sel = [0]; if (q.src) this.detail(q.src, undefined, q.fx); else if (q.last) { const c = this.live.get(q.last)?.c; if (c?.id) this.detail(c.id, c); } }
    }
    this.toggleLog(true); this.unaim(); this.busy = false; this.ui(); this.cb.settled?.();
  }
  /** Màn đối đầu và tung đồng xu trước trận; chạm để bỏ qua. */
  async versus(v) {
    const p = (i) => ({ n: this.info[i].n, vip: this.info[i].vip, key: v.pl[i].key }), V = versus(this.d.duel, { me: p(this.me), op: p(1 - this.me), first: v.tp === this.me ? 0 : 1, coin: !v.gid, sfx }); this.vs = V; V.el.onclick = (e) => { e.stopPropagation(); this.skip?.(); };
    await Promise.race([wait(V.ms), new Promise((r) => { this.skip = r; })]); V.stop(); this.vs = null;
  }
  /** Thần Bài thắng: đòn kết liễu của bộ bài diễn xong trọn vẹn rồi mới đóng triện vàng. */
  async stamp(w) { if (!motion.on || this.dead) return; this.fin?.stop(); const V = seal(this.d.duel, this.info[w].n, sfx); this.vs = V; V.el.onclick = (e) => { e.stopPropagation(); this.skip?.(); }; await Promise.race([wait(V.ms), new Promise((r) => { this.skip = r; })]); this.sealed = 1; V.stop(); this.vs = null; }
  blank(v) { const g = structuredClone(v); for (const [p, P] of g.pl.entries()) Object.assign(P, { lp: v.lp0 || 12000, dk: deck(P.key).main.length, h: [], g: [], x: [], m: [null, null, null, null, null], s: [null, null, null, null, null], f: null, e: p === v.me ? P.e : 4 }); if (g.sky) g.sky = { n: 0, left: 2 }; return g; }
  take(u) {
    for (const P of this.G.pl) { for (const z of ['h', 'g', 'x']) { const i = P[z].findIndex((c) => c.u === u); if (i >= 0) return P[z].splice(i, 1)[0]; } for (const z of ['m', 's']) { const i = P[z].findIndex((c) => c?.u === u); if (i >= 0) { const c = P[z][i]; P[z][i] = null; return c; } } if (P.f?.u === u) { const c = P.f; P.f = null; return c; } if (Array.isArray(P.e)) { const i = P.e.findIndex((c) => c.u === u); if (i >= 0) return P.e.splice(i, 1)[0]; } }
    return null;
  }
  fc(u) { return this.live?.get(u); }
  xy(u) { const l = this.fc(u); return l ? [l.x, l.y] : [this.g.cx, this.g.H / 2]; }
  float(x, y, t, c) { const e = h(`<div class="float ${c}">${t}</div>`); e.style.left = x + 'px'; e.style.top = y + 'px'; this.d.field.append(e); setTimeout(() => e.remove(), 1000); }
  title(t) { this.d.field.querySelectorAll('.ttl').forEach((x) => x.remove()); const e = h(`<div class="ttl">${esc(t)}</div>`); this.d.field.append(e); setTimeout(() => e.remove(), 1050); }
  quake() { const f = this.d.field; f.classList.remove('quake'); void f.offsetWidth; f.classList.add('quake'); }

  /** Phát một sự kiện; trả về thời gian chờ (ms) trước sự kiện kế tiếp. */
  play(e) {
    const G = this.G, el = (u) => this.els.get(u);
    switch (e.t) {
      case 'mv': {
        if (e.why === 'mat' && motion.on) { const l = this.fc(e.u), id = e.id || l?.c.id; if (id) (this.mats ||= []).push({ id, x: l?.x ?? this.g.cx, y: l?.y ?? this.g.H / 2 }); }
        const old = this.take(e.u), id = e.id || old?.id, P = G.pl[e.to.p], F = G.pl[e.from.p];
        if (e.from.z === 'd') F.dk--; if (e.from.z === 'e' && !Array.isArray(F.e)) F.e--;
        if (e.from.z !== 'none' && !this.els.has(e.u)) (this.birth = new Map()).set(e.u, { ...this.at(e.from.p, e.from.z, 0, 1), zi: 60 });
        const c = { u: e.u, id: e.to.z === 'h' && e.to.p !== this.me && !e.id ? undefined : id, up: e.up ? 1 : 0, ps: e.pos };
        if (e.to.z === 'm') { const k = c.id && card(c.id); if (k) { c.a = old?.a ?? k.a; c.d = old?.d ?? k.d; } P.m[e.to.i] = c; } else if (e.to.z === 's') P.s[e.to.i] = c; else if (e.to.z === 'f') P.f = c;
        else if (e.to.z === 'h' || e.to.z === 'g' || e.to.z === 'x') P[e.to.z].push(c); else if (e.to.z === 'd') P.dk++; else if (e.to.z === 'e') Array.isArray(P.e) ? P.e.push(c) : P.e++;
        this.draw(); if (e.why === 'loot') { sfx.loot(); this.status(`${e.to.p === this.me ? 'Bạn' : this.info[e.to.p].n} cướp ${e.id ? card(e.id).n : '1 lá'}`); return 620; } if (e.why === 'draw' || e.why === 'find' || e.why === 'salv') sfx.draw(); else if (e.to.z === 'm' || e.to.z === 's' || e.to.z === 'f') sfx.place(); else sfx.draw();
        return e.why === 'draw' ? 150 : e.why === 'die' ? 260 : 240;
      }
      case 'sum': {
        const c = this.fc(e.u); if (!c) return 0; this.sumU = e.u; const M = this.mats; this.mats = null;
        if (e.boss && M?.length && motion.on && (e.how === 'fusion' || e.how === 'ritual')) { const t = this.fuseShow(M, e.id); setTimeout(() => { if (!this.dead) this.bossShow(e.id, this.vip(e.p)); }, t); return t + 1900; }
        if (e.boss) { this.bossShow(e.id, this.vip(e.p)); return 1900; } const at = card(e.id)?.at; sfx.summon(at); if (motion.on) { arrive(at, c.x, c.y, this.g.ch); const x = el(e.u); x?.classList.add('arr'); setTimeout(() => x?.classList.remove('arr'), 420); } else fx.ring(c.x, c.y, '#f9e09a', this.g.ch * 0.5); return 420;
      }
      case 'pos': { for (const P of G.pl) for (const c of [...P.m, ...P.s, P.f]) if (c?.u === e.u) { c.up = e.up ? 1 : 0; c.ps = e.pos; if (e.id) c.id = e.id; if (e.up && card(c.id)?.k === 'M' && c.a === undefined) { c.a = card(c.id).a; c.d = card(c.id).d; } } sfx.flip(); this.draw(); return 230; }
      case 'act': { const mine = e.p === this.me; if (e.n > 1) sfx.chain(); (card(e.id).k === 'T' ? sfx.trap : sfx.act)(); this.d.field.querySelectorAll('.call').forEach((x) => x.remove()); (this.links ||= [])[e.n] = { id: e.id, fx: e.fx, p: e.p, u: e.u, tg: [] }; this.links.length = e.n + 1; const x = h(`<div class="call ${mine ? '' : 'op'}">${face(e.id)}</div>`); this.d.field.append(x); setTimeout(() => x.remove(), 760); this.calls = x; if (!mine || !this.G.chain) this.detail(e.id, undefined, e.fx); this.status(`${mine ? 'Bạn' : this.info[e.p].n} kích hoạt ${card(e.id).n}${e.n > 1 ? ` (chuỗi ${e.n})` : ''}`); return 620; }
      case 'res': return e.neg ? 0 : this.cast(this.links?.[e.n]);
      case 'neg': sfx.neg(); { const c = this.fc(e.u); this.float(...(c ? [c.x, c.y] : [this.g.cx, this.g.H / 2]), 'Vô hiệu', 'neg'); } return 520;
      case 'tgt': { const k = this.links?.at(-1); if (k && (!e.src || k.u === e.src)) k.tg.push(...e.u.map((u) => ({ u, ...this.spot(u) }))); const s = e.u.map(el).filter(Boolean); s.forEach((x) => x.classList.add('tgt')); setTimeout(() => s.forEach((x) => x.classList.remove('tgt')), 420); sfx.pick(); return 380; }
      case 'atk': { const a = el(e.a), A = this.fc(e.a); if (!a) return 0; const [tx, ty] = e.d ? this.xy(e.d) : [this.g.cx, e.p === this.me ? this.g.ch * 0.2 : this.g.H - this.g.ch * 0.3]; sfx.atk(); this.atkU = e.a; this.atkD = e.d; a.classList.add('on'); this.aim = [tx, ty]; this.arrow(A.x, A.y, tx, ty); this.status(`${card(A.c.id)?.n || 'Quái'} tấn công${e.d ? '' : ' trực tiếp'}`); return 420; }
      case 'negatk': { sfx.guard(); const [x, y] = this.xy(e.u); this.float(x, y, 'Chặn', 'pos'); this.unaim(); return 420; }
      case 'hitd': {
        const a = el(e.a), A = this.fc(e.a); this.unaim(); if (!a || !A) return 0; const [tx, ty] = this.aim || [A.x, A.y], w = A.h * 0.686, K = card(A.c.id) || {}, D = deck(K.dk) || deck('c'), big = !e.d; { const E = e.d && card(this.fc(e.d)?.c.id), q = Math.hypot(tx - A.x, ty - A.y) || 1; this.cause = { a: e.a, k: K.hk, id: A.c.id, dk: K.dk, C: D.hue, dx: (tx - A.x) / q, dy: (ty - A.y) / q, E: E ? { k: E.hk, id: this.fc(e.d).c.id, dk: E.dk, C: deck(E.dk)?.hue } : null }; }
        const { hit, ms } = strike({ kind: K.hk, boss: K.boss ? K.dk : 0, ax: A.x, ay: A.y, bx: tx, by: ty, u: this.g.ch, hue: D.hue }), go = MELEE[K.hk] || !motion.on ? 0.72 : 0.1; sfx.strike(K.boss ? K.dk : K.hk, !!K.boss); if (this.vip(A.p) && motion.on) { fx.burst(A.x, A.y, ['#fff3c9', '#ffd24d'], 10, 160, 'star'); setTimeout(() => { if (!this.dead) { fx.burst(tx, ty, ['#ffd24d', '#fff3c9', '#e2ae48'], 14, 420, 'star'); fx.ring(tx, ty, '#ffd24d', this.g.ch * 0.8); } }, hit); }
        a.classList.add('lunge'); a.style.transitionDuration = Math.max(110, hit - 20) + 'ms'; a.style.transform = `translate(${A.x + (tx - A.x) * go - w / 2}px,${A.y + (ty - A.y) * go - A.h / 2}px)`;
        setTimeout(() => { if (this.dead) return; (big ? sfx.big : sfx.hit)(); if (!motion.on) return; if (big || K.boss) this.quake(); el(e.d)?.classList.add('shake'); }, hit); setTimeout(() => { a.classList.remove('lunge'); a.style.transitionDuration = ''; this.place(a, A); el(e.d)?.classList.remove('shake'); }, hit + 170); return ms;
      }
      case 'die': {
        const c = this.fc(e.u); if (!c) return 130; const x = el(e.u), f = x?.querySelector('.face, .back'); if (!motion.on || !f) { fx.burst(c.x, c.y, ['#7a1519', '#e2ae48', '#1c0c09'], 24, 240); sfx.die(); return 130; }
        const Q = this.cause, K = !Q ? { k: 'm' } : Q.a === e.u && Q.E ? { ...Q.E, dx: -Q.dx, dy: -Q.dy } : Q, kind = K.g ? deathGrand(K.g, K.k, K.id, K.dk) : deathOf(K.k, K.id, K.dk), w = c.h * 0.686; x.style.visibility = 'hidden';
        slay(this.d.field, kind, { x: c.x, y: c.y, w, h: c.h, rot: c.c.ps === 'd' && c.z === 'm' ? -90 : 0, html: x.firstChild.innerHTML, dx: K.dx || 0, dy: K.dy || (c.me ? 1 : -1), C: K.C }); sfx.slain(kind); return 190;
      }
      case 'guard': { sfx.guard(); const [x, y] = this.xy(e.u); fx.ring(x, y, '#8fe3b0', this.g.ch * 0.5); this.float(x, y, 'Trụ vững', 'pos'); return 420; }
      case 'lp': { const P = G.pl[e.p], me = e.p === this.me; this.count(e.p, P.lp, e.lp); P.lp = e.lp; this.pain(e.p); this.float(this.g.cx, me ? this.g.H * 0.74 : this.g.H * 0.2, (e.n > 0 ? '+' : '−') + Math.abs(e.n), e.n > 0 ? 'pos' : 'neg'); if (e.n > 0) sfx.heal(); else { sfx.dmg(); if (e.n <= -1500) this.quake(); } return e.why === 'cost' ? 300 : 460; }
      case 'stat': { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) { c.a = e.a; c.d = e.d; } this.draw(); (e.n > 0 ? sfx.up : sfx.down)(); const [x, y] = this.xy(e.u); fx.ring(x, y, e.n > 0 ? '#8fe3b0' : '#ff9c86', this.g.ch * 0.4); return 240; }
      case 'face': { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) { c.dk = e.dk; c.a = e.a; c.d = e.d; } this.draw(); sfx.face(); const [x, y] = this.xy(e.u); fx.burst(x, y, e.dk ? ['#2a0a35', '#ff6f9f', '#7a2f9b'] : ['#fff', '#ffc2dc', '#b9f3c6'], 26, 240); const fm = card(this.fc(e.u)?.c.id)?.form; this.float(x, y, fm ? fm[e.dk ? 1 : 0].replace(/^./, (q) => q.toUpperCase()) : e.dk ? 'Mặt tối' : 'Mặt sáng', 'msg'); return 560; }
      case 'bty': { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) c.bt = e.n; this.draw(); if (e.n) sfx.coin(); const [x, y] = this.xy(e.u); this.float(x, y, e.n ? `Truy nã $${e.n}` : 'Hết tiền thưởng', 'msg'); return 320; }
      case 'paid': sfx.cash(); this.title(`${e.p === this.me ? 'Bạn' : this.info[e.p].n} lĩnh ${e.n} tiền thưởng`); return 900;
      case 'feud': {
        const f = feud(e.i), side = (id, w, q) => { const D = deck(card(id).dk); return `<figure class="${w}" style="--a:${D.hue[0]};--b:${D.hue[1]};--k:${D.hue[2]}">${pic(id)}<figcaption>${esc(short(id))}</figcaption></figure><p class="say ${w}">${esc(q)}</p>`; }, short = (id) => card(id).n.split(',')[0];
        const x = h(`<button class="feud" aria-label="Oan gia ngõ hẹp. Chạm để bỏ qua">${side(f.a, 'l', f.qa)}${side(f.b, 'r', f.qb)}<span class="fx"><b>${f.label[0]}</b> ${esc(f.label[1].replace('{a}', short(f.a)).replace('{b}', short(f.b)))}</span></button>`);
        x.onclick = (v) => { v.stopPropagation(); this.skip?.(); }; this.d.field.append(x); sfx.feud(); setTimeout(() => { if (x.isConnected) { this.quake(); fx.burst(this.g.cx, this.g.H / 2, ['#fff3c9', '#e2ae48', '#ff6a4d'], 34, 360); } }, 420); this.status(`Oan gia ngõ hẹp: ${f.why}`); return 4300;
      }
      case 'clash': {
        sfx.flip(); const o = 1 - this.me, x = h(`<div class="clash">${[this.me, o].map((q) => `<figure class="${e.v[q] > e.v[1 - q] ? 'w' : ''}"><div>${face(e.ids[q])}</div><figcaption>${q === this.me ? 'Bạn' : esc(this.info[q].n)}: Cấp ${e.v[q]}</figcaption></figure>`).join('')}</div>`);
        this.d.field.append(x); setTimeout(() => (e.win === (e.p === this.me) ? sfx.up : sfx.down)(), 500); setTimeout(() => x.remove(), 1700); this.status(`Đọ bài: ${e.win ? (e.p === this.me ? 'bạn' : this.info[e.p].n) + ' thắng' : e.v[0] === e.v[1] ? 'hòa, tính là không thắng' : (e.p === this.me ? 'bạn' : this.info[e.p].n) + ' không thắng'}`); return 1750;
      }
      case 'chap': { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) c.ch = e.n; this.draw(); if (e.n === 1) return 60; sfx.page(); const [x, y] = this.xy(e.u); fx.ring(x, y, '#f4dca0', this.g.ch * 0.5); this.float(x, y, `Chương ${e.n}`, 'msg'); return 560; }
      case 'ori': { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) c.ori = e.n; this.draw(); sfx.flip(); const [x, y] = this.xy(e.u); fx.burst(x, y, ['#ffe66b', '#fff', '#5a4a14'], 16, 180); this.float(x, y, e.n === 1 ? 'Xuôi' : 'Ngược', 'msg'); return 560; }
      case 'sched': if (e.n) { (G.sched ||= []).push({ p: e.p, id: e.id, n: e.n }); this.chips(e.p); } sfx.tick(); this.status(e.n ? `${card(e.id).n}: hẹn giờ ${e.n} lượt` : 'Các hẹn giờ đã thay đổi'); return 420;
      case 'fired': { const S = G.sched || [], i = S.findIndex((x) => x.p === e.p && x.id === e.id && x.n <= 1); if (i >= 0) S.splice(i, 1); this.chips(e.p); sfx.alarm(); this.d.field.querySelectorAll('.call').forEach((x) => x.remove()); const x = h(`<div class="call ${e.p === this.me ? '' : 'op'}">${face(e.id)}</div>`); this.d.field.append(x); setTimeout(() => x.remove(), 850); this.title('Hẹn giờ đã điểm'); this.detail(e.id); return 900; }
      case 'rewind': sfx.rewind(); this.title('Tua ngược thời gian'); fx.boss('vl', deck('vl').hue); return 800;
      case 'chose': this.title(e.p === this.me ? 'Bạn đã chọn' : `${this.info[e.p].n} đã chọn`); this.status(`${e.p === this.me ? 'Bạn' : this.info[e.p].n} chọn: ${e.x}`); sfx.pick(); return 1000;
      case 'copy': { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) { c.id = e.id; c.a = e.a; c.d = e.d; c.cp = 1; } this.draw(); sfx.brush(); const [x, y] = this.xy(e.u); fx.burst(x, y, ['#ffd24d', '#3f8ad8', '#e8604c'], 30, 260); this.float(x, y, 'Sao chép', 'msg'); return 640; }
      case 'sin': { const P = G.pl[e.p], up = e.n > (P.sin || 0); P.sin = e.n; this.chips(e.p); (up ? sfx.curse : sfx.down)(); this.float(this.g.cx, e.p === this.me ? this.g.H * 0.74 : this.g.H * 0.2, up ? `Ấn tội ${e.n}` : 'Gỡ ấn tội', up ? 'neg' : 'pos'); return 420; }
      case 'note': G.pl[e.p].mel = e.l ? { n: e.n, l: e.l } : undefined; this.chips(e.p); if (e.l) sfx.note(e.n, e.l); return e.l > 1 ? 260 : 80;
      case 'scry': this.status(`${e.p === this.me ? 'Bạn' : this.info[e.p].n} xem trước bộ bài ${e.side === this.me ? 'của bạn' : `của ${this.info[e.side].n}`}`); sfx.draw(); return 500;
      case 'horn': sfx.horn(); this.title('Tù và vang lên'); return 1050;
      case 'evo': sfx.evo(); this.title('Tiến hóa'); return 700;
      case 'flag': { if (e.f === 'curse') { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) c.fl = [...(c.fl || []), 'curse']; this.draw(); sfx.curse(); const [x, y] = this.xy(e.u); fx.burst(x, y, ['#86f2e2', '#33200a', '#d9a441'], 22, 200); this.float(x, y, 'Lời nguyền', 'msg'); return 480; } const [x, y] = this.xy(e.u); fx.ring(x, y, '#f9e09a', this.g.ch * 0.4); return 150; }
      case 'eq': { const c = this.fc(e.to); if (c) { fx.ring(c.x, c.y, '#7fd0ff', this.g.ch * 0.5); sfx.up(); } return 260; }
      case 'ctr': for (const P of G.pl) for (const c of [...P.m, ...P.s, P.f]) if (c?.u === e.u) c.ct = e.n; this.draw(); sfx.up(); return 260;
      case 'foist': { const [x, y] = this.xy(e.u); sfx.curse(); fx.burst(x, y, ['#8fe8cc', '#33234a', '#ffffff'], 26, 240); this.float(x, y, 'Gửi sang', 'msg'); this.status(`${e.p === this.me ? 'Bạn' : this.info[e.p].n} gửi ${card(e.id).n} sang sân ${e.p === this.me ? 'đối thủ' : 'bạn'}`); this.detail(e.id); return 760; }
      case 'sky': if (G.sky) { G.sky = { n: e.n, left: 2 }; this.skyNow(); } if (e.more) return 60; sfx.sky(e.n); this.title(e.n ? 'Đêm xuống' : 'Trời sáng'); this.draw(); return 1050;
      case 'th': { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) c.th = e.n; this.draw(); sfx.stance(); const [x, y] = this.xy(e.u); fx.ring(x, y, ['', '#ff7a4a', '#6fc8ff', '#c9f08a'][e.n], this.g.ch * 0.5); this.float(x, y, `Thế ${STANCE[e.n]}`, 'msg'); return 420; }
      case 'edge': { for (const [u, n] of [[e.a, e.x], [e.d, e.y]]) if (n) { const [x, y] = this.xy(u); fx.ring(x, y, '#ffe37a', this.g.ch * 0.6); this.float(x, y - this.g.ch * 0.2, `+${n}`, 'pos'); } sfx.up(); return 420; }
      case 'fuel': { let up = 0; for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) { up = e.n > (c.fu ?? 0); c.fu = e.n; c.fl = (c.fl || []).filter((f) => f !== 'fly' && f !== 'land').concat(e.n ? 'fly' : 'land'); } this.draw(); const [x, y] = this.xy(e.u); if (!e.n) { sfx.down(); this.float(x, y, 'Hạ cánh', 'msg'); return 420; } if (up) { sfx.atk(); this.float(x, y, 'Cất cánh', 'msg'); return 320; } return 80; }
      case 'dive': { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) c.fl = (c.fl || []).filter((f) => f !== 'dive').concat(e.n ? 'dive' : []); this.draw(); const [x, y] = this.xy(e.u); sfx.place(); this.float(x, y, e.n ? 'Lặn' : 'Nổi lên', 'msg'); return 360; }
      case 'bond': { const [x, y] = this.xy(e.a), [X, Y] = this.xy(e.b); if (e.end) { sfx.neg(); this.float(X, Y, 'Chết theo', 'neg'); return 520; } for (const P of G.pl) for (const c of P.m) { if (c?.u === e.a) c.bd2 = e.b; if (c?.u === e.b) c.bd2 = e.a; } this.draw(); sfx.evo(); this.arrow(x, y, X, Y); for (const [a, b] of [[x, y], [X, Y]]) fx.burst(a, b, ['#ff7a9a', '#ffd0dc', '#d8335a'], 20, 200); this.title('Se duyên'); return 900; }
      case 'hang': { const [x, y] = this.xy(e.u); sfx.crack(); this.title('Cả làng biểu quyết: treo cổ'); this.float(x, y, 'Treo cổ', 'neg'); return 950; }
      case 'brawl': { const [x, y] = this.xy(e.a), [X, Y] = this.xy(e.b); sfx.clang(); this.arrow(x, y, X, Y); this.title(`Đấu tay đôi: ${e.A} với ${e.B}`); fx.burst((x + X) / 2, (y + Y) / 2, ['#fff', '#ffd98a', '#ff7a4a'], 34, 320); return 1100; }
      case 'san': { const P = G.pl[e.p], up = e.d > 0; P.san = e.n; this.chips(e.p); this.dread(); (up ? sfx.heal : sfx.whisper)(); this.float(this.g.cx, e.p === this.me ? this.g.H * 0.74 : this.g.H * 0.2, `Tỉnh Táo ${up ? '+' : '−'}${Math.abs(e.d)}`, up ? 'pos' : 'neg'); return 460; }
      case 'mad': { G.pl[e.p].san = e.n; this.chips(e.p); this.dread(); sfx.mad(); this.quake(); this.title(e.p === this.me ? 'Bạn mất trí' : `${this.info[e.p].n} mất trí`); fx.burst(this.g.cx, this.g.H / 2, ['#8ff0b8', '#dfffee', '#1f6e5e'], 60, 520); return 950; }
      case 'daze': { sfx.whisper(); const t = e.p === this.me ? 'Bạn hoang mang, mục tiêu bị chọn bừa' : `${this.info[e.p].n} hoang mang, mục tiêu bị chọn bừa`; this.float(this.g.cx, e.p === this.me ? this.g.H * 0.66 : this.g.H * 0.28, 'Hoang mang', 'neg'); this.status(t); return 620; }
      case 'lk': { sfx.whisper(); this.float(this.g.cx, e.p === this.me ? this.g.H * 0.82 : this.g.H * 0.12, 'Ảo giác: khóa 1 lá', 'neg'); this.draw(); return 620; }
      case 'veer': { const A = this.fc(e.a), [x, y] = this.xy(e.d); sfx.whisper(); this.aim = [x, y]; if (A) this.arrow(A.x, A.y, x, y); this.status('Đòn tấn công bị đổi hướng'); return 700; }
      case 'whim': { sfx.whisper(); this.status(`Ngẫu nhiên: ${e.x}`); const [x, y] = this.xy(e.u); fx.ring(x, y, '#8ff0b8', this.g.ch * 0.7); return 620; }
      case 'sing': { const [x, y] = this.xy(e.u); sfx.sing(e.hit); for (let i = 0; i < 3; i++) setTimeout(() => { if (!this.dead) fx.ring(x, y, '#ffd166', this.g.ch * (0.4 + i * 0.25)); }, i * 170); fx.notes(x, y); this.float(x, y, e.hit ? 'Hát phá' : 'Hát ru', e.hit ? 'neg' : 'pos'); this.status(`${e.p === this.me ? 'Bạn' : this.info[e.p].n} cất tiếng hát`); return 780; }
      case 'lang': { for (const P of G.pl) for (const c of P.s) if (c?.u === e.c && e.n < 3) c.lg = e.n; const L = ['Nga', 'Nhật', 'Việt'], x = h(`<div class="lgw"><p>${e.own ? 'An Thắng chọn' : 'Quay ngôn ngữ'}</p><div><ul>${Array.from({ length: e.own ? 1 : 10 }, (_, i, a) => `<li>Tiếng ${L[e.own ? e.n - 1 : (e.n + i + 2) % 3]}</li>`).join('')}</ul></div></div>`); if (!e.own) { const u = x.querySelector('ul'), k = 9; u.firstChild.parentNode.children[k].textContent = `Tiếng ${L[e.n - 1]}`; u.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-${k * 10}%)` }], { duration: motion.on ? 1150 : 1, easing: 'cubic-bezier(.1,.7,.2,1)', fill: 'forwards' }); } sfx.spin(!e.own); this.d.field.append(x); setTimeout(() => x.remove(), 1900); this.draw(); return 1950; }
      case 'step': { for (const P of G.pl) for (const c of P.m) if (c?.u === e.u) c.sp = e.n; this.draw(); sfx.place(); const [x, y] = this.xy(e.u); fx.ring(x, y, '#f0e3c4', this.g.ch * 0.45); this.float(x, y, `Tiến ${e.n}/3`, 'msg'); return 420; }
      case 'promo': sfx.evo(); this.title('Phong cấp'); return 750;
      case 'slide': this.swapM(e.p, e.a, e.p, e.b); sfx.place(); return 420;
      case 'trade': { const A = G.pl[e.p].m[e.i], B = G.pl[1 - e.p].m[e.j]; if (A) A.id = e.ids[0]; if (B) B.id = e.ids[1]; this.swapM(e.p, e.i, 1 - e.p, e.j); sfx.loot(); this.title('Trao đổi tù binh'); return 950; }
      case 'dice': sfx.coin(); this.title(`Xúc xắc: ${e.n}`); this.status(`${e.p === this.me ? 'Bạn' : this.info[e.p].n} tung được ${e.n}`); return 1000;
      case 'guess': { sfx.flip(); const x = h(`<div class="clash"><figure class="${e.ok ? 'w' : ''}"><div>${face(e.id)}</div><figcaption>${e.ok ? 'Đoán đúng' : 'Đoán sai'}</figcaption></figure></div>`); this.d.field.append(x); setTimeout(() => (e.ok ? sfx.up : sfx.down)(), 400); setTimeout(() => x.remove(), 1150); return 1200; }
      case 'coin': sfx.coin(); this.title(e.cat ? (e.h ? 'Mở hộp: vẫn sống' : 'Mở hộp: đã chết') : e.h ? 'Đồng xu: ngửa' : 'Đồng xu: sấp'); return 1000;
      case 'lock': this.title(`${e.p === this.me ? 'Bạn' : 'Đối thủ'} không thể tấn công lượt tới`); sfx.down(); return 1000;
      case 'turn': G.tp = e.p; G.turn = e.turn; G.sched?.forEach((x) => { x.n--; }); this.draw(); sfx.turn(); this.title(e.p === this.me ? 'Lượt của bạn' : `Lượt của ${this.info[e.p].n}`); return 850;
      case 'ph': G.ph = e.ph; this.phase(); if (e.ph === 'bp') { this.title('Chiến đấu'); return 700; } return e.ph === 'm2' || e.ph === 'end' ? 120 : 30;
      case 'over': {
        this.over = true; clearTimeout(this.heartT); const end = () => (e.w === this.me ? sfx.win : sfx.lose)(); if (e.why !== 'lp') { end(); return 500; }
        const k = G.pl[e.w].key; this.d.field.querySelectorAll('.call,.ttl,.float,.logp').forEach((x) => x.remove()); this.status(`${e.w === this.me ? 'Bạn' : this.info[e.w].n} tung đòn kết liễu`); this.unaim(); sfx.finish(k);
        try { this.fin = fx.finish(k, this.d.duel, deck(k).hue, { field: this.d.field, win: e.w === this.me, boss: deck(k).boss, motif: motifSvg(k), loser: this.info[1 - e.w].n, icon: (id) => iconPath(card(id).ic), pic }); this.fin.onclick = (v) => { v.stopPropagation(); this.skip?.(); }; this.finEnd = () => { sfx.hush(); end(); }; return this.fin.ms; } catch (x) { console.error(x); this.d.duel.querySelectorAll('.fin').forEach((y) => y.remove()); end(); return 500; }
      }
    }
    return 0;
  }
  // ---------- quân cờ ----------
  /** Các cột phía đối diện mà quân mang nước đi pc ngắm tới nếu đứng ở cột i. */
  sight(pc, i) { return ({ R: [0], B: [-1, 1], N: [-2, 2], Q: [-1, 0, 1] }[pc] || []).map((d) => 4 - i + d).filter((k) => k >= 0 && k < 5); }
  /** Vẽ tia ngắm của một quân cờ đang đứng trên sân. */
  beam(l) {
    this.d.field.querySelector('.beam')?.remove(); const pc = l.z === 'm' && l.c.up && l.c.ps === 'a' && this.G.aim && card(l.c.id)?.pc, K = pc ? this.sight(pc, l.i) : []; if (!K.length || l.c.fl?.includes('sil')) return;
    const D = deck(card(l.c.id).dk).hue[1]; this.d.field.append(h(`<svg class="beam" aria-hidden="true">${K.map((k) => { const t = this.at(1 - l.p, 'm', k); return `<path d="M${l.x} ${l.y}L${t.x} ${t.y}" stroke="${D}"/><circle cx="${t.x}" cy="${t.y}" r="${this.g.ch * 0.42}" stroke="${D}"/>`; }).join('')}</svg>`));
  }
  /** Các ô chọn được khi đặt quái, kèm lời nhắc ô đó ngắm được gì hoặc có đang bị chiếu không. */
  slotPick(q) {
    const me = this.me, O = this.G.pl[1 - me].m, pc = card(q.src)?.pc; this.d.slots.querySelectorAll('.pk').forEach((x) => x.remove()); if (!q) return;
    q.slots.forEach((i, n) => { const s = this.d.slots.querySelector(`[data-m=me${i}]`), K = this.sight(pc, i), hit = K.filter((k) => O[k]).length, open = (pc === 'R' || pc === 'Q') && !O[4 - i] && O.some(Boolean), bad = this.G.aim?.[me][i] || 0; const t = [open ? 'Đánh thẳng' : hit ? `Ngắm ${hit}` : '', bad > 1 ? 'Bị chiếu' : bad ? 'Bị ngắm' : ''].filter(Boolean); const b = h(`<button class="pk" aria-label="Cột ${i + 1}${t.length ? ': ' + t.join(', ') : ''}">${t.map((x) => `<span class="${x[0] === 'B' ? 'w' : ''}">${x}</span>`).join('')}</button>`); b.onclick = (e) => { e.stopPropagation(); sfx.click(); this.send([n]); }; s.append(b); });
    const a = h(`<div class="ask"><p>${esc(q.prompt)}</p></div>`); a.style.top = '6px'; this.d.ui.append(a);
  }
  /** Đổi chỗ hai ô quái trên bàn mà không chờ trạng thái mới. */
  swapM(p, i, r, j) { const A = this.G.pl[p].m, B = this.G.pl[r].m; [A[i], B[j]] = [B[j], A[i]]; this.draw(); }
  arrow(x1, y1, x2, y2) { this.unaim(); const e = h(`<svg style="position:absolute;inset:0;width:100%;height:100%;z-index:58;pointer-events:none"><defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff6a4d"/></marker></defs><path d="M${x1} ${y1}Q${(x1 + x2) / 2 + (y2 - y1) * 0.12} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="#ff6a4d" stroke-width="7" fill="none" stroke-linecap="round" marker-end="url(#ah)" opacity=".92"/></svg>`); this.arr = e; this.d.field.append(e); this.arrT = setTimeout(() => this.unaim(), 900); } // tự tan, dù đòn đánh có bị Bẫy chặn giữa chừng
  unaim() { clearTimeout(this.arrT); this.arr?.remove(); this.arr = null; this.els.forEach((x) => x.classList.remove('on')); }
  count(p, a, b) { const el = (p === this.me ? this.d.me : this.d.op).querySelector('.lp'), t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / 420); el.textContent = Math.round(a + (b - a) * k); if (k < 1 && !this.dead) requestAnimationFrame(f); else el.textContent = b; }; requestAnimationFrame(f); (p === this.me ? this.d.me : this.d.op).querySelector('.bar i').style.width = Math.min(100, (100 * b) / (this.G.lp0 || 12000)) + '%'; }
  /** Tọa độ giữa lá u (kể cả lá nằm trong Mộ hay tay). */
  spot(u) { const l = this.fc(u); return l ? { x: l.x, y: l.y } : { x: this.g.cx, y: this.g.H / 2 }; }
  /** Diễn hiệu ứng của một mắt xích trong chuỗi, ngay trước khi nó có tác dụng. */
  cast(L) {
    if (!L || !motion.on) return 0; const k = card(L.id), v = k?.v, raw = v?.[L.fx] || v?.[-1]; if (!raw) return 0; const [look, area = 'o'] = raw.split('@'), g = this.g, G = this.G, p = L.p, q = 1 - p, me = p === this.me, row = (s, z) => ({ x: g.cx, y: g.ys[(s === this.me ? 'm' : 'o') + z] });
    const of = (s, z) => (z === 's' ? [...G.pl[s].s, G.pl[s].f] : G.pl[s].m).filter((c) => c && c.u !== L.u).map((c) => this.spot(c.u)), one = (u) => (u && this.fc(u) ? [this.spot(u)] : []), A = area[0], Z = area.slice(1);
    let T = L.tg.length ? L.tg : A === 'A' ? one(this.atkU) : A === 'U' ? one(this.sumU) : A === 'c' ? one(L.u) : A === 'b' ? [...of(0), ...of(1)] : A === 'm' || A === 'e' ? of(p, Z[0] === 's' ? 's' : 'm').slice(0, A === 'e' ? 1 : 6) : look === 'tear' ? one(this.links?.[this.links.indexOf(L) - 1]?.u) : look === 'shield' ? one(this.atkU) : Z[0] === 's' ? of(q, 's') : of(q);
    if (['heal', 'book', 'gate', 'tomb', 'clock', 'field', 'note', 'fuse', 'moon'].includes(look)) T = []; const src = this.fc(L.u) && k.k === 'M' ? this.spot(L.u) : { x: g.cx, y: row(p, 's').y }, D = deck(k.dk) || deck('c'), grand = k.k !== 'M' && (L.fx === 0 || v[0] === undefined || L.fx === -1) ? v.g : 0, hand = (s) => ({ x: g.cx, y: s === this.me ? g.hy : g.oy }), pd = this.pile(me, 'd');
    this.cause = { k: look, g: grand, id: L.id, dk: k.dk, C: D.hue, dy: me ? -1 : 1 }; this.d.field.querySelectorAll('.call').forEach((x) => x.remove()); sfx.spell(look, grand);
    if (grand) { const t = h(`<div class="gname">${esc(k.n)}</div>`); t.style.setProperty('--b', D.hue[1]); this.d.field.append(t); setTimeout(() => t.remove(), 1150); }
    const ms = spell(look, grand, { u: g.ch, C: D.hue, cx: g.cx, W: g.W, H: g.H, src, tg: T.filter((t, i) => T.findIndex((z) => z.x === t.x && z.y === t.y) === i), own: row(p, 'm'), foe: row(q, 'm'), ownP: hand(p), foeP: hand(q), foeH: hand(q), hand: hand(p), deck: { x: pd.x, y: pd.y }, d: me ? -1 : 1, name: k.n, kill: !!v.g, alive: () => !this.dead, shake: (d = 0) => setTimeout(() => !this.dead && this.quake(), d), veil: (c, o, t) => { const f = h('<div class="veil"></div>'); f.style.cssText = `background:radial-gradient(ellipse at 50% 50%,${c}b0,${c} 90%);--o:${o};animation-duration:${t}ms`; this.d.field.append(f); setTimeout(() => f.remove(), t); }, flash: (c, d = 0) => setTimeout(() => { if (this.dead) return; const f = h('<div class="flsh"></div>'); f.style.background = c; this.d.field.append(f); setTimeout(() => f.remove(), 420); }, d) });
    return k.k === 'M' ? Math.min(ms, 360) : ms;
  }
  /** Nguyên liệu bay lên, xoáy vào nhau rồi nổ sáng. Trả về ms tới lúc quái Dung hợp bước ra. */
  fuseShow(M, id) {
    const g = this.g, D = deck(card(id).dk), b = h('<div class="fuse"></div>'), h0 = g.ch * 1.15, w0 = h0 * 0.686, cx = g.cx, cy = g.H / 2; b.style.setProperty('--a', D.hue[0]); b.style.setProperty('--b', D.hue[1]); b.style.setProperty('--k', D.hue[2]); b.innerHTML = '<i></i><i></i>'; this.d.field.append(b); sfx.fuse(); M = M.slice(0, 5);
    M.forEach((m, i) => { const e = h(`<div class="fm">${face(m.id)}</div>`), a0 = (i / M.length) * 6.283 - 1.571, F = []; e.style.cssText = `width:${w0}px;height:${h0}px;--h:${h0}px;left:${-w0 / 2}px;top:${-h0 / 2}px`; F.push({ transform: `translate(${m.x}px,${m.y}px) scale(.85)`, offset: 0 }); for (let k = 0; k <= 12; k++) { const t = k / 12, r = g.ch * 1.9 * (1 - t * t), a = a0 + t * t * 9; F.push({ transform: `translate(${cx + Math.cos(a) * r * 1.5}px,${cy + Math.sin(a) * r}px) scale(${1.06 - t * 0.7}) rotate(${t * t * 520}deg)`, filter: `brightness(${1 + t * t * 2.4})`, offset: 0.26 + t * 0.74 }); } b.append(e); e.animate(F, { duration: 980, fill: 'both', easing: 'linear' }); });
    fx.swirl(cx, cy, g.ch, [D.hue[1], '#ffffff', D.hue[0]]); setTimeout(() => { if (!this.dead) { this.quake(); fx.burst(cx, cy, ['#ffffff', D.hue[1]], 70, 620); } }, 960); setTimeout(() => b.remove(), 1330); return 1000;
  }
  bossShow(id, vip) { const k = card(id), D = deck(k.dk); this.d.field.querySelectorAll('.call').forEach((x) => x.remove()); const e = h(`<div class="bossfx"><div class="band"></div>${pic(id)}<h2>${esc(k.n)}</h2></div>`); e.style.setProperty('--a', D.hue[0]); e.style.setProperty('--b', D.hue[1]); e.style.setProperty('--k', D.hue[2]); e.style.setProperty('--m', motifSvg(k.dk)); this.d.field.append(e); if (vip) { e.classList.add('vip'); fx.goldRain(); setTimeout(() => this.quake(), 760); } sfx.boss(k.dk); fx.boss(k.dk, D.hue); setTimeout(() => this.quake(), 380); setTimeout(() => e.remove(), 1900); }

  // ---------- thao tác ----------
  status(t) { this.d.st.textContent = t; }
  phase() { const mine = this.G.tp === this.me; this.d.tn.textContent = `Lượt ${this.G.turn}`; this.d.duel.querySelectorAll('.phs span').forEach((s) => s.classList.toggle('on', s.dataset.k === this.G.ph)); return mine; }
  my() { return this.req && !this.req.wait && !this.paused ? this.req : null; }
  acts(u) { const q = this.my(); return q?.k === 'idle' ? q.acts.map((a, n) => ({ ...a, n })).filter((a) => a.u === u) : []; }
  inPlace(q) { return q.cards.every((c) => { const l = this.live?.get(c.u); return l && l.z !== 'g' && !(l.z === 'h' && l.p !== this.me); }); } // bài trên tay đối thủ thì phải mở khay để xem
  clearPick() { if (this.on !== null || this.sel.length) { this.on = null; if (this.my()?.k !== 'sel') this.sel = []; this.ui(); } if (this.view) { this.view = null; this.ui(); } }
  marks() {
    const q = this.my(), can = new Set(), tgt = new Set(), on = new Set(this.on ? [this.on] : []);
    if (q?.k === 'idle') q.acts.forEach((a) => a.u && can.add(a.u));
    if (q?.k === 'battle') { if (this.on) q.atks.forEach((a) => a.a === this.on && a.t && tgt.add(a.t)); else q.atks.forEach((a) => can.add(a.a)); }
    if (q?.k === 'sel' && this.inPlace(q)) { q.cards.forEach((c, i) => (this.sel.includes(i) ? on : q.hint === 'kill' ? tgt : can).add(c.u)); }
    if (q?.k === 'slot') this.G.pl[this.me].m.forEach((c, i) => c && q.slots.includes(i) && can.add(c.u));
    if (q?.k === 'opt' && q.re) q.re.forEach((u) => u && tgt.add(u));
    if (q?.on) on.add(q.on);
    for (const [u, el] of this.els) { el.classList.toggle('can', can.has(u)); el.classList.toggle('tgt', tgt.has(u)); el.classList.toggle('on', on.has(u)); }
    const G = this.G; if (!G) return; this.d.slots.querySelector('[data-k=meg]')?.classList.toggle('can', q?.k === 'idle' && G.pl[this.me].g.some((c) => can.has(c.u)));
    this.d.op.classList.toggle('tgt', !!(q?.k === 'battle' && this.on && q.atks.some((a) => a.a === this.on && !a.t)));
  }
  send(i) { if (this.sent) return; this.sent = true; const r = this.req; this.req = null; this.on = null; this.view = null; const s = this.sel; this.sel = []; this.ui(); this.cb.act(i, this.G.st).catch(() => { if (!this.req) { this.req = r; this.sel = s; } }).finally(() => { this.sent = false; this.ui(); }); }
  plateTap() { const q = this.my(); if (q?.k === 'battle' && this.on) { const n = q.atks.findIndex((a) => a.a === this.on && !a.t); if (n >= 0) this.send([n]); } }
  tap(u) {
    const l = this.live.get(u); if (!l) return; const c = l.c, q = this.my(); sfx.click();
    if (l.z === 'g') { this.openPile(l.p, 'g'); return; }
    if (q?.k === 'slot' && l.z === 'm' && l.me && q.slots.includes(l.i)) return this.send([q.slots.indexOf(l.i)]);
    if (c.id) this.detail(c.id, c); this.beam(l); const e = this.els.get(u); if (e) { e.classList.remove('glint'); void e.offsetWidth; e.classList.add('glint'); }
    if (!q) return;
    if (q.k === 'idle') { this.on = this.on === u ? null : this.acts(u).length ? u : null; this.ui(); }
    else if (q.k === 'battle') {
      if (this.on) { const n = q.atks.findIndex((a) => a.a === this.on && a.t === u); if (n >= 0) return this.send([n]); }
      this.on = this.on !== u && q.atks.some((a) => a.a === u) ? u : null; this.ui();
    } else if (q.k === 'sel' && this.inPlace(q)) { const i = q.cards.findIndex((x) => x.u === u); if (i >= 0) this.toggle(i); }
    else if (q.k === 'opt' && q.re) { const i = q.re.indexOf(u); if (i >= 0) this.send([i]); }
    else if (q.k === 'chain') { const i = q.cards.findIndex((x) => x.u === u); if (i >= 0) { this.sel = [i]; this.ui(); } }
  }
  toggle(i) { const q = this.req; if (q.look) return; const k = this.sel.indexOf(i); if (k >= 0) { if (q.max === 1) return this.send([i]); this.sel.splice(k, 1); } else { if (this.sel.length >= q.max) this.sel.shift(); this.sel.push(i); } sfx.pick(); this.ui(); }
  openPile(p, k) {
    const P = this.G.pl[p]; sfx.click(); if (k === 'd') return this.status(`Bộ bài còn ${P.dk} lá`); if (k === 'e' && !Array.isArray(P.e)) return this.status(`Extra Deck của đối thủ: ${P.e} lá`);
    if (!P[k].length) return this.status(k === 'g' ? 'Mộ đang trống' : 'Không có lá nào'); this.view = { p, k }; this.ui();
  }
  ui() {
    if (!this.G) return; const U = this.d.ui, q = this.my(), G = this.G; U.innerHTML = ''; this.d.acts.innerHTML = ''; this.phase(); if (this.live) this.marks();
    const autoOff = this.info?.[this.me]?.auto, ab = this.d.tools.querySelector('[data-t=auto]'); ab.textContent = autoOff ? 'Hỏi phản ứng: Tắt' : 'Hỏi phản ứng: Bật'; ab.classList.toggle('off', !!autoOff); ab.classList.toggle('warn', !!autoOff && G.pl[this.me].s.some((c) => c?.sq));
    if (G.over && !this.busy) return;
    if (!this.busy) this.status(this.paused ? 'Trận tạm dừng' : q ? (q.k === 'idle' ? `${q.prompt} của bạn` : q.k === 'battle' ? (q.stop ? 'Chọn quái để tấn công' : q.prompt) : 'Đang chờ bạn chọn') : this.req?.wait ? `${this.info[1 - this.me].n} đang suy nghĩ…` : '');
    this.d.slots.querySelectorAll('.pk').forEach((x) => x.remove());
    if (this.view) this.pileTray(q);
    if (!q) return; if (q.k === 'slot') return this.slotPick(q);
    const side = (t, c, i) => { const b = h(`<button class="btn ${c}">${t}</button>`); b.onclick = () => this.send([i]); this.d.acts.append(b); };
    if (q.k === 'idle') {
      const b = q.acts.findIndex((a) => a.k === 'battle'), e = q.acts.findIndex((a) => a.k === 'end'); this.d.acts.style.cssText = 'display:grid;gap:7px';
      if (b >= 0) side('Chiến đấu', 'red', b); if (e >= 0) side('Kết thúc lượt', 'gold', e);
      if (this.on) this.popover(this.on, this.acts(this.on).map((a) => ({ t: this.label(a), n: a.n, a })));
    } else if (q.k === 'battle') {
      if (q.stop) side('Dừng tấn công', 'gold', q.n - 1);
      if (this.on) { const n = q.atks.findIndex((a) => a.a === this.on && !a.t); if (n >= 0) this.popover(this.on, [{ t: 'Tấn công trực tiếp', n }]); for (const a of q.atks) if (a.a === this.on && a.t && (a.x || a.y)) { const l = this.live.get(a.t); if (l) { const m = h(`<span class="edg ${a.y ? 'w' : ''}">${a.x ? `Bạn +${a.x}` : ''}${a.x && a.y ? ', ' : ''}${a.y ? `Nó +${a.y}` : ''}</span>`); m.style.left = l.x + 'px'; m.style.top = l.y - l.h * 0.5 + 'px'; this.d.ui.append(m); } } }
    } else if (q.k === 'sel') { if (this.inPlace(q)) this.askBar(q); else this.selTray(q); }
    else if (q.k === 'opt') this.optTray(q); else if (q.k === 'chain') this.chainTray(q);
  }
  label(a) { const c = this.find(a.u), k = c && card(c.id); if (a.k === 'act') { if (k.vs && /đổi thế võ/.test(k.tx[k.fm[a.i]] || '')) return 'Đổi thế võ'; const same = this.acts(a.u).filter((x) => x.k === 'act').length > 1; return k.k === 'M' ? (same ? `Hiệu ứng ${(k.fm[a.i] ?? 0) + 1}` : 'Dùng hiệu ứng') : c.up && k.fm[a.i] !== undefined ? 'Dùng hiệu ứng' : 'Kích hoạt'; } return { ns: a.tr ? `Hiến tế ${a.tr}, triệu hồi` : 'Triệu hồi', set: a.tr ? `Hiến tế ${a.tr}, úp` : 'Úp quái', sst: 'Úp xuống sân', pos: c?.ps === 'a' ? 'Sang Thế Thủ' : 'Sang Thế Công', flip: 'Lật lên' }[a.k]; }
  find(u) { const l = this.live.get(u); if (l) return l.c; for (const P of this.G.pl) for (const z of ['g', 'x']) { const c = P[z].find((x) => x.u === u); if (c) return c; } return null; }
  popover(u, L) {
    const l = this.live.get(u); if (!l || !L.length) return; const up = l.y - l.h / 2 > L.length * 46 + 8, p = h(`<div class="pop ${up ? '' : 'dn'}"></div>`);
    p.style.left = Math.max(76, Math.min(this.g.W - 76, l.x)) + 'px'; p.style.top = (up ? Math.min(l.y - l.h * 0.62, this.g.H - 8) : l.y + l.h / 2 + 6) + 'px';
    for (const x of L) { const b = h(`<button class="btn ${x.n === L[0].n ? 'gold' : ''}">${x.t}</button>`); b.onclick = (e) => { e.stopPropagation(); this.send([x.n]); }; if (x.a?.k === 'act') { const c = this.find(u); b.onpointerenter = b.onfocus = () => this.detail(c.id, c, x.a.i); } p.append(b); }
    this.d.ui.append(p);
  }
  askBar(q) { const mid = this.g.ys.om + this.g.cell / 2 + this.g.ch * 0.09, onSeam = !q.cards.every((c) => this.live.get(c.u)?.z === 'h'); const a = h(`<div class="ask"><p>${esc(q.prompt)}</p></div>`); a.style.top = (onSeam ? 6 : mid - 26) + 'px'; if (this.sel.length >= q.min && this.sel.length) { const b = h('<button class="btn gold sm">Xác nhận</button>'); b.onclick = () => this.send([...this.sel]); a.append(b); } else if (!q.min) { const b = h('<button class="btn plain sm">Không chọn</button>'); b.onclick = () => this.send([]); a.append(b); } else if (q.max > 1) a.append(h(`<span>${this.sel.length}/${q.min}</span>`)); this.d.ui.append(a); }
  tray(title, eff) { const t = h(`<div class="tray"><div class="hd"><div><p>${esc(title)}</p>${eff ? `<p class="eff">${esc(eff)}</p>` : ''}</div><button class="btn plain sm">Xem sân</button></div><div class="cs"></div><div class="bt"></div></div>`); if (this.trayMin === this.req) t.classList.add('min'); const m = t.querySelector('.hd button'); const lab = () => { m.textContent = t.classList.contains('min') ? 'Mở lại' : 'Xem sân'; }; lab(); m.onclick = () => { t.classList.toggle('min'); this.trayMin = t.classList.contains('min') ? this.req : null; lab(); }; this.d.ui.append(t); return { t, cs: t.querySelector('.cs'), bt: t.querySelector('.bt') }; }
  tcard(c, on, f) { const b = h(`<button class="tc ${on ? 'on' : ''}">${c.id ? face(c.id) : back(this.G.pl[c.p ?? 1 - this.me]?.key, '', this.vip(c.p ?? 1 - this.me))}</button>`); b.onclick = () => { if (c.id) this.detail(c.id, this.find(c.u) || undefined, c.fx); f?.(b); }; return b; }
  selTray(q) {
    const { cs, bt } = this.tray(q.prompt + (q.max > 1 ? ` (${this.sel.length}/${q.max})` : '')), sc = this.scr?.q === q ? this.scr.x : 0;
    q.cards.forEach((c, i) => cs.append(this.tcard(c, this.sel.includes(i), () => { this.scr = { q, x: cs.scrollLeft }; this.toggle(i); }))); cs.scrollLeft = sc;
    if (q.look) { const o = h('<button class="btn gold">Đã xem</button>'); o.onclick = () => this.send([]); return bt.append(o); }
    const b = h('<button class="btn gold">Xác nhận</button>'); b.disabled = this.sel.length < q.min; b.onclick = () => this.send([...this.sel]); if (!q.min) { const n = h('<button class="btn plain">Không chọn</button>'); n.onclick = () => this.send([]); bt.append(n); } bt.append(b);
  }
  optTray(q) {
    const k = q.src && card(q.src), eff = q.yes && k.fm[q.fx] !== undefined ? k.tx[k.fm[q.fx]] : '', { t, cs, bt } = this.tray(q.prompt, eff); cs.remove();
    if (q.ch || q.re) bt.classList.add('col'); q.opts.forEach((o, i) => { const b = h(`<button class="btn ${i ? 'plain' : 'gold'}">${esc(o)}</button>`); b.onclick = () => this.send([i]); bt.append(b); }); t.style.left = 'auto'; t.style.maxWidth = '96%'; if (!eff && !q.ch) t.style.minWidth = '46%'; if (q.posq) t.querySelector('.hd button').remove();
  }
  chainTray(q) {
    const f = this.sel[0] ?? 0, k = card(q.cards[f].id), eff = k.tx[k.fm[q.fxs[f]]] || '', { cs, bt } = this.tray(q.prompt, eff && `${k.n}: ${eff}`); q.cards.forEach((c, i) => cs.append(this.tcard({ ...c, fx: q.fxs[i] }, this.sel.includes(i), () => { this.sel = this.sel[0] === i ? [] : [i]; this.scr = null; this.ui(); })));
    const n = h('<button class="btn plain">Không phản ứng</button>'), y = h('<button class="btn gold">Kích hoạt</button>'); n.onclick = () => this.send([]); y.disabled = !this.sel.length; y.onclick = () => this.send([...this.sel]); bt.append(n, y);
  }
  pileTray(q) {
    const { p, k } = this.view, P = this.G.pl[p], L = [...P[k]].reverse(), nm = { g: 'Mộ', x: 'Vùng trục xuất', e: 'Extra Deck' }[k], { cs, bt, t } = this.tray(`${nm} của ${p === this.me ? 'bạn' : 'đối thủ'} (${L.length} lá)`); t.classList.remove('min'); const m = t.querySelector('.hd button'); m.textContent = 'Đóng'; m.onclick = () => { this.view = null; this.ui(); };
    const A = q?.k === 'idle' ? q.acts.map((a, n) => ({ ...a, n })) : []; L.forEach((c) => { const ac = A.filter((a) => a.u === c.u), b = this.tcard(c, false, (el) => { cs.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); el.classList.add('on'); bt.innerHTML = ''; ac.forEach((a) => { const y = h('<button class="btn gold">Dùng hiệu ứng</button>'); y.onclick = () => this.send([a.n]); bt.append(y); if (c.id) this.detail(c.id, undefined, a.i); }); }); if (ac.length) b.classList.add('can'); cs.append(b); });
  }
  pause(v) { if (this.paused === v) return; this.paused = v; this.ui(); }
}

// ---------- nhật ký trận đấu ----------
const HOW = { ns: 'triệu hồi', fusion: 'Triệu hồi Dung hợp', ritual: 'Triệu hồi Nghi lễ', tok: 'triệu hồi quái phụ' };
const LP = { cost: 'trả', pay: 'mất', battle: 'mất', fx: 'mất' };
function logRows(L, me, names) {
  const who = (p) => (p === me ? 'Bạn' : names[p] || 'Đối thủ'), n = (id) => (id && id !== -1 ? `<b>${esc(card(id).n)}</b>` : 'lá úp'), q = (id) => (id === -1 || !id ? 'quái úp' : n(id)), num = (x) => Math.abs(x).toLocaleString('vi-VN');
  const T = {
    draw: (p, id, x) => `rút ${x.n} lá${x.ids.length ? `: ${x.ids.map((i) => esc(card(i).n)).join(', ')}` : ''}`, set: (p, id, x) => `úp ${id ? n(id) : x.m ? '1 quái' : '1 Phép/Bẫy'}`,
    find: (p, id) => `lấy ${n(id)} từ bộ bài lên tay`, salv: (p, id) => `lấy ${n(id)} từ Mộ lên tay`, loot: (p, id) => `cướp ${id ? n(id) : '1 lá'}`, bury: (p, id) => `đưa ${n(id)} từ bộ bài xuống Mộ`, mill: (p, id) => `đưa ${n(id)} trên đầu bộ bài xuống Mộ`,
    bounce: (p, id) => `bị trả ${id ? n(id) : '1 lá úp'} về tay`, ban: (p, id) => `bị trục xuất ${id ? n(id) : '1 lá úp'}`, disc: (p, id) => `bỏ ${n(id)} từ tay`, cost: (p, id) => `trả giá bằng ${n(id)}`, banc: (p, id) => `trục xuất ${n(id)} để trả giá`,
    trib: (p, id) => `hiến tế ${id ? n(id) : '1 quái úp'}`, mat: (p, id) => `dùng ${id ? n(id) : '1 quái úp'} làm nguyên liệu`, sky: (p, id, x) => (x.n ? 'Đêm xuống' : 'Trời sáng'), th: (p, id, x) => `cho ${q(id)} đổi sang thế ${STANCE[x.n]}`, foist: (p, id) => `đang giữ ${n(id)} do đối phương gửi sang`, hang: (p, id) => `biểu quyết treo cổ ${q(id)}`, brawl: (p, id, x) => `cho ${q(id)} (${x.A}) đấu tay đôi với ${q(x.b)} (${x.B})`, bond: (p, id, x) => `se duyên ${q(id)} với ${q(x.b)}`,
    sing: (p, id, x) => `cho ${q(id)} hát, ${x.h ? 'gây sát thương' : 'hồi LP'}`, lang: (p, id, x) => `${x.own ? 'chọn' : 'quay trúng'} tiếng ${['', 'Nga', 'Nhật', 'Việt'][x.n]} cho ${q(id)}`, steal: (p, id) => `giành quyền điều khiển ${id ? n(id) : '1 quái úp'}`, back: (p, id) => `nhận lại ${id ? n(id) : '1 quái úp'}`,
    copy: (p, id, x) => `có ${x.from ? n(x.from) : '1 quái'} biến thành bản sao của ${n(id)}`, act: (p, id, x) => `kích hoạt ${n(id)}${x?.n ? ` (nối chuỗi ${x.n})` : ''}`, sum: (p, id, x) => `${HOW[x.how] || 'triệu hồi đặc biệt'} ${n(id)}`, flip: (p, id) => `có ${n(id)} lật ngửa`,
    atk: (p, id, x) => `cho ${q(id)} tấn công ${x.d === 0 ? 'trực tiếp' : q(x.d)}`, die: (p, id) => `có ${id ? n(id) : '1 lá úp'} bị phá hủy`, neg: (p, id) => `${id ? n(id) : 'Lá đó'} bị vô hiệu`,
    lp: (p, id, x) => `${x.n > 0 ? 'hồi' : LP[x.w] || 'mất'} ${num(x.n)} LP, còn ${num(x.lp)}`, clash: (p, id, x) => `đọ bài: ${esc(card(x.ids[0]).n)} (Cấp ${x.v[0]}) và ${esc(card(x.ids[1]).n)} (Cấp ${x.v[1]}), ${x.win ? 'thắng' : 'không thắng'}`,
    chose: (p, id, x) => `chọn: ${esc(x.x)}`, fired: (p, id) => `có hẹn giờ của ${n(id)} kích hoạt`, paid: (p, id, x) => `lĩnh ${x.n} tiền thưởng trên ${n(id)}`, sin: (p, id, x) => `đang mang ${x.n} ấn tội`,
    san: (p, id, x) => `${x.d > 0 ? 'hồi' : 'mất'} ${Math.abs(x.d)} Tỉnh Táo, còn ${x.n}`, mad: () => 'mất trí', daze: () => 'hoang mang nên mục tiêu bị chọn ngẫu nhiên', lk: () => 'bị ảo giác khóa 1 lá trên tay', veer: (p, id) => `lái đòn tấn công sang ${q(id)}`, whim: (p, id, x) => `nhận hiệu ứng ngẫu nhiên: ${esc(x.x)}`, dig: (p, id) => `lấy ${id ? n(id) : '1 lá'} từ trên cùng bộ bài`,
    dice: (p, id, x) => `tung xúc xắc được ${x.n}`, guess: (p, id, x) => `đoán ${x.ok ? 'đúng' : 'sai'} lá ${n(id)}`, trade: (p, id, x) => `đổi ${n(id)} lấy ${n(x.b)}`, step: (p, id, x) => `cho ${n(id)} tiến tới bước ${x.n}/3`, promo: () => 'phong cấp Tốt',
    coin: (p, id, x) => (x.cat ? (x.h ? 'Mở hộp: vẫn sống' : 'Mở hộp: đã chết') : `Tung đồng xu: ${x.h ? 'ngửa' : 'sấp'}`), feud: (p, id, x) => { const f = feud(x.i); return `Oan gia ngõ hẹp: ${n(f.a)} gặp ${n(f.b)}. ${f.label[0]}`; }, over: (p, id, x) => `${p === me ? 'Bạn thắng' : `${esc(who(p))} thắng`}${x.why === 'surrender' ? ' vì đối phương đầu hàng' : x.why === 'deck' ? ' vì đối phương hết bài để rút' : ''}`,
  }, bare = { sky: 1, coin: 1, neg: 1, feud: 1, over: 1 };
  return L.map(([k, p, id, x]) => {
    if (k === 'turn') return `<h4 class="${p === me ? 'me' : ''}">Lượt ${x.n}: ${esc(who(p))}</h4>`; if (!T[k]) return '';
    const shown = id && id !== -1 ? id : 0, t = T[k](p, id, x), cls = `${p === me ? 'me' : 'op'} ${k === 'lp' ? (x.n > 0 ? 'up' : 'down') : k === 'feud' || k === 'over' ? 'big' : ''}`, body = `<span>${bare[k] ? '' : `${esc(who(p))} `}${t}</span>`;
    return shown ? `<button class="${cls}" data-id="${shown}">${pic(shown)}${body}</button>` : `<p class="${cls}">${body}</p>`;
  }).join('') || '<p class="empty">Trận vừa bắt đầu, chưa có gì để ghi.</p>';
}
