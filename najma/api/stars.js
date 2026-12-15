const { put, list } = require('@vercel/blob');
const b64 = s => Buffer.from(s, 'utf8').toString('base64url');
const un = s => Buffer.from(s, 'base64url').toString('utf8');
const NAME = /^[ء-ي ]{2,15}$/, TEXT = /^[ء-ي٠-٩ ،.!؟]{3,60}$/;
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') b = JSON.parse(b || '{}');
      b = b || {};
      const p = +b.phrase || 0, t = String(b.text || '').trim().replace(/\s+/g, ' '), n = String(b.name || '').trim().replace(/\s+/g, ' ');
      if (!(p >= 1 && p <= 6) && !(b.k === 'ayyash-thuraya-27' && TEXT.test(t))) return res.status(400).json({ error: 'phrase' });
      if (n && !NAME.test(n)) return res.status(400).json({ error: 'name' });
      const id = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      const star = { id, phrase: p >= 1 && p <= 6 ? p : 0, text: p >= 1 && p <= 6 ? '' : t, name: n };
      await put(`stars/${id}~${b64(JSON.stringify([star.phrase, star.text, star.name]))}.txt`, '1', { access: 'public', addRandomSuffix: false, contentType: 'text/plain' });
      return res.status(200).json({ ok: true, ...star });
    }
    let cursor, all = [];
    do {
      const r = await list({ prefix: 'stars/', limit: 1000, cursor });
      all.push(...r.blobs);
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor && all.length < 5000);
    const stars = all.map(b => {
      let m = b.pathname.match(/^stars\/([^~]+)~([\w-]+)\.txt$/);
      if (m) { try { const [phrase, text, name] = JSON.parse(un(m[2])); return { id: m[1], phrase, text, name }; } catch (e) { return null; } }
      m = b.pathname.match(/^stars\/(.+)-(\d)\.txt$/);
      return m ? { id: m[1], phrase: +m[2], text: '', name: '' } : null;
    }).filter(Boolean).sort((a, b) => (a.id < b.id ? -1 : 1));
    res.setHeader('Cache-Control', 'public, s-maxage=3, stale-while-revalidate=10');
    return res.status(200).json({ count: stars.length, stars: stars.slice(-400) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
};
