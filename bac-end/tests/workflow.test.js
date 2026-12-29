import { test } from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { resolve } from "node:path";
import { once } from "node:events";
function browser(base) {
  const cookies = new Map();
  return async function call(path, body, status = 200) {
    const response = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: {
        cookie: [...cookies.values()].join("; "),
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    });
    for (const header of response.headers.getSetCookie()) {
      const cookie = header.split(";")[0];
      cookies.set(cookie.split("=")[0], cookie);
    }
    const result = await response.json();
    assert.equal(response.status, status, path + " " + JSON.stringify(result));
    return result;
  };
}
test("independent users, approval, availability, conflicting bookings, meeting and feedback", async (t) => {
  const mongo = await MongoMemoryServer.create({
    binary: { downloadDir: resolve(".data/bin"), version: "7.0.14" },
  });
  t.after(() => mongo.stop());
  process.env.MONGODB_URI = mongo.getUri("workflow");
  process.env.PORT = "0";
  process.env.ADMIN_EMAIL = "admin@example.org";
  process.env.ADMIN_PASSWORD = "testing-only-012";
  process.env.NODE_ENV = "test";
  const { server } = await import("../index.js");
  const { db, disconnect } = await import("../config/db.js");
  t.after(async () => {
    server.close();
    await disconnect();
  });
  if (!server.listening) await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/api/";
  const student = browser(base),
    other = browser(base),
    expert = browser(base),
    admin = browser(base);
  const account = {
    email: "student@example.org",
    name: "Student",
    password: "testing-only-123",
  };
  await student("auth/register", account);
  await student("auth/logout", {});
  assert.equal(await student("auth/me"), null);
  await student("auth/login", account);
  await student("admin", undefined, 403);
  const host = await expert("auth/register", {
    ...account,
    email: "expert@example.org",
  });
  await expert("apply", {
    company: "Example",
    topic: "Testing",
    skills: [0],
    years: 5,
    fee: 600,
    hours: [10],
  });
  await admin("auth/login", {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });
  assert.equal((await admin("admin")).applicants.length, 1);
  await admin("decision", { id: host.id, approve: true });
  await expert("availability", { hours: [10, 14], fee: 800 });
  const date = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  const body = {
    expert: host.id,
    slot: date + " 10:00",
    role: 0,
    kind: 0,
    phone: "9999999999",
    student: "Student",
    email: account.email,
  };
  await student("book", { ...body, slot: date + " 19:00" }, 400);
  await student("book", body);
  await other("book", body, 409);
  const first = (await student("bookings")).mine[0];
  assert.equal(first.price, 800);
  const id = first._id;
  await other("cancel", { id }, 404);
  await student("book", { ...body, id, slot: date + " 14:00" });
  await other("book", body);
  await other("cancel", { id: (await other("bookings")).mine[0]._id });
  await expert("meeting", { id, link: "https://meet.google.com/abc-defg-hij" });
  const feedback = { id, score: 8, strength: "Clarity", exercise: "Try again" };
  await expert("feedback", feedback, 404);
  await db
    .collection("bookings")
    .updateOne({ expert: host.id }, { $set: { slot: "2020-01-01 10:00" } });
  await expert("feedback", feedback);
  assert.equal((await student("bookings")).mine[0].feedback.score, 8);
  await student("rate", { id, rating: 5 });
  await student("settle", { id, action: "receive" }, 403);
  await admin("settle", { id, action: "payout" }, 404);
  await admin("settle", { id, action: "receive" });
  await admin("settle", { id, action: "payout" });
  assert.ok((await admin("admin")).ledger[0].paidAt);
  assert.equal((await expert("bookings")).assigned[0].rating, 5);
  await student("request", {
    email: account.email,
    organization: "GLA",
    programme: "Alumni",
  });
  assert.equal((await admin("admin")).enquiries.length, 1);
});
