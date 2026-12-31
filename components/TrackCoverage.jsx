import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useRouter } from 'next/router'
import { parseGpx } from '../lib/gpx'
import { findCoveredIds } from '../lib/coverage'
import ChallengeModal from './ChallengeModal'
import esT from '../lang/track-es.json'
import enT from '../lang/track-en.json'

const TrackMap = dynamic(() => import('./TrackMap'), { ssr: false })

const STORAGE_KEY = 'track-covered-v1'
const NOTIFIED_KEY = 'track-challenge-notified-v1'
const CHALLENGE_THRESHOLD = 98
const TOTAL_KM = 1000

const fill = (text, vars) => Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, v), text)

// The covered state is a string of '0'/'1' per track point, kept in the browser's localStorage
function loadCovered(total) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && saved.length === total) return saved
  } catch {}
  return '0'.repeat(total)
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
  const [notified, setNotified] = useState(false)
  const [modalClosed, setModalClosed] = useState(false)

  useEffect(() => {
    try { setNotified(localStorage.getItem(NOTIFIED_KEY) === '1') } catch {}
  }, [])

  useEffect(() => {
    fetch('/track.json')
      .then(res => { if (!res.ok) throw new Error(res.status); return res.json() })
      .then(({ lats, lons }) => setTrack({ lats, lons, covered: loadCovered(lats.length) }))
      .catch(() => setLoadError(true))
  }, [])

  async function processFiles(fileList) {
    const files = Array.from(fileList).filter(f => f.name.toLowerCase().endsWith('.gpx'))
    if (!files.length || busy || !track) return
    setBusy(true)
    setMessages([])
    const log = msg => setMessages(m => [...m, msg])
    const covered = track.covered.split('')

    for (const file of files) {
      try {
        const points = parseGpx(await file.text())
        if (!points.length) { log(fill(t.uploadNoPoints, { name: file.name })); continue }
        const pending = []
        covered.forEach((c, i) => { if (c === '0') pending.push({ id: i, lat: track.lats[i], lon: track.lons[i] }) })
        const ids = findCoveredIds(pending, points)
        ids.forEach(i => { covered[i] = '1' })
        log(fill(t.uploadDone, { name: file.name, n: ((ids.length / track.lats.length) * 100).toFixed(1) }))
      } catch {
        log(fill(t.uploadError, { name: file.name }))
      }
      await new Promise(r => setTimeout(r))
    }

    const next = covered.join('')
    try { localStorage.setItem(STORAGE_KEY, next) } catch {}
    setTrack({ ...track, covered: next })
    setBusy(false)
  }

  function resetPoints() {
    if (busy || !track || !window.confirm(t.resetConfirm)) return
    try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(NOTIFIED_KEY) } catch {}
    setNotified(false)
    setModalClosed(false)
    setTrack({ ...track, covered: '0'.repeat(track.lats.length) })
    setMessages([])
  }

  const total = track?.lats.length || 0
  const covered = track ? track.covered.split('1').length - 1 : 0
  const percent = total ? (covered / total) * 100 : 0
  const km = (percent / 100) * TOTAL_KM
  const showChallenge = percent > CHALLENGE_THRESHOLD && !notified && !modalClosed

  function markNotified() {
    try { localStorage.setItem(NOTIFIED_KEY, '1') } catch {}
  }


  return (
    <div className="min-h-screen bg-brand-snow pb-8">
      <header className="bg-white border-b-4 border-brand-yellow shadow-[0_25px_40px_rgba(0,0,0,0.03)]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-brand-ink font-extrabold text-lg leading-tight tracking-tight">Driver1k000</p>
            <p className="text-brand-text text-xs leading-tight">{t.claim}</p>
          </div>
          <div className="flex gap-1 items-center bg-brand-mist rounded-lg p-1">
            {['es', 'en'].map(l => (
              <button key={l} onClick={() => router.push(`/${l}/`)}
                className={`text-sm font-bold px-3 py-1 rounded-md transition-colors ${lang === l ? 'bg-brand-yellow text-brand-ink' : 'text-brand-text hover:bg-brand-amber/30'}`}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 flex flex-col lg:flex-row gap-4">
        <div className="flex-1 bg-white rounded-[20px] shadow-sm border border-brand-mist p-3 h-[60vh] lg:h-[75vh]">
          {track && total > 0 && <TrackMap track={track} />}
          {!track && !loadError && <p className="p-4 text-sm text-brand-text">{t.loading}</p>}
          {loadError && <p className="p-4 text-sm text-red-600">{t.loadError}</p>}
          {track && total === 0 && <p className="p-4 text-sm text-brand-text">{t.emptyTrack}</p>}
        </div>

        <aside className="lg:w-80 space-y-4">
          <div className="bg-white rounded-[20px] shadow-sm border border-brand-mist border-t-4 border-t-brand-yellow p-5 flex flex-col items-center gap-2">
            <Image src="/logo.png" alt="Driver1k000" width={480} height={480} className="w-60 h-auto" />
            <p className="text-xs font-semibold text-brand-text uppercase tracking-wider">{t.coverage}</p>
            <p className="text-5xl font-extrabold text-brand-ink tabular-nums">{percent.toFixed(1)}%</p>
            <p className="text-lg font-bold text-brand-ink tabular-nums">{fill(t.kmCovered, { km: km.toFixed(1), total: TOTAL_KM })}</p>
            <div className="w-full bg-brand-mist rounded-full h-2 overflow-hidden">
              <div className="bg-gradient-to-r from-brand-amber to-brand-yellow h-2 transition-all duration-500" style={{ width: `${percent}%` }} />
            </div>
            <div className="flex gap-4 text-xs text-brand-text mt-1">
              <span className="flex items-center gap-1"><i className="inline-block w-3 h-3 rounded-full bg-green-600" />{t.legendCovered}</span>
              <span className="flex items-center gap-1"><i className="inline-block w-3 h-3 rounded-full bg-red-600" />{t.legendUncovered}</span>
            </div>
          </div>

          <div className="bg-white rounded-[20px] shadow-sm border border-brand-mist p-5">
            <h2 className="text-sm font-semibold text-brand-ink mb-3">{t.uploadTitle}</h2>
            <div
              onClick={() => !busy && inputRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={e => { e.preventDefault(); setDragging(false); processFiles(e.dataTransfer.files) }}
              className={`border-2 border-dashed rounded-xl p-6 text-center text-sm cursor-pointer transition-colors ${dragging ? 'border-brand-yellow bg-brand-yellow/10' : 'border-brand-mist text-brand-text hover:bg-brand-snow hover:border-brand-amber'} ${busy ? 'opacity-60 cursor-wait' : ''}`}>
              {t.uploadHint}
            </div>
            <input ref={inputRef} type="file" accept=".gpx" multiple className="hidden"
              onChange={e => { processFiles(e.target.files); e.target.value = '' }} />
            {busy && <p className="text-xs text-brand-text mt-3">{t.processing}</p>}
            <ul className="mt-3 space-y-1 text-xs text-brand-text">
              {messages.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
            <button type="button" onClick={resetPoints} disabled={busy || covered === 0}
              className="mt-4 w-full text-sm font-medium text-red-600 border border-red-200 rounded-lg py-2 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:hover:bg-transparent">
              {t.resetButton}
            </button>
          </div>
        </aside>
      </main>
      {showChallenge && (
        <ChallengeModal t={t} percent={percent} onSent={markNotified} onClose={() => setModalClosed(true)} />
      )}
    </div>
  )
}
