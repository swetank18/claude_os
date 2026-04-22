# ClaudeOS — Minimal Workspace Scaffold

This workspace contains a minimal Next.js scaffold that mounts the existing `claude-project-os.jsx` UI as the main page.

Quick start

```bash
# install deps
npm install

# run dev server
npm run dev
```

API stubs

- `GET /api/health` — simple health endpoint
- `POST /api/anthropic` — placeholder Anthropic proxy (501 stub)

Environment

Create a `.env.local` with any required secrets (example provided in `.env.example`).

Redis (optional)

To enable cross-process pub/sub for SSE and agent broadcasting, set `REDIS_URL` (or `REDIS`) in your environment. When configured, the app will use Redis for pub/sub; otherwise it falls back to an in-memory EventEmitter suitable for single-process development.

Example (local Docker Redis):

```bash
docker run -p 6379:6379 -d redis:7
export REDIS_URL=redis://localhost:6379
npm run dev
```

There's a health-check endpoint at `GET /api/redis-health` which will `ping` Redis and return status.

Docker Compose (app + Redis)

You can run both the app and Redis locally via Docker Compose. This starts Redis and the Next.js dev server in a container.

```bash
# build & run
docker compose up --build

# the app will be available at http://localhost:3000
```

Note: the `web` service runs `npm run dev` and mounts the workspace into `/app` for live development. Set `REDIS_URL` if you want to point the app to a different Redis instance.

Redis (optional)

The app can use Redis for cross-process pub/sub. To enable Redis pub/sub set `REDIS_URL` (or `REDIS`) in your environment, for example:

```bash
export REDIS_URL=redis://localhost:6379
```

A health-check endpoint is available at `GET /api/redis-health` which will return `200` when Redis is reachable, or `204` when no `REDIS_URL` is configured.

What's next

- Implement server-side Anthropic client in `pages/api/anthropic.js`.
 - Implement server-side Anthropic client in `pages/api/anthropic.js`.
 - Add SQLite memory store and API routes (implemented).
 - Implement agent execution and streaming endpoints.
 
Anthropic proxy

- `POST /api/anthropic` will forward the JSON body to the configured Anthropic API URL.
- Set `ANTHROPIC_API_KEY` and optionally `ANTHROPIC_API_URL` in `.env.local` to enable real requests.

Agent endpoints

- `GET|POST /api/agents` — list agents, spawn a new agent (body: `{ name, model, project_id, task }`).
- `GET|PUT|DELETE /api/agents/:id` — fetch/update/delete an agent.

Agent logs

- `GET /api/agents/:id/logs` — fetch chronological agent logs recorded by the executor (useful for live updates or debugging).

Testing & CI

- Run unit tests with `npm test` (uses `jest`).
- A GitHub Actions workflow is included at `.github/workflows/ci.yml` to run tests on push/PR.

Running tests locally

- Install dependencies: `npm install`
- Run tests: `npm test`
- Run CI-style tests (detect open handles): `npm run test:ci`

Continuous integration

A GitHub Actions workflow is included at `.github/workflows/ci.yml` to run `npm run test:ci` on pushes and pull requests.
Implement server-side Anthropic client in `pages/api/anthropic.js`.
Add SQLite memory store and API routes (implemented).
Implement agent execution and streaming endpoints.

Database notes

- The app uses SQLite (via `better-sqlite3`) and will create a local database at `./data/claudeos.db` by default.
- Memory CRUD endpoints:
	- `GET /api/memories` — list recent memory entries
	- `POST /api/memories` — create memory entry (body: `{ tag, text, project_id }`)
	- `GET /api/memories/:id` — fetch entry
	- `PUT /api/memories/:id` — update entry
	- `DELETE /api/memories/:id` — remove entry

Set `SQLITE_DB_PATH` env var to change the DB file location.

