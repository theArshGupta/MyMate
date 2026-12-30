import { beforeAll, afterAll, test, expect, vi } from "vitest";
import request from "supertest";
import { connect, close } from "../config/db.js";
import { app } from "../config/app.js";
import { config } from "../config/env.js";
beforeAll(async () => {
  config.mode = "simulation";
  await connect(true);
}, 120000);
afterAll(close, 30000);
const agent = () => request.agent(app).set("x-mymate", "1");
const mentor = agent(),
  learner = agent(),
  other = agent(),
  url = "/api/v1";
const password = "testing-only";
const register = (a, name) =>
  a
    .post(url + "/auth/register")
    .send({ email: name + "@example.test", name, password })
    .expect(201);
let uid;
test("one cookie identity, restore, logout, login and CSRF", async () => {
  await register(mentor, "mentor");
  await register(learner, "learner");
  await register(other, "other");
  uid = (await mentor.get(url + "/auth/session")).body.data._id;
  expect(uid).toHaveLength(24);
  await other.post(url + "/auth/logout").expect(200);
  await other.patch(url + "/users/me").expect(401);
  await other
    .post(url + "/auth/login")
    .send({ email: "other@example.test", password })
    .expect(200);
  await request(app)
    .post(url + "/auth/login")
    .expect(403);
}, 20000);
let mid;
test("publish same-account mentor, filter and save", async () => {
  const profile = {
    name: "Test Mentor",
    company: "North",
    industry: "IT",
    designation: "Developer",
    years: 6,
    bio: "Coach",
    skills: ["Java"],
    specializations: ["APIs"],
    languages: ["English"],
    categories: ["Mock interview"],
  };
  const res = await mentor
    .put(url + "/mentors/me")
    .send(profile)
    .expect(200);
  mid = res.body.data._id;
  await mentor
    .patch(url + "/mentors/me")
    .send({ published: true })
    .expect(200);
  expect(
    (await learner.get(url + "/mentors?skill=java&years=4")).body.data.total,
  ).toBe(1);
  expect(
    (await learner.get(url + "/mentors?company=missing")).body.data.total,
  ).toBe(0);
  await learner.put(url + "/saved-experts/" + mid).expect(200);
  expect((await learner.get(url + "/mentors?saved=true")).body.data.total).toBe(
    1,
  );
});
let mock, lesson;
const service = {
  title: "Java interview",
  description: "Coding interview",
  category: "Mock interview",
  skills: ["Java"],
  duration: 60,
  price: 100000,
  agenda: "Coding",
};
test("create services, enforce ownership and duration", async () => {
  mock = (
    await mentor
      .post(url + "/services")
      .send(service)
      .expect(201)
  ).body.data._id;
  lesson = (
    await mentor
      .post(url + "/services")
      .send({ ...service, category: "Technical lesson", duration: 45 })
      .expect(201)
  ).body.data._id;
  await mentor
    .patch(url + "/services/" + mock)
    .send({ duration: 31 })
    .expect(400);
  await other
    .patch(url + "/services/" + mock)
    .send({ active: false })
    .expect(404);
  expect(
    (await learner.get(url + "/mentors/" + mid)).body.data.services,
  ).toHaveLength(2);
});
import { reserve } from "../services/availability.service.js";
import { transaction } from "../config/db.js";
import holds from "../data/slot-reservation.repository.js";
let time;
test("transaction rollback and simultaneous overlapping blocks", async () => {
  const calendar = {
    zone: "Asia/Kolkata",
    weekly: Array.from({ length: 7 }, (_, i) => ({
      day: i + 1,
      start: "08:00",
      end: "21:00",
    })),
    notice: 0,
    advance: 10,
    exceptions: [],
  };
  await mentor
    .put(url + "/availability")
    .send(calendar)
    .expect(200);
  time = (await learner.get(url + "/availability/" + mock)).body.data.find(
    (t) => Date.parse(t) > Date.now() + 90000000 && t.endsWith("02:30:00.000Z"),
  );
  expect(time).toBeTruthy();
  const hold = {
    mentor: mid,
    start: new Date(time),
    duration: 60,
    expires: new Date(Date.now() + 600000),
  };
  await expect(
    transaction(async (s) => {
      await reserve({ ...hold, _id: "rollback" }, s);
      throw Error("abort");
    }),
  ).rejects.toThrow();
  expect(await holds.count({ mentor: mid })).toBe(0);
  const attempts = await Promise.allSettled(
    [0, 1].map((i) =>
      transaction((s) =>
        reserve(
          {
            ...hold,
            _id: "race" + i,
            start: new Date(+hold.start + i * 900000),
          },
          s,
        ),
      ),
    ),
  );
  expect(attempts.filter((x) => x.status === "fulfilled")).toHaveLength(1);
  expect(await holds.count({ mentor: mid })).toBe(4);
  await holds.remove({ mentor: mid });
});
import { PDFDocument } from "pdf-lib";
import { discard } from "../services/storage.service.js";
import files from "../data/file.repository.js";
let booking;
const hold = (agent, service, start) =>
  agent
    .post(url + "/bookings")
    .field({
      service,
      start,
      disclosure: "true",
      role: "Dev",
      level: "Junior",
      topics: "Java",
    });
