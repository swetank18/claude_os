const IORedis = require('ioredis');

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end('Method Not Allowed');
  }

  const redisUrl = process.env.REDIS_URL || process.env.REDIS;
  if (!redisUrl) return res.status(204).json({ ok: false, message: 'no redis configured' });

  let client;
  try {
    client = new IORedis(redisUrl);
    const pong = await client.ping();
    await client.quit();
    return res.status(200).json({ ok: true, pong });
  } catch (e) {
    try { if (client) await client.quit(); } catch (_) {}
    return res.status(500).json({ ok: false, error: String(e) });
  }
}
