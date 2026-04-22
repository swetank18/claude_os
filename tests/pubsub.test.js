const pubsub = require('../lib/pubsub');

describe('pubsub adapter', () => {
  test('emit and on works', (done) => {
    const ev = `test_event_${Date.now()}`;
    const payload = { ok: true, t: Date.now() };
    function handler(data) {
      try {
        expect(data).toMatchObject(payload);
        pubsub.off(ev, handler);
        done();
      } catch (e) { done(e); }
    }
    pubsub.on(ev, handler);
    // allow adapter to also publish asynchronously
    setTimeout(() => pubsub.emit(ev, payload), 50);
  }, 1000);
});
