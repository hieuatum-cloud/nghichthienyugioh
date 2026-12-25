import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { publicCards } from '../game/index.js';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../public/' + f, import.meta.url)));
test('cards.json khớp với định nghĩa lá bài (nếu lỗi: chạy npm run cards)', () => { assert.deepEqual(read('cards.json'), JSON.parse(JSON.stringify(publicCards()))); });
test('lá nào cũng có tranh và chữ hiệu ứng sạch', () => {
  const I = read('icons.json');
  for (const c of Object.values(publicCards().cards)) { assert.ok(I[c.ic], c.n); assert.ok(c.sb === 'normal' || c.sb === 'token' || c.tx.length || c.k !== 'M', c.n); for (const t of c.tx) assert.ok(!/undefined|NaN|\[object|\s\s|: \.|^\./.test(t), c.n + ': ' + t); }
});
