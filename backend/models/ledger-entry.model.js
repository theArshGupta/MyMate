import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "LedgerEntry",
  {
    mentor: ref("MentorProfile"),
    booking: ref("Booking"),
    kind: choice("CAPTURE", "COMPLETION", "REFUND", "SETTLEMENT"),
    gross: { type: Number, required: true, validate: Number.isSafeInteger },
    commission: {
      type: Number,
      required: true,
      validate: Number.isSafeInteger,
    },
    net: { type: Number, required: true, validate: Number.isSafeInteger },
    mode: choice("simulation", "razorpay"),
  },
  [[{ booking: 1, kind: 1 }, { unique: true }], [{ mentor: 1, createdAt: -1 }]],
);
