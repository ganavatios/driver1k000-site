import { useEffect, useRef } from 'react'

const COVERED_COLOR = '#16a34a'
const UNCOVERED_COLOR = '#dc2626'

// Consecutive points with the same state are merged into one polyline;
// each run also includes the first point of the next run so the track has no gaps.
function buildRuns(track) {
  const runs = []
  const { lats, lons, covered } = track
  let start = 0
  for (let i = 1; i <= lats.length; i++) {
    if (i === lats.length || covered[i] !== covered[start]) {
      const end = Math.min(i, lats.length - 1)
      const latlngs = []
      for (let k = start; k <= end; k++) latlngs.push([lats[k], lons[k]])
      runs.push({ latlngs, isCovered: covered[start] === '1' })
      start = i
    }
  }
  return runs
}

export default function TrackMap({ track }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const LRef = useRef(null)
  const layerRef = useRef(null)
  const fittedRef = useRef(false)
  const trackRef = useRef(track)
  trackRef.current = track

  function draw() {
    const L = LRef.current
    const t = trackRef.current
    if (!L || !mapRef.current || !t?.lats?.length) return
    layerRef.current.clearLayers()
    const renderer = L.canvas({ padding: 0.5 })
    for (const { latlngs, isCovered } of buildRuns(t)) {
      L.polyline(latlngs, {
        color: isCovered ? COVERED_COLOR : UNCOVERED_COLOR,
        weight: 4,
        opacity: 0.9,
        smoothFactor: 1.5,
        renderer,
      }).addTo(layerRef.current)
    }
    if (!fittedRef.current) {
      mapRef.current.fitBounds(L.latLngBounds(t.lats.map((lat, i) => [lat, t.lons[i]])), { padding: [20, 20] })
      fittedRef.current = true
    }
  }

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    import('leaflet').then(({ default: L }) => {
      if (mapRef.current || containerRef.current?._leaflet_id) return
      LRef.current = L
      const map = L.map(containerRef.current).setView([39.5, -0.5], 8)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map)
      layerRef.current = L.layerGroup().addTo(map)
      mapRef.current = map
      draw()
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        LRef.current = null
        layerRef.current = null
        fittedRef.current = false
      }
    }
  }, [])

  useEffect(draw, [track])

  return <div ref={containerRef} className="w-full h-full min-h-[360px] rounded-xl overflow-hidden" />
}
