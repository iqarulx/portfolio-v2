let cache: { n: number; t: number } | null = null

/** Unique visitors (distinct IPs), cached for 30 seconds. */
export async function uniqueVisitors(force = false) {
  if (!force && cache && Date.now() - cache.t < 30_000) return cache.n
  const db = await getDb()
  const r = await db.collection('visits').aggregate([{ $group: { _id: '$ip' } }, { $count: 'n' }]).toArray()
  cache = { n: r[0]?.n || 0, t: Date.now() }
  return cache.n
}