test("mandatory PDF, self booking, private files, competing users and immutable price", async () => {
  await hold(mentor, lesson, time).expect(400);
  await hold(learner, mock, time).expect(400);
  await hold(learner, mock, time)
    .attach("resume", Buffer.from("fake"), "resume.pdf")
    .expect(400);
  const pdf = await PDFDocument.create();
  pdf.addPage();
  booking = (
    await hold(learner, mock, time)
      .attach("resume", Buffer.from(await pdf.save()), "resume.pdf")
      .expect(201)
  ).body.data;
  await other.get(url + "/files/" + booking.file).expect(403);
  await learner.get(url + "/files/" + booking.file).expect(200);
  await discard((await files.one({ _id: booking.file })).key);
  await hold(
    other,
    lesson,
    new Date(Date.parse(time) + 900000).toISOString(),
  ).expect(409);
  await mentor
    .patch(url + "/services/" + mock)
    .send({ price: 90000 })
    .expect(200);
  expect(
    (await learner.get(url + "/bookings/" + booking._id)).body.data.price,
  ).toBe(100000);
  const t = new Date(Date.parse(time) + 7200000).toISOString();
  const race = await Promise.all([
    hold(other, lesson, t),
    hold(learner, lesson, new Date(Date.parse(t) + 900000).toISOString()),
  ]);
  expect(race.map((r) => r.status).sort()).toEqual([201, 409]);
});
import { createHmac } from "node:crypto";
import { signature, applyPayment } from "../services/payment.service.js";
import payments from "../data/payment.repository.js";
import ledger from "../data/ledger-entry.repository.js";
import bookings from "../data/booking.repository.js";
import { expireDue } from "../services/booking.service.js";
import { refund } from "../services/refund.service.js";
const sign = (value, key) =>
  createHmac("sha256", key).update(value).digest("hex");
