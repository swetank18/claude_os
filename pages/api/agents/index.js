import db from '../../../lib/db';
import emitter from '../../../lib/pubsub';

export default function handler(req, res) {
  if (req.method === 'GET') {
    const rows = db.prepare('SELECT * FROM agents ORDER BY created_at DESC LIMIT 200').all();
    return res.status(200).json(rows);
  }

  if (req.method === 'POST') {
    const { name, model, project_id, task } = req.body || {};
    const now = Date.now();
    const info = db.prepare('INSERT INTO agents (project_id, name, model, status, task, progress, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)')
      .run(project_id || 1, name || 'agent', model || 'sonnet-4', 'queued', task || '', 0, now, now);
    const a = db.prepare('SELECT * FROM agents WHERE id = ?').get(info.lastInsertRowid);
    // Emit global agents snapshot after creation
    try {
      const rows = db.prepare('SELECT * FROM agents ORDER BY created_at DESC LIMIT 200').all();
      emitter.emit('agents_update', rows);
    } catch (e) { console.warn('emit agents_update failed', e); }
    // Kick off a background executor that emits events
    (async function runAgent(agent) {
      const id = agent.id;
      const update = (fields) => {
        const now2 = Date.now();
        db.prepare('UPDATE agents SET status = COALESCE(?, status), progress = COALESCE(?, progress), task = COALESCE(?, task), updated_at = ? WHERE id = ?')
          .run(fields.status, fields.progress, fields.task, now2, id);
        try {
          const rows = db.prepare('SELECT * FROM agents ORDER BY created_at DESC LIMIT 200').all();
          emitter.emit('agents_update', rows);
        } catch (e) { console.warn('emit agents_update failed', e); }
      };

      try {
        update({ status: 'running', progress: 5 });
        // Emit a log entry
        const li = db.prepare('INSERT INTO agent_logs (agent_id, level, msg, created_at) VALUES (?,?,?,?)')
          .run(id, 'info', 'agent started', Date.now());
        try {
          const logRow = db.prepare('SELECT id, agent_id, level, msg, created_at FROM agent_logs WHERE id = ?').get(li.lastInsertRowid);
          emitter.emit(`agent_log_${id}`, logRow);
          emitter.emit('agent_log', logRow);
        } catch (e) { console.warn('emit agent_log failed', e); }

        // Call Anthropic proxy (server-side). If API key not set, simulate output.
        let output = '';
        const API_KEY = process.env.ANTHROPIC_API_KEY;
        const API_URL = process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/responses';

        if (!API_KEY) {
          // simulate work with incremental logs
          await new Promise(r => setTimeout(r, 400));
          const li1 = db.prepare('INSERT INTO agent_logs (agent_id, level, msg, created_at) VALUES (?,?,?,?)')
            .run(id, 'info', 'simulating work (step 1)', Date.now());
          try { const logRow1 = db.prepare('SELECT id, agent_id, level, msg, created_at FROM agent_logs WHERE id = ?').get(li1.lastInsertRowid); emitter.emit(`agent_log_${id}`, logRow1); emitter.emit('agent_log', logRow1); } catch (e) {}
          await new Promise(r => setTimeout(r, 600));
          const li2 = db.prepare('INSERT INTO agent_logs (agent_id, level, msg, created_at) VALUES (?,?,?,?)')
            .run(id, 'info', 'simulating work (step 2)', Date.now());
          try { const logRow2 = db.prepare('SELECT id, agent_id, level, msg, created_at FROM agent_logs WHERE id = ?').get(li2.lastInsertRowid); emitter.emit(`agent_log_${id}`, logRow2); emitter.emit('agent_log', logRow2); } catch (e) {}
          output = `Simulated agent output for ${agent.name}: ${agent.task || 'no task provided'}`;
        } else {
          const payload = { model: agent.model || 'claude-sonnet-4', input: agent.task || 'Run assigned task' };
          const resp = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}` },
            body: JSON.stringify(payload),
          });
          const text = await resp.text();
          try { output = JSON.parse(text); } catch (e) { output = text; }
          // record that we received response
          const liR = db.prepare('INSERT INTO agent_logs (agent_id, level, msg, created_at) VALUES (?,?,?,?)')
            .run(id, 'info', 'received anthropic response', Date.now());
          try { const logRowR = db.prepare('SELECT id, agent_id, level, msg, created_at FROM agent_logs WHERE id = ?').get(liR.lastInsertRowid); emitter.emit(`agent_log_${id}`, logRowR); emitter.emit('agent_log', logRowR); } catch (e) {}
        }

        // Persist result (truncate if large)
        const resultText = typeof output === 'string' ? output : JSON.stringify(output);
        const liC = db.prepare('INSERT INTO agent_logs (agent_id, level, msg, created_at) VALUES (?,?,?,?)')
          .run(id, 'info', 'task complete', Date.now());
        try { const logRowC = db.prepare('SELECT id, agent_id, level, msg, created_at FROM agent_logs WHERE id = ?').get(liC.lastInsertRowid); emitter.emit(`agent_log_${id}`, logRowC); emitter.emit('agent_log', logRowC); } catch (e) {}
        update({ status: 'completed', progress: 100, task: resultText.substring(0, 2000) });
      } catch (err) {
        console.error('Agent executor error:', err);
        const liE = db.prepare('INSERT INTO agent_logs (agent_id, level, msg, created_at) VALUES (?,?,?,?)')
          .run(id, 'error', `executor error: ${String(err)}`, Date.now());
        try { const logRowE = db.prepare('SELECT id, agent_id, level, msg, created_at FROM agent_logs WHERE id = ?').get(liE.lastInsertRowid); emitter.emit(`agent_log_${id}`, logRowE); emitter.emit('agent_log', logRowE); } catch (e) {}
        update({ status: 'error', progress: 0, task: `executor error: ${String(err)}` });
      }
    })(a).catch(e => console.error(e));

    return res.status(201).json(a);
  }

  res.setHeader('Allow', 'GET, POST');
  res.status(405).end('Method Not Allowed');
}
