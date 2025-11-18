import db from '../lib/db';

export async function getServerSideProps({ params, res }) {
  const { code } = params;
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const r = await client.query('SELECT target_url FROM links WHERE code=$1 FOR UPDATE', [code]);
    if (!r.rowCount) {
      await client.query('ROLLBACK');
      return { notFound: true };
    }
    const target = r.rows[0].target_url;
    await client.query('UPDATE links SET clicks = clicks + 1, last_clicked_at = now() WHERE code=$1', [code]);
    await client.query('COMMIT');

    res.writeHead(302, { Location: target });
    res.end();
    return { props: {} };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export default function RedirectPage() {
  return null;
}
