import { readFileSync, writeFileSync } from 'node:fs'
import { parseGpx } from '../lib/gpx.js'

// Usage: node scripts/build-track.mjs [file.gpx]
// Converts the GPX track points into the compact public/track.json the site loads.
const file = process.argv[2] || 'sources/mapstogpx20261229_200230.gpx'
const points = parseGpx(readFileSync(file, 'utf8'), ['trkpt'])
if (!points.length) throw new Error(`No track points found in ${file}`)

writeFileSync('public/track.json', JSON.stringify({ lats: points.map(p => p[0]), lons: points.map(p => p[1]) }))
console.log(`Wrote ${points.length} points to public/track.json`)
