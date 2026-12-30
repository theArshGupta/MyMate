import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "Payout",
  {
    mentor: ref("MentorProfile"),
    amount: money,
    bookings: [ref("Booking")],
    status: choice("SIMULATED"),
  },
  [[{ mentor: 1, createdAt: -1 }]],
);
