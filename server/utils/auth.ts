import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

const COOKIE = 'admin_session'
const MAX_AGE = 60 * 60 * 12

const secret = () => process.env.ADMIN_SESSION_SECRET || 'dev-secret-change-me'

export function hashPassword(password: string, salt = randomBytes(16).toString('hex')) {
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const test = scryptSync(password, salt, 64)
  const real = Buffer.from(hash, 'hex')
  return real.length === test.length && timingSafeEqual(real, test)
}

/** Returns the stored hash, seeding it from ADMIN_INITIAL_PASSWORD on first use. */
export async function getPasswordHash() {
  const db = await getDb()
  const col = db.collection<{ _id: string; passwordHash: string }>('settings')
  let doc = await col.findOne({ _id: 'admin' })
  if (!doc) {
    const initial = process.env.ADMIN_INITIAL_PASSWORD || 'Admin123@'
    doc = { _id: 'admin', passwordHash: hashPassword(initial) }
    await col.insertOne(doc)
  }
  return doc.passwordHash
}

function sign(payload: string) {
  return createHmac('sha256', secret()).update(payload).digest('hex')
}

export function startSession(event: H3Event) {
  const exp = Date.now() + MAX_AGE * 1000
  const payload = `admin.${exp}`
  setCookie(event, COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: '/',
    maxAge: MAX_AGE,
  })
}

export function endSession(event: H3Event) {
  deleteCookie(event, COOKIE, { path: '/' })
}

export function isAdmin(event: H3Event) {
  const raw = getCookie(event, COOKIE)
  if (!raw) return false
  const i = raw.lastIndexOf('.')
  const payload = raw.slice(0, i)
  const sig = raw.slice(i + 1)
  const expected = sign(payload)
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false
  const exp = Number(payload.split('.')[1])
  return Number.isFinite(exp) && exp > Date.now()
}

export function requireAdmin(event: H3Event) {
  if (!isAdmin(event)) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
}
