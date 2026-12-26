import { pic, card, deck, decks, esc, face, setArt, stars } from './art.js';
import { api, ApiError, errText } from './net.js';
import { Board } from './board.js';
import { GUIDE } from './text.js';
import { sfx, soundOn, toggleSound, unlock } from './sfx.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), modal = $('#modal');
const store = { get rooms() { try { return JSON.parse(localStorage.getItem('nt.rooms')) || {}; } catch { return {}; } }, save(c, t) { const r = this.rooms; r[c] = { t, at: Date.now() }; const k = Object.keys(r).sort((a, b) => r[b].at - r[a].at).slice(0, 12); localStorage.setItem('nt.rooms', JSON.stringify(Object.fromEntries(k.map((x) => [x, r[x]])))); }, drop(c) { const r = this.rooms; delete r[c]; localStorage.setItem('nt.rooms', JSON.stringify(r)); } };
let S = null, board = null, timer = 0, toastT = 0, wake = null;
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
function toast(t, ms = 3200) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });

// ---------- trang chủ ----------
function home(code = '') {
  stop(); S = null; board?.destroy(); board = null; document.body.classList.remove('dueling'); history.replaceState(null, '', code ? `/?p=${code}` : '/');
  const R = Object.entries(store.rooms).sort((a, b) => b[1].at - a[1].at)[0], fan = ['oly', 'kl', 'dv', 'rg', 'tc'].map((k) => deck(k).boss), nm = localStorage.getItem('nt.name') || '';
  app.innerHTML = `<div class="home"><div class="drum"></div><div><h1 class="logo"><span>Nghịch</span><span>Thiên</span></h1><p class="tag">Rút một lá, đổi cả thiên mệnh.</p>
    <form><label><span>Tên của bạn</span><input class="inp" name="n" maxlength="16" autocomplete="nickname" placeholder="Tên của bạn" value="${esc(nm)}"></label>
    ${code ? `<button class="btn gold" data-a="join">Vào phòng ${esc(code)}</button><button type="button" class="btn plain" data-a="back">Về trang chủ</button>` : `<button type="button" class="btn gold" data-a="create">Tạo phòng</button><div class="join"><input class="inp" name="c" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Nhập mã phòng" aria-label="Mã phòng"><button class="btn" data-a="join">Vào phòng</button></div>`}</form>
    ${R && !code ? `<div class="resume" style="margin-top:12px"><span>Phòng gần nhất: <b>${R[0]}</b></span><button class="btn sm" data-a="resume">Quay lại</button></div>` : ''}
    <div class="links"><button class="link" data-a="cards">Xem ${Object.values(ALL.cards).filter((c) => c.sb !== 'token').length} lá bài</button><button class="link" data-a="guide">Luật chơi</button></div></div>
    <div class="fan">${fan.map((id, i) => `<div class="fc" style="--i:${i - 2};--n:${i}">${face(id)}</div>`).join('')}</div></div>`;
  const f = $('form', app), name = () => { const n = f.n.value.trim(); localStorage.setItem('nt.name', n); return n; };
  const enter = async (fn, b) => { b.disabled = true; try { const r = await fn(); store.save(r.code, r.token); open(r.code, r.token); } catch (e) { toast(errText(e.code)); b.disabled = false; } };
  const join = (b) => { const c = (code || f.c.value).trim().toUpperCase(); if (c.length !== 5) { toast('Mã phòng gồm 5 ký tự.'); f.c?.focus(); return; } const t = store.rooms[c]?.t; if (t) return open(c, t); enter(() => api({ a: 'join', c, n: name() }), b); };
  f.onsubmit = (e) => { e.preventDefault(); if (!code && !f.c.value.trim()) return enter(() => api({ a: 'create', n: name() }), $('[data-a=create]', f)); join($('[data-a=join]', f)); };
  app.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'join') return; sfx.click(); if (a === 'create') enter(() => api({ a: 'create', n: name() }), b); if (a === 'back') home(); if (a === 'resume') open(R[0], R[1].t); if (a === 'cards') browse(); if (a === 'guide') guide(); };
}

// ---------- kết nối phòng ----------
function stop() { clearTimeout(timer); timer = 0; }
function open(code, token) {
  stop(); app.onclick = null; history.replaceState(null, '', `/?p=${code}`); store.save(code, token);
  S = { code, token, v: -1, w: null, on: [true, true], hb: 0, em: 0, first: true, fail: 0 }; app.innerHTML = '<p class="boot">Đang vào phòng…</p>'; poll(); keepAwake();
}
async function poll() {
  stop(); const me = S; if (!me || document.hidden) return; const now = Date.now(), hb = now - me.hb > 3500 ? 1 : 0;
  try { const r = await api({ a: 'poll', c: me.code, t: me.token, v: me.v, hb }); if (S !== me) return; if (hb) me.hb = now; if (me.fail > 1) toast('Đã kết nối lại.'); me.fail = 0; take(r); }
  catch (e) { if (S !== me) return; if (e.code === 'noroom' || e.code === 'auth') { store.drop(me.code); toast(errText(e.code), 6000); return home(); } me.fail++; if (me.fail === 2 || e.code === 'noredis') toast(errText(e.code), 8000); }
  next();
}
function next() { stop(); if (!S || document.hidden) return; const w = S.w, q = w?.G?.req, solo = w && !S.on[1 - w.me]; timer = setTimeout(poll, S.fail ? Math.min(6000, 900 * S.fail) : solo ? 2200 : w?.phase === 'duel' ? (q?.wait ? 850 : 2600) : 1500); }
async function call(b) { const me = S; const r = await api({ ...b, c: me.code, t: me.token }); if (S !== me) return r; if (r.w) me.hb = Date.now(); take(r); next(); return r; }
const act = (b) => call(b).catch((e) => { toast(errText(e.code)); if (e.code === 'late' || e.code === 'state') { S.v = -1; } poll(); throw e; });
function take(r) {
  const old = S.on; if (r.on) S.on = r.on;
  if (r.em && r.em.s > S.em) { if (S.em || Date.now() - r.em.t < 5000) board?.emote(r.em.p, r.em.e); S.em = r.em.s; }
  if (r.w && r.v > S.v) { const p = S.w; S.v = r.v; S.w = r.w; if (p && p.phase !== 'duel' && p.pl.filter(Boolean).length < r.w.pl.filter(Boolean).length) sfx.join(); render(p); } else if (S.w && old.some((x, i) => x !== S.on[i])) presence(old);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S) { S.hb = 0; poll(); keepAwake(); } else stop(); });
addEventListener('online', () => S && poll());
async function keepAwake() { try { wake = await navigator.wakeLock?.request('screen'); } catch { wake = null; } }

// ---------- phòng chờ ----------
const DIFF = ['', 'Dễ', 'Vừa', 'Khó'];
function render(prev) {
  const w = S.w;
  if (w.note === 'updated' && prev) toast('Game vừa được cập nhật luật nên trận cũ không tiếp tục được. Hãy bắt đầu trận mới.', 7000);
  if (w.note === 'autoon') toast('Đã bật lại Hỏi phản ứng vì bạn vừa úp bài.');
  if (w.phase === 'lobby' || w.phase === 'ban') { if (board) { board.destroy(); board = null; } document.body.classList.remove('dueling'); return lobby(); }
  if (!board) { modal.innerHTML = ''; app.onclick = null; app.innerHTML = '<div id="b"></div>'; document.body.classList.add('dueling'); board = new Board($('#b'), { act: (i, s) => act({ a: 'act', i, s }), auto: () => act({ a: 'auto', r: S.w.pl[S.w.me].auto ? 0 : 1 }).then(() => toast(S.w.pl[S.w.me].auto ? 'Đã tắt: bạn sẽ không phản ứng, kể cả với Bẫy đang úp.' : 'Đã bật hỏi phản ứng.')).catch(() => {}), emote: (e) => call({ a: 'emote', e }).catch(() => {}), soundOn, toggleSound, menu, settled: () => cover() }); full(); }
  w.G.gid = w.games - (w.phase === 'over' ? 1 : 0); board.push(w.G, w.me, w.pl); presence(S.on, true);
}
function presence(old, quiet) { const w = S.w; if (w.phase === 'lobby' || w.phase === 'ban') return lobbyHead(); if (!quiet && w.phase === 'duel' && old[1 - w.me] !== S.on[1 - w.me]) (S.on[1 - w.me] ? sfx.join : sfx.pause)(); board?.pause(w.phase === 'duel' && !S.on[1 - w.me]); cover(); }
function cover() {
  const f = $('.field'); if (!f || !S?.w || !board) return; const w = S.w, op = w.pl[1 - w.me], paused = w.phase === 'duel' && !S.on[1 - w.me]; const key = paused ? 'p' : w.phase === 'over' && !board.busy ? 'o' : ''; const cur = $('.cover', f); if (cur?.dataset.k === key) return; cur?.remove(); if (!key) return;
  let e;
  if (key === 'p') { e = h(`<div class="cover"><h2>Trận tạm dừng</h2><p>${esc(op.n)} đã rời trận hoặc mất kết nối. Trận tự tiếp tục khi ${esc(op.n)} mở lại đường dẫn trên thiết bị cũ.</p><div class="row"><button class="btn gold" data-a="copy">Chép đường dẫn</button><button class="btn plain" data-a="leave">Rời phòng</button></div></div>`); }
  else { const win = w.G.over.w === w.me, why = { lp: win ? 'Đối thủ đã hết LP.' : 'Bạn đã hết LP.', deck: win ? 'Đối thủ không còn lá để rút.' : 'Bạn không còn lá để rút.', surrender: win ? 'Đối thủ đã đầu hàng.' : 'Bạn đã đầu hàng.' }[w.G.over.why]; e = h(`<div class="cover end ${win ? '' : 'lose'}"><div class="res"><h2>${win ? 'Chiến thắng' : 'Thất bại'}</h2><p>${why}</p><p class="sc">${esc(w.pl[w.me].n)} ${w.score[w.me]} : ${w.score[1 - w.me]} ${esc(op.n)}</p></div>${recap(w)}<div class="row"><button class="btn gold" data-a="again">Đấu lại</button><button class="btn plain" data-a="leave">Rời phòng</button></div></div>`); }
  e.dataset.k = key; e.onclick = (v) => { const a = v.target.closest('[data-a]')?.dataset.a; if (a === 'copy') copy(); if (a === 'leave') home(); if (a === 'again') act({ a: 'again' }).catch(() => {}); }; f.append(e);
}
/** Màn tổng kết: lá sáng giá nhất, cú lật kèo và bảng so số liệu hai bên. */
function recap(w) {
  const R = w.G.sum; if (!R) return ''; const me = R.pl[w.me], op = R.pl[1 - w.me], W = w.G.over.w, win = R.pl[W], N = (p) => esc(w.pl[p].n), n = (x) => x.toLocaleString('vi-VN'), top = win.top[0];
  const row = (t, a, b) => `<tr><td class="${a > b ? 'hi' : ''}">${n(a)}</td><th scope="row">${t}</th><td class="${b > a ? 'hi' : ''}">${n(b)}</td></tr>`;
  const best = R.pl.map((P, p) => ({ p, h: P.hit })).filter((x) => x.h && card(x.h[1])).sort((a, b) => b.h[0] - a.h[0])[0], L = [];
  if (best) L.push(`<b>Đòn mạnh nhất:</b> ${esc(card(best.h[1]).n)} của ${N(best.p)}, ${n(best.h[0])} sát thương.`);
  if (win.gap >= 2500) L.push(`<b>Lật kèo:</b> ${N(W)} từng kém ${n(win.gap)} LP ở lượt ${win.gapT} mà vẫn thắng.`);
  return `<div class="recap">${top ? `<figure><div class="mvp">${face(top[0])}</div><figcaption><b>Lá xuất sắc nhất</b>${esc(card(top[0]).n)}, ${n(top[1])} sát thương</figcaption></figure>` : ''}<div><table><thead><tr><th scope="col">${N(w.me)}</th><td>${R.turns} lượt</td><th scope="col">${N(1 - w.me)}</th></tr></thead><tbody>${row('Sát thương gây ra', me.dmg, op.dmg)}${row('Quái đã hạ', me.kill, op.kill)}${row('Triệu hồi đặc biệt', me.ss, op.ss)}${row('Phép và Bẫy đã dùng', me.st, op.st)}${row('LP đã hồi', me.heal, op.heal)}</tbody></table>${L.map((x) => `<p>${x}</p>`).join('')}</div></div>`;
}
const link = () => `${location.origin}/?p=${S.code}`;
async function copy() { try { await navigator.clipboard.writeText(link()); toast('Đã chép đường dẫn.'); } catch { prompt('Chép đường dẫn này:', link()); } }
async function share() { if (navigator.share) try { return await navigator.share({ title: 'Nghịch Thiên', text: `Vào đấu bài với tôi, mã phòng ${S.code}`, url: link() }); } catch (e) { if (e.name === 'AbortError') return; } copy(); }
function lobbyHead() {
  const w = S.w, box = $('.lhead .who'); if (!box) return; const st = (i) => { const p = w.pl[i]; if (!p) return '<span class="no">Đang chờ người chơi thứ hai</span>'; return `<span><b>${esc(p.n)}</b>${i === w.me ? ' (bạn)' : ''} <span class="${p.ready || (w.phase === 'ban' && p.banned) ? 'ok' : 'no'}">${!S.on[i] ? 'mất kết nối' : p.ready ? 'sẵn sàng' : w.phase === 'ban' ? (p.banned ? 'đã cấm xong' : 'đang cấm bộ') : 'đang chọn bài'}</span></span>`; };
  box.innerHTML = st(w.me) + st(1 - w.me) + (w.games ? `<span>Tỉ số ${w.score[w.me]} : ${w.score[1 - w.me]}</span>` : '');
  const B = $('.lhead .bans'); B.innerHTML = w.me === 0 ? `<span>Mỗi người cấm</span>${[0, 1, 2].map((n) => `<button data-n="${n}" aria-pressed="${w.bans === n}">${n}</button>`).join('')}<span>bộ</span>` : `<span>${w.bans ? `Mỗi người cấm ${w.bans} bộ` : 'Không cấm bộ nào'}</span>`;
}
function lobby() {
  const w = S.w, P = w.pl[w.me], ban = w.phase === 'ban', out = (k) => !ban && w.pl.some((p) => p?.ban?.includes(k)); if (!ban || !S.ban) S.ban = []; if (ban && P.banned) S.ban = P.ban;
  S.look = S.look || P.deck || localStorage.getItem('nt.deck') || 'oly'; if (!deck(S.look)) S.look = 'oly';
  if (!$('.lobby')) {
    modal.innerHTML = ''; app.innerHTML = `<div class="lobby"><header class="lhead"><button class="btn sm plain" data-a="leave">Rời phòng</button><span>Mã phòng <span class="code">${S.code}</span></span><button class="btn sm" data-a="share">Mời bạn</button><div class="bans"></div><div class="who"></div></header><div class="lmain"><div class="decks">${decks().map((d) => `<button class="dk" data-d="${d.key}" style="--a:${d.hue[0]};--k:${d.hue[2]}">${pic(d.boss)}<b>${esc(d.name)}</b></button>`).join('')}</div><section class="dinfo"></section></div></div>`;
    app.onclick = (e) => { const d = e.target.closest('[data-d]'), a = e.target.closest('[data-a]')?.dataset.a, c = e.target.closest('[data-c]'), n = e.target.closest('[data-n]'); if (d || a || c || n) sfx.click();
      if (n && +n.dataset.n !== S.w.bans) { const go = () => act({ a: 'bans', n: +n.dataset.n }).catch(() => {}); if (S.w.pl.some((p) => p?.banned || p?.ready)) dialog('Đổi số bộ bị cấm?', [['Giữ nguyên', 'gold'], ['Đổi và cấm lại từ đầu', '', go]]); else go(); }
      if (d) { if (S.w.pl[S.w.me].ready) return toast('Bấm “Chọn lại” trước khi đổi bộ bài.'); S.look = d.dataset.d; if (S.w.phase === 'ban' && !S.w.pl[S.w.me].banned) { const k = S.ban.indexOf(S.look); if (k >= 0) S.ban.splice(k, 1); else { if (S.ban.length >= S.w.bans) S.ban.shift(); S.ban.push(S.look); } } lobby(); } if (c) browse(S.look, c.dataset.c);
      if (a === 'leave') home(); if (a === 'share') share(); if (a === 'view') browse(S.look); if (a === 'guide') guide(); if (a === 'ban') act({ a: 'ban', d: S.ban }).catch(() => {});
      if (a === 'ready') { const b = e.target.closest('button'); b.disabled = true; localStorage.setItem('nt.deck', S.look); (async () => { if (S.w.pl[S.w.me].deck !== S.look) await act({ a: 'deck', d: S.look }); await act({ a: 'ready', r: 1 }); })().catch(() => {}); } if (a === 'unready') act({ a: 'ready', r: 0 }).catch(() => {}); };
  }
  lobbyHead(); document.querySelectorAll('.dk').forEach((b) => { const k = b.dataset.d, x = ban ? S.ban.includes(k) : out(k); b.setAttribute('aria-pressed', k === S.look); b.classList.toggle('out', x); b.querySelector('i')?.remove(); if (x) b.insertAdjacentHTML('beforeend', `<i>${ban ? 'Cấm' : 'Bị cấm'}</i>`); });
  const d = deck(S.look), I = $('.dinfo'), tops = [d.boss, ...d.extra].slice(0, 5); I.style.setProperty('--b', d.hue[1]); I.style.setProperty('--k', d.hue[2]);
  const foot = ban
    ? (P.banned ? `<p>${P.ban.length ? `Bạn đã cấm ${P.ban.map((k) => esc(deck(k).name)).join(' và ')}.` : 'Bạn không cấm bộ nào.'} Đang chờ ${esc(w.pl[1 - w.me].n)}.</p>` : `<p>Chạm vào bộ bạn không muốn gặp. Cả hai chỉ thấy lựa chọn của nhau khi cùng cấm xong.</p><button class="btn red" data-a="ban">${S.ban.length ? `Cấm ${S.ban.map((k) => esc(deck(k).name)).join(' và ')}` : 'Không cấm bộ nào'}</button>`)
    : P.ready ? `<p>${w.pl[1 - w.me] ? 'Đang chờ đối thủ sẵn sàng.' : 'Gửi đường dẫn mời để có đối thủ.'}</p><button class="btn plain" data-a="unready">Chọn lại</button>`
      : `${out(S.look) ? '<p>Bộ này đã bị cấm ở ván này. Hãy chọn bộ khác.</p>' : !w.pl[1] && w.bans ? '<p>Khi bạn của bạn vào phòng, hai người sẽ cấm bộ trước rồi mới chọn.</p>' : ''}<button class="btn gold" data-a="ready" ${out(S.look) || (!w.pl[1] && w.bans) ? 'disabled' : ''}>Sẵn sàng với bộ này</button>`;
  I.classList.toggle('banning', ban);
  I.innerHTML = `${ban ? `<p class="step">Lượt cấm: ${S.ban.length}/${w.bans}</p>` : ''}<h2>${esc(d.name)}</h2><p>${esc(d.desc)}</p><dl class="d"><dt>Trùm</dt><dd>${esc(card(d.boss).n)}</dd><dt>Lối chơi</dt><dd>${esc(d.style)}</dd><dt>Độ khó</dt><dd>${DIFF[d.diff]}</dd></dl><div class="mini">${tops.map((id) => `<button data-c="${id}" aria-label="${esc(card(id).n)}">${face(id)}</button>`).join('')}</div><div class="foot">${foot}<button class="btn plain" data-a="view">Xem <span class="n54">đủ 54 </span>lá</button></div>`;
}
function full() { if (matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); }

// ---------- cửa sổ ----------
const close = () => { modal.innerHTML = ''; };
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (modal.firstChild) close(); else board?.clearPick(); } });
function guide() { modal.innerHTML = `<div class="mo"><header><h2>Luật chơi</h2><button class="btn sm">Đóng</button></header><div class="guide">${GUIDE}</div></div>`; $('header .btn', modal).onclick = close; $('[data-a=credits]', modal).onclick = credits; }
// nguồn từng tranh: giấy phép CC BY / BY-SA yêu cầu ghi tên tác giả
let CRED = null; const loadCred = async () => (CRED ||= await fetch('art/credits.json').then((r) => r.json()).catch(() => ({})));
const credLine = (c) => c && `<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c[0])}" target="_blank" rel="noopener">${esc(c[0].replace(/_/g, ' ').replace(/\.[a-z]+$/i, ''))}</a>${c[1] ? `, ${esc(c[1])}` : ''} (${esc(c[2])})`;
async function credits() {
  modal.innerHTML = `<div class="mo"><header><h2>Nguồn tranh</h2><button class="btn sm">Đóng</button></header><div class="guide"><div><p>Tranh lá bài lấy từ Wikimedia Commons. Mọi tranh đều đã được cắt khung và chỉnh màu. Vài tranh khủng long được ghép nền phong cảnh từ các ảnh khác trong danh sách này. Các bản chỉnh từ ảnh CC BY-SA được phát hành lại theo đúng giấy phép CC BY-SA của ảnh gốc.</p><ul class="cr"></ul></div></div></div>`; $('header .btn', modal).onclick = close;
  const C = await loadCred(); const u = $('.cr', modal); if (u) u.innerHTML = Object.entries(C).map(([i, c]) => `<li><b>${esc(card(i)?.n || i)}</b>: ${credLine(c)}</li>`).join('');
}
function dialog(t, L) { modal.innerHTML = `<div class="dlg"><div role="dialog" aria-modal="true"><h2>${t}</h2><div style="display:grid;gap:9px"></div></div></div>`; const b = $('.dlg div div', modal); L.forEach(([n, c, f]) => { const x = h(`<button class="btn ${c}">${n}</button>`); x.onclick = () => { close(); f?.(); }; b.append(x); }); $('.dlg', modal).onclick = (e) => { if (e.target.className === 'dlg') close(); }; }
function menu() {
  const L = [['Đấu tiếp', 'gold'], ['Luật chơi', '', guide], ['Xem bộ bài của tôi', '', () => browse(S.w.pl[S.w.me].deck)], ['Rời phòng, quay lại sau', '', () => dialog('Rời phòng?', [['Ở lại', 'gold'], ['Rời phòng. Trận sẽ tạm dừng chờ tôi', '', () => home()]])]];
  if (S.w.phase === 'duel') L.push(['Đầu hàng', 'red', () => dialog('Đầu hàng ván này?', [['Đấu tiếp', 'gold'], ['Đầu hàng', 'red', () => act({ a: 'surrender' }).catch(() => {})]])]); dialog('Tạm nghỉ', L);
}
function browse(key = 'oly', focus) {
  modal.innerHTML = `<div class="mo"><header><div class="tabs">${[...decks(), deck('c')].map((d) => `<button data-k="${d.key}">${esc(d.name)}</button>`).join('')}</div><button class="btn sm" data-x>Đóng</button></header><div class="browse"><div class="grid"></div><section class="detail"></section></div></div>`;
  const G = $('.grid', modal), show = (id) => { const k = card(id); G.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); G.querySelector(`[data-i="${id}"]`)?.classList.add('on'); $('.detail', modal).innerHTML = `<div class="top"><div class="im">${pic(id)}</div><div><h3>${esc(k.n)}</h3>${k.k === 'M' ? stars(k.lv) : ''}<p class="k">${k.kd}${k.k === 'M' ? `, Cấp ${k.lv}` : ''}</p>${k.k === 'M' ? `<p class="k">${k.rc}, hệ ${k.at}${k.tg ? `, ${k.tg}` : ''}</p><p class="num"><span>CÔNG ${k.a}</span> <span>THỦ ${k.d}</span></p>` : ''}</div></div><div class="tx">${k.tx.map((t) => `<p>${esc(t)}</p>`).join('') || '<p class="empty">Quái Thường, không có hiệu ứng.</p>'}</div><p class="src"></p>`; loadCred().then((C) => { const e = $('.src', modal); if (e && C[id] && G.querySelector('.on')?.dataset.i === id) e.innerHTML = 'Tranh: ' + credLine(C[id]); }); };
  const tab = (k, f) => {
    modal.querySelectorAll('.tabs button').forEach((b) => { b.setAttribute('aria-pressed', b.dataset.k === k); if (b.dataset.k === k) b.scrollIntoView({ inline: 'center', block: 'nearest' }); });
    const d = deck(k), n = {}; (d.main || []).forEach((i) => { n[i] = (n[i] || 0) + 1; }); const ids = d.main ? Object.keys(n) : cardsOf('c'), sec = (t, L) => (L.length ? `<h3>${t}</h3>` + L.map((i) => `<button data-i="${i}" aria-label="${esc(card(i).n)}">${face(i)}${n[i] > 1 ? `<span class="x">×${n[i]}</span>` : ''}</button>`).join('') : '');
    G.innerHTML = d.main ? sec('30 lá riêng', ids.filter((i) => card(i).dk === k)) + sec('4 quái Dung hợp trong Extra Deck', d.extra) + sec('20 lá dùng chung', ids.filter((i) => card(i).dk === 'c')) : sec(`${ids.length} lá dùng chung cho các bộ`, ids); G.scrollTop = 0; show(f || d.boss || ids[0]);
  };
  modal.firstChild.onclick = (e) => { const i = e.target.closest('[data-i]'), k = e.target.closest('[data-k]'); if (i) { sfx.click(); show(i.dataset.i); } if (k) { sfx.click(); tab(k.dataset.k); } if (e.target.closest('[data-x]')) close(); }; tab(key, focus);
}
let ALL = null; const cardsOf = (k) => Object.keys(ALL.cards).filter((i) => ALL.cards[i].dk === k && ALL.cards[i].sb !== 'token');

// ---------- khởi động ----------
(async () => {
  try { const [c, i, x] = await Promise.all(['cards.json', 'icons.json', 'art/index.json'].map((f) => fetch(f).then((r) => { if (!r.ok) throw 0; return r.json(); }))); ALL = c; setArt(c, i, x); } catch { app.innerHTML = '<p class="boot">Không tải được dữ liệu bài. Hãy tải lại trang.</p>'; return; }
  const code = (new URLSearchParams(location.search).get('p') || '').toUpperCase(), r = store.rooms[code]; if (/^[A-Z2-9]{5}$/.test(code)) r ? open(code, r.t) : home(code); else home();
})();
export { ApiError };
