import { getStore } from '../lib/store.js';
import { Fail, handle } from '../lib/room.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ err: 'method' });
  try {
    const db = getStore();
    if (!db) return res.status(503).json({ err: 'noredis' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    return res.status(200).json(await handle(db, body));
  } catch (e) {
    if (e instanceof Fail) return res.status(e.status).json({ err: e.code });
    console.error(e);
    return res.status(500).json({ err: 'server' });
  }
}
