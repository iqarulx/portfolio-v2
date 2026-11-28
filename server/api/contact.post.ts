const hits = new Map<string, number[]>()

export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => null)
  if (!body) throw createError({ statusCode: 400, statusMessage: 'Invalid request' })

  // Honeypot: real users never fill this hidden field.
  if (body.website) return { ok: true }

  const name = String(body.name || '').trim().slice(0, 100)
  const email = String(body.email || '').trim().slice(0, 150)
  const subject = String(body.subject || '').trim().slice(0, 150)
  const message = String(body.message || '').trim().slice(0, 4000)

  if (name.length < 2) throw createError({ statusCode: 400, statusMessage: 'Please enter your name.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw createError({ statusCode: 400, statusMessage: 'Please enter a valid email.' })
  if (message.length < 10) throw createError({ statusCode: 400, statusMessage: 'Message is too short.' })

  const ip = clientIp(event)
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000)
  if (recent.length >= 5) throw createError({ statusCode: 429, statusMessage: 'Too many messages. Please try again later.' })
  hits.set(ip, [...recent, now])

  const geo = await geoLookup(event, ip)
  const db = await getDb()
  const doc = {
    name, email, subject, message, ip,
    country: geo.country, city: geo.city,
    userAgent: (getRequestHeader(event, 'user-agent') || '').slice(0, 300),
    read: false,
    emailed: false,
    createdAt: new Date(),
  }
  const { insertedId } = await db.collection('messages').insertOne(doc)

  try {
    const r = await sendContactMail({ name, email, subject, message })
    if (r.sent) await db.collection('messages').updateOne({ _id: insertedId }, { $set: { emailed: true } })
  } catch (e: any) {
    console.error('Mail failed:', e?.message)
    await db.collection('messages').updateOne({ _id: insertedId }, { $set: { emailError: String(e?.message || e).slice(0, 300) } })
  }
  // The message is saved either way, so the visitor always sees success.
  return { ok: true }
})
