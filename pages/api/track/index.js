import { getDb, ensureSchema } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  try {
    const db = getDb()
    await ensureSchema(db)
    const { rows } = await db.execute('SELECT lat, lon, covered FROM track_points ORDER BY id')
    const lats = new Array(rows.length)
    const lons = new Array(rows.length)
    let covered = ''
    let coveredCount = 0
    rows.forEach((r, i) => {
      lats[i] = r.lat
      lons[i] = r.lon
      covered += r.covered ? '1' : '0'
      if (r.covered) coveredCount++
    })
    res.setHeader('Cache-Control', 'no-store')
    res.status(200).json({ total: rows.length, coveredCount, lats, lons, covered })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Database error' })
  }
}
