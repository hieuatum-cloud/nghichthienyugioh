import { pic, card, deck, decks, esc, face, motifSvg, setArt, stars } from './art.js';
import { api, ApiError, errText } from './net.js';
import { Board } from './board.js';
import { GUIDE } from './text.js';
import { motion } from './fx.js';
import { CROWN, fireworks, sceneHtml } from './scene.js';
import { sfx, soundOn, toggleSound, unlock } from './sfx.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), modal = $('#modal');
const store = { get rooms() { try { return JSON.parse(localStorage.getItem('nt.rooms')) || {}; } catch { return {}; } }, save(c, t) { const r = this.rooms; r[c] = { t, at: Date.now() }; const k = Object.keys(r).sort((a, b) => r[b].at - r[a].at).slice(0, 12); localStorage.setItem('nt.rooms', JSON.stringify(Object.fromEntries(k.map((x) => [x, r[x]])))); }, drop(c) { const r = this.rooms; delete r[c]; localStorage.setItem('nt.rooms', JSON.stringify(r)); } };
let S = null, board = null, timer = 0, toastT = 0, wake = null;
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
function toast(t, ms = 3200) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
addEventListener('pointerdown', unlock, { capture: true }); addEventListener('keydown', unlock, { capture: true });

// ---------- trang chủ ----------
function home(code = '') {
  stop(); unblink(); chatClose(); S = null; board?.destroy(); board = null; document.body.classList.remove('dueling'); history.replaceState(null, '', code ? `/?p=${code}` : '/');
  const R = Object.entries(store.rooms).sort((a, b) => b[1].at - a[1].at)[0], HD = pickHero(), HF = [...HD.main.filter((i) => card(i).k === 'M' && card(i).dk === HD.key && !card(i).boss).sort((x, y) => card(y).a - card(x).a).slice(0, 2), ...HD.extra.slice(0, 2)], nm = localStorage.getItem('nt.name') || '';
  app.innerHTML = `<div class="home" style="--a:${HD.hue[0]};--b:${HD.hue[1]};--k:${HD.hue[2]}"><div class="scn">${sceneHtml(HD.key, 16)}</div><div class="drum"></div><div><h1 class="logo"><span>Nghịch</span><span>Thiên</span></h1><p class="tag">Rút một lá, đổi cả thiên mệnh.</p>
    <form><label><span>Tên của bạn</span><input class="inp" name="n" maxlength="16" autocomplete="nickname" placeholder="Tên của bạn" value="${esc(nm)}"></label><div class="vipk" hidden></div>
    ${code ? `<button class="btn gold" data-a="join">Vào phòng ${esc(code)}</button><button type="button" class="btn plain" data-a="back">Về trang chủ</button>` : `<button type="button" class="btn gold" data-a="create">Tạo phòng</button><div class="join"><input class="inp" name="c" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Nhập mã phòng" aria-label="Mã phòng"><button class="btn" data-a="join">Vào phòng</button></div>`}</form>
    ${R && !code ? `<div class="resume" style="margin-top:12px"><span>Phòng gần nhất: <b>${R[0]}</b></span><button class="btn sm" data-a="resume">Quay lại</button></div>` : ''}
    <div class="links"><button class="link" data-a="cards">Xem ${Object.values(ALL.cards).filter((c) => c.sb !== 'token').length} lá bài</button><button class="link" data-a="guide">Luật chơi</button></div></div>
    <div class="hero">${HF.map((id, i) => `<div class="fc" style="--i:${[-2, -1, 1, 2][i]};--n:${i}">${face(id)}</div>`).join('')}<button class="bossc" data-a="boss" aria-label="Xem bộ ${esc(HD.name)}">${face(HD.boss)}</button><p class="cap">${esc(HD.name)}</p></div></div>`;
  const vk = $('.vipk', app), vipUi = () => { const on = plain($('form', app).n.value) === 'hieu', has = localStorage.getItem('nt.vip'), st = on ? (has ? 'y' : 'n') : ''; if (vk.dataset.s === st) return; vk.dataset.s = st; vk.hidden = !on; vk.innerHTML = !on ? '' : has ? `<p>${CROWN} Thần Bài đã được nhận diện <button type="button" class="link" data-a="unvip">Bỏ trên máy này</button></p>` : '<label><span>Mật mã Thần Bài</span><input class="inp" name="vk" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Mật mã Thần Bài (không có thì bỏ trống)"></label>'; };
  const key = () => (plain($('form', app).n.value) !== 'hieu' ? undefined : localStorage.getItem('nt.vip') || $('form', app).vk?.value.trim() || undefined);
  const f = $('form', app), name = () => { const n = f.n.value.trim(); localStorage.setItem('nt.name', n); return n; };
  const enter = async (fn, b) => { b.disabled = true; try { const k = key(), r = await fn(); if (k && r.vip) localStorage.setItem('nt.vip', k); store.save(r.code, r.token); open(r.code, r.token); } catch (e) { toast(errText(e.code), e.code === 'vk' ? 6000 : undefined); b.disabled = false; if (e.code === 'vk') { localStorage.removeItem('nt.vip'); vipUi(); f.vk?.focus(); f.vk?.select(); } } };
  const join = (b) => { const c = (code || f.c.value).trim().toUpperCase(); if (c.length !== 5) { toast('Mã phòng gồm 5 ký tự.'); f.c?.focus(); return; } const t = store.rooms[c]?.t; if (t) return open(c, t, key()); enter(() => api({ a: 'join', c, n: name(), vk: key() }), b); };
  f.n.addEventListener('input', vipUi); vipUi();
  f.onsubmit = (e) => { e.preventDefault(); if (!code && !f.c.value.trim()) return enter(() => api({ a: 'create', n: name(), vk: key() }), $('[data-a=create]', f)); join($('[data-a=join]', f)); };
  app.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'join') return; sfx.click(); if (a === 'create') enter(() => api({ a: 'create', n: name(), vk: key() }), b); if (a === 'unvip') { localStorage.removeItem('nt.vip'); vipUi(); } if (a === 'back') home(); if (a === 'resume') open(R[0], R[1].t, key()); if (a === 'cards') browse(); if (a === 'boss') browse(HD.key, HD.boss); if (a === 'guide') guide(); };
}
const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').trim().toLowerCase();
/** Mỗi lần mở trang chủ là một trùm khác, đi hết 30 bộ rồi mới lặp lại. */
function pickHero() { let L = []; try { L = JSON.parse(localStorage.getItem('nt.hero')) || []; } catch { /* bỏ qua */ } const all = decks(), R = all.filter((d) => !L.includes(d.key)), P = R.length ? R : all.filter((d) => d.key !== L.at(-1)), d = P[Math.floor(Math.random() * P.length)]; localStorage.setItem('nt.hero', JSON.stringify(R.length ? [...L, d.key] : [d.key])); return d; }

// ---------- kết nối phòng ----------
function stop() { clearTimeout(timer); timer = 0; }
function open(code, token, vk) {
  stop(); $('#toast').classList.remove('on'); app.onclick = null; history.replaceState(null, '', `/?p=${code}`); store.save(code, token);
  S = { code, token, vk, v: -1, w: null, on: [true, true], hb: 0, em: 0, first: true, fail: 0, chat: [], cn: [0, 0], wait: [], read: +(localStorage.getItem('nt.read.' + code) || 0) }; chatClose(); app.innerHTML = '<p class="boot">Đang vào phòng…</p>'; poll(); keepAwake();
}
/** Tab đang khuất: vẫn giữ kết nối tối đa 10 phút để báo tới lượt. Điện thoại tắt màn hình thì trình duyệt tự ngừng, coi như đã rời. */
let hidAt = 0; const asleep = () => document.hidden && Date.now() - hidAt > 600000;
async function poll() {
  stop(); const me = S; if (!me || asleep()) return; const now = Date.now(), hb = now - me.hb > 3500 ? 1 : 0;
  try { const r = await api({ a: 'poll', c: me.code, t: me.token, v: me.v, hb, cn: me.cn }); if (S !== me) return; if (hb) me.hb = now; if (me.fail > 1) toast('Đã kết nối lại.'); me.fail = 0; take(r); }
  catch (e) { if (S !== me) return; if (e.code === 'noroom' || e.code === 'auth') { store.drop(me.code); toast(errText(e.code), 6000); return home(); } me.fail++; if (me.fail === 2 || e.code === 'noredis') toast(errText(e.code), 8000); }
  next();
}
function next() { stop(); if (!S || asleep()) return; if (document.hidden) { timer = setTimeout(poll, S.w?.phase === 'duel' ? 4000 : 6000); return; } const w = S.w, q = w?.G?.req, solo = w && !S.on[1 - w.me]; timer = setTimeout(poll, S.fail ? Math.min(6000, 900 * S.fail) : solo ? 2200 : chatBox ? 900 : w?.phase === 'duel' ? (q?.wait ? 850 : 2600) : w?.phase === 'ban' || w?.phase === 'pick' ? 1000 : 1500); }
async function call(b) { const me = S; const r = await api({ ...b, c: me.code, t: me.token }); if (S !== me) return r; if (r.w) me.hb = Date.now(); take(r); next(); return r; }
const act = (b) => call(b).catch((e) => { toast(errText(e.code)); if (e.code === 'late' || e.code === 'state') { S.v = -1; } poll(); throw e; });
function take(r) {
  const old = S.on; if (r.on) S.on = r.on;
  if (r.em && r.em.s > S.em) { if (S.em || Date.now() - r.em.t < 5000) board?.emote(r.em.p, r.em.e); S.em = r.em.s; }
  const news = r.ch ? chatTake(r.ch) : null;
  if (r.w && r.v > S.v) { const p = S.w; S.v = r.v; S.w = r.w; if (p && p.phase !== 'duel' && p.pl.filter(Boolean).length < r.w.pl.filter(Boolean).length) sfx.join(); render(p); } else if (S.w && old.some((x, i) => x !== S.on[i])) presence(old);
  if (news) chatNews(news); S.first = false; if (S.w) { vipClaim(); turnCall(); }
}
/** Tên đúng, chưa có danh hiệu (vào phòng từ trước khi nhập mật mã): có mật mã thì nhận luôn, khỏi phải lập phòng mới. */
const vipMiss = () => { const P = S?.w?.pl[S.w.me]; return !!P && !P.vip && plain(P.n) === 'hieu'; };
function vipClaim(k = S.vk || localStorage.getItem('nt.vip')) {
  if (!k || S.claim || !vipMiss()) return; S.claim = 1;
  call({ a: 'vip', vk: k }).then(() => { localStorage.setItem('nt.vip', k); toast('Đã nhận danh hiệu Thần Bài.'); }).catch((e) => { if (e.code !== 'vk') { setTimeout(() => { if (S) S.claim = 0; }, 4000); return; } localStorage.removeItem('nt.vip'); toast('Mật mã Thần Bài chưa đúng.', 5000); });
}
function vipAsk() {
  dialog('Mật mã Thần Bài', [['Xác nhận', 'gold', () => { const k = i.value.trim(); if (k) { S.claim = 0; vipClaim(k); } }], ['Để sau', '']]);
  const i = h('<input class="inp" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Mật mã Thần Bài">'), b = $('.dlg div div', modal); b.prepend(i); i.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('button', b).click(); } }; i.focus();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) hidAt = Date.now(); else unblink(); if (!S) return stop(); if (!document.hidden) { S.hb = 0; keepAwake(); } poll(); });
// ---------- báo tới lượt ----------
const TITLE = document.title; let blinkT = null;
const unblink = () => { clearInterval(blinkT); blinkT = null; document.title = TITLE; };
const buzzOn = () => localStorage.getItem('nt.buzz') !== '0', buzz = (p) => { if (buzzOn() && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(p); } catch { /* máy không hỗ trợ */ } };
/** Tới lúc mình phải đi thì rung nhẹ; tab đang khuất thì tên tab nhấp nháy tới khi quay lại. */
function turnCall() {
  const w = S.w, G = w.G, q = w.phase === 'duel' && !G.over && G.req && !G.req.wait ? G.req : null, ban = (w.phase === 'ban' && banTurn(w) === w.me) || (w.phase === 'pick' && w.pk === w.me), own = q && G.tp === w.me, k = q ? (own ? `t${w.games}.${G.turn}` : `r${G.st}`) : ban ? `b${w.games}.${(w.bl || []).length}` : '';
  if (!k) { S.call = ''; if (blinkT) unblink(); return; } if (S.call === k) return; const first = S.call === undefined; S.call = k; if (first && !document.hidden) return;
  buzz(own || ban ? [70, 50, 70] : 45); if (!document.hidden) return; unblink(); const t = own || ban ? 'Tới lượt bạn!' : 'Đối thủ đang chờ bạn!'; let on = 0; document.title = `● ${t}`; blinkT = setInterval(() => { document.title = (on = !on) ? TITLE : `● ${t}`; }, 1000);
}
addEventListener('online', () => S && poll());
async function keepAwake() { try { wake = await navigator.wakeLock?.request('screen'); } catch { wake = null; } }

// ---------- trò chuyện ----------
let chatBox = null;
/** Ghép tin mới vào danh sách; trả về các tin vừa thêm. */
function chatTake(L) {
  const add = L.filter((m) => !S.chat.some((y) => y.p === m.p && y.i === m.i)); for (const m of add) { S.wait = S.wait.filter((y) => y.k !== m.k); S.cn[m.p] = Math.max(S.cn[m.p], m.i); }
  S.chat = [...S.chat, ...add].sort((a, b) => a.t - b.t || a.p - b.p || a.i - b.i).slice(-120);
  return add;
}
const unread = () => (S?.w ? Math.max(0, S.cn[1 - S.w.me] - S.read) : 0);
function chatRead() { if (!S?.w) return; S.read = S.cn[1 - S.w.me]; localStorage.setItem('nt.read.' + S.code, S.read); badge(); }
function badge() { const n = unread(); document.querySelectorAll('[data-chat]').forEach((b) => { b.dataset.chat = n > 9 ? '9+' : n || ''; b.setAttribute('aria-label', n ? `Trò chuyện, ${n} tin chưa đọc` : 'Trò chuyện'); }); }
function chatNews(L) {
  if (!S.w) return; const N = L.filter((m) => m.p !== S.w.me); if (chatBox) { chatDraw(); chatRead(); if (N.length && !S.first) sfx.msg(); return; } badge(); if (S.first || !N.length) return;
  const m = N.at(-1); sfx.msg(); if (board) board.say(m.p, m.x); else toast(`${S.w.pl[m.p].n}: ${m.x}`, 4500);
}
function chatClose() { chatBox?.remove(); chatBox = null; visualViewport?.removeEventListener('resize', chatFit); visualViewport?.removeEventListener('scroll', chatFit); }
/** Bàn phím ảo che mất nửa màn hình: co khung chat vừa phần còn nhìn thấy. */
function chatFit() { const v = visualViewport; if (!chatBox || !v) return; const kb = innerHeight - v.height > 90; chatBox.classList.toggle('kb', kb); chatBox.style.setProperty('--vt', v.offsetTop + 'px'); chatBox.style.setProperty('--vh', v.height + 'px'); chatEnd(); }
const chatEnd = () => { const l = chatBox?.querySelector('.cl'); if (l) l.scrollTop = l.scrollHeight; };
function chatDraw() {
  const l = chatBox.querySelector('.cl'), end = l.scrollHeight - l.scrollTop - l.clientHeight < 80, me = S.w.me, tm = (t) => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); let last = -1;
  l.innerHTML = S.chat.map((m, i) => { const nx = S.chat[i + 1], end = !nx || nx.p !== m.p || nx.t - m.t > 120000; const nm = m.p !== last && m.p !== me ? `<i>${esc(S.w.pl[m.p]?.n || '')}</i>` : ''; last = m.p; return `<div class="${m.p === me ? 'me' : 'op'}${S.w.pl[m.p]?.vip ? ' vip' : ''}">${nm}<p>${esc(m.x)}</p>${end ? `<time>${tm(m.t)}</time>` : ''}</div>`; }).join('') + S.wait.map((m) => `<div class="me ${m.bad ? 'bad' : 'wt'}"><p>${esc(m.x)}</p>${m.bad ? `<button data-re="${m.k}">Chưa gửi được. Chạm để gửi lại</button>` : '<time>Đang gửi…</time>'}</div>`).join('') || '<p class="empty">Chưa có tin nào. Nhắn gì đó cho đối thủ đi.</p>'; if (end) chatEnd();
}
/** Gửi lần lượt từng tin để giữ đúng thứ tự. */
async function chatSend(m) {
  const me = S; delete m.bad; if (me.sending) return; me.sending = true; let n; while (S === me && (n = me.wait.find((x) => !x.bad))) { try { const r = await api({ a: 'chat', c: me.code, t: me.token, x: n.x, k: n.k }); if (S !== me) break; me.wait = me.wait.filter((x) => x.k !== n.k); chatTake(r.ch); } catch (e) { n.bad = 1; if (S === me && e.code === 'slow') toast(errText(e.code)); } if (chatBox && S === me) chatDraw(); } me.sending = false;
}
function chatOpen() {
  if (!S?.w) return; if (chatBox) return chatClose(); $('#toast').classList.remove('on'); chatBox = h('<section class="chat" aria-label="Trò chuyện"><header><h3>Trò chuyện</h3><button class="btn sm" data-x>Đóng</button></header><div class="cl" role="log" aria-live="polite"></div><form><input class="inp" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Nhắn tin…" aria-label="Nội dung tin nhắn"><button class="btn gold sm">Gửi</button></form></section>');
  const f = chatBox.querySelector('form'), i = f.firstChild; f.onsubmit = (e) => { e.preventDefault(); const x = i.value.trim(); if (!x) return; i.value = ''; i.focus(); const m = { x, k: Math.random().toString(36).slice(2, 12) + Date.now().toString(36) }; S.wait.push(m); sfx.pick(); chatDraw(); chatEnd(); chatSend(m); };
  chatBox.onclick = (e) => { if (e.target.closest('[data-x]')) return chatClose(); const r = e.target.closest('[data-re]'), m = r && S.wait.find((y) => y.k === r.dataset.re); if (m) { delete m.bad; chatDraw(); chatSend(m); } }; chatBox.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Escape') chatClose(); };
  document.body.append(chatBox); chatDraw(); chatEnd(); chatRead(); visualViewport?.addEventListener('resize', chatFit); visualViewport?.addEventListener('scroll', chatFit); chatFit(); if (matchMedia('(pointer: fine)').matches) i.focus(); poll();
}

// ---------- phòng chờ ----------
const PRE = ['lobby', 'ban', 'pick']; // các bước trước khi vào trận
function render(prev) {
  const w = S.w;
  if (w.note === 'updated' && prev) toast('Game vừa được cập nhật luật nên trận cũ không tiếp tục được. Hãy bắt đầu trận mới.', 7000);
  if (w.note === 'autoon') toast('Đã bật lại Hỏi phản ứng vì bạn vừa úp bài.');
  if (PRE.includes(w.phase)) { if (board) { board.destroy(); board = null; } document.body.classList.remove('dueling'); return lobby(prev); }
  if (!board) { modal.innerHTML = ''; app.onclick = null; app.innerHTML = '<div id="b"></div>'; document.body.classList.add('dueling'); board = new Board($('#b'), { act: (i, s) => act({ a: 'act', i, s }), auto: () => act({ a: 'auto', r: S.w.pl[S.w.me].auto ? 0 : 1 }).then(() => toast(S.w.pl[S.w.me].auto ? 'Đã tắt: bạn sẽ không phản ứng, kể cả với Bẫy đang úp.' : 'Đã bật hỏi phản ứng.')).catch(() => {}), emote: (e) => call({ a: 'emote', e }).catch(() => {}), chat: () => chatOpen(), log: () => api({ a: 'log', c: S.code, t: S.token }).catch((e) => { toast(errText(e.code)); throw e; }), soundOn, toggleSound, menu, settled: () => cover() }); full(); askMotion(); }
  w.G.gid = w.games - (w.phase === 'over' ? 1 : 0); board.push(w.G, w.me, w.pl); presence(S.on, true); badge();
}
function presence(old, quiet) { const w = S.w; if (PRE.includes(w.phase)) return lobbyHead(); if (!quiet && w.phase === 'duel' && old[1 - w.me] !== S.on[1 - w.me]) (S.on[1 - w.me] ? sfx.join : sfx.pause)(); board?.pause(w.phase === 'duel' && !S.on[1 - w.me]); cover(); }
function cover() {
  const f = $('.field'); if (!f || !S?.w || !board) return; const w = S.w, op = w.pl[1 - w.me], paused = w.phase === 'duel' && !S.on[1 - w.me]; const key = paused ? 'p' : w.phase === 'over' && !board.busy ? 'o' : ''; const cur = $('.cover', f); if (cur?.dataset.k === key) return; cur?.remove(); if (!key) return;
  let e;
  if (key === 'p') { e = h(`<div class="cover"><h2>Trận tạm dừng</h2><p>${esc(op.n)} đã rời trận hoặc mất kết nối. Trận tự tiếp tục khi ${esc(op.n)} mở lại đường dẫn trên thiết bị cũ.</p><div class="row"><button class="btn gold" data-a="copy">Chép đường dẫn</button><button class="btn plain" data-a="leave">Rời phòng</button></div></div>`); }
  else { const win = w.G.over.w === w.me, why = { lp: win ? 'Đối thủ đã hết LP.' : 'Bạn đã hết LP.', deck: win ? 'Đối thủ không còn lá để rút.' : 'Bạn không còn lá để rút.', surrender: win ? 'Đối thủ đã đầu hàng.' : 'Bạn đã đầu hàng.' }[w.G.over.why]; const vw = w.pl[w.G.over.w].vip, vl = w.pl[1 - w.G.over.w].vip; e = h(`<div class="cover end ${win ? '' : 'lose'} ${vw ? 'vipw' : ''}">${vw ? fireworks() : ''}<div class="res">${vw ? `<u class="vt">${CROWN} Thần Bài ${esc(w.pl[w.G.over.w].n)}${win ? '' : ' chiến thắng'}</u>` : ''}<h2>${win ? 'Chiến thắng' : 'Thất bại'}</h2><p>${why}${vl && !vw ? ' Thần Bài cũng có lúc nhường.' : ''}</p><p class="sc">${esc(w.pl[w.me].n)} ${w.score[w.me]} : ${w.score[1 - w.me]} ${esc(op.n)}</p></div>${recap(w)}<div class="row"><button class="btn gold" data-a="again">Đấu lại</button><button class="btn plain" data-a="leave">Rời phòng</button></div></div>`); }
  if (key === 'o') board.fin?.stop();
  e.dataset.k = key; e.onclick = (v) => { const a = v.target.closest('[data-a]')?.dataset.a; if (a === 'copy') copy(); if (a === 'leave') home(); if (a === 'again') act({ a: 'again' }).catch(() => {}); }; f.append(e);
}
/** Màn tổng kết: lá sáng giá nhất, cú lật kèo và bảng so số liệu hai bên. */
function recap(w) {
  const R = w.G.sum; if (!R) return ''; const me = R.pl[w.me], op = R.pl[1 - w.me], W = w.G.over.w, win = R.pl[W], N = (p) => esc(w.pl[p].n), n = (x) => x.toLocaleString('vi-VN'), top = win.top[0];
  const row = (t, a, b) => `<tr><td class="${a > b ? 'hi' : ''}">${n(a)}</td><th scope="row">${t}</th><td class="${b > a ? 'hi' : ''}">${n(b)}</td></tr>`;
  const best = R.pl.map((P, p) => ({ p, h: P.hit })).filter((x) => x.h && card(x.h[1])).sort((a, b) => b.h[0] - a.h[0])[0], L = [];
  if (best) L.push(`<b>Đòn mạnh nhất:</b> ${esc(card(best.h[1]).n)} của ${N(best.p)}, ${n(best.h[0])} sát thương.`);
  if (win.gap >= 3500) L.push(`<b>Lật kèo:</b> ${N(W)} từng kém ${n(win.gap)} LP ở lượt ${win.gapT} mà vẫn thắng.`);
  return `<div class="recap">${top ? `<figure><div class="mvp">${face(top[0])}</div><figcaption><b>Lá xuất sắc nhất</b>${esc(card(top[0]).n)}, ${n(top[1])} sát thương</figcaption></figure>` : ''}<div><table><thead><tr><th scope="col">${N(w.me)}</th><td>${R.turns} lượt</td><th scope="col">${N(1 - w.me)}</th></tr></thead><tbody>${row('Sát thương gây ra', me.dmg, op.dmg)}${row('Quái đã hạ', me.kill, op.kill)}${row('Triệu hồi đặc biệt', me.ss, op.ss)}${row('Phép và Bẫy đã dùng', me.st, op.st)}${row('LP đã hồi', me.heal, op.heal)}</tbody></table>${L.map((x) => `<p>${x}</p>`).join('')}</div></div>`;
}
const link = () => `${location.origin}/?p=${S.code}`;
async function copy() { try { await navigator.clipboard.writeText(link()); toast('Đã chép đường dẫn.'); } catch { prompt('Chép đường dẫn này:', link()); } }
async function share() { if (navigator.share) try { return await navigator.share({ title: 'Nghịch Thiên', text: `Vào đấu bài với tôi, mã phòng ${S.code}`, url: link() }); } catch (e) { if (e.name === 'AbortError') return; } copy(); }
const isOut = (w, k) => (w.bl || []).some((x) => x[1] === k), banTurn = (w) => (w.phase === 'ban' ? w.bt ?? 0 : -1);
function lobbyHead() {
  const w = S.w, box = $('.lhead .who'); if (!box) return; const two = !!w.pl[1], bt = banTurn(w);
  /** Hai ô cấm của một người; ô đang tới lượt thì sáng lên. */
  const slots = (i) => { if (!w.bans || !two) return ''; const L = (w.bl || []).filter((x) => x[0] === i); return `<span class="bs">${Array.from({ length: 2 }, (_, k) => (L[k] ? `<span class="bk x" role="img" aria-label="Đã cấm ${esc(deck(L[k][1]).name)}" title="${esc(deck(L[k][1]).name)}">${pic(deck(L[k][1]).boss)}</span>` : `<span class="bk ${bt === i && k === L.length ? 'now' : ''}"></span>`)).join('')}</span>`; };
  const st = (i) => { const p = w.pl[i]; if (!p) return '<span class="no">Đang chờ người chơi thứ hai</span>'; return `<span class="pw ${bt === i ? 'now' : ''} ${p.vip ? 'vip' : ''}"><span>${p.vip ? `<u class="vt">${CROWN} Thần Bài</u> ` : ''}<b>${esc(p.n)}</b>${i === w.me ? ' (bạn)' : ''} ${i === w.me && vipMiss() ? '<button class="link vipb" data-a="vip">Nhập mật mã Thần Bài</button> ' : ''}<span class="${p.ready || bt === i ? 'ok' : 'no'}">${!S.on[i] ? 'mất kết nối' : p.ready ? 'sẵn sàng' : w.phase === 'ban' ? (bt === i ? 'đang cấm' : 'chờ tới lượt') : w.phase === 'pick' ? (w.pk === i ? 'đang chọn' : 'nhận bộ còn lại') : w.two ? 'chưa sẵn sàng' : 'đang chọn bài'}</span></span>${slots(i)}</span>`; };
  box.innerHTML = st(w.me) + st(1 - w.me) + (w.games ? `<span>Tỉ số ${w.score[w.me]} : ${w.score[1 - w.me]}</span>` : ''); $('.lhead [data-a=share]').hidden = two; $('.lhead [data-a=chat]').hidden = !two; badge();
  const cur = w.bans === 'six' ? 'six' : w.bans ? '2' : '0', M = [['0', 'Tắt'], ['2', '2 bộ'], ['six', 'Bốc 6']];
  $('.lhead .bans').innerHTML = w.me === 0 ? `<span>Cấm</span>${M.map(([v, t]) => `<button data-n="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}` : `<span>${{ 0: 'Phòng này không cấm bộ', 2: '', six: 'Bốc 6 bộ' }[cur]}</span>`;
}
/** Thần Bài vào phòng thì báo cho cả hai, mỗi lần mở phòng một lần. */
function vipNews() {
  if (!S.w.pl[1]) return; const i = S.w.pl.findIndex((p, k) => p?.vip && !(S.vipSeen ||= {})[k]); if (i < 0) return; S.vipSeen[i] = 1; const n = esc(S.w.pl[i].n), me = i === S.w.me;
  document.querySelector('.vipin')?.remove(); const e = h(`<button class="vipin">${CROWN}<b>Thần Bài ${n} đã ngồi vào bàn.</b><span>${me ? 'Đối thủ đang nhìn thấy dòng này đấy.' : 'Giữ chặt bài của bạn!'}</span></button>`); e.onclick = () => e.remove(); document.body.append(e); sfx.fanfare(); setTimeout(() => e.remove(), 4600);
}
/** Báo khi vừa có người cấm, và khi cấm xong thì chuyển sang chọn bộ. */
function banNews(prev) {
  const w = S.w, L = w.bl || [], P = prev?.bl || []; if (!prev) return; if (prev.phase === 'pick' && w.phase === 'lobby' && w.two) { sfx.summon(); return; } if (prev.phase !== 'ban') { S.tgt = null; return; } if (w.phase === 'pick') { S.tgt = null; sfx.horn(); return; }
  const done = w.phase === 'lobby' && L.length; if (done) { const ok = (k) => k && deck(k) && !isOut(w, k); S.look = [localStorage.getItem('nt.deck'), ...decks().map((d) => d.key)].find(ok); }
  if (L.length <= P.length) { if (!L.length) S.tgt = null; return; }
  const [p, k] = L[L.length - 1]; if (S.tgt === k || p === w.me) S.tgt = null; sfx.guard();
  if (done) toast('Cấm xong. Giờ chọn bộ của bạn.'); S.fresh = k; setTimeout(() => { if (S) S.fresh = null; }, 700);
}
function lobby(prev) {
  const w = S.w, P = w.pl[w.me], ban = w.phase === 'ban', mine = banTurn(w) === w.me, out = (k) => isOut(w, k); banNews(prev);
  if (ban && w.pool && !w.pool.includes(S.look)) S.look = w.pool.find((k) => !out(k)); S.look = S.look || P.deck || localStorage.getItem('nt.deck') || 'oly'; if (!deck(S.look)) S.look = 'oly';
  if (!$('.lobby')) {
    modal.innerHTML = ''; app.innerHTML = `<div class="lobby"><header class="lhead"><button class="btn sm plain" data-a="leave">Rời phòng</button><span>Mã phòng <span class="code">${S.code}</span></span><button class="btn sm" data-a="share">Mời bạn</button><button class="btn sm plain" data-a="chat" data-chat="">Chat</button><div class="bans"></div><div class="who"></div></header><div class="lmain"><div class="decks"><button class="dk rand" data-rand><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 4h28a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z"/><g fill="#2a1206"><circle cx="14" cy="14" r="4"/><circle cx="34" cy="14" r="4"/><circle cx="24" cy="24" r="4"/><circle cx="14" cy="34" r="4"/><circle cx="34" cy="34" r="4"/></g></svg><b>Ngẫu nhiên</b></button>${decks().map((d) => `<button class="dk" data-d="${d.key}" style="--a:${d.hue[0]};--k:${d.hue[2]}">${pic(d.boss)}<b>${esc(d.name)}</b></button>`).join('')}</div><section class="dinfo"></section></div></div>`;
    app.onclick = (e) => { const d = e.target.closest('[data-d]'), a = e.target.closest('[data-a]')?.dataset.a, c = e.target.closest('[data-c]'); if (e.target.closest('[data-rand]')) return randomDeck(); const n = e.target.closest('[data-n]'); if (d || a || c || n) sfx.click();
      if (n && n.getAttribute('aria-pressed') !== 'true') { const v = n.dataset.n, go = () => act({ a: 'bans', n: v === 'six' ? v : +v }).catch(() => {}); if (S.w.bl?.length || S.w.pl.some((p) => p?.ready)) dialog({ 0: 'Tắt cấm bộ? Các bộ đã cấm sẽ được mở lại.', 2: 'Đổi sang mỗi người cấm 2 bộ? Hai người cấm lại từ đầu.', six: 'Đổi sang bốc 6 bộ? Game bốc ngẫu nhiên 6 bộ, mỗi người cấm 2, hai bộ còn lại vào trận.' }[v], [['Giữ nguyên', 'gold'], ['Đồng ý', '', go]]); else go(); }
      if (d) { if (S.w.pl[S.w.me].ready) return toast('Bấm “Chọn lại” trước khi đổi bộ bài.'); S.look = d.dataset.d; if (S.w.phase === 'ban') S.tgt = banTurn(S.w) === S.w.me && !isOut(S.w, S.look) ? S.look : null; lobby(); } if (c) browse(S.look, c.dataset.c);
      const pk = e.target.closest('[data-pk]'); if (pk) { sfx.click(); pk.disabled = true; act({ a: 'pick', d: pk.dataset.pk }).catch(() => S && $('.lobby') && lobby()); } if (a === 'viewd') browse(e.target.closest('[data-v]').dataset.v); if (a === 'ready2') { e.target.closest('button').disabled = true; act({ a: 'ready', r: 1 }).catch(() => {}); }
      if (a === 'chat') return chatOpen(); if (a === 'leave') home(); if (a === 'share') share(); if (a === 'view') browse(S.look); if (a === 'guide') guide(); if (a === 'ban' && S.tgt) { e.target.closest('button').disabled = true; act({ a: 'ban', d: S.tgt }).catch(() => S && $('.lobby') && lobby()); }
      if (a === 'ready') { const b = e.target.closest('button'); b.disabled = true; localStorage.setItem('nt.deck', S.look); (async () => { if (S.w.pl[S.w.me].deck !== S.look) await act({ a: 'deck', d: S.look }); await act({ a: 'ready', r: 1 }); })().catch(() => {}); } if (a === 'unready') act({ a: 'ready', r: 0 }).catch(() => {}); };
  }
  vipNews(); lobbyHead(); $('.duo')?.remove(); $('.lobby').classList.toggle('duoing', !!w.two); if (w.two) return duo(w);
  $('.lobby').classList.toggle('six', !!w.pool && ban);
  $('.dk.rand').hidden = ban; $('.decks').classList.toggle('wait', ban && !mine); document.querySelectorAll('.dk[data-d]').forEach((b) => { const k = b.dataset.d, x = out(k); b.hidden = ban && !!w.pool && !w.pool.includes(k); if (ban && w.pool) b.style.animationDelay = w.pool.indexOf(k) * 90 + 'ms'; b.setAttribute('aria-pressed', ban ? k === (S.tgt || S.look) && (!mine || k === S.tgt) : k === S.look); b.classList.toggle('out', x); b.classList.toggle('aim', ban && mine && k === S.tgt); const i = b.querySelector('i'); if (x && !i) b.insertAdjacentHTML('beforeend', `<i class="${k === S.fresh ? 'new' : ''}">Bị cấm</i>`); else if (!x) i?.remove(); });
  const d = deck(S.look), I = $('.dinfo'), tops = [d.boss, ...d.extra].slice(0, 5), op = w.pl[1 - w.me], last = (w.bl || []).at(-1); I.style.setProperty('--b', d.hue[1]); I.style.setProperty('--k', d.hue[2]);
  const foot = ban
    ? mine ? (S.tgt ? `<button class="btn red" data-a="ban">Cấm ${esc(d.name)}</button>` : `<p>${last ? `${last[0] === w.me ? 'Bạn' : esc(op.n)} vừa cấm ${esc(deck(last[1]).name)}. ` : ''}Chạm vào một bộ để cấm, cả hai sẽ không dùng được bộ đó.</p>`) : `<p>Đang chờ ${esc(op.n)} cấm. Bạn có thể xem trước các bộ trong lúc chờ.</p>`
    : P.ready ? `<p>${op ? 'Đang chờ đối thủ sẵn sàng.' : 'Gửi đường dẫn mời để có đối thủ.'}</p><button class="btn plain" data-a="unready">Chọn lại</button>`
      : `${out(S.look) ? '<p>Bộ này đã bị cấm ở ván này. Hãy chọn bộ khác.</p>' : !op && w.bans ? `<p>${w.bans === 'six' ? 'Khi bạn của bạn vào phòng, game sẽ bốc ngẫu nhiên 6 bộ để hai người cấm.' : 'Khi bạn của bạn vào phòng, hai người lần lượt cấm bộ rồi mới chọn.'}</p>` : ''}<button class="btn gold" data-a="ready" ${out(S.look) || (!op && w.bans) ? 'disabled' : ''}>Sẵn sàng với bộ này</button>`;
  I.classList.toggle('banning', ban);
  I.innerHTML = `${ban ? `<p class="step ${mine ? 'on' : ''}"><b>${mine ? 'Tới lượt bạn cấm' : `${esc(op.n)} đang cấm`}</b><span>Lượt ${(w.bl || []).length + 1}/4</span></p>` : ''}<h2>${esc(d.name)}</h2><p>${esc(d.desc)}</p><dl class="d"><dt>Trùm</dt><dd>${esc(card(d.boss).n)}</dd><dt>Lối chơi</dt><dd>${esc(d.style)}</dd>${d.main.length > 50 ? `<dt>Số lá</dt><dd>${d.main.length}, dày hơn thường lệ</dd>` : ''}</dl><div class="mini">${tops.map((id) => `<button data-c="${id}" aria-label="${esc(card(id).n)}">${face(id)}</button>`).join('')}</div><div class="foot">${foot}<button class="btn plain" data-a="view">Xem <span class="n54">đủ ${d.main.length + d.extra.length} </span>lá</button></div>`;
}
/** Bốc 6: hai bộ cuối đối đầu. Một người chọn, người kia nhận bộ còn lại. */
function duo(w) {
  const me = w.me, op = w.pl[1 - me], P = w.pl[me], pick = w.phase === 'pick', mine = w.pk === me, own = (k) => (pick ? '' : P.deck === k ? 'Bộ của bạn' : `Bộ của ${esc(op.n)}`);
  const head = pick ? (mine ? 'Bạn được chọn trước' : `${esc(op.n)} đang chọn, bạn nhận bộ còn lại`) : P.ready ? `Đang chờ ${esc(op.n)} sẵn sàng` : 'Hai bộ cuối đã có chủ';
  const card1 = (k, i) => { const d = deck(k); return `<article class="dz ${i ? 'r' : 'l'} ${!pick && P.deck === k ? 'own' : ''}" style="--a:${d.hue[0]};--b:${d.hue[1]};--k:${d.hue[2]};--m:${motifSvg(k).replaceAll('"', "'")}">${pic(d.boss)}<div>${own(k) ? `<em>${own(k)}</em>` : ''}<h2>${esc(d.name)}</h2><p>${esc(d.desc)}</p><p class="k">${esc(d.style)}</p><div class="rw">${pick && mine ? `<button class="btn gold" data-pk="${k}">Chọn bộ này</button>` : ''}<button class="btn plain" data-a="viewd" data-v="${k}">Xem lá</button></div></div></article>`; };
  $('.lmain').append(h(`<section class="duo"><p class="step ${pick && mine ? 'on' : ''}"><b>${head}</b></p><div class="vs">${w.two.map(card1).join('<i>VS</i>')}</div>${pick ? '' : P.ready ? '<button class="btn plain" data-a="unready">Chưa sẵn sàng</button>' : '<button class="btn gold" data-a="ready2">Sẵn sàng</button>'}</section>`));
}
/** Bốc ngẫu nhiên một bộ chưa bị cấm: đèn chạy qua vài bộ rồi dừng. */
let rolling = 0;
function randomDeck() {
  if (rolling) return; const w = S.w; if (w.pl[w.me].ready) return toast('Bấm “Chọn lại” trước khi đổi bộ bài.');
  const L = decks().map((d) => d.key).filter((k) => !isOut(w, k) && k !== S.look), pick = () => L[Math.floor(Math.random() * L.length)]; let n = !motion.on ? 1 : 9; const me = S; rolling = 1;
  const step = () => { if (S !== me || S.w.phase !== 'lobby' || S.w.pl[S.w.me].ready) { rolling = 0; return; } S.look = pick(); sfx.pick(); lobby(); if (--n > 0) return setTimeout(step, 60 + (9 - n) * 16); rolling = 0; sfx.summon(); $(`.dk[data-d=${S.look}]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); toast(`Bốc được bộ ${deck(S.look).name}.`); }; step();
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
  const C = await loadCred(); const u = $('.cr', modal); if (u) u.innerHTML = Object.entries(C).map(([i, c]) => `<li><b>${esc(card(i)?.n || (card(i.slice(0, -1)) ? `${card(i.slice(0, -1)).n} (${card(i.slice(0, -1)).form?.[1] || 'dạng 2'})` : i))}</b>: ${credLine(c)}</li>`).join('');
}
function dialog(t, L) { modal.innerHTML = `<div class="dlg"><div role="dialog" aria-modal="true"><h2>${t}</h2><div style="display:grid;gap:9px"></div></div></div>`; const b = $('.dlg div div', modal); L.forEach(([n, c, f]) => { const x = h(`<button class="btn ${c}">${n}</button>`); x.onclick = () => { close(); f?.(); }; b.append(x); }); $('.dlg', modal).onclick = (e) => { if (e.target.className === 'dlg') close(); }; }
/** Máy bật "giảm chuyển động" thì hỏi một lần, đừng lặng lẽ tắt hiệu ứng. */
function askMotion() { if (!motion.ask || modal.firstChild) return; dialog('Máy bạn đang bật chế độ giảm chuyển động nên game sẽ tắt gần hết hiệu ứng, kể cả đòn kết liễu. Bật hiệu ứng trong game không?', [['Bật hiệu ứng', 'gold', () => { motion.set(true); toast('Đã bật hiệu ứng.'); }], ['Giữ tắt', '', () => motion.set(false)]]); }
function menu() {
  const L = [['Đấu tiếp', 'gold'], ['Luật chơi', '', guide], [`Hiệu ứng động: ${motion.on ? 'Bật' : 'Tắt'}`, '', () => { motion.set(!motion.on); toast(motion.on ? 'Đã bật hiệu ứng.' : 'Đã tắt hiệu ứng.'); }], ['Xem bộ bài của tôi', '', () => browse(S.w.pl[S.w.me].deck)], ['Rời phòng, quay lại sau', '', () => dialog('Rời phòng?', [['Ở lại', 'gold'], ['Rời phòng. Trận sẽ tạm dừng chờ tôi', '', () => home()]])]];
  if (navigator.vibrate) L.push([`Rung khi tới lượt: ${buzzOn() ? 'Bật' : 'Tắt'}`, '', () => { localStorage.setItem('nt.buzz', buzzOn() ? '0' : '1'); toast(buzzOn() ? 'Đã bật rung khi tới lượt.' : 'Đã tắt rung.'); buzz(45); }]);
  if (vipMiss()) L.push(['Nhập mật mã Thần Bài', '', vipAsk]);
  if (S.w.phase === 'duel') L.push(['Đầu hàng', 'red', () => dialog('Đầu hàng ván này?', [['Đấu tiếp', 'gold'], ['Đầu hàng', 'red', () => act({ a: 'surrender' }).catch(() => {})]])]); dialog('Tạm nghỉ', L);
}
function browse(key = 'oly', focus) {
  modal.innerHTML = `<div class="mo"><header><div class="tabs">${[...decks(), deck('c')].map((d) => `<button data-k="${d.key}">${esc(d.name)}</button>`).join('')}</div><button class="btn sm" data-x>Đóng</button></header><div class="browse"><div class="grid"></div><section class="detail"></section></div></div>`;
  const G = $('.grid', modal), show = (id) => { const k = card(id); G.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); G.querySelector(`[data-i="${id}"]`)?.classList.add('on'); $('.detail', modal).innerHTML = `<div class="top"><div class="im">${pic(id)}</div><div><h3>${esc(k.n)}</h3>${k.k === 'M' ? stars(k.lv) : ''}<p class="k">${k.kd}${k.k === 'M' ? `, Cấp ${k.lv}` : ''}</p>${k.k === 'M' ? `<p class="k">${k.rc}, hệ ${k.at}${k.tg ? `, ${k.tg}` : ''}</p><p class="num"><span>CÔNG ${k.a}</span> <span>THỦ ${k.d}</span></p>` : ''}</div></div><div class="tx">${k.tx.map((t) => `<p>${esc(t)}</p>`).join('') || '<p class="empty">Quái Thường, không có hiệu ứng.</p>'}</div><p class="src"></p>`; loadCred().then((C) => { const e = $('.src', modal); if (e && C[id] && G.querySelector('.on')?.dataset.i === id) e.innerHTML = 'Tranh: ' + credLine(C[id]); }); };
  const tab = (k, f) => {
    modal.querySelectorAll('.tabs button').forEach((b) => { b.setAttribute('aria-pressed', b.dataset.k === k); if (b.dataset.k === k) b.scrollIntoView({ inline: 'center', block: 'nearest' }); });
    const d = deck(k), n = {}; (d.main || []).forEach((i) => { n[i] = (n[i] || 0) + 1; }); const ids = d.main ? Object.keys(n) : cardsOf('c'), sec = (t, L) => (L.length ? `<h3>${t}</h3>` + L.map((i) => `<button data-i="${i}" aria-label="${esc(card(i).n)}">${face(i)}${n[i] > 1 ? `<span class="x">×${n[i]}</span>` : ''}</button>`).join('') : '');
    G.innerHTML = d.main ? sec('30 lá riêng', ids.filter((i) => card(i).dk === k)) + sec('4 quái Dung hợp trong Extra Deck', d.extra) + sec(`${ids.filter((i) => card(i).dk === 'c').length} lá dùng chung`, ids.filter((i) => card(i).dk === 'c')) : sec(`${ids.length} lá dùng chung cho các bộ`, ids); G.scrollTop = 0; show(f || d.boss || ids[0]);
  };
  modal.firstChild.onclick = (e) => { const i = e.target.closest('[data-i]'), k = e.target.closest('[data-k]'); if (i) { sfx.click(); show(i.dataset.i); } if (k) { sfx.click(); tab(k.dataset.k); } if (e.target.closest('[data-x]')) close(); }; tab(key, focus);
}
let ALL = null; const cardsOf = (k) => Object.keys(ALL.cards).filter((i) => ALL.cards[i].dk === k && ALL.cards[i].sb !== 'token');

// ---------- khởi động ----------
(async () => {
  try { const [c, i, x] = await Promise.all(['cards.json', 'icons.json', 'art/index.json'].map((f) => fetch(f).then((r) => { if (!r.ok) throw 0; return r.json(); }))); ALL = c; setArt(c, i, x); } catch { app.innerHTML = '<p class="boot">Không tải được dữ liệu bài. Hãy tải lại trang.</p>'; return; }
  const code = (new URLSearchParams(location.search).get('p') || '').toUpperCase(), r = store.rooms[code]; if (/^[A-Z2-9]{5}$/.test(code)) r ? open(code, r.t) : home(code); else home(); if (!r) askMotion();
})();
export { ApiError };
