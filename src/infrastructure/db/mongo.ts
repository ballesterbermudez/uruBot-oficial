import { MongoClient, Db } from "mongodb";
import { env } from "../../config/env";

let client: MongoClient | null = null;
let db: Db | null = null;

export async function connectToMongo(): Promise<void> {
  if (client && db) return;

  client = new MongoClient(env.dbUri);
  await client.connect();
  db = client.db(env.dbName);
}

export function getDb(): Db {
  if (!db) throw new Error("MongoDB no está inicializado. Llama a connectToMongo() primero.");
  return db;
}

export async function closeMongo(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
