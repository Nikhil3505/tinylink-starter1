import db from '../../../lib/db';

const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;
function isValidUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch (e) { return false; }
}
function randCode(len = 6) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let r = '';
  for (let i=0;i<len;i++) r += chars[Math.floor(Math.random()*chars.length)];
  return r;
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { target_url, code } = req.body || {};
    if (!target_url || !isValidUrl(target_url)) {
      return res.status(400).json({ error: 'Invalid target_url' });
    }
    let chosen = code;
    if (chosen) {
      if (!CODE_REGEX.test(chosen)) return res.status(400).json({ error: 'Invalid code format' });
      const { rowCount } = await db.query('SELECT 1 FROM links WHERE code=$1', [chosen]);
      if (rowCount) return res.status(409).json({ error: 'Code already exists' });
    } else {
      let ok = false;
      for (let attempt=0; attempt<6 && !ok; attempt++) {
        const len = 6 + Math.floor(Math.random()*3);
        const c = randCode(len);
        const r = await db.query('SELECT 1 FROM links WHERE code=$1', [c]);
        if (r.rowCount === 0) { chosen = c; ok = true; break; }
      }
      if (!chosen) return res.status(500).json({ error: 'Could not generate unique code' });
    }

    const insert = await db.query(
      `INSERT INTO links (code, target_url) VALUES ($1,$2) RETURNING code,target_url,clicks,created_at,last_clicked_at`,
      [chosen, target_url]
    );
    const row = insert.rows[0];
    return res.status(201).json(row);
  } else if (req.method === 'GET') {
    const result = await db.query('SELECT code,target_url,clicks,created_at,last_clicked_at FROM links ORDER BY created_at DESC');
    return res.status(200).json(result.rows);
  } else {
    res.setHeader('Allow', 'GET,POST');
    res.status(405).end('Method not allowed');
  }
}
