// Tranh lá bài. Tranh thật nằm trong các tấm ghép public/art/*.webp (mỗi bộ một tấm), chỉ tải khi cần và cắt ra từng lá.
// Trong lúc chờ tải, hoặc nếu lá chưa có tranh, dùng tranh vẽ bằng code (nền theo bộ bài + biểu tượng thếp vàng).
import { NOTES } from './text.js';
let D = null, I = null, A = { v: 0, sheets: {}, cards: {} };
export const setArt = (data, icons, index) => { D = data; I = icons; if (index) A = index; };
const tiles = new Map(), sheets = new Map();
const show = (id) => document.querySelectorAll(`img[data-art="${id}"]`).forEach((e) => { e.src = tiles.get(id); });
function loadSheet(name) {
  if (sheets.has(name)) return sheets.get(name);
  const job = (async () => {
    const S = A.sheets[name], im = new Image(); im.src = `art/${name}.webp?v=${A.v}`; await im.decode();
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), n = im.naturalWidth / S.cols; cv.width = cv.height = n;
    for (const [k, id] of S.ids.entries()) {
      if (!id || tiles.has(id)) continue;
      g.drawImage(im, (k % S.cols) * n, Math.floor(k / S.cols) * n, n, n, 0, 0, n, n);
      const b = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.9)); if (!b) continue;
      tiles.set(id, URL.createObjectURL(b)); show(id);
    }
  })().catch(() => { setTimeout(() => sheets.delete(name), 4000); }); // lỗi mạng: lần sau thử lại
  sheets.set(name, job); return job;
}
/** Thẻ <img> tranh của lá; tự đổi sang tranh thật khi tải xong. */
export const pic = (id, cls = '') => `<img${cls ? ` class="${cls}"` : ''} data-art="${id}" src="${art(id)}" alt="" draggable="false">`;
export function art(id) {
  const t = tiles.get(id); if (t) return t;
  if (A.cards[id]) loadSheet(A.cards[id]);
  return drawn(D.cards[id] ? id : id.slice(0, -1)); // mã có đuôi c là tranh của dạng thứ hai
}
const cache = new Map();
const seedOf = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = (s) => () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
const pol = (cx, cy, r, a) => [(cx + r * Math.cos(a)).toFixed(1), (cy + r * Math.sin(a)).toFixed(1)];

