// import db from '../../../../lib/db';
import db from '../../../lib/db';


export default async function handler(req, res) {
  const { code } = req.query;
  if (req.method === 'GET') {
    const r = await db.query('SELECT code,target_url,clicks,created_at,last_clicked_at FROM links WHERE code=$1', [code]);
    if (!r.rowCount) return res.status(404).json({ error: 'Not found' });
    return res.status(200).json(r.rows[0]);
  } else if (req.method === 'DELETE') {
    const r = await db.query('DELETE FROM links WHERE code=$1 RETURNING code', [code]);
    if (!r.rowCount) return res.status(404).json({ error: 'Not found' });
    return res.status(204).end();
  } else {
    res.setHeader('Allow', 'GET,DELETE');
    res.status(405).end('Method not allowed');
  }
}
