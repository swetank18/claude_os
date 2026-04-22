const { spawn } = require('child_process');
const EventSource = require('eventsource');
const fetch = require('node-fetch');

function waitForServer(proc, timeout = 20000) {
  return new Promise((resolve, reject) => {
    const onData = (d) => {
      const s = d.toString();
      if (s.includes('Local:') || s.includes('started')) {
        cleanup();
        resolve();
      }
    };
    const onErr = (d) => {
      // still watch
    };
    const onExit = (code) => {
      cleanup();
      reject(new Error('server exited early: ' + code));
    };
    let timeoutId;
    const cleanup = () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (proc && proc.stdout) proc.stdout.off('data', onData);
      if (proc && proc.stderr) proc.stderr.off('data', onErr);
      if (proc) proc.off('exit', onExit);
    };
    proc.stdout.on('data', onData);
    proc.stderr.on('data', onErr);
    proc.on('exit', onExit);
    timeoutId = setTimeout(() => { cleanup(); reject(new Error('timeout waiting for server')); }, timeout);
  });
}

describe('integration: SSE stream', () => {
  jest.setTimeout(45000);
  let proc;

  beforeAll(async () => {
    proc = spawn('npm', ['run', 'dev'], { env: process.env, shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
    await waitForServer(proc, 20000);
  });

  afterAll(async () => {
    if (proc && !proc.killed) {
      try { proc.kill(); } catch (e) {}
      if (proc.stdout && typeof proc.stdout.destroy === 'function') proc.stdout.destroy();
      if (proc.stderr && typeof proc.stderr.destroy === 'function') proc.stderr.destroy();
      // wait briefly for process to exit and streams to close
      await new Promise((res) => {
        const to = setTimeout(res, 2000);
        proc.once('exit', () => { clearTimeout(to); res(); });
      });
    }
  });

  test('agents SSE emits snapshot/updates after spawn', async () => {
    const name = 'itest-integ-' + Date.now();
    // open SSE
    const es = new EventSource('http://localhost:3000/api/agents/stream');

    const got = new Promise((resolve, reject) => {
      const timer = setTimeout(() => { es.close(); reject(new Error('timeout waiting for SSE')); }, 20000);
      es.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data);
          if (data && (data.type === 'agents_snapshot' || data.type === 'agents_update')) {
            // if snapshot includes our agent, succeed
            const arr = data.agents || [];
            const found = arr.find(a => a && a.name === name);
            if (found) {
              clearTimeout(timer);
              es.close();
              resolve(true);
            }
          }
        } catch (e) {}
      };
      es.onerror = (e) => {
        // ignore transient
      };
    });

    // post agent
    await fetch('http://localhost:3000/api/agents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, task: 'integration test' }) });

    await expect(got).resolves.toBeTruthy();
  });
});
