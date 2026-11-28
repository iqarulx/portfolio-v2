const fails = new Map<string, { n: number; t: number }>()

export default defineEventHandler(async (event) => {
  const ip = clientIp(event)
  const f = fails.get(ip)
  if (f && f.n >= 5 && Date.now() - f.t < 15 * 60 * 1000)
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts. Try again in 15 minutes.' })

  const { password } = (await readBody(event).catch(() => ({}))) || {}
  const ok = typeof password === 'string' && verifyPassword(password, await getPasswordHash())
  if (!ok) {
    fails.set(ip, { n: (f?.n || 0) + 1, t: Date.now() })
    throw createError({ statusCode: 401, statusMessage: 'Wrong password.' })
  }
  fails.delete(ip)
  startSession(event)
  return { ok: true }
})
