import { createClient } from '@libsql/client'

let client

// Local dev uses a SQLite file; production (Vercel) needs a hosted Turso database,
// because the serverless filesystem does not persist between invocations.
export function getDb() {
  if (client) return client
  const url = process.env.TURSO_DATABASE_URL || (process.env.VERCEL ? '' : 'file:data/track.db')
  if (!url) throw new Error('TURSO_DATABASE_URL is not configured')
  client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN })
  return client
}

export async function ensureSchema(db = getDb()) {
  await db.execute(`CREATE TABLE IF NOT EXISTS track_points (
    id INTEGER PRIMARY KEY,
    lat REAL NOT NULL,
    lon REAL NOT NULL,
    covered INTEGER NOT NULL DEFAULT 0
  )`)
}
