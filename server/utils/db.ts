import { MongoClient, type Db } from 'mongodb'

let client: MongoClient | null = null
let dbPromise: Promise<Db> | null = null

export function getDb(): Promise<Db> {
  if (!dbPromise) {
    const uri = process.env.MONGODB_URI
    if (!uri) throw createError({ statusCode: 500, statusMessage: 'MONGODB_URI is not set' })
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 })
    dbPromise = client.connect().then(() => client!.db(process.env.MONGODB_DB || 'portfolio'))
    dbPromise.catch(() => { dbPromise = null })
  }
  return dbPromise
}
