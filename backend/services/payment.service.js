import { createHmac, timingSafeEqual, createHash } from "node:crypto";
import bookings from "../data/booking.repository.js";
import payments from "../data/payment.repository.js";
import meetings from "../data/meeting.repository.js";
import events from "../data/webhook-event.repository.js";
import { gateway, ready } from "../config/razorpay.js";
import { config, log } from "../config/env.js";
import { transaction } from "../config/db.js";
import { check, found } from "../utils/error.js";
import { list } from "../utils/validation.js";
import { confirmBlocks, release } from "./availability.service.js";
import { record } from "./ledger.service.js";
import { schedule, notify } from "./job.service.js";
import { requestRefund } from "./refund.service.js";
export const history = (learner, f) => list(payments, { learner }, f);
export function signature(data, sig, secret) {
  check(
    secret &&
      /^[0-9a-f]{64}$/i.test(sig || "") &&
      timingSafeEqual(
        createHmac("sha256", secret).update(data).digest(),
        Buffer.from(sig, "hex"),
      ),
    "Invalid payment signature",
    400,
    "SIGNATURE",
  );
}
export async function order(learner, booking) {
  let p = found(await payments.one({ booking, learner }));
  const b = found(await bookings.one({ _id: booking }));
  check(
    b.status === "PENDING_PAYMENT" && +b.expires > Date.now(),
    "Reservation closed",
    409,
    "EXPIRED",
  );
  if (p.mode === "simulation") {
    check(config.mode === "simulation");
    return { mode: p.mode, amount: p.amount };
  }
  const api = gateway();
  if (!p.orderId) {
    const order = await api.orders.create({
      amount: p.amount,
      currency: p.currency,
      receipt: booking,
    });
    p =
      (await payments.update(
        { _id: p._id, orderId: { $exists: false } },
        { orderId: order.id },
      )) || found(await payments.one({ _id: p._id }));
  }
  return {
    mode: p.mode,
    amount: p.amount,
    currency: p.currency,
    order_id: p.orderId,
    key: process.env.RAZORPAY_KEY_ID,
  };
}
export async function applyPayment(booking, entity, event) {
  return transaction(async (s) => {
    const p = found(await payments.one({ booking }, s));
    check(
      p.mode === "simulation"
        ? entity.id === "sim_" + booking
        : entity.order_id === p.orderId && !!p.orderId,
      "Wrong order",
      400,
      "ORDER",
    );
    check(
      entity.currency === p.currency && Number(entity.amount) === p.amount,
      "Incorrect amount or currency",
      400,
      "AMOUNT",
    );
    const b = found(await bookings.one({ _id: booking }, s));
    if (event) {
      if (await events.one({ event: event.event }, s)) return b;
      await events.create(event, s);
    }
    if (p.paymentId) return b;
    if (entity.status !== "captured" || entity.captured !== true) {
      if (
        ["failed", "authorized"].includes(entity.status) &&
        p.status !== "AUTHORIZED"
      )
        await payments.update(
          { _id: p._id },
          { status: entity.status.toUpperCase() },
          s,
        );
      return b;
    }
    const paid = await payments.update(
      { _id: p._id },
      { status: "CAPTURED", paymentId: entity.id },
      s,
    );
    await record(b, "CAPTURE", p.mode, s);
    if (
      b.status !== "PENDING_PAYMENT" ||
      +b.expires <= Date.now() ||
      +b.start <= Date.now() ||
      !(await confirmBlocks(b, s))
    ) {
      await release(booking, s);
      await requestRefund(b, paid, s);
      await notify(b, "Late payment · refund pending", s, [b.learner]);
      return bookings.update({ _id: booking }, { status: "EXPIRED" }, s);
    }
    const confirmed = await bookings.update(
      { _id: booking },
      { $set: { status: "CONFIRMED" }, $unset: { expires: 1 } },
      s,
    );
    await meetings.create({ booking, status: "PENDING" }, s);
    await schedule(confirmed, s);
    await notify(confirmed, "Booking confirmed", s);
    return confirmed;
  });
}
export async function verify(learner, booking, fields) {
  const p = found(await payments.one({ learner, booking }));
  check(
    p.mode === "razorpay" &&
      !!p.orderId &&
      p.orderId === fields.razorpay_order_id,
    "Incorrect order",
    400,
    "ORDER",
  );
  signature(
    p.orderId + "|" + fields.razorpay_payment_id,
    fields.razorpay_signature,
    process.env.RAZORPAY_KEY_SECRET,
  );
  const entity = await gateway().payments.fetch(fields.razorpay_payment_id);
  return applyPayment(booking, entity);
}
export async function simulate(learner, booking) {
  const p = found(await payments.one({ learner, booking }));
  check(config.mode === "simulation" && p.mode === "simulation");
  return applyPayment(booking, {
    amount: p.amount,
    currency: p.currency,
    id: "sim_" + booking,
    status: "captured",
    captured: true,
  });
}
export async function webhook(raw, sig, eventId) {
  check(ready(), "Configure test webhooks", 503, "RAZORPAY_CONFIG");
  signature(raw, sig, process.env.RAZORPAY_WEBHOOK_SECRET);
  const { event: kind, payload } = JSON.parse(raw.toString());
  if (
    ![
      "payment.authorized",
      "payment.failed",
      "payment.captured",
      "order.paid",
    ].includes(kind)
  )
    return;
  const entity = payload?.payment?.entity;
  check(
    typeof entity?.order_id === "string" && typeof entity.id === "string",
    "Invalid event",
    400,
    "EVENT",
  );
  const p = await payments.one({ orderId: entity.order_id, mode: "razorpay" });
  if (!p) return;
  const event = eventId || createHash("sha256").update(raw).digest("hex");
  try {
    await applyPayment(p.booking, entity, { event, kind, orderId: p.orderId });
  } catch (e) {
    if (e.code !== 11000 || !(await events.one({ event }))) throw e;
  }
}
export async function reconcile() {
  const api = gateway();
  for (const p of await payments.all({
    mode: "razorpay",
    orderId: { $exists: true },
    paymentId: { $exists: false },
  })) {
    try {
      const page = await api.orders.fetchPayments(p.orderId);
      for (const value of page.items) await applyPayment(p.booking, value);
    } catch {
      log.error({ booking: p.booking }, "Payment reconciliation failed");
      process.exitCode = 1;
    }
  }
}
