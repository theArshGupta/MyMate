import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "SlotReservation",
  {
    mentor: ref("MentorProfile"),
    booking: ref("Booking"),
    start: { type: Date, required: true },
    expires: Date,
  },
  [
    [{ mentor: 1, start: 1 }, { unique: true }],
    [{ booking: 1 }],
    [{ expires: 1 }, { expireAfterSeconds: 0 }],
  ],
);
