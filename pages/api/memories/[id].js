import db from '../../../lib/db';

export default function handler(req, res) {
  const { id } = req.query;
  const memId = Number(id);
  if (Number.isNaN(memId)) return res.status(400).json({ error: 'invalid id' });

  if (req.method === 'GET') {
    const m = db.prepare('SELECT * FROM memories WHERE id = ?').get(memId);
    if (!m) return res.status(404).json({ error: 'not found' });
    return res.status(200).json(m);
  }

  if (req.method === 'PUT') {
    const { tag, text, project_id } = req.body || {};
    const now = Date.now();
    const info = db.prepare('UPDATE memories SET tag = ?, text = ?, project_id = ?, updated_at = ? WHERE id = ?')
      .run(tag, text, project_id || 1, now, memId);
    if (info.changes === 0) return res.status(404).json({ error: 'not found' });
    const m = db.prepare('SELECT * FROM memories WHERE id = ?').get(memId);
    return res.status(200).json(m);
  }

  if (req.method === 'DELETE') {
    const info = db.prepare('DELETE FROM memories WHERE id = ?').run(memId);
    if (info.changes === 0) return res.status(404).json({ error: 'not found' });
    return res.status(204).end();
  }

  res.setHeader('Allow', 'GET, PUT, DELETE');
  res.status(405).end('Method Not Allowed');
}
