export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => ({}))
  const ua = getRequestHeader(event, 'user-agent') || ''
  const parsed = parseUA(ua)
  if (parsed.bot) return { ok: true, skipped: 'bot' }

  const ip = clientIp(event)
  const geo = await geoLookup(event, ip)
  const db = await getDb()

  await db.collection('visits').insertOne({
    ip,
    ...geo,
    path: String(body?.path || '/').slice(0, 200),
    referrer: String(body?.referrer || '').slice(0, 300),
    language: String(body?.language || '').slice(0, 20),
    screen: String(body?.screen || '').slice(0, 20),
    userAgent: ua.slice(0, 300),
    browser: parsed.browser,
    os: parsed.os,
    device: parsed.device,
    createdAt: new Date(),
  })
  return { ok: true, count: await uniqueVisitors(true) }
})
