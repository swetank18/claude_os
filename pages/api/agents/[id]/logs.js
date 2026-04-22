import db from '../../../../lib/db';

export default function handler(req, res) {
  const { id } = req.query; const aid = Number(id);
  if (Number.isNaN(aid)) return res.status(400).json({ error: 'invalid id' });

  if (req.method === 'GET') {
    const rows = db.prepare('SELECT id, agent_id, level, msg, created_at FROM agent_logs WHERE agent_id = ? ORDER BY created_at ASC').all(aid);
    return res.status(200).json(rows);
  }

  res.setHeader('Allow', 'GET');
  res.status(405).end('Method Not Allowed');
}
