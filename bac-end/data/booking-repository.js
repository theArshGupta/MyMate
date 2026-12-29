import { bookings } from "../models/booking.model.js";
import { check } from "../utils/validation.utils.js";
export function list(filter) {
  return bookings
    .find(filter, { projection: { owner: 0 } })
    .sort({ slot: 1 })
    .toArray();
}
export async function update(filter, fields) {
  const result = await bookings.updateOne(filter, { $set: fields });
  check(
    result.matchedCount,
    "Booking unavailable. Refresh your dashboard.",
    404,
  );
}
