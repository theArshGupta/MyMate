import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { config, root } from "./env.js";
let local;
export async function connect(test = false) {
  let uri = test ? null : config.uri;
  if (!uri) {
    let systemBinary = process.env.MONGOMS_SYSTEM_BINARY;
    if (!systemBinary)
      try {
        systemBinary = execFileSync(
          process.platform === "win32" ? "where.exe" : "which",
          ["mongod"],
          { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
        )
          .trim()
          .split(/\r?\n/)[0];
      } catch {
        /* launcher downloads mongod when absent */
      }
    const dbPath = root + ".data/db";
    if (!test) mkdirSync(dbPath, { recursive: true });
    const version = systemBinary
      ? execFileSync(systemBinary, ["--version"], { encoding: "utf8" }).match(
          /v(\d+\.\d+\.\d+)/,
        )?.[1]
      : "7.0.24";
    local = await MongoMemoryReplSet.create({
      binary: { version, systemBinary },
      instanceOpts: test ? [] : [{ dbPath, port: 27138 }],
      replSet: { name: "mymate", count: 1, storageEngine: "wiredTiger" },
    });
    uri = local.getUri(test ? "mymate_test" : "mymate_demo");
  }
  const database = !test && config.uri ? config.database : undefined;
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    ...(database ? { dbName: database } : {}),
  });
  const info = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!info.setName) throw Error("MONGODB_URI must use a replica set");
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
}
export async function close() {
  await mongoose.disconnect();
  await local?.stop({ doCleanup: !!process.env.VITEST });
}
export const transaction = (fn) =>
  mongoose.connection.transaction(fn, { readPreference: "primary" });
