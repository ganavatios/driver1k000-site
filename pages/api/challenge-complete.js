import nodemailer from 'nodemailer'

const EMAIL_RE = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]{2,}$/

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'method_not_allowed' })
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : ''
  const percent = Number(req.body?.percent)
  if (email.length > 254 || !EMAIL_RE.test(email)) return res.status(400).json({ error: 'invalid_email' })
  if (!Number.isFinite(percent) || percent <= 98 || percent > 100) return res.status(400).json({ error: 'invalid_progress' })

  const { SMTP_PORT, MAIL_FROM, MAIL_TO = 'info@driver1k000.es' } = process.env
  const SMTP_HOST = process.env.SMTP_HOST?.trim()
  const SMTP_USER = process.env.SMTP_USER?.trim()
  // Google shows app passwords in groups separated by spaces; whitespace is never part of the password
  const SMTP_PASS = process.env.SMTP_PASS?.replace(/\s+/g, '')
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return res.status(500).json({ error: 'mail_not_configured' })

  const port = Number(SMTP_PORT) || 465
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  })

  try {
    await transporter.sendMail({
      from: MAIL_FROM || SMTP_USER,
      to: MAIL_TO,
      replyTo: email,
      subject: `Reto Driver1k000 superado: ${email}`,
      text: `El usuario con correo ${email} ha conseguido superar el reto Driver1k000 (${percent.toFixed(1)}% de la ruta cubierta).`,
    })
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('challenge-complete mail failed', err)
    return res.status(502).json({ error: 'send_failed' })
  }
}
