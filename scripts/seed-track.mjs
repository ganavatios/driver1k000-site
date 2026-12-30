import { readFileSync } from 'node:fs'
import { mkdirSync } from 'node:fs'
import { getDb, ensureSchema } from '../lib/db.js'
import { parseGpx } from '../lib/gpx.js'

// Usage: node --env-file-if-exists=.env.local scripts/seed-track.mjs [file.gpx] [--force]
const args = process.argv.slice(2)
const force = args.includes('--force')
const file = args.find(a => !a.startsWith('--')) || 'sources/mapstogpx20261229_200230.gpx'

if (!process.env.TURSO_DATABASE_URL) mkdirSync('data', { recursive: true })

const db = getDb()
await ensureSchema(db)

const { rows } = await db.execute('SELECT COUNT(*) AS n FROM track_points')
if (Number(rows[0].n) > 0 && !force) {
  console.log(`track_points already has ${rows[0].n} rows. Use --force to replace them.`)
  process.exit(0)
}

const points = parseGpx(readFileSync(file, 'utf8'), ['trkpt'])
if (!points.length) throw new Error(`No track points found in ${file}`)

await db.execute('DELETE FROM track_points')
const BATCH = 1000
for (let i = 0; i < points.length; i += BATCH) {
  await db.batch(
    points.slice(i, i + BATCH).map(([lat, lon], k) => ({
      sql: 'INSERT INTO track_points (id, lat, lon, covered) VALUES (?, ?, ?, 0)',
      args: [i + k + 1, lat, lon],
    })),
    'write',
  )
}
console.log(`Inserted ${points.length} points from ${file} (all uncovered).`)
