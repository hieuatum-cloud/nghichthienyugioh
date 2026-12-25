// Lưu phòng chơi trong Redis (Upstash REST, không cần thư viện). Khi chạy thử ở máy mà không có Redis thì lưu trong bộ nhớ.
const TTL = 30 * 24 * 3600; // 30 ngày không ai vào thì phòng tự xóa
const key = (c) => 'nghichthien:' + c;

function env() {
  const E = process.env;
  const url = E.KV_REST_API_URL || E.UPSTASH_REDIS_REST_URL, token = E.KV_REST_API_TOKEN || E.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { url, token };
  // Vercel cho phép đặt tiền tố riêng khi nối database, ví dụ STORAGE_KV_REST_API_URL
  for (const k of Object.keys(E)) {
    const m = k.match(/^(.*)(KV_REST_API|REDIS_REST)_URL$/);
    if (m && E[k] && E[`${m[1]}${m[2]}_TOKEN`]) return { url: E[k], token: E[`${m[1]}${m[2]}_TOKEN`] };
  }
  return null;
}

const CAS = `local v = redis.call('HGET', KEYS[1], 'v')
if (v or '') ~= ARGV[1] then return 0 end
for i = 3, #ARGV, 2 do redis.call('HSET', KEYS[1], ARGV[i], ARGV[i+1]) end
redis.call('EXPIRE', KEYS[1], ARGV[2])
return 1`;

class Upstash {
  constructor(c) { this.c = c; }
  async cmd(...a) {
    const r = await fetch(this.c.url, { method: 'POST', headers: { Authorization: 'Bearer ' + this.c.token, 'Content-Type': 'application/json' }, body: JSON.stringify(a.map(String)) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error('Redis: ' + (j.error || r.status));
    return j.result;
  }
  get(code, fields) { return this.cmd('HMGET', key(code), ...fields); }
  set(code, obj) { return this.cmd('HSET', key(code), ...Object.entries(obj).flat()); }
  /** Chỉ ghi khi phiên bản vẫn là `v`; trả về true nếu ghi được. */
  async cas(code, v, obj) { return (await this.cmd('EVAL', CAS, 1, key(code), v, TTL, ...Object.entries(obj).flat())) === 1; }
}
class Memory {
  constructor() { this.m = globalThis.__ntRooms ??= new Map(); }
  async get(code, fields) { const h = this.m.get(code); return fields.map((f) => h?.[f] ?? null); }
  async set(code, obj) { const h = this.m.get(code) || {}; for (const k in obj) h[k] = String(obj[k]); this.m.set(code, h); }
  async cas(code, v, obj) { if ((this.m.get(code)?.v ?? '') !== String(v)) return false; await this.set(code, obj); return true; }
}
let store;
export function getStore() {
  if (store) return store;
  const c = env();
  if (c) return (store = new Upstash(c));
  if (process.env.VERCEL) return null; // trên Vercel bắt buộc phải có Redis
  return (store = new Memory());
}
