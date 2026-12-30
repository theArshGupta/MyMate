import bookings from "../data/booking.repository.js";
import profiles from "../data/mentor-profile.repository.js";
import services from "../data/service.repository.js";
import files from "../data/file.repository.js";
import payments from "../data/payment.repository.js";
import meetings from "../data/meeting.repository.js";
import refunds from "../data/refund.repository.js";
import audit from "../data/audit-log.repository.js";
import { store, discard } from "./storage.service.js";
import { reserve, release } from "./availability.service.js";
import { check, found } from "../utils/error.js";
import { list } from "../utils/validation.js";
import { config } from "../config/env.js";
import { transaction } from "../config/db.js";
import { id } from "../data/repository.js";
export const split = (price) => Math.round((price * config.commission) / 100);
export async function book(
  user,
  { service, start, disclosure, ...details },
  file,
) {
  const attachment = file ? await store(file) : null;
  try {
    return await transaction(async (s) => {
      const item = found(await services.one({ _id: service, active: true }, s));
      const { mentor, title, price, duration, category, currency } = item;
      const host = found(
        await profiles.one({ _id: mentor, published: true }, s),
      );
      check(
        host.user !== user._id,
        "You cannot book your own service",
        400,
        "SELF_BOOKING",
      );
      if (category === "Mock interview")
        check(
          file && details.role && details.level && details.topics,
          "A PDF, role, experience and topics are required",
          400,
          "MOCK_DETAILS",
        );
      const _id = id(),
        expires = new Date(Date.now() + 600000);
      const data = {
        _id,
        host: host.user,
        learner: user._id,
        learnerName: user.name,
        hostName: host.name,
        service,
        mentor,
        title,
        price,
        duration,
        category,
        currency,
        commission: split(price),
        start: new Date(start),
        end: new Date(Date.parse(start) + duration * 60000),
        expires,
        details,
        status: "PENDING_PAYMENT",
      };
      await reserve(data, s);
      if (attachment)
        data.file = (
          await files.create({ ...attachment, booking: _id }, s)
        )._id;
      const booking = await bookings.create(data, s);
      await payments.create(
        {
          booking: _id,
          learner: user._id,
          amount: price,
          currency,
          mode: config.mode,
          status: "CREATED",
        },
        s,
      );
      await audit.create({ actor: user._id, action: "HOLD", booking: _id }, s);
      return booking;
    });
  } catch (e) {
    if (attachment) await discard(attachment.key);
    check(
      e.code !== 11000,
      "This slot was just reserved",
      409,
      "SLOT_UNAVAILABLE",
    );
    throw e;
  }
}
export async function expire(_id) {
  return transaction(async (s) => {
    const b = await bookings.update(
      { _id, status: "PENDING_PAYMENT", expires: { $lte: new Date() } },
      { status: "EXPIRED" },
      s,
    );
    if (b) await release(_id, s);
  });
}
export async function expireDue() {
  for (const b of await bookings.all(
    { status: "PENDING_PAYMENT", expires: { $lte: new Date() } },
    null,
    {},
    100,
  ))
    await expire(b._id);
}
export async function participant(user, _id, s) {
  const b = found(await bookings.one({ _id }, s));
  check(user === b.learner || user === b.host);
  return b;
}
export async function view(b) {
  const q = { booking: b._id };
  const [payment, meeting, refund] = await Promise.all([
    payments.one(q),
    meetings.one(q),
    refunds.one(q),
  ]);
  return { ...b, payment, meeting, refund };
}
export async function history(user, f) {
  const filter = f.incoming
    ? { host: user, status: { $nin: ["PENDING_PAYMENT", "EXPIRED"] } }
    : { learner: user };
  if (f.id) filter._id = f.id;
  if (f.status) filter.status = f.status;
  const data = await list(bookings, filter, f);
  return { ...data, items: await Promise.all(data.items.map(view)) };
}
import { getSchedule } from "./availability.service.js";
import holds from "../data/slot-reservation.repository.js";
import { slots } from "../utils/schedule.js";
export async function replacement(user, id) {
  const b = await participant(user, id);
  check(b.status === "CONFIRMED");
  const busy = await holds.all({
    mentor: b.mentor,
    booking: { $ne: id },
    start: { $gte: new Date() },
    $or: [{ expires: { $exists: false } }, { expires: { $gt: new Date() } }],
  });
  return slots(await getSchedule(b.mentor), b.duration, busy).filter(
    (t) => Date.parse(t) !== +b.start,
  );
}
