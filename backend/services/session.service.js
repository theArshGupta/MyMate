import { participant } from "./booking.service.js";
import { transaction } from "../config/db.js";
import { config } from "../config/env.js";
import { check, found } from "../utils/error.js";
import { reserve, release } from "./availability.service.js";
import bookings from "../data/booking.repository.js";
import payments from "../data/payment.repository.js";
import meetings from "../data/meeting.repository.js";
import audit from "../data/audit-log.repository.js";
import { requestRefund } from "./refund.service.js";
import { record } from "./ledger.service.js";
import { queue, schedule, notify } from "./job.service.js";
export async function change(user, booking, action, start) {
  try {
    return await transaction(async (s) => {
      const b = await participant(user, booking, s);
      check(
        b.status === "CONFIRMED",
        "Session is not confirmed",
        409,
        "STATUS",
      );
      const payment = found(
        await payments.one({ booking, status: "CAPTURED" }, s),
      );
      const host = user === b.host;
      const now = Date.now();
      const early = +b.start - now >= config.cutoff * 3600000;
      const q = { _id: booking };
      let updated;
      if (action === "complete") {
        check(
          host && +b.end <= now,
          "Only the mentor can complete an ended session",
        );
        updated = await bookings.update(q, { status: "COMPLETED" }, s);
        await record(b, "COMPLETION", payment.mode, s);
        await notify(updated, "Session completed", s);
      } else if (action === "cancel") {
        check(+b.start > now, "Session already started", 409, "STARTED");
        updated = await bookings.update(
          q,
          { $set: { status: "CANCELLED" }, $inc: { revision: 1 } },
          s,
        );
        await release(booking, s);
        await requestRefund(updated, payment, s, host || early);
        await meetings.update(
          { booking },
          { $set: { status: "CANCELLED" }, $unset: { url: 1 } },
          s,
        );
        await queue(updated, "CANCEL_EVENT", s);
        await notify(updated, "Booking cancelled", s);
      } else {
        check(
          +b.start > now && (host || early),
          "Late rescheduling requires review",
        );
        const date = new Date(start);
        check(+date !== +b.start, "Choose a different time", 400, "SAME_SLOT");
        await reserve({ ...b, start: date, expires: undefined }, s);
        updated = await bookings.update(
          q,
          {
            $set: { start: date, end: new Date(+date + b.duration * 60000) },
            $inc: { revision: 1 },
          },
          s,
        );
        await meetings.update(
          { booking },
          { $set: { status: "PENDING", reason: "" }, $unset: { url: 1 } },
          s,
        );
        await schedule(updated, s);
        await notify(updated, "Session rescheduled", s);
      }
      await audit.create({ booking, actor: user, action }, s);
      return updated;
    });
  } catch (e) {
    check(e.code !== 11000, "Slot unavailable", 409, "SLOT_UNAVAILABLE");
    throw e;
  }
}
