import { transaction } from "../config/db.js";
import { participant } from "./booking.service.js";
import { notify } from "./job.service.js";
import bookings from "../data/booking.repository.js";
import reviews from "../data/review.repository.js";
import { check } from "../utils/error.js";
import { list } from "../utils/validation.js";
export const history = (f) => list(reviews, { mentor: f.mentor }, f);
export function review(user, { booking, rating, feedback }) {
  return transaction(async (s) => {
    const b = await participant(user, booking, s);
    check(
      b.learner === user && b.status === "COMPLETED" && !b.reviewed,
      "Only one learner review per completed session",
    );
    const item = await reviews.create(
      {
        booking,
        mentor: b.mentor,
        user,
        name: b.learnerName,
        rating,
        feedback,
      },
      s,
    );
    await bookings.update({ _id: booking }, { reviewed: true }, s);
    await notify(b, "New review received", s, [b.host]);
    return item;
  });
}
