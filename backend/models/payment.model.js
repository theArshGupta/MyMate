import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "Payment",
  {
    booking: { ...ref("Booking"), unique: true },
    learner: ref("User"),
    amount: money,
    currency: choice("INR"),
    mode: choice("simulation", "razorpay"),
    orderId: { type: String, sparse: true, unique: true },
    paymentId: { type: String, sparse: true, unique: true },
    status: choice(
      "CREATED",
      "AUTHORIZED",
      "CAPTURED",
      "FAILED",
      "REFUND_PENDING",
      "REFUNDED",
      "PARTIALLY_REFUNDED",
    ),
  },
  [[{ learner: 1, createdAt: -1 }]],
);
