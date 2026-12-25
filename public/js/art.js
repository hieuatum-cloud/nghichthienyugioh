// Vẽ tranh từng lá bằng code: nền theo bộ bài + bố cục riêng theo mã lá + biểu tượng thếp vàng.
let D = null, I = null;
export const setArt = (data, icons) => { D = data; I = icons; };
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
/** Trả về URL ảnh SVG của tranh lá bài. */
export function art(id) {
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
export const card = (id) => D.cards[id];
export const deck = (k) => D.decks.find((d) => d.key === k);
export const decks = () => D.decks.filter((d) => d.key !== 'c');
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
export { esc };
const cls = (c) => (c.k === 'S' ? 'sp' : c.k === 'T' ? 'tr' : { normal: 'mn', effect: 'me', fusion: 'mf', ritual: 'mr', token: 'mt' }[c.sb]);
/** Mặt lá bài thu nhỏ (trên sân, trên tay, trong danh sách). */
export function face(id) {
  const c = D.cards[id];
  return `<div class="face ${cls(c)}${c.boss ? ' boss' : ''}"><div class="nm">${esc(c.n)}</div><img class="ar" src="${art(id)}" alt="" draggable="false">${c.k === 'M' ? `<div class="lv">${c.lv}</div><div class="ad"><b>${c.a}</b><i>${c.d}</i></div>` : `<div class="kd">${c.kd}</div>`}</div>`;
}
export const kindClass = (id) => cls(D.cards[id]);
