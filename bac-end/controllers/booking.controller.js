import { bookings } from "../models/booking.model.js";
import { list, update } from "../data/booking-repository.js";
import { reserve, now } from "../services/booking.service.js";
import { id, text, check } from "../utils/validation.utils.js";
export async function settle(req, res) {
  const filter = {
    _id: id(req.body.id),
    feedback: { $exists: true },
    expert: { $type: "string" },
  };
  if (req.body.action === "receive") {
    await update(
      { ...filter, receivedAt: { $exists: false } },
      { receivedAt: new Date() },
    );
  } else {
    check(req.body.action === "payout");
    await update(
      { ...filter, receivedAt: { $exists: true }, paidAt: { $exists: false } },
      { paidAt: new Date() },
    );
  }
  res.json(true);
}
export async function schedule(req, res) {
  const mine = await list({ owner: req.owner });
  const assigned =
    req.user?.role === "expert"
      ? await list({ expert: String(req.user._id) })
      : [];
  const busy = await bookings
    .find(
      { slot: { $gte: now() } },
      { projection: { _id: 0, expert: 1, slot: 1 } },
    )
    .toArray();
  res.json({ mine, assigned, busy, now: now() });
}
export async function book(req, res) {
  await reserve(req.owner, req.body);
  res.json(true);
}
export async function cancel(req, res) {
  const result = await bookings.deleteOne({
    _id: id(req.body.id),
    owner: req.owner,
    slot: { $gt: now() },
    feedback: { $exists: false },
  });
  check(result.deletedCount, "Booking not found or already started.", 404);
  res.json(true);
}
export async function meeting(req, res) {
  const link = text(req.body.link, 600);
  check(
    /^https:\/\/(meet\.google\.com|meet\.jit\.si|[a-z0-9-]+\.zoom\.us|zoom\.us)\/[a-zA-Z0-9]/.test(
      link,
    ),
    "Use an HTTPS Google Meet, Jitsi or Zoom URL.",
  );
  await update(
    {
      _id: id(req.body.id),
      expert: String(req.user._id),
      feedback: { $exists: false },
    },
    { link },
  );
  res.json(true);
}
export async function feedback(req, res) {
  const { score } = req.body;
  check(Number.isInteger(score) && score >= 1 && score <= 10);
  await update(
    {
      _id: id(req.body.id),
      expert: String(req.user._id),
      slot: { $lte: now() },
    },
    {
      feedback: {
        score,
        strength: text(req.body.strength, 1200),
        exercise: text(req.body.exercise, 1200),
      },
    },
  );
  res.json(true);
}
export async function rate(req, res) {
  const { rating } = req.body;
  check(Number.isInteger(rating) && rating >= 1 && rating <= 5);
  await update(
    { _id: id(req.body.id), owner: req.owner, feedback: { $exists: true } },
    { rating },
  );
  res.json(true);
}
