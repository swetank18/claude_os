import db from '../../../lib/db';
import emitter from '../../../lib/pubsub';

export default function handler(req, res) {
  const { id } = req.query; const aid = Number(id);
  if (Number.isNaN(aid)) return res.status(400).json({ error: 'invalid id' });

  if (req.method === 'GET') {
    const a = db.prepare('SELECT * FROM agents WHERE id = ?').get(aid);
    if (!a) return res.status(404).json({ error: 'not found' });
    return res.status(200).json(a);
  }

  if (req.method === 'PUT') {
    const { status, progress, task, name, model, project_id } = req.body || {};
    const now = Date.now();
    const info = db.prepare('UPDATE agents SET status = COALESCE(?, status), progress = COALESCE(?, progress), task = COALESCE(?, task), name = COALESCE(?, name), model = COALESCE(?, model), project_id = COALESCE(?, project_id), updated_at = ? WHERE id = ?')
      .run(status, progress, task, name, model, project_id, now, aid);
    if (info.changes === 0) return res.status(404).json({ error: 'not found' });
    const a = db.prepare('SELECT * FROM agents WHERE id = ?').get(aid);
    try {
      const rows = db.prepare('SELECT * FROM agents ORDER BY created_at DESC LIMIT 200').all();
      emitter.emit('agents_update', rows);
    } catch (e) { console.warn('emit agents_update failed', e); }
    return res.status(200).json(a);
  }

  if (req.method === 'DELETE') {
    const info = db.prepare('DELETE FROM agents WHERE id = ?').run(aid);
    if (info.changes === 0) return res.status(404).json({ error: 'not found' });
    try {
      const rows = db.prepare('SELECT * FROM agents ORDER BY created_at DESC LIMIT 200').all();
      emitter.emit('agents_update', rows);
    } catch (e) { console.warn('emit agents_update failed', e); }
    return res.status(204).end();
  }

  res.setHeader('Allow', 'GET, PUT, DELETE');
  res.status(405).end('Method Not Allowed');
}
