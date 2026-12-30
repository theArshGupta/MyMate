import refunds from "../data/refund.repository.js";
import payments from "../data/payment.repository.js";
import bookings from "../data/booking.repository.js";
import { transaction } from "../config/db.js";
import { gateway } from "../config/razorpay.js";
import { record } from "./ledger.service.js";
import { queue, notify } from "./job.service.js";
import { check, found } from "../utils/error.js";
export async function requestRefund(b, p, s, eligible = true) {
  await refunds.create(
    {
      booking: b._id,
      paymentId: p.paymentId,
      amount: b.price,
      status: eligible ? "PENDING" : "REVIEW",
    },
    s,
  );
  if (eligible) {
    await payments.update({ _id: p._id }, { status: "REFUND_PENDING" }, s);
    await queue(b, "REFUND", s);
  }
}
export async function refund(b) {
  const q = { booking: b._id },
    r = found(await refunds.one(q));
  if (["REFUNDED", "REVIEW"].includes(r.status)) return;
  const p = found(await payments.one(q));
  if (p.mode === "razorpay") {
    const api = gateway().payments;
    const previous = await api.fetchMultipleRefund(p.paymentId);
    let result = previous.items.find((x) => x.receipt === r._id);
    if (!result) {
      check(
        !previous.items.length && r.status === "PENDING",
        "Check refund manually",
        409,
        "MANUAL",
      );
      const claimed = await refunds.update(
        { ...q, status: "PENDING" },
        { status: "PROCESSING" },
      );
      check(claimed, "Refund already submitted", 409, "CLAIMED");
      result = await api.refund(p.paymentId, {
        amount: r.amount,
        receipt: r._id,
        speed: "normal",
      });
    }
    await refunds.update(q, {
      externalId: result.id,
      status: result.status === "failed" ? "FAILED" : "PROCESSING",
    });
    check(
      result.status === "processed" &&
        result.amount === r.amount &&
        result.payment_id === p.paymentId,
      "Waiting for refund",
      503,
      "REFUND_PENDING",
    );
  }
  await transaction(async (s) => {
    if (
      !(await refunds.update(
        { ...q, status: { $ne: "REFUNDED" } },
        { status: "REFUNDED" },
        s,
      ))
    )
      return;
    await payments.update(q, { status: "REFUNDED" }, s);
    await record(b, "REFUND", p.mode, s);
    await notify(b, "Refund processed", s, [b.learner]);
  });
}
