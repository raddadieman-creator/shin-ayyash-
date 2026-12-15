const { put, list, del } = require('@vercel/blob');
const b64 = s => Buffer.from(s, 'utf8').toString('base64url');
const un = s => Buffer.from(s, 'base64url').toString('utf8');
const NAME = /^[ء-ي ]{5,60}$/;
const norm = s => s.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
async function all() {
  let cursor, out = [];
  do {
    const r = await list({ prefix: 'hudur/', limit: 1000, cursor });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor && out.length < 3000);
  return out.map(b => {
    const m = b.pathname.match(/^hudur\/([^~]+)~([\w-]+)\.txt$/);
    if (!m) return null;
    try { return { url: b.url, id: m[1], name: JSON.parse(un(m[2]))[0], ts: parseInt(m[1], 10) }; } catch (e) { return null; }
  }).filter(Boolean).sort((a, b) => (a.id < b.id ? -1 : 1));
}
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'DELETE') {
      const q = new URL(req.url, 'http://x').searchParams;
      if (!process.env.HUDUR_KEY || q.get('k') !== process.env.HUDUR_KEY) return res.status(403).json({ error: 'key' });
      const nm = norm((q.get('name') || '').trim());
      if (!nm) return res.status(400).json({ error: 'name' });
      const hit = (await all()).filter(i => norm(i.name) === nm);
      if (hit.length) await del(hit.map(i => i.url));
      return res.status(200).json({ deleted: hit.length });
    }
    if (req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') b = JSON.parse(b || '{}');
      let n = String((b || {}).name || '').replace(/[ً-ٟـ]/g, '').replace(/\s+/g, ' ').trim();
      if (!NAME.test(n) || n.split(' ').length < 2) return res.status(400).json({ error: 'name' });
      let items = await all();
      let hit = items.find(i => norm(i.name) === norm(n));
      if (!hit) {
        const id = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
        await put(`hudur/${id}~${b64(JSON.stringify([n]))}.txt`, '1', { access: 'public', addRandomSuffix: false, contentType: 'text/plain' });
        items = await all();
        hit = items.find(i => i.id === id) || { name: n };
      }
      const serial = items.findIndex(i => i.name === hit.name) + 1;
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ ok: true, name: hit.name, serial, count: items.length });
    }
    const items = await all();
    const key = new URL(req.url, 'http://x').searchParams.get('k') || '';
    const okKey = process.env.HUDUR_KEY && key === process.env.HUDUR_KEY;
    res.setHeader('Cache-Control', okKey ? 'no-store' : 'public, s-maxage=3, stale-while-revalidate=10');
    if (!okKey) return res.status(200).json({ count: items.length });
    return res.status(200).json({ count: items.length, list: items.map((i, k) => ({ name: i.name, serial: k + 1, ts: i.ts })) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
};
