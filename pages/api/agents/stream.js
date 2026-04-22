import db from '../../../lib/db';
import emitter from '../../../lib/pubsub';
import limiter from '../../../lib/sse-limiter';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end('Method Not Allowed');
  }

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

  // send initial snapshot (limited)
  try {
    const snapshot = db.prepare('SELECT * FROM agents ORDER BY created_at DESC LIMIT 200').all();
    send({ type: 'agents_snapshot', agents: snapshot });
  } catch (e) {
    send({ type: 'error', error: String(e) });
  }

  // subscribe to emitter
  const onUpdate = (rows) => {
    send({ type: 'agents_update', agents: rows });
  };
  emitter.on('agents_update', onUpdate);

  // mark open
  limiter.open(req);

  // keepalive ping
  const keepalive = setInterval(() => {
    try { res.write(': keepalive\n\n'); } catch (e) {}
  }, 15000);

  req.on('close', () => {
    emitter.off('agents_update', onUpdate);
    clearInterval(keepalive);
    limiter.close(req);
    try { res.end(); } catch (e) {}
  });
}
