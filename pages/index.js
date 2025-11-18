import { useEffect, useState } from 'react';

export default function Home() {
  const [links, setLinks] = useState(null);
  const [loading, setLoading] = useState(false);
  const [target, setTarget] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { fetchLinks(); }, []);

  async function fetchLinks() {
    setLoading(true);
    const res = await fetch('/api/links');
    const data = await res.json();
    setLinks(data);
    setLoading(false);
  }

  async function createLink(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ target_url: target, code: code || undefined })
      });
      if (res.status === 201) {
        setTarget(''); setCode('');
        await fetchLinks();
      } else {
        const err = await res.json();
        setError(err.error || 'Create failed');
      }
    } catch (err) { setError(err.message); }
  }

  async function deleteLink(c) {
    if (!confirm('Delete link ' + c + '?')) return;
    await fetch('/api/links/' + c, { method: 'DELETE' });
    fetchLinks();
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">TinyLink — Dashboard</h1>

        <form onSubmit={createLink} className="mb-6 space-y-2">
          <div>
            <label className="block text-sm font-medium">Target URL</label>
            <input value={target} onChange={e=>setTarget(e.target.value)} className="mt-1 p-2 w-full border rounded" placeholder="https://example.com/very/long" />
          </div>
          <div>
            <label className="block text-sm font-medium">Custom Code (optional, 6-8 alnum)</label>
            <input value={code} onChange={e=>setCode(e.target.value)} className="mt-1 p-2 w-48 border rounded" placeholder="abc123" />
          </div>
          {error && <div className="text-red-600">{error}</div>}
          <div>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
          </div>
        </form>

        <div className="bg-white shadow rounded p-4">
          <h2 className="font-semibold mb-2">Links</h2>
          {loading && <div>Loading...</div>}
          {!loading && (!links || links.length === 0) && <div className="text-gray-500">No links yet.</div>}
          {!loading && links && links.length > 0 && (
            <table className="w-full text-sm">
              <thead className="text-left">
                <tr>
                  <th>Code</th><th>Target URL</th><th>Clicks</th><th>Last clicked</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {links.map(l => (
                  <tr key={l.code} className="border-t">
                    <td className="py-2">
                      <a href={'/' + l.code} className="text-blue-600">{l.code}</a>
                    </td>
                    <td className="py-2 max-w-xs truncate">{l.target_url}</td>
                    <td className="py-2">{l.clicks}</td>
                    <td className="py-2">{l.last_clicked_at ? new Date(l.last_clicked_at).toLocaleString() : '-'}</td>
                    <td className="py-2">
                      <button onClick={()=>deleteLink(l.code)} className="px-2 py-1 bg-red-500 text-white rounded">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
