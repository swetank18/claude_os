const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.SQLITE_DB_PATH || path.join(process.cwd(), 'data', 'claudeos.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

// WAL mode for concurrency
try { db.pragma('journal_mode = WAL'); } catch (e) { /* ignore */ }

// Basic memories table
db.prepare(`CREATE TABLE IF NOT EXISTS memories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER DEFAULT 1,
  tag TEXT,
  text TEXT,
  created_at INTEGER,
  updated_at INTEGER
)`).run();

// Agents table for basic agent records
db.prepare(`CREATE TABLE IF NOT EXISTS agents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER DEFAULT 1,
  name TEXT,
  model TEXT,
  status TEXT,
  task TEXT,
  progress INTEGER DEFAULT 0,
  created_at INTEGER,
  updated_at INTEGER
)`).run();

// Agent logs for streaming and historical records
db.prepare(`CREATE TABLE IF NOT EXISTS agent_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id INTEGER,
  level TEXT,
  msg TEXT,
  created_at INTEGER
)`).run();

module.exports = db;
