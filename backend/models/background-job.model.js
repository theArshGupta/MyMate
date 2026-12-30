import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "BackgroundJob",
  {
    key: { ...required, unique: true },
    booking: ref("Booking"),
    kind: choice("MEET", "EMAIL", "REMINDER", "REFUND", "CANCEL_EVENT"),
    revision: Number,
    user: String,
    label: String,
    runAt: { type: Date, required: true },
    status: choice("WAITING", "RUNNING", "DONE", "FAILED"),
    attempts: { type: Number, default: 0 },
    lease: Date,
    claim: String,
    error: String,
  },
  [[{ status: 1, runAt: 1 }]],
);
