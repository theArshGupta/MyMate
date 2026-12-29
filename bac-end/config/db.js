import { ROOT } from "./env.js";
import { MongoClient } from "mongodb";

import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server-core";

let local;
if (!process.env.MONGODB_URI) {
  const dbPath = resolve(ROOT, process.env.DATA_FOLDER || ".data").concat(
    "/mongo",
  );
  mkdirSync(dbPath, { recursive: true });
  local = await MongoMemoryServer.create({
    instance: { dbPath, storageEngine: "wiredTiger" },
    binary: {
      downloadDir: resolve(ROOT, process.env.DATA_FOLDER || ".data").concat(
        "/bin",
      ),
      version: "7.0.14",
    },
  });
}
const client = await MongoClient.connect(
  process.env.MONGODB_URI || local.getUri("interviews"),
);
const db = client.db(),
  bookings = db.collection("bookings");
await bookings.createIndex({ expert: 1, slot: 1 }, { unique: true });
await bookings.createIndex({ owner: 1, slot: 1 }, { unique: true });

await db.collection("users").createIndex({ email: 1 }, { unique: true });
await db
  .collection("sessions")
  .createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
export { db };
export async function disconnect() {
  await client.close();
  await local?.stop({ doCleanup: false });
}
