// Sinh public/cards.json (dữ liệu lá bài cho giao diện) từ thư mục game/. Chạy lại sau khi sửa lá bài: npm run cards
// Biểu tượng nằm sẵn trong public/icons.json. Muốn dùng thêm biểu tượng mới: npm i --no-save @iconify-json/game-icons rồi chạy lại.
import fs from 'node:fs'; import { createRequire } from 'node:module';
import { publicCards } from '../game/index.js';
const pub = new URL('../public/', import.meta.url), data = publicCards();
fs.writeFileSync(new URL('cards.json', pub), JSON.stringify(data));
const f = new URL('icons.json', pub), have = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {};
let src = null; try { src = createRequire(import.meta.url)('@iconify-json/game-icons/icons.json').icons; } catch { /* không bắt buộc */ }
// biểu tượng tự vẽ
const OWN = { 'x-banhchung': 'M76 76h360v360H76zM100 100v78h78v-78zm102 0v78h108v-78zm132 0v78h78v-78zM100 202v108h78V202zm102 0v108h108V202zm132 0v108h78V202zM100 334v78h78v-78zm102 0v78h108v-78zm132 0v78h78v-78zM246 76c-34-52-86-52-80-20 4 22 46 22 80 20zm20 0c34-52 86-52 80-20-4 22-46 22-80 20z' };
const out = {}, miss = [];
const FX = ['grab', 'steam-locomotive', 'sun', 'hanging-spider', 'tombstone', 'raise-zombie', 'all-seeing-eye', 'hammer-drop', 'palm', 'mountains', 'oni', 'fox-head', 'ghost', 'paper-lantern', 'skull-crossed-bones', 'snake-totem', 'bat-wing', 'gauntlet', 'punch-blast', 'thor-hammer', 'gavel', 'shiny-apple', 'evil-eyes', 'trumpet-flag', 'chess-queen', 'wolf-howl', 'rocket', 'alarm-clock', 'burning-eye', 'mushroom-cloud']; // biểu tượng dùng trong cảnh diễn
for (const n of new Set([...FX, ...Object.values(data.cards).flatMap((c) => [c.ic, c.bk, c.tp].filter(Boolean))])) {
  const d = OWN[n] || have[n] || (src?.[n] && [...src[n].body.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(''));
  if (d) out[n] = d; else miss.push(n);
}
fs.writeFileSync(f, JSON.stringify(out));
console.log(`${Object.keys(data.cards).length} lá, ${Object.keys(out).length} biểu tượng` + (miss.length ? `, THIẾU: ${miss.join(', ')}` : ''));
if (miss.length) process.exitCode = 1;
