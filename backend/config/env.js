import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import pino from "pino";
import { z } from "zod";
export const root = fileURLToPath(new URL("../", import.meta.url));
if (!process.env.VITEST && existsSync(root + ".env"))
  process.loadEnvFile(root + ".env");
const e = process.env;
// Leave a named database to the driver. Cluster-only URIs need a safe default.
export function databaseName(uri, override) {
  if (!uri) return undefined;
  if (override?.trim()) return override.trim();
  const clusterOnly = /^mongodb(?:\+srv)?:\/\/[^/?]+\/?(?:\?|$)/i;
  return clusterOnly.test(uri) ? "mymate_demo" : undefined;
}
if (e.NODE_ENV === "production")
  throw Error(
    "Production disabled pending mandatory recording and consent controls.",
  );
export const log = pino({
  level: e.VITEST ? "silent" : "info",
  redact: ["password", "cookie", "token", "authorization", "secret"],
});
export const config = {
  port: z.coerce
    .number()
    .int()
    .positive()
    .parse(e.PORT || 8080),
  origin: z
    .string()
    .url()
    .parse(e.WEB_ORIGIN || "http://127.0.0.1:3000"),
  secret: z
    .string()
    .min(32)
    .parse(e.JWT_SECRET || randomBytes(40).toString("hex")),
  commission: z.coerce
    .number()
    .int()
    .min(0)
    .max(100)
    .parse(e.COMMISSION_PERCENT || 15),
  cutoff: z.coerce
    .number()
    .min(0)
    .parse(e.CANCELLATION_HOURS || 24),
  mode: z.enum(["simulation", "razorpay"]).parse(e.PAYMENT_MODE || "razorpay"),
  uri: process.argv.includes("--local") ? undefined : e.MONGODB_URI,
  database: databaseName(e.MONGODB_URI, e.MONGODB_DB_NAME),
  zone: "Asia/Kolkata",
};
export const configured = (...keys) => keys.every((k) => !!e[k]?.trim());
