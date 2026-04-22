const db = require('../lib/db');

test('sqlite tables exist', () => {
  const mem = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='memories'").get();
  const agents = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='agents'").get();
  const logs = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='agent_logs'").get();
  expect(mem).toBeTruthy();
  expect(agents).toBeTruthy();
  expect(logs).toBeTruthy();
});
