import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "Refund",
  {
    booking: { ...ref("Booking"), unique: true },
    paymentId: required,
    amount: money,
    status: choice("PENDING", "PROCESSING", "REVIEW", "REFUNDED", "FAILED"),
    externalId: String,
  },
  [],
);
