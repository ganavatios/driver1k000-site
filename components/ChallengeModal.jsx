import { useState } from 'react'

const EMAIL_RE = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]{2,}$/

export default function ChallengeModal({ t, percent, onClose, onSent }) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [invalid, setInvalid] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const value = email.trim()
    if (!EMAIL_RE.test(value)) { setInvalid(true); return }
    setInvalid(false)
    setStatus('sending')
    try {
      const res = await fetch('/api/challenge-complete/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value, percent }),
      })
      if (!res.ok) throw new Error(res.status)
      setStatus('sent')
      onSent()
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-brand-ink/60 p-4" role="dialog" aria-modal="true" aria-labelledby="challenge-title">
      <div className="w-full max-w-md rounded-[20px] bg-white border-t-4 border-brand-yellow shadow-xl p-6">
        <h2 id="challenge-title" className="text-2xl font-extrabold text-brand-ink">{t.challengeTitle}</h2>
        {status === 'sent' ? (
          <>
            <p className="mt-3 text-sm text-brand-text">{t.sendSuccess}</p>
            <button type="button" onClick={onClose}
              className="mt-5 w-full rounded-lg bg-brand-ink text-white font-semibold py-2 hover:bg-brand-amber transition-colors">
              {t.close}
            </button>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="mt-3 text-sm text-brand-text">{t.challengeText}</p>
            <label htmlFor="challenge-email" className="block mt-4 text-sm font-semibold text-brand-ink">{t.emailLabel}</label>
            <input id="challenge-email" type="email" autoFocus autoComplete="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder={t.emailPlaceholder} disabled={status === 'sending'}
              className="mt-1 w-full rounded-lg border-2 border-brand-mist px-3 py-2 text-sm text-brand-ink focus:outline-none focus:border-brand-yellow" />
            {invalid && <p className="mt-2 text-xs text-red-600">{t.emailInvalid}</p>}
            {status === 'error' && <p className="mt-2 text-xs text-red-600">{t.sendError}</p>}
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={onClose} disabled={status === 'sending'}
                className="flex-1 rounded-lg border border-brand-mist text-brand-text font-semibold py-2 hover:bg-brand-snow transition-colors disabled:opacity-40">
                {t.close}
              </button>
              <button type="submit" disabled={status === 'sending'}
                className="flex-1 rounded-lg bg-brand-ink text-white font-semibold py-2 hover:bg-brand-amber transition-colors disabled:opacity-60">
                {status === 'sending' ? t.sending : t.send}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
