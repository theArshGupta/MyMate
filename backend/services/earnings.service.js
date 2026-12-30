import bookings from "../data/booking.repository.js";
import payouts from "../data/payout.repository.js";
import ledger from "../data/ledger-entry.repository.js";
import payments from "../data/payment.repository.js";
import { own } from "./mentor-profile.service.js";
import { transaction } from "../config/db.js";
import { list } from "../utils/validation.js";
import { check } from "../utils/error.js";
import { record } from "./ledger.service.js";
export async function earnings(user, f) {
  const mentor = (await own(user))._id;
  const rows = await bookings.aggregate([
    { $match: { mentor, status: { $in: ["CONFIRMED", "COMPLETED"] } } },
    {
      $group: {
        _id: {
          status: "$status",
          settled: { $ifNull: ["$settled", false] },
          month: {
            $dateToString: {
              date: "$end",
              format: "%Y-%m",
              timezone: "Asia/Kolkata",
            },
          },
        },
        net: { $sum: { $subtract: ["$price", "$commission"] } },
        count: { $sum: 1 },
      },
    },
  ]);
  const result = {
    pending: 0,
    eligible: 0,
    settled: 0,
    completed: 0,
    months: {},
  };
  for (const { _id, net, count } of rows) {
    if (_id.status === "CONFIRMED") result.pending += net;
    else {
      result.completed += count;
      result[_id.settled ? "settled" : "eligible"] += net;
      result.months[_id.month] = (result.months[_id.month] || 0) + net;
    }
  }
  return {
    ...result,
    earned: result.eligible + result.settled,
    transactions: await list(ledger, { mentor }, f),
  };
}
export async function history(user, f) {
  return list(payouts, { mentor: (await own(user))._id }, f);
}
export function settle(user) {
  return transaction(async (s) => {
    const mentor = (await own(user, s))._id;
    const items = await bookings.all(
      { mentor, status: "COMPLETED", settled: { $ne: true } },
      s,
      { end: 1 },
      100,
    );
    check(items.length, "No eligible sessions", 409, "EMPTY");
    let amount = 0;
    for (const b of items) {
      await bookings.update({ _id: b._id }, { settled: true }, s);
      const p = await payments.one({ booking: b._id }, s);
      await record(b, "SETTLEMENT", p.mode, s);
      amount += b.price - b.commission;
    }
    return payouts.create(
      {
        mentor,
        amount,
        status: "SIMULATED",
        bookings: items.map((b) => b._id),
      },
      s,
    );
  });
}
