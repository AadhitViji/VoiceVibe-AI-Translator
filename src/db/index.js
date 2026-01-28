import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../data/voicevibe.db');

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

// Basic schema: translations cache + simple key/value settings
const initStatements = [
  `CREATE TABLE IF NOT EXISTS translations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_text TEXT NOT NULL,
    source_lang TEXT,
    target_lang TEXT NOT NULL,
    translated_text TEXT NOT NULL,
    engine TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value_json TEXT
  );`,
];

for (const sql of initStatements) {
  db.prepare(sql).run();
}

export default db;
