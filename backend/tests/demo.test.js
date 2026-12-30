import { test, expect, beforeAll, afterAll, vi } from "vitest";
import request from "supertest";
import { readFile } from "node:fs/promises";
import { connect, close } from "../config/db.js";
import { config } from "../config/env.js";
import { seed } from "../scripts/seed.js";
import { app } from "../config/app.js";
import { discard } from "../services/storage.service.js";
import files from "../data/file.repository.js";
import bookings from "../data/booking.repository.js";
import { createHmac } from "node:crypto";
const mock = vi.hoisted(() => ({ create: vi.fn(), fetch: vi.fn() }));
vi.mock("razorpay", () => ({
  default: class {
    orders = { create: mock.create };
    payments = { fetch: mock.fetch };
  },
}));
beforeAll(async () => {
  config.mode = "simulation";
  await connect(true);
  await seed();
  await seed();
}, 120000);
afterAll(async () => {
  for (const f of await files.all({})) await discard(f.key);
  await close();
}, 30000);
const v = "/api/v1/";
async function login(alias) {
  const agent = request.agent(app).set("x-mymate", "1");
  await agent
    .post(v + "auth/login")
    .send({
      email: alias + "@mymate.test",
      password: process.env.DEMO_PASSWORD || "MyMate-demo-2026",
    })
    .expect(200);
  return agent;
}
test("Arsh books the seeded Java mock, Rahul receives and completes, Arsh reviews and joins", async () => {
  const a = await login("arsh"),
    r = await login("rahul");
  const get = async (agent, path) =>
    (await agent.get(v + path).expect(200)).body.data;
  expect((await get(a, "mentors")).total).toBe(12);
  const {
    items: [p],
  } = await get(
    a,
    "mentors?skill=Java&q=Rahul&category=Mock%20interview&min=100000&max=100000",
  );
  const detail = await get(a, "mentors/" + p._id);
  const mock = detail.services.find((x) => x.title === "Java mock interview");
  expect(mock.price).toBe(100000);
  const slots = await get(a, "availability/" + mock._id);
  const pdf = await readFile(
    new URL("./fixtures/arsh-demo-resume.pdf", import.meta.url),
  );
  const b = (
    await a
      .post(v + "bookings")
      .field({
        service: mock._id,
        start: slots[0],
        role: "Developer",
        level: "Entry",
        topics: "Java",
        disclosure: "true",
      })
      .attach("resume", pdf, "arsh-demo-resume.pdf")
      .expect(201)
  ).body.data;
  const pay = v + "payments/" + b._id;
  expect((await a.post(pay + "/order").expect(200)).body.data.mode).toBe(
    "simulation",
  );
  await a.post(pay + "/simulate").expect(200);
  expect(
    (await get(r, "bookings?incoming=true&status=CONFIRMED")).items[0]._id,
  ).toBe(b._id);
  const download = await r.get(v + "files/" + b.file).expect(200);
  expect(download.body.equals(pdf)).toBe(true);
  expect((await get(r, "earnings")).pending).toBe(85000);
  expect((await get(a, "bookings/" + b._id)).recording).toBe("NOT_IMPLEMENTED");
  await bookings.update(
    { _id: b._id },
    { start: new Date(0), end: new Date(3600000) },
  );
  await r.post(v + "bookings/" + b._id + "/complete").expect(200);
  await a
    .post(v + "reviews")
    .send({ booking: b._id, rating: 4, feedback: "Helpful practice" })
    .expect(201);
  expect((await get(r, "earnings")).eligible).toBe(85000);
  const profile = { ...detail, name: "Arsh", categories: [mock.category] };
  const schedule = await get(r, "availability");
  const created = (
    await a
      .post(v + "mentors")
      .send({ profile, service: mock, schedule })
      .expect(201)
  ).body.data;
  expect((await get(a, "mentors?q=Arsh")).items[0]._id).toBe(created._id);
}, 30000);
test("mocked Razorpay SDK: server amount, bound order, callback and replay", async () => {
  config.mode = "razorpay";
  Object.assign(process.env, {
    RAZORPAY_KEY_ID: "rzp_test_fixture",
    RAZORPAY_KEY_SECRET: "fixture",
    RAZORPAY_WEBHOOK_SECRET: "fixture",
  });
  const a = await login("arsh"),
    r = await login("rahul");
  const service = (await r.get(v + "services")).body.data.items.find(
    (x) => x.category === "Career guidance",
  );
  const start = (await a.get(v + "availability/" + service._id)).body.data[0];
  const b = (
    await a
      .post(v + "bookings")
      .field({ service: service._id, start, disclosure: "true", price: "1" })
      .expect(201)
  ).body.data;
  const path = v + "payments/" + b._id;
  mock.create.mockResolvedValue({ id: "order_fixture" });
  mock.fetch.mockResolvedValue({
    order_id: "order_fixture",
    id: "pay_test",
    status: "captured",
    captured: true,
    currency: "INR",
    amount: service.price,
  });
  await a.post(path + "/order").expect(200);
  expect(mock.create.mock.calls[0][0].amount).toBe(service.price);
  const data = {
    razorpay_order_id: "order_fixture",
    razorpay_payment_id: "pay_test",
    razorpay_signature: createHmac("sha256", "fixture")
      .update("order_fixture|pay_test")
      .digest("hex"),
  };
  await r
    .post(path + "/verify")
    .send(data)
    .expect(404);
  await a
    .post(path + "/verify")
    .send({ ...data, razorpay_signature: "0".repeat(64) })
    .expect(400);
  await a
    .post(path + "/verify")
    .send(data)
    .expect(200);
  await a
    .post(path + "/verify")
    .send(data)
    .expect(200);
  expect((await bookings.one({ _id: b._id })).status).toBe("CONFIRMED");
}, 20000);
