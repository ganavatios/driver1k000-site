import { getDb, ensureSchema } from '../../../lib/db'
import { findCoveredIds } from '../../../lib/coverage'

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } }

const MAX_POINTS = 50000
const UPDATE_BATCH = 500

// Body: { points: [[lat, lon], ...] } — the client sends big GPX files in several chunks.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const points = req.body?.points
  const valid = Array.isArray(points) && points.length <= MAX_POINTS &&
    points.every(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
  if (!valid) return res.status(400).json({ error: 'Invalid points' })

  try {
    const db = getDb()
    await ensureSchema(db)
    const { rows } = await db.execute('SELECT id, lat, lon FROM track_points WHERE covered = 0')
    const ids = findCoveredIds(rows.map(r => ({ id: Number(r.id), lat: r.lat, lon: r.lon })), points)

    for (let i = 0; i < ids.length; i += UPDATE_BATCH) {
      const chunk = ids.slice(i, i + UPDATE_BATCH)
      await db.execute({
        sql: `UPDATE track_points SET covered = 1 WHERE id IN (${chunk.map(() => '?').join(',')})`,
        args: chunk,
      })
    }
    res.status(200).json({ newlyCovered: ids.length })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
}
