import db from '../../../../lib/db';
import emitter from '../../../../lib/pubsub';
import limiter from '../../../../lib/sse-limiter';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { id } = req.query;
  const aid = Number(id);
  if (Number.isNaN(aid)) return res.status(400).json({ error: 'invalid id' });

  // optional token auth for SSE
  const apiToken = process.env.API_TOKEN;
  const token = req.query && req.query.token ? String(req.query.token) : req.headers['x-api-token'];
  if (apiToken && token !== apiToken) {
    return res.status(401).json({ error: 'missing or invalid token' });
  }

  if (!limiter.canOpen(req)) {
    return res.status(429).json({ error: 'too many SSE connections from this IP' });
  }

  // SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  });

  function send(data) {
    try {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    } catch (e) {
      // ignore
    }
  }

  try {
    const limit = Number(process.env.SSE_LOG_LIMIT || 500);
    // fetch last `limit` logs ascending
    const recent = db.prepare('SELECT id, agent_id, level, msg, created_at FROM agent_logs WHERE agent_id = ? ORDER BY id DESC LIMIT ?').all(aid, limit);
    const rows = recent.reverse();
    send({ type: 'logs_snapshot', logs: rows });

    const onLog = (logRow) => {
      if (logRow && Number(logRow.agent_id) === aid) {
        send({ type: 'logs_new', logs: [logRow] });
      }
    };
    emitter.on(`agent_log_${aid}`, onLog);

    // keepalive ping
    const keepalive = setInterval(() => { try { res.write(': keepalive\n\n'); } catch (e) {} }, 15000);
    limiter.open(req);

    req.on('close', () => {
      emitter.off(`agent_log_${aid}`, onLog);
      clearInterval(keepalive);
      limiter.close(req);
      try { res.end(); } catch (e) {}
    });
  } catch (e) {
    send({ type: 'error', error: String(e) });
    try { res.end(); } catch (e) {}
  }
}
