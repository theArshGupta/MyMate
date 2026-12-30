import { PDFDocument } from "pdf-lib";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import { root, log } from "../config/env.js";
import { check, found } from "../utils/error.js";
import files from "../data/file.repository.js";
import bookings from "../data/booking.repository.js";
const dir = root + ".data/" + (process.env.VITEST ? "tests" : "private") + "/";
export async function store(file) {
  const data = file.buffer;
  let valid = false;
  try {
    if (
      data.subarray(0, 5).toString() === "%PDF-" &&
      data.subarray(-1024).includes("%%EOF")
    ) {
      const pdf = await PDFDocument.load(data, {
        throwOnInvalidObject: true,
        updateMetadata: false,
      });
      valid = pdf.getPageCount() > 0 && !pdf.isEncrypted;
    }
  } catch {
    valid = false;
  }
  check(valid, "Use a valid, unencrypted PDF", 400, "PDF");
  const key = randomUUID() + ".pdf";
  await mkdir(dir, { recursive: true, mode: 0o700 });
  await writeFile(dir + key, data, { mode: 0o600, flag: "wx" });
  return { key, type: "application/pdf", size: data.length };
}
export const discard = (key) =>
  unlink(dir + key).catch(() => log.warn("Private file cleanup needed"));
export async function download(user, _id) {
  const file = found(await files.one({ _id }));
  const b = found(await bookings.one({ _id: file.booking }));
  check(
    b.learner === user ||
      (b.host === user && ["CONFIRMED", "COMPLETED"].includes(b.status)),
  );
  check(/^[a-f0-9-]{36}\.pdf$/.test(file.key));
  return readFile(dir + file.key);
}
