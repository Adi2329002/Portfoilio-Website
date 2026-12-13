import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { config } from './config.js';

fs.mkdirSync(path.dirname(config.DB_PATH), { recursive: true });

export const db = new Database(config.DB_PATH);

// WAL mode lets reads and writes happen at the same time without locking.
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    first_name   TEXT,
    last_name    TEXT,
    email        TEXT    NOT NULL,
    message      TEXT    NOT NULL,
    ip           TEXT,
    user_agent   TEXT,
    email_status TEXT    NOT NULL DEFAULT 'pending' CHECK (email_status IN ('pending', 'sent', 'failed')),
    email_error  TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages (created_at);
`);

const insertStmt = db.prepare(`
  INSERT INTO messages (first_name, last_name, email, message, ip, user_agent)
  VALUES (@firstName, @lastName, @email, @message, @ip, @userAgent)
`);

const statusStmt = db.prepare(`
  UPDATE messages SET email_status = @status, email_error = @error WHERE id = @id
`);

export function saveMessage(entry) {
  return Number(insertStmt.run(entry).lastInsertRowid);
}

export function setEmailStatus(id, status, error = null) {
  statusStmt.run({ id, status, error });
}

export function pingDb() {
  db.prepare('SELECT 1').get();
}