test("test order verification, invalid amount, authenticated duplicate and stale webhooks", async () => {
  const order_id = "order_1234";
  await payments.update(
    { booking: booking._id },
    { mode: "razorpay", orderId: order_id },
  );
  Object.assign(process.env, {
    RAZORPAY_KEY_ID: "rzp_test_local",
    RAZORPAY_KEY_SECRET: "secret",
    RAZORPAY_WEBHOOK_SECRET: "test",
  });
  signature("order|pay", sign("order|pay", "secret"), "secret");
  expect(() =>
    signature("bad", sign("order|pay", "secret"), "secret"),
  ).toThrow();
  const entity = {
    id: "pay_1234",
    order_id,
    currency: "INR",
    status: "captured",
    captured: true,
    amount: 100000,
  };
  await expect(
    applyPayment(booking._id, { ...entity, amount: 10 }),
  ).rejects.toThrow();
  const deliver = (event, payment, key = "test") => {
    const data = JSON.stringify({
      event,
      payload: { payment: { entity: payment } },
    });
    return request(app)
      .post(url + "/webhooks/razorpay")
      .set("Content-Type", "application/json")
      .set("x-razorpay-signature", sign(data, key))
      .send(data);
  };
  await deliver("payment.captured", entity, "wrong").expect(400);
  await deliver("payment.captured", entity).expect(200);
  await deliver("payment.captured", entity).expect(200);
  await deliver("payment.failed", { ...entity, status: "failed" }).expect(200);
  expect(await ledger.count({ booking: booking._id })).toBe(1);
  expect((await bookings.one({ _id: booking._id })).status).toBe("CONFIRMED");
  expect(
    await holds.count({ booking: booking._id, expires: { $exists: false } }),
  ).toBe(4);
});
test("explicit expiry, late capture and compensating refund", async () => {
  const b = await bookings.update(
    { status: "PENDING_PAYMENT" },
    { expires: new Date(0) },
  );
  await expireDue();
  expect(await holds.count({ booking: b._id })).toBe(0);
  const late = await applyPayment(b._id, {
    id: "sim_" + b._id,
    currency: "INR",
    amount: b.price,
    status: "captured",
    captured: true,
  });
  expect(late.status).toBe("EXPIRED");
  await refund(late);
  expect((await payments.one({ booking: b._id })).status).toBe("REFUNDED");
});
import { generate } from "../services/meeting.service.js";
test("failed meeting preserves confirmation and retry uses stable event", async () => {
  const b = await bookings.one({ _id: booking._id });
  const provider = async () => {
    throw Error("offline");
  };
  await expect(generate(b, provider)).rejects.toThrow();
  expect((await learner.get(url + "/meetings/" + b._id)).body.data.status).toBe(
    "FAILED",
  );
  await other.get(url + "/meetings/" + b._id).expect(403);
  const get = vi.fn().mockRejectedValueOnce({ code: 404 });
  const response = {
    data: {
      start: { dateTime: b.start.toISOString() },
      hangoutLink: "https://meet.google.com/test-only",
    },
  };
  const insert = vi.fn().mockResolvedValue(response);
  const mockApi = async () => ({ get, insert });
  await generate(b, mockApi);
  get.mockResolvedValue(response);
  await generate(b, mockApi);
  expect(insert).toHaveBeenCalledTimes(1);
  expect(insert.mock.calls[0][0].requestBody.id).toBe("aa" + b._id);
  expect((await mentor.get(url + "/meetings/" + b._id)).body.data.status).toBe(
    "GENERATED",
  );
});
import { claim } from "../data/job-queue.repository.js";
test("private notifications, mark-all and exclusive job claims", async () => {
  const messages = (await mentor.get(url + "/notifications")).body.data;
  expect(messages.unread).toBeGreaterThan(0);
  await other
    .patch(url + "/notifications/" + messages.items[0]._id + "/read")
    .expect(404);
  await mentor.patch(url + "/notifications/read").expect(200);
  expect((await mentor.get(url + "/notifications")).body.data.unread).toBe(0);
  const claims = await Promise.all([claim(), claim()]);
  expect(claims[0]._id).not.toBe(claims[1]._id);
});
test("completion ownership, review gate, 15% split and simulated payout", async () => {
  const path = url + "/bookings/" + booking._id + "/complete";
  const submit = () =>
    learner
      .post(url + "/reviews")
      .send({ booking: booking._id, rating: 5, feedback: "Helpful" });
  await submit().expect(403);
  await mentor.post(path).expect(403);
  await bookings.update(
    { _id: booking._id },
    { start: new Date(10000), end: new Date(3610000) },
  );
  await learner.post(path).expect(403);
  await mentor.post(path).expect(200);
  await submit().expect(201);
  await submit().expect(403);
  const result = (await mentor.get(url + "/earnings")).body.data;
  expect(result.eligible).toBe(85000);
  expect(
    result.transactions.items.find((x) => x.kind === "COMPLETION").commission,
  ).toBe(15000);
  await mentor.post(url + "/payouts").expect(201);
  await mentor.post(url + "/payouts").expect(409);
  expect((await mentor.get(url + "/earnings")).body.data.settled).toBe(85000);
});
test("reschedule moves all blocks, cancellation initiates refund", async () => {
  const start = new Date(Date.parse(time) + 10800000);
  const b = (await hold(learner, lesson, start.toISOString()).expect(201)).body
    .data;
  await learner.post(url + "/payments/" + b._id + "/simulate").expect(200);
  const path = url + "/bookings/" + b._id;
  await learner
    .post(path + "/reschedule")
    .send({ start: new Date(+start + 900000).toISOString() })
    .expect(200);
  expect(await holds.count({ booking: b._id, start })).toBe(0);
  expect(await holds.count({ booking: b._id })).toBe(3);
  await other.post(path + "/cancel").expect(403);
  await mentor.post(path + "/cancel").expect(200);
  expect((await payments.one({ booking: b._id })).status).toBe(
    "REFUND_PENDING",
  );
});
