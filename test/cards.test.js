import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { publicCards } from '../game/index.js';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../public/' + f, import.meta.url)));
test('cards.json khớp với định nghĩa lá bài (nếu lỗi: chạy npm run cards)', () => { assert.deepEqual(read('cards.json'), JSON.parse(JSON.stringify(publicCards()))); });
test('lá nào cũng có tranh và chữ hiệu ứng sạch', () => {
  const I = read('icons.json');
  for (const c of Object.values(publicCards().cards)) { assert.ok(I[c.ic], c.n); assert.ok(c.sb === 'normal' || c.sb === 'token' || c.tx.length || c.k !== 'M', c.n); for (const t of c.tx) assert.ok(!/undefined|NaN|\[object|\s\s|: \.|^\./.test(t), c.n + ': ' + t); }
});
test('mỗi lá đều có tranh và có ghi nguồn tác giả', () => {
  const A = read('art/index.json'), C = read('art/credits.json');
  for (const id of Object.keys(publicCards().cards)) { assert.ok(A.sheets[A.cards[id]]?.ids.includes(id), id); assert.ok(C[id]?.[0] && C[id][2], 'thiếu nguồn ' + id); assert.ok(fs.existsSync(new URL(`../public/art/${A.cards[id]}.webp`, import.meta.url))); }
});
