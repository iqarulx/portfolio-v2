import nodemailer from 'nodemailer'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))

export async function sendContactMail(m: { name: string; email: string; subject: string; message: string }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_TO } = process.env
  if (!SMTP_USER || !SMTP_PASS) return { sent: false, reason: 'SMTP not configured' }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST || 'smtp.gmail.com',
    port: Number(SMTP_PORT || 465),
    secure: Number(SMTP_PORT || 465) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  })
  await transporter.sendMail({
    from: `"Portfolio" <${SMTP_USER}>`,
    to: MAIL_TO || SMTP_USER,
    replyTo: `"${m.name.replace(/"/g, '')}" <${m.email}>`,
    subject: `New message: ${m.subject || 'Portfolio contact'} — ${m.name}`,
    text: `From: ${m.name} <${m.email}>\nSubject: ${m.subject}\n\n${m.message}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:560px">
      <h2 style="margin:0 0 12px">New portfolio message</h2>
      <p><b>Name:</b> ${esc(m.name)}<br><b>Email:</b> ${esc(m.email)}<br><b>Subject:</b> ${esc(m.subject || '—')}</p>
      <div style="padding:14px;border-left:3px solid #8b5cf6;background:#f5f3ff;white-space:pre-wrap">${esc(m.message)}</div>
      <p style="color:#777;font-size:12px">Reply directly to this email to answer ${esc(m.name)}.</p></div>`,
  })
  return { sent: true }
}
