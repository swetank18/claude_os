export default async function handler(req, res) {
  // Simple Anthropic proxy. Accepts POST with a JSON body and forwards
  // to the configured Anthropic API URL. Useful keys in body: `model`, `input` or `messages`, etc.
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const API_KEY = process.env.ANTHROPIC_API_KEY;
  const API_URL = process.env.ANTHROPIC_API_URL || 'https://api.anthropic.com/v1/responses';

  if (!API_KEY) {
    return res.status(501).json({ error: 'Anthropic API key not configured (set ANTHROPIC_API_KEY)' });
  }

  try {
    const payload = req.body || {};

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    // Try to parse JSON, otherwise return raw text
    try {
      const json = JSON.parse(text);
      return res.status(response.status).json(json);
    } catch (e) {
      return res.status(response.status).send(text);
    }
  } catch (err) {
    console.error('Anthropic proxy error:', err);
    res.status(500).json({ error: 'Anthropic proxy failed', details: String(err) });
  }
}
