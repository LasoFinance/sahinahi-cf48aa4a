import postgres from "postgres";

let sql = null;
let schemaReady = null;

export function db() {
  if (!process.env.DATABASE_URL) return null;
  if (!sql) {
    sql = postgres(process.env.DATABASE_URL, { ssl: "require", max: 3, prepare: false, idle_timeout: 20 });
  }
  return sql;
}

export async function ensureSchema() {
  const s = db();
  if (!s) return null;
  if (!schemaReady) {
    schemaReady = (async () => {
      await s`CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        pw_hash TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await s`CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL
      )`;
      await s`CREATE TABLE IF NOT EXISTS login_attempts (
        key TEXT NOT NULL,
        at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`;
      await s`CREATE INDEX IF NOT EXISTS login_attempts_key_at ON login_attempts (key, at)`;
      await s`CREATE TABLE IF NOT EXISTS ratings (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        slug TEXT NOT NULL,
        verdict TEXT NOT NULL CHECK (verdict IN ('sahi','nahi')),
        review TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        UNIQUE (user_id, slug)
      )`;
      await s`CREATE INDEX IF NOT EXISTS ratings_slug ON ratings (slug)`;
      return s;
    })().catch((e) => { schemaReady = null; throw e; });
  }
  return schemaReady;
}
