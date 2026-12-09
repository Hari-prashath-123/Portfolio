import { MongoClient, Db } from "mongodb"

const MONGODB_URI = process.env.MONGODB_URI || process.env.MANGODB_URI || ""
const MONGODB_DB = process.env.MONGODB_DB || "portfolio"

// Extend the Node.js global type to cache the connection across hot-reloads in dev
declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

let clientPromise: Promise<MongoClient> | null = null

if (MONGODB_URI) {
  if (process.env.NODE_ENV === "development") {
    // In development reuse the global connection to avoid exhausting connections on hot-reload
    if (!global._mongoClientPromise) {
      const client = new MongoClient(MONGODB_URI)
      global._mongoClientPromise = client.connect()
    }
    clientPromise = global._mongoClientPromise
  } else {
    const client = new MongoClient(MONGODB_URI)
    clientPromise = client.connect()
  }
}

export async function getDb(): Promise<Db> {
  if (!MONGODB_URI || !clientPromise) {
    throw new Error("Please define the MONGODB_URI environment variable in .env")
  }
  const c = await clientPromise
  return c.db(MONGODB_DB)
}

export default clientPromise
