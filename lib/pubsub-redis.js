const IORedis = require('ioredis');
const EventEmitter = require('events');

const redisUrl = process.env.REDIS_URL || process.env.REDIS;
if (!redisUrl) throw new Error('REDIS_URL not set for pubsub-redis');

const pub = new IORedis(redisUrl);
const sub = new IORedis(redisUrl);
const local = new EventEmitter();
local.setMaxListeners(1000);

// subscribe to common channels and patterns
(async () => {
  try {
    await sub.subscribe('agents_update');
    await sub.subscribe('agent_log');
    // pattern subscribe for per-agent logs
    await sub.psubscribe('agent_log_*');
  } catch (e) {
    console.warn('redis pubsub subscribe failed', e);
  }
})();

sub.on('message', (channel, message) => {
  try {
    const obj = JSON.parse(message);
    local.emit(channel, obj);
  } catch (e) {
    // ignore parse errors
  }
});

sub.on('pmessage', (pattern, channel, message) => {
  try {
    const obj = JSON.parse(message);
    local.emit(channel, obj);
  } catch (e) {
    // ignore
  }
});

module.exports = {
  on: (evt, cb) => local.on(evt, cb),
  off: (evt, cb) => local.off(evt, cb),
  emit: async (evt, data) => {
    try {
      await pub.publish(evt, JSON.stringify(data));
    } catch (e) {
      // best-effort publish
      console.warn('redis publish failed', e);
    }
    // also emit locally for immediate delivery in-process
    try { local.emit(evt, data); } catch (e) {}
  },
  setMaxListeners: (n) => local.setMaxListeners(n),
};
