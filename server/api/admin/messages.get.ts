export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const db = await getDb()
  const list = await db.collection('messages').find().sort({ createdAt: -1 }).limit(200).toArray()
  return list.map((m) => ({ ...m, _id: String(m._id) }))
})
