// Chạy thử ở máy: npm run dev  (không cần Redis, phòng chơi nằm trong bộ nhớ)
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path'; import os from 'node:os';
import game from './api/game.js';
const ROOT = path.join(import.meta.dirname, 'public'), PORT = +process.env.PORT || 3000;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/game') {
    let b = ''; for await (const c of req) b += c;
    try { req.body = b ? JSON.parse(b) : null; } catch { req.body = null; }
    res.status = (s) => { res.statusCode = s; return res; };
    res.json = (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
    return game(req, res);
  }
  const f = path.join(ROOT, path.normalize(url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
  if (!f.startsWith(ROOT)) { res.statusCode = 403; return res.end(); }
  try { const d = await readFile(f); res.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream'); res.end(d); } catch { res.statusCode = 404; res.end('404'); }
}).listen(PORT, () => {
  const ip = Object.values(os.networkInterfaces()).flat().find((n) => n.family === 'IPv4' && !n.internal)?.address;
  console.log(`Nghịch Thiên: http://localhost:${PORT}${ip ? `  |  thiết bị khác cùng wifi: http://${ip}:${PORT}` : ''}`);
});
