import db from '../../../lib/db';

export default function handler(req, res) {
  if (req.method === 'GET') {
    const rows = db.prepare('SELECT * FROM memories ORDER BY created_at DESC LIMIT 200').all();
    res.status(200).json(rows);
    return;
  }

  if (req.method === 'POST') {
    const { tag, text, project_id } = req.body || {};
    const now = Date.now();
    const info = db.prepare('INSERT INTO memories (project_id, tag, text, created_at, updated_at) VALUES (?,?,?,?,?)')
      .run(project_id || 1, tag || 'CONTEXT', text || '', now, now);
    const mem = db.prepare('SELECT * FROM memories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(mem);
    return;
  }

  res.setHeader('Allow', 'GET, POST');
  res.status(405).end('Method Not Allowed');
}
