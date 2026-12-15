const { put, list } = require('@vercel/blob');
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'POST') {
      let b = req.body;
      if (typeof b === 'string') b = JSON.parse(b || '{}');
      const p = +(b && b.phrase);
      if (!(p >= 1 && p <= 6)) return res.status(400).json({ error: 'phrase' });
      const id = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      await put(`stars/${id}-${p}.txt`, String(p), { access: 'public', addRandomSuffix: false, contentType: 'text/plain' });
      return res.status(200).json({ ok: true, id, phrase: p });
    }
    let cursor, all = [];
    do {
      const r = await list({ prefix: 'stars/', limit: 1000, cursor });
      all.push(...r.blobs);
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor && all.length < 5000);
    const stars = all.map(b => { const m = b.pathname.match(/stars\/(.+)-(\d)\.txt$/); return m ? { id: m[1], phrase: +m[2] } : null; })
      .filter(Boolean).sort((a, b) => (a.id < b.id ? -1 : 1));
    res.setHeader('Cache-Control', 'public, s-maxage=3, stale-while-revalidate=10');
    return res.status(200).json({ count: stars.length, stars: stars.slice(-400) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
};