// hoa văn đặc trưng của từng bộ
export const MOTIF = {
  meander: '<path d="M0 34h34V6H12v16h10v-6" fill="none" stroke-width="3"/>',
  cloud: '<path d="M4 28c0-8 10-9 12-3 3-8 15-6 14 2 6 0 6 8 0 8H8c-5 0-6-5-4-7z" fill="none" stroke-width="2.4"/>',
  drum: '<circle cx="20" cy="20" r="15" fill="none" stroke-width="2"/><circle cx="20" cy="20" r="8" fill="none" stroke-width="2"/><path d="M20 12l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  seigaiha: '<g fill="none" stroke-width="2"><circle cx="20" cy="40" r="19"/><circle cx="20" cy="40" r="13"/><circle cx="20" cy="40" r="7"/><circle cx="0" cy="20" r="19"/><circle cx="0" cy="20" r="13"/><circle cx="40" cy="20" r="19"/><circle cx="40" cy="20" r="13"/></g>',
  lattice: '<path d="M0 20L20 0l20 20-20 20zM10 20l10-10 10 10-10 10z" fill="none" stroke-width="2.4"/>',
  wave: '<path d="M0 26c8 0 8-14 18-14 8 0 10 9 4 10-5 0-5-6-1-6M22 30c10 0 10-8 18-8" fill="none" stroke-width="2.6"/>',
  lys: '<path d="M20 4c5 7 5 12 1 18 8-6 13 0 9 6-2 3-6 2-6-1h-3l2 9h-6l2-9h-3c0 3-4 4-6 1-4-6 1-12 9-6-4-6-4-11 1-18z"/>',
  maze: '<path d="M4 4h32v32H10V12h18v16H18v-8" fill="none" stroke-width="2.6"/>',
  blueprint: '<path d="M0 20h40M20 0v40" stroke-width="1"/><circle cx="20" cy="20" r="10" fill="none" stroke-width="1.6"/><path d="M20 6v6M20 28v6M6 20h6M28 20h6" stroke-width="3"/>',
  burst: '<path d="M20 3l4 11 11-5-6 11 8 6-12 1 1 11-7-9-9 7 2-11-10-3 10-5-5-10 10 5z" fill="none" stroke-width="2.2"/>',
  knot: '<path d="M4 12c14-10 18 26 32 16M4 28c14 10 18-26 32-16" fill="none" stroke-width="2.8"/><path d="M4 12c-4 5-4 11 0 16M36 12c4 5 4 11 0 16" fill="none" stroke-width="2.8"/><circle cx="20" cy="20" r="3"/>',
  glyph: '<path d="M3 20c8-11 26-11 34 0-8 9-26 9-34 0zM20 27v9M27 25c1 6 6 8 9 4" fill="none" stroke-width="2.6"/><circle cx="20" cy="20" r="4.500"/>',
  anchor: '<path d="M20 12v24M12 18h16M5 25c2 8 8 11 15 11s13-3 15-11" fill="none" stroke-width="2.8"/><circle cx="20" cy="8" r="4" fill="none" stroke-width="2.6"/>',
  thorn: '<path d="M0 30C12 30 10 10 22 10s8 18 18 18M8 27l-3-8M15 14l-7-3M29 13l5-7M33 25l-2 9" fill="none" stroke-width="2.4"/>',
  claw: '<path d="M8 4c6 8 6 20 0 32 10-8 12-22 0-32zM20 4c6 8 6 20 0 32 10-8 12-22 0-32zM32 4c6 8 6 20 0 32 10-8 12-22 0-32z"/>',
  orbit: '<ellipse cx="20" cy="20" rx="18" ry="7" fill="none" stroke-width="2"/><ellipse cx="20" cy="20" rx="18" ry="7" fill="none" stroke-width="2" transform="rotate(60 20 20)"/><ellipse cx="20" cy="20" rx="18" ry="7" fill="none" stroke-width="2" transform="rotate(120 20 20)"/><circle cx="20" cy="20" r="3.500"/>',
  script: '<path d="M6 34C10 22 20 8 34 5c-2 12-12 20-22 21M6 34l10-12M20 34h15M26 28h9" fill="none" stroke-width="2.6"/>',
  column: '<path d="M6 7h28M9 11h22M12 11v20M17 11v20M23 11v20M28 11v20M8 31h24M5 35h30" fill="none" stroke-width="2.6"/>',
  frame: '<path d="M4 4h32v32H4zM10 10h20v20H10zM4 4l6 6M36 4l-6 6M4 36l6-6M36 36l-6-6" fill="none" stroke-width="2.4"/>',
  flame: '<path d="M20 3c2 8 11 11 11 21 0 7-5 12-11 12S9 31 9 24c0-5 3-7 4-11 2 2 3 4 3 6 4-4 5-10 4-16z" fill="none" stroke-width="2.6"/><path d="M20 34c-4 0-5-3-5-5 0-4 4-5 5-9 1 4 5 5 5 9 0 2-1 5-5 5z"/>',
  star8: '<path d="M20 3l4 9 9-4-4 9 9 3-9 3 4 9-9-4-4 9-4-9-9 4 4-9-9-3 9-3-4-9 9 4z" fill="none" stroke-width="2.4"/><circle cx="20" cy="20" r="4"/>',
  staff: '<path d="M0 10h40M0 16h40M0 22h40M0 28h40" stroke-width="1.2"/><ellipse cx="12" cy="27" rx="4.500" ry="3.400" transform="rotate(-20 12 27)"/><path d="M16 26V8l12-3v17" fill="none" stroke-width="2.4"/><ellipse cx="24" cy="23" rx="4.500" ry="3.400" transform="rotate(-20 24 23)"/>',
  scales: '<path d="M20 4v30M12 36h16M6 10h28M6 10l-5 13h10zM34 10l-5 13h10z" fill="none" stroke-width="2.4"/><path d="M1 23a5 5 0 0 0 10 0zM29 23a5 5 0 0 0 10 0z"/>',
  check: '<path d="M0 0h20v20H0zM20 20h20v20H20z" stroke="none" opacity=".55"/>',
  moon: '<path d="M26 5a16 16 0 1 0 8 24A14 14 0 0 1 26 5z" fill="none" stroke-width="2.6"/><path d="M8 38l3-6 3 6M17 38l3-8 3 8" fill="none" stroke-width="2"/>',
  eye: '<path d="M2 20c10-14 26-14 36 0-10 14-26 14-36 0z" fill="none" stroke-width="2.6"/><path d="M20 11l7 9-7 9-7-9z" fill="none" stroke-width="2.2"/><circle cx="20" cy="20" r="2.6"/>',
  fist: '<circle cx="20" cy="20" r="16" fill="none" stroke-width="2.4"/><path d="M20 4a8 8 0 0 1 0 16 8 8 0 0 0 0 16A16 16 0 0 0 20 4z"/><circle cx="20" cy="12" r="2.6"/>',
  target: '<circle cx="20" cy="20" r="14" fill="none" stroke-width="2"/><circle cx="20" cy="20" r="6" fill="none" stroke-width="2"/><path d="M20 1v11M20 28v11M1 20h11M28 20h11" stroke-width="2.4"/>',
  cap: '<path d="M2 16L20 8l18 8-18 8z" fill="none" stroke-width="2.6"/><path d="M10 20v9c5 4 15 4 20 0v-9M35 17v12" fill="none" stroke-width="2.4"/><circle cx="35" cy="31" r="2.4"/>',
  deep: '<path d="M20 40c0-12-14-10-14-22 0-7 9-8 9-2 0 4-5 4-5 1M20 40c0-12 14-10 14-22 0-7-9-8-9-2 0 4 5 4 5 1M20 40V26" fill="none" stroke-width="2.6"/><path d="M12 6c5-6 11-6 16 0-5 6-11 6-16 0z" fill="none" stroke-width="2.2"/><circle cx="20" cy="6" r="1.800"/>',
  coin: '<circle cx="20" cy="20" r="14" fill="none" stroke-width="2.4"/><path d="M15 15h10v10H15z" fill="none" stroke-width="2.4"/>',
};
// 8 kiểu bố cục nền
const BACK = [
  (r, c) => { let s = ''; const n = 14 + Math.floor(r() * 10), o = r() * 6; for (let i = 0; i < n; i++) { const a = o + (i * 2 * Math.PI) / n, w = Math.PI / n / 1.9; s += `<path d="M100 100L${pol(100, 100, 190, a - w)}L${pol(100, 100, 190, a + w)}Z"/>`; } return `<g fill="${c}" opacity=".2">${s}</g>`; },
  (r, c) => `<circle cx="${70 + r() * 60}" cy="${60 + r() * 40}" r="${62 + r() * 16}" fill="${c}" opacity=".3"/>`,
  (r, c) => { let s = ''; for (let i = 1; i < 7; i++) s += `<circle cx="100" cy="100" r="${i * 21 + r() * 5}"/>`; return `<g fill="none" stroke="${c}" stroke-width="${2 + r() * 3}" opacity=".28">${s}</g>`; },
  (r, c) => { let s = ''; for (let k = 0; k < 3; k++) { let d = `M-5 ${120 + k * 24}`; for (let x = 0; x <= 210; x += 26) d += `L${x} ${(96 + k * 28 + r() * 40 - (k === 0 ? 20 : 0)).toFixed(0)}`; s += `<path d="${d}V210H-5Z" fill="${c}" opacity="${0.12 + k * 0.07}"/>`; } return s + `<circle cx="${40 + r() * 120}" cy="42" r="24" fill="${c}" opacity=".34"/>`; },
  (r, c) => { let s = ''; for (let k = 0; k < 5; k++) { const y = 20 + k * 40 + r() * 14; s += `<path d="M-10 ${y}q30 ${-18 - r() * 16} 60 0t60 0t60 0t60 0" />`; } return `<g fill="none" stroke="${c}" stroke-width="${5 + r() * 5}" opacity=".22">${s}</g>`; },
  (r, c) => { const x = 60 + r() * 30; return `<circle cx="${x}" cy="92" r="70" fill="${c}" opacity=".32"/><circle cx="${x + 34}" cy="80" r="60" fill="var(--b)" opacity=".85"/>`; },
  (r, c) => { let s = ''; for (let k = 0; k < 4; k++) { let x = 20 + r() * 160, y = -5, d = `M${x} ${y}`; while (y < 205) { y += 18 + r() * 26; x += (r() - 0.5) * 60; d += `L${x.toFixed(0)} ${y.toFixed(0)}`; } s += `<path d="${d}"/>`; } return `<g fill="none" stroke="${c}" stroke-width="3" opacity=".42">${s}</g>`; },
  (r, c) => { const t = r() * 60; return `<path d="M-5 ${60 + t}L205 ${10 + t}V205H-5Z" fill="${c}" opacity=".17"/><path d="M-5 ${120 + t}L205 ${70 + t}V205H-5Z" fill="${c}" opacity=".17"/>`; },
];
const FLIP_OK = 0.35;
/** URL ảnh SVG của tranh vẽ bằng code. */
function drawn(id) {
  if (cache.has(id)) return cache.get(id);
  const c = D.cards[id], set = D.decks.find((d) => d.key === c.dk), [a, b, k] = set.hue, h = seedOf(id + c.n), r = rng(h);
  for (let i = 0; i < 3; i++) r();
  const special = c.boss || c.sb === 'fusion' || c.sb === 'ritual', sc = (special ? 0.32 : 0.28) + r() * 0.02, off = 100 - 256 * sc;
  const tone = { S: '#1f6f63', T: '#7a2450' }[c.k];
  const flecks = Array.from({ length: special ? 34 : 12 }, () => `<rect x="${(r() * 200).toFixed(0)}" y="${(r() * 200).toFixed(0)}" width="${(1 + r() * 4).toFixed(1)}" height="${(1 + r() * 3).toFixed(1)}" transform="rotate(${(r() * 90).toFixed(0)} 100 100)"/>`).join('');
  const flip = c.k === 'M' && r() < FLIP_OK ? `translate(200 0) scale(-1 1)` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="g" cx="${(0.35 + r() * 0.3).toFixed(2)}" cy=".4" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${k}"/></radialGradient><linearGradient id="o" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff3c9"/><stop offset=".35" stop-color="${b}"/><stop offset=".62" stop-color="#b9822b"/><stop offset="1" stop-color="${b}"/></linearGradient><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="scale(${(0.8 + r() * 0.4).toFixed(2)}) rotate(${Math.floor(r() * 4) * (set.motif === 'seigaiha' || set.motif === 'wave' ? 0 : 15)})"><g stroke="${b}" fill="${b}" stroke-linecap="round" stroke-linejoin="round">${MOTIF[set.motif]}</g></pattern></defs><g style="--b:${k}"><rect width="200" height="200" fill="url(#g)"/>${tone ? `<rect width="200" height="200" fill="${tone}" opacity=".34"/>` : ''}<rect width="200" height="200" fill="url(#p)" opacity=".13"/>${BACK[h % BACK.length](r, b)}<g fill="${b}" opacity=".75">${flecks}</g>${c.bk ? `<g transform="translate(-8 -8) scale(.42) ${c.bk === 'bo' ? 'rotate(10 256 256)' : ''}"><path d="${I[c.bk]}" fill="${k}" stroke="${k}" stroke-width="18" opacity=".7"/><path d="${I[c.bk]}" fill="${b}" opacity=".62"/></g>` : ''}<g transform="${flip}"><g transform="translate(${off + 3} ${off + 5}) scale(${sc})"><path d="${I[c.ic]}" fill="#000" opacity=".5"/></g><g transform="translate(${off} ${off}) scale(${sc})"><path d="${I[c.ic]}" fill="${k}" stroke="${k}" stroke-width="26" stroke-linejoin="round" opacity=".85"/><path d="${I[c.ic]}" fill="url(#o)"/></g>${c.tp ? `<g transform="translate(62 -8) scale(.15)"><path d="${I[c.tp]}" fill="${k}" stroke="${k}" stroke-width="50" stroke-linejoin="round"/><path d="${I[c.tp]}" fill="url(#o)"/></g>` : ''}</g></g></svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  cache.set(id, url); return url;
}
export const motifSvg = (key, color) => { const s = D.decks.find((d) => d.key === key); return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><g stroke="${color || s.hue[1]}" fill="${color || s.hue[1]}" stroke-linecap="round">${MOTIF[s.motif]}</g></svg>`)}")`; };
export const iconPath = (n) => I[n];
const backs = new Map();
/** Lưng bài riêng của từng bộ: huy hiệu là biểu tượng của trùm, nền là hoa văn của bộ. */
export function backUrl(key, gold) {
  const s = D.decks.find((d) => d.key === key); if (!s?.boss) return ''; const ck = key + (gold ? '*' : ''); if (backs.has(ck)) return backs.get(ck);
  const [a, b, k] = gold ? ['#c98f2c', '#fff0b8', '#4a2a06'] : s.hue, m = MOTIF[s.motif], ic = I[D.cards[s.boss].ic], tri = [[20, 20, 0], [98, 20, 90], [98, 152, 180], [20, 152, 270]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-9 9V-4a5 5 0 0 1 5-5H9M-4 6V0a4 4 0 0 1 4-4h6" fill="none" stroke="${b}" stroke-width="1.8"/></g>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 118 172"><defs><radialGradient id="g" cy=".5" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${k}"/></radialGradient><linearGradient id="o" x2=".6" y2="1"><stop offset="0" stop-color="#fff3c9"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="#8a5a1c"/></linearGradient><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="translate(19 6) scale(.62)"><g stroke="${b}" fill="${b}" stroke-linecap="round">${m}</g></pattern></defs><rect width="118" height="172" fill="${k}"/><rect x="6" y="6" width="106" height="160" rx="4" fill="url(#g)"/><rect x="6" y="6" width="106" height="160" fill="url(#p)" opacity=".26"/><rect x="6" y="6" width="106" height="160" rx="4" fill="none" stroke="url(#o)" stroke-width="2.4"/><rect x="11" y="11" width="96" height="150" rx="2" fill="none" stroke="${b}" stroke-width=".8" opacity=".7"/>${tri}<path d="M59 32l39 54-39 54-39-54z" fill="${k}" stroke="url(#o)" stroke-width="2"/><circle cx="59" cy="86" r="31" fill="url(#g)" stroke="url(#o)" stroke-width="2.6"/><circle cx="59" cy="86" r="27" fill="none" stroke="${b}" stroke-width=".8" opacity=".8"/><g transform="translate(37 64) scale(.0859)"><path d="${ic}" fill="${k}" stroke="${k}" stroke-width="34" stroke-linejoin="round"/><path d="${ic}" fill="url(#o)"/></g></svg>`;
  const u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); backs.set(ck, u); return u;
}
/** Thẻ lưng bài; key là bộ của người đang cầm lá. */
export const back = (key, css = '', gold = 0) => { const u = key && backUrl(key, gold); return `<span class="back${u ? ' own' : ''}${gold ? ' vip' : ''}" style="${u ? `background-image:url(${u});` : ''}${css}"></span>`; };
export const card = (id) => D.cards[id];
export const feud = (i) => ({ ...D.feuds[i], label: D.feudFx[D.feuds[i].fx] });
export const deck = (k) => D.decks.find((d) => d.key === k);
export const decks = () => D.decks.filter((d) => d.key !== 'c');
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
export { esc };
// hàng sao cấp bậc: ngôi sao vàng trên nền tròn đỏ
const ORB = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9.700" fill="#7a0f12"/><circle cx="10" cy="10" r="9" fill="#d8402a"/><circle cx="10" cy="10" r="9" fill="url(#orbG)"/><path d="M10 1.900l2.300 5.300 5.700.500-4.300 3.800 1.300 5.600L10 14.100l-5 3 1.300-5.600L2 7.700l5.700-.500z" fill="#ffe37a" stroke="#8a4a00" stroke-width=".7" stroke-linejoin="round"/></svg>';
export const stars = (n) => `<span class="stars" role="img" aria-label="${n} sao">${ORB.repeat(n)}</span>`;
const cls = (c) => (c.k === 'S' ? 'sp' : c.k === 'T' ? 'tr' : { normal: 'mn', effect: 'me', fusion: 'mf', ritual: 'mr', token: 'mt' }[c.sb]);
/** Mặt lá bài thu nhỏ (trên sân, trên tay, trong danh sách). */
export function face(id, dark) {
  const c = D.cards[id], alt = dark && A.cards[id + 'c'] ? id + 'c' : id;
  return `<div class="face ${cls(c)}${c.boss ? ' boss' : ''}"><div class="nm">${esc(c.n)}</div>${pic(alt, 'ar')}${c.nt ? `<span class="nt">${NOTES[c.nt]}</span>` : ''}${c.pc ? `<span class="nt pc"><svg viewBox="0 0 512 512" aria-hidden="true"><path d="${I[`chess-${{ P: 'pawn', R: 'rook', B: 'bishop', N: 'knight', Q: 'queen', K: 'king' }[c.pc]}`]}"/></svg></span>` : ''}${c.k === 'M' ? `${stars(c.lv)}<div class="ad"><b>${c.a}</b><i>${c.d}</i></div>` : `<div class="kd">${c.kd}</div>`}${c.boss || c.sb === 'fusion' ? '<i class="foil"></i>' : ''}</div>`;
}
export const kindClass = (id) => cls(D.cards[id]);
