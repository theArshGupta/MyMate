import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "Meeting",
  {
    booking: { ...ref("Booking"), unique: true },
    status: choice("PENDING", "GENERATED", "FAILED", "CANCELLED"),
    eventId: String,
    url: String,
    reason: String,
    attempt: { type: Number, default: 0 },
  },
  [],
);
