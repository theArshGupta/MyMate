import { define, ref, required, choice, money } from "./schema.js";
export default define(
  "AuditLog",
  {
    actor: String,
    action: required,
    booking: ref("Booking", false),
    detail: String,
  },
  [[{ booking: 1, createdAt: -1 }]],
);
