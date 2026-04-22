const connections = new Map();
const MAX_PER_IP = Number(process.env.SSE_MAX_PER_IP || 6);

function keyForReq(req) {
  // prefer x-forwarded-for
  const xf = req.headers && (req.headers['x-forwarded-for'] || req.headers['x-forwarded-for'.toLowerCase()]);
  const ip = xf ? String(xf).split(',')[0].trim() : (req.socket && req.socket.remoteAddress) || 'unknown';
  return ip;
}

function canOpen(req) {
  const k = keyForReq(req);
  const cur = connections.get(k) || 0;
  return cur < MAX_PER_IP;
}

function open(req) {
  const k = keyForReq(req);
  const cur = connections.get(k) || 0;
  connections.set(k, cur + 1);
}

function close(req) {
  const k = keyForReq(req);
  const cur = connections.get(k) || 0;
  if (cur <= 1) connections.delete(k); else connections.set(k, cur - 1);
}

function status() {
  return { maxPerIp: MAX_PER_IP, current: Array.from(connections.entries()) };
}

module.exports = { canOpen, open, close, status };
