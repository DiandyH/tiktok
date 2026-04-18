import { MongoClient, type Db } from "mongodb";
import { env } from "../../config/env.js";

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectMongo(): Promise<Db> {
  if (db) {
    return db;
  }

  client = new MongoClient(env.MONGO_URI, {
    maxPoolSize: 30,
    minPoolSize: 5,
    maxIdleTimeMS: 300000,
    connectTimeoutMS: 10000,
    serverSelectionTimeoutMS: 5000
  });

  await client.connect();
  db = client.db(env.DB_NAME);
  await ensureIndexes(db);
  return db;
}

async function ensureIndexes(database: Db): Promise<void> {
  await Promise.all([
    database.collection("users").createIndex({ username: 1 }, { unique: true }),
    database.collection("videos").createIndex({ createdAt: -1 }),
    database.collection("videos").createIndex({ authorId: 1, createdAt: -1 }),
    database.collection("likes").createIndex({ userId: 1, videoId: 1 }, { unique: true }),
    database.collection("favorites").createIndex({ userId: 1, videoId: 1 }, { unique: true }),
    database.collection("comments").createIndex({ videoId: 1, createdAt: -1 })
  ]);
}

export async function closeMongo(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
