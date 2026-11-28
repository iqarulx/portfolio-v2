export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const { current, next } = (await readBody(event).catch(() => ({}))) || {}
  if (typeof current !== 'string' || typeof next !== 'string')
    throw createError({ statusCode: 400, statusMessage: 'Invalid request' })
  if (!verifyPassword(current, await getPasswordHash()))
    throw createError({ statusCode: 400, statusMessage: 'Current password is incorrect.' })
  if (next.length < 8)
    throw createError({ statusCode: 400, statusMessage: 'New password must be at least 8 characters.' })
  const db = await getDb()
  await db.collection('settings').updateOne({ _id: 'admin' as any }, { $set: { passwordHash: hashPassword(next) } })
  return { ok: true }
})
