const POINT_RE = /<(trkpt|rtept|wpt)\b([^>]*)>/g

function attr(attrs, name) {
  const m = new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`).exec(attrs)
  return m ? Number(m[1]) : NaN
}

/** Returns [lat, lon] pairs for the requested GPX element names, in document order. */
export function parseGpx(text, tags = ['trkpt', 'rtept', 'wpt']) {
  const points = []
  for (const m of text.matchAll(POINT_RE)) {
    if (!tags.includes(m[1])) continue
    const lat = attr(m[2], 'lat')
    const lon = attr(m[2], 'lon')
    if (Number.isFinite(lat) && Number.isFinite(lon)) points.push([lat, lon])
  }
  return points
}
