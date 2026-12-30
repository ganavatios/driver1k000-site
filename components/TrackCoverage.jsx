import { useState, useEffect, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useRouter } from 'next/router'
import { parseGpx } from '../lib/gpx'
import esT from '../lang/track-es.json'
import enT from '../lang/track-en.json'

const TrackMap = dynamic(() => import('./TrackMap'), { ssr: false })

const CHUNK_SIZE = 20000

const fill = (text, vars) => Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, v), text)

// ~1 m precision is plenty and removes repeated positions before sending
function dedupe(points) {
  const seen = new Set()
  return points.filter(([lat, lon]) => {
    const key = `${lat.toFixed(5)},${lon.toFixed(5)}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export default function TrackCoverage({ lang }) {
  const t = lang === 'es' ? esT : enT
  const router = useRouter()
  const inputRef = useRef(null)
  const [track, setTrack] = useState(null)
  const [loadError, setLoadError] = useState(false)
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState([])
  const [dragging, setDragging] = useState(false)

  const loadTrack = useCallback(async () => {
    try {
      const res = await fetch('/api/track/')
      if (!res.ok) throw new Error(res.status)
      setTrack(await res.json())
      setLoadError(false)
    } catch {
      setLoadError(true)
    }
  }, [])

  useEffect(() => { loadTrack() }, [loadTrack])

  async function processFiles(fileList) {
    const files = Array.from(fileList).filter(f => f.name.toLowerCase().endsWith('.gpx'))
    if (!files.length || busy) return
    setBusy(true)
    setMessages([])
    const log = msg => setMessages(m => [...m, msg])

    for (const file of files) {
      try {
        const points = dedupe(parseGpx(await file.text()))
        if (!points.length) { log(fill(t.uploadNoPoints, { name: file.name })); continue }
        let newly = 0
        for (let i = 0; i < points.length; i += CHUNK_SIZE) {
          const res = await fetch('/api/track/upload/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ points: points.slice(i, i + CHUNK_SIZE) }),
          })
          if (!res.ok) throw new Error(res.status)
          newly += (await res.json()).newlyCovered
        }
        log(fill(t.uploadDone, { name: file.name, n: newly }))
      } catch {
        log(fill(t.uploadError, { name: file.name }))
      }
    }
    await loadTrack()
    setBusy(false)
  }

  const total = track?.total || 0
  const covered = track?.coveredCount || 0
  const percent = total ? (covered / total) * 100 : 0

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <header className="bg-gradient-to-r from-brand-green to-brand-blue shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-white font-extrabold text-lg leading-tight tracking-tight">Driver1k000</p>
            <p className="text-white/75 text-xs leading-tight">{t.claim}</p>
          </div>
          <div className="flex gap-1 items-center bg-white/20 rounded-lg p-1">
            {['es', 'en'].map(l => (
              <button key={l} onClick={() => router.push(`/${l}/`)}
                className={`text-sm font-bold px-3 py-1 rounded-md transition-colors ${lang === l ? 'bg-white text-brand-green' : 'text-white hover:bg-white/20'}`}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 flex flex-col lg:flex-row gap-4">
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-3 h-[60vh] lg:h-[75vh]">
          {track && total > 0 && <TrackMap track={track} />}
          {!track && !loadError && <p className="p-4 text-sm text-gray-500">{t.loading}</p>}
          {loadError && <p className="p-4 text-sm text-red-600">{t.loadError}</p>}
          {track && total === 0 && <p className="p-4 text-sm text-gray-500">{t.emptyTrack}</p>}
        </div>

        <aside className="lg:w-80 space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col items-center gap-2">
            <Image src="/logo.png" alt="Driver1k000" width={200} height={200} className="w-32 h-auto" />
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{t.coverage}</p>
            <p className="text-5xl font-extrabold text-brand-green tabular-nums">{percent.toFixed(1)}%</p>
            <div className="w-full bg-red-100 rounded-full h-2 overflow-hidden">
              <div className="bg-green-600 h-2 transition-all duration-500" style={{ width: `${percent}%` }} />
            </div>
            <p className="text-sm text-gray-600 tabular-nums">{fill(t.pointsCovered, { covered, total })}</p>
            <div className="flex gap-4 text-xs text-gray-600 mt-1">
              <span className="flex items-center gap-1"><i className="inline-block w-3 h-3 rounded-full bg-green-600" />{t.legendCovered}</span>
              <span className="flex items-center gap-1"><i className="inline-block w-3 h-3 rounded-full bg-red-600" />{t.legendUncovered}</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">{t.uploadTitle}</h2>
            <div
              onClick={() => !busy && inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); processFiles(e.dataTransfer.files) }}
              className={`border-2 border-dashed rounded-xl p-6 text-center text-sm cursor-pointer transition-colors ${dragging ? 'border-brand-green bg-green-50' : 'border-gray-300 text-gray-500 hover:bg-gray-50'} ${busy ? 'opacity-60 cursor-wait' : ''}`}>
              {t.uploadHint}
            </div>
            <input ref={inputRef} type="file" accept=".gpx" multiple className="hidden"
              onChange={e => { processFiles(e.target.files); e.target.value = '' }} />
            {busy && <p className="text-xs text-gray-500 mt-3">{t.processing}</p>}
            <ul className="mt-3 space-y-1 text-xs text-gray-600">
              {messages.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          </div>
        </aside>
      </main>
    </div>
  )
}
