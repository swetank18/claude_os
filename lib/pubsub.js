// Select a Redis-backed pub/sub adapter when REDIS_URL is set, otherwise use in-memory EventEmitter
const redisUrl = process.env.REDIS_URL || process.env.REDIS;
if (redisUrl) {
	try {
		module.exports = require('./pubsub-redis');
	} catch (e) {
		console.warn('Failed to load redis pubsub adapter, falling back to in-memory', e);
		const EventEmitter = require('events');
		const emitter = new EventEmitter();
		emitter.setMaxListeners(1000);
		module.exports = emitter;
	}
} else {
	const EventEmitter = require('events');
	const emitter = new EventEmitter();
	emitter.setMaxListeners(1000);
	module.exports = emitter;
}
