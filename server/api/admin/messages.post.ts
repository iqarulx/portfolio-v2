import { ObjectId } from 'mongodb'

// Body: { id, action: 'read' | 'unread' | 'delete' }
export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const { id, action } = (await readBody(event).catch(() => ({}))) || {}
  if (!ObjectId.isValid(id)) throw createError({ statusCode: 400, statusMessage: 'Invalid id' })
  const col = (await getDb()).collection('messages')
  const _id = new ObjectId(id)
  if (action === 'delete') await col.deleteOne({ _id })
  else if (action === 'read' || action === 'unread') await col.updateOne({ _id }, { $set: { read: action === 'read' } })
  else throw createError({ statusCode: 400, statusMessage: 'Invalid action' })
  return { ok: true }
})
