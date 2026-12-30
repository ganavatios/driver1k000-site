export const COVERAGE_TOLERANCE_DEG = 0.12

/**
 * Returns the ids of the track points that have at least one uploaded point
 * within ±tolerance degrees in both latitude and longitude.
 * Uploaded points are bucketed in a grid of `tolerance`-sized cells so each
 * track point only checks its 3x3 neighbourhood instead of every uploaded point.
 */
export function findCoveredIds(trackPoints, uploaded, tolerance = COVERAGE_TOLERANCE_DEG) {
  const grid = new Map()
  for (const [lat, lon] of uploaded) {
    const key = `${Math.floor(lat / tolerance)},${Math.floor(lon / tolerance)}`
    const cell = grid.get(key)
    if (cell) cell.push(lat, lon)
    else grid.set(key, [lat, lon])
  }

  const ids = []
  for (const p of trackPoints) {
    const ci = Math.floor(p.lat / tolerance)
    const cj = Math.floor(p.lon / tolerance)
    let hit = false
    for (let i = ci - 1; i <= ci + 1 && !hit; i++) {
      for (let j = cj - 1; j <= cj + 1 && !hit; j++) {
        const cell = grid.get(`${i},${j}`)
        if (!cell) continue
        for (let k = 0; k < cell.length; k += 2) {
          if (Math.abs(cell[k] - p.lat) <= tolerance && Math.abs(cell[k + 1] - p.lon) <= tolerance) {
            hit = true
            break
          }
        }
      }
    }
    if (hit) ids.push(p.id)
  }
  return ids
}
